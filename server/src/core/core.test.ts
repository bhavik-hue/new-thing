import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURATED_TEMPLATES,
  generateDesignMarkdown,
  generateDesignOptions,
  generateDesignSystemCss,
  generateDesignTokensJson,
  getAgentAdapters,
  validateImplementation,
} from './index.js';

test('CURATED_TEMPLATES has at least 10 distinct templates', () => {
  assert.ok(CURATED_TEMPLATES.length >= 10);
  const ids = new Set(CURATED_TEMPLATES.map((t) => t.id));
  assert.equal(ids.size, CURATED_TEMPLATES.length);
});

test('generateDesignOptions returns requested number of options (10-20)', () => {
  const opts10 = generateDesignOptions({
    projectName: 'Test App',
    projectDescription: 'A developer dashboard',
    applicationType: 'SaaS Dashboard',
    framework: 'React',
    themePreference: 'both',
    numberOfOptions: 10,
  });
  assert.equal(opts10.length, 10);

  const opts15 = generateDesignOptions({
    projectName: 'Test App',
    projectDescription: 'A developer dashboard',
    applicationType: 'SaaS Dashboard',
    framework: 'React',
    themePreference: 'both',
    numberOfOptions: 15,
  });
  assert.equal(opts15.length, 15);
});

test('generators produce valid tokens JSON, CSS, and DESIGN.md', () => {
  const design = CURATED_TEMPLATES[0];
  const tokens = JSON.parse(generateDesignTokensJson(design));
  assert.equal(tokens.id, design.id);

  const css = generateDesignSystemCss(design);
  assert.ok(css.includes('--bg:'));
  assert.ok(css.includes('--accent:'));

  const md = generateDesignMarkdown(design, 'Next.js');
  assert.ok(md.includes(`# DESIGN.md — ${design.name}`));
  assert.ok(md.includes('Next.js'));
});

test('validateImplementation detects forbidden rounded corners on Swiss Minimalism', () => {
  const swiss = CURATED_TEMPLATES.find((t) => t.id === 'swiss-minimalism')!;
  const res = validateImplementation(swiss, '<div className="rounded-lg">Hello</div>');
  assert.equal(res.passed, false);
  assert.ok(res.issues.some((i) => i.rule === 'strict-border-radius'));
});

test('getAgentAdapters returns configs for Claude Code, Cursor, Codex, and Antigravity', () => {
  const adapters = getAgentAdapters();
  const names = adapters.map((a) => a.agent);
  assert.deepEqual(names, ['claude-code', 'cursor', 'codex', 'antigravity']);
});
