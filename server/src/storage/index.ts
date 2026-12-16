import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import {
  ActivityRecord,
  DesignSystem,
  FrameworkType,
  GenerationSession,
  SavedDesignRecord,
} from '../core/index.js';

export interface StorageAdapter {
  saveGenerationSession(session: GenerationSession): void;
  getGenerationSession(generationId: string): GenerationSession | null;
  listGenerationSessions(limit?: number): GenerationSession[];
  selectDesign(generationId: string, designId: string): SavedDesignRecord | null;
  getSelectedDesignForProject(projectId: string): SavedDesignRecord | null;
  listSavedDesigns(limit?: number): SavedDesignRecord[];
  logActivity(type: ActivityRecord['type'], message: string, projectId?: string): void;
  listActivities(limit?: number): ActivityRecord[];
  getStats(): {
    totalGenerations: number;
    totalSavedDesigns: number;
    recentProjectsCount: number;
  };
  close(): void;
}

export class SqliteStorage implements StorageAdapter {
  private db: DatabaseSync;

  constructor(dbPath?: string) {
    const resolvedPath =
      dbPath ||
      process.env.UI_MCP_DB_PATH ||
      path.join(process.cwd(), '.ui-design-mcp', 'data.sqlite');

    if (resolvedPath !== ':memory:') {
      fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
    }

    this.db = new DatabaseSync(resolvedPath);
    this.initSchema();
  }

  private initSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS generation_sessions (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        project_name TEXT NOT NULL,
        project_description TEXT NOT NULL,
        application_type TEXT NOT NULL,
        framework TEXT NOT NULL,
        theme_preference TEXT NOT NULL,
        options_json TEXT NOT NULL,
        selected_design_id TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS saved_designs (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        generation_id TEXT NOT NULL,
        design_id TEXT NOT NULL,
        design_json TEXT NOT NULL,
        framework TEXT NOT NULL,
        selected_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS activities (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        message TEXT NOT NULL,
        project_id TEXT,
        created_at TEXT NOT NULL
      );
    `);
  }

  saveGenerationSession(session: GenerationSession): void {
    const stmt = this.db.prepare(`
      INSERT INTO generation_sessions (
        id, project_id, project_name, project_description, application_type,
        framework, theme_preference, options_json, selected_design_id, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        options_json = excluded.options_json,
        selected_design_id = excluded.selected_design_id,
        updated_at = excluded.updated_at
    `);
    stmt.run(
      session.id,
      session.projectId,
      session.projectName,
      session.projectDescription,
      session.applicationType,
      session.framework,
      session.themePreference,
      JSON.stringify(session.options),
      session.selectedDesignId,
      session.createdAt,
      session.updatedAt
    );
  }

  getGenerationSession(generationId: string): GenerationSession | null {
    const row = this.db
      .prepare('SELECT * FROM generation_sessions WHERE id = ?')
      .get(generationId) as Record<string, unknown> | undefined;
    if (!row) return null;
    return this.mapSession(row);
  }

  listGenerationSessions(limit = 20): GenerationSession[] {
    const rows = this.db
      .prepare('SELECT * FROM generation_sessions ORDER BY created_at DESC LIMIT ?')
      .all(limit) as Record<string, unknown>[];
    return rows.map((r) => this.mapSession(r));
  }

  selectDesign(generationId: string, designId: string): SavedDesignRecord | null {
    const session = this.getGenerationSession(generationId);
    if (!session) return null;

    const design = session.options.find((o) => o.id === designId);
    if (!design) return null;

    const now = new Date().toISOString();
    this.db
      .prepare('UPDATE generation_sessions SET selected_design_id = ?, updated_at = ? WHERE id = ?')
      .run(designId, now, generationId);

    const record: SavedDesignRecord = {
      id: `sel_${generationId}_${designId}`,
      projectId: session.projectId,
      generationId,
      designId,
      design,
      framework: session.framework,
      selectedAt: now,
    };

    this.db
      .prepare(`
        INSERT INTO saved_designs (id, project_id, generation_id, design_id, design_json, framework, selected_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET selected_at = excluded.selected_at
      `)
      .run(
        record.id,
        record.projectId,
        record.generationId,
        record.designId,
        JSON.stringify(record.design),
        record.framework,
        record.selectedAt
      );

    this.logActivity('selection', `Selected "${design.name}" for ${session.projectName}`, session.projectId);
    return record;
  }

  getSelectedDesignForProject(projectId: string): SavedDesignRecord | null {
    const row = this.db
      .prepare('SELECT * FROM saved_designs WHERE project_id = ? ORDER BY selected_at DESC LIMIT 1')
      .get(projectId) as Record<string, unknown> | undefined;
    if (!row) return null;
    return this.mapSavedDesign(row);
  }

  listSavedDesigns(limit = 50): SavedDesignRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM saved_designs ORDER BY selected_at DESC LIMIT ?')
      .all(limit) as Record<string, unknown>[];
    return rows.map((r) => this.mapSavedDesign(r));
  }

  logActivity(type: ActivityRecord['type'], message: string, projectId?: string): void {
    const id = `act_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    this.db
      .prepare('INSERT INTO activities (id, type, message, project_id, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(id, type, message, projectId ?? null, new Date().toISOString());
  }

  listActivities(limit = 20): ActivityRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM activities ORDER BY created_at DESC LIMIT ?')
      .all(limit) as Record<string, unknown>[];
    return rows.map((r) => ({
      id: String(r.id),
      type: r.type as ActivityRecord['type'],
      message: String(r.message),
      projectId: r.project_id ? String(r.project_id) : undefined,
      createdAt: String(r.created_at),
    }));
  }

  getStats(): {
    totalGenerations: number;
    totalSavedDesigns: number;
    recentProjectsCount: number;
  } {
    const genCount = this.db.prepare('SELECT COUNT(*) as c FROM generation_sessions').get() as { c: number };
    const savedCount = this.db.prepare('SELECT COUNT(*) as c FROM saved_designs').get() as { c: number };
    const projCount = this.db
      .prepare('SELECT COUNT(DISTINCT project_id) as c FROM generation_sessions')
      .get() as { c: number };
    return {
      totalGenerations: Number(genCount.c),
      totalSavedDesigns: Number(savedCount.c),
      recentProjectsCount: Number(projCount.c),
    };
  }

  close(): void {
    this.db.close();
  }

  private mapSession(row: Record<string, unknown>): GenerationSession {
    return {
      id: String(row.id),
      projectId: String(row.project_id),
      projectName: String(row.project_name),
      projectDescription: String(row.project_description),
      applicationType: row.application_type as GenerationSession['applicationType'],
      framework: row.framework as FrameworkType,
      themePreference: row.theme_preference as GenerationSession['themePreference'],
      options: JSON.parse(String(row.options_json)) as DesignSystem[],
      selectedDesignId: row.selected_design_id ? String(row.selected_design_id) : null,
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
  }

  private mapSavedDesign(row: Record<string, unknown>): SavedDesignRecord {
    return {
      id: String(row.id),
      projectId: String(row.project_id),
      generationId: String(row.generation_id),
      designId: String(row.design_id),
      design: JSON.parse(String(row.design_json)) as DesignSystem,
      framework: row.framework as FrameworkType,
      selectedAt: String(row.selected_at),
    };
  }
}
