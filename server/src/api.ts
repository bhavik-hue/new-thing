import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import {
  CURATED_TEMPLATES,
  generateDesignMarkdown,
  generateDesignOptions,
  generateDesignSystemCss,
  generateDesignTokensJson,
  GenerationSession,
  getAgentAdapters,
} from './core/index.js';
import { SqliteStorage } from './storage/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const storage = new SqliteStorage();
const PORT = Number(process.env.PORT || 4321);

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Health
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Overview stats & recent activity
app.get('/api/overview', (_req, res) => {
  const stats = storage.getStats();
  const recentSessions = storage.listGenerationSessions(5);
  const activities = storage.listActivities(10);
  res.json({
    stats: {
      ...stats,
      connectedAgentsCount: getAgentAdapters().length,
      templateCount: CURATED_TEMPLATES.length,
    },
    recentSessions,
    activities,
  });
});

// Curated library
app.get('/api/templates', (_req, res) => {
  res.json({ templates: CURATED_TEMPLATES });
});

// Generate 10-20 UI options
const generateSchema = z.object({
  projectName: z.string().min(1),
  projectDescription: z.string().min(1),
  applicationType: z.enum([
    'SaaS Dashboard',
    'Admin Panel',
    'Landing Page',
    'E-commerce',
    'CRM',
    'Project Management',
    'Developer Tool',
    'Analytics Dashboard',
    'Portfolio',
    'Custom Application',
  ]),
  targetAudience: z.string().optional(),
  framework: z.enum(['React', 'Next.js', 'Vue', 'Angular', 'Svelte', 'HTML/CSS']),
  themePreference: z.enum(['light', 'dark', 'both']),
  designPreferences: z.array(z.string()).optional(),
  inspirationReferences: z.array(z.string()).optional(),
  additionalInstructions: z.string().optional(),
  numberOfOptions: z.number().int().min(1).max(20).default(10),
});

app.post('/api/generations', (req, res) => {
  const parsed = generateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
    return;
  }

  const options = generateDesignOptions(parsed.data);
  const now = new Date().toISOString();
  const id = `gen_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const projectId =
    parsed.data.projectName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'default-project';

  const session: GenerationSession = {
    id,
    projectId,
    projectName: parsed.data.projectName,
    projectDescription: parsed.data.projectDescription,
    applicationType: parsed.data.applicationType,
    framework: parsed.data.framework,
    themePreference: parsed.data.themePreference,
    options,
    selectedDesignId: null,
    createdAt: now,
    updatedAt: now,
  };

  storage.saveGenerationSession(session);
  storage.logActivity('generation', `Generated ${options.length} designs for ${session.projectName}`, projectId);
  res.status(201).json(session);
});

// Get generation session
app.get('/api/generations/:id', (req, res) => {
  const session = storage.getGenerationSession(req.params.id);
  if (!session) {
    res.status(404).json({ error: 'Generation session not found' });
    return;
  }
  res.json(session);
});

// Select a design in a generation session
app.post('/api/generations/:id/select', (req, res) => {
  const designId = typeof req.body?.designId === 'string' ? req.body.designId : '';
  if (!designId) {
    res.status(400).json({ error: 'designId is required' });
    return;
  }
  const saved = storage.selectDesign(req.params.id, designId);
  if (!saved) {
    res.status(404).json({ error: 'Generation session or designId not found' });
    return;
  }
  res.json(saved);
});

// Saved designs
app.get('/api/saved-designs', (_req, res) => {
  res.json({ designs: storage.listSavedDesigns() });
});

// Export specification files (design-tokens.json, design-system.css, DESIGN.md)
app.get('/api/designs/:designId/export', (req, res) => {
  const design = CURATED_TEMPLATES.find((t) => t.id === req.params.designId);
  if (!design) {
    res.status(404).json({ error: 'Design not found' });
    return;
  }
  const framework = (req.query.framework as 'React' | 'Next.js') || 'React';
  res.json({
    'design-tokens.json': generateDesignTokensJson(design),
    'design-system.css': generateDesignSystemCss(design),
    'DESIGN.md': generateDesignMarkdown(design, framework),
  });
});

// Agent adapters
app.get('/api/agents', (_req, res) => {
  res.json({ adapters: getAgentAdapters() });
});

// Serve built React frontend if present
const webDist = path.resolve(__dirname, '../../web/dist');
if (fs.existsSync(webDist)) {
  app.use(express.static(webDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(webDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`UI Design Intelligence server running at http://localhost:${PORT}`);
});
