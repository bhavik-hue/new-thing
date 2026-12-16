import test from 'node:test';
import assert from 'node:assert/strict';
import { CURATED_TEMPLATES } from '../core/index.js';
import { SqliteStorage } from './index.js';

test('SqliteStorage persists generation sessions and design selections', () => {
  const storage = new SqliteStorage(':memory:');

  storage.saveGenerationSession({
    id: 'gen_test_1',
    projectId: 'my-app',
    projectName: 'My App',
    projectDescription: 'Test description',
    applicationType: 'SaaS Dashboard',
    framework: 'React',
    themePreference: 'both',
    options: CURATED_TEMPLATES.slice(0, 10),
    selectedDesignId: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  const fetched = storage.getGenerationSession('gen_test_1');
  assert.ok(fetched);
  assert.equal(fetched.options.length, 10);

  const selected = storage.selectDesign('gen_test_1', CURATED_TEMPLATES[0].id);
  assert.ok(selected);
  assert.equal(selected.designId, CURATED_TEMPLATES[0].id);

  const projectDesign = storage.getSelectedDesignForProject('my-app');
  assert.ok(projectDesign);
  assert.equal(projectDesign.designId, CURATED_TEMPLATES[0].id);

  const stats = storage.getStats();
  assert.equal(stats.totalGenerations, 1);
  assert.equal(stats.totalSavedDesigns, 1);

  storage.close();
});
