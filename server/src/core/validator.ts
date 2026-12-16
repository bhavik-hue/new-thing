import { DesignSystem, ValidationIssue, ValidationResult } from './types.js';

/**
 * Static/heuristic UI implementation validator.
 * Checks submitted CSS/HTML/JSX snippets against the selected design system's
 * anti-patterns and token usage. Visual screenshot comparison via Playwright
 * is marked as future work.
 */
export function validateImplementation(
  design: DesignSystem,
  implementationCode: string
): ValidationResult {
  const issues: ValidationIssue[] = [];
  const lower = implementationCode.toLowerCase();

  // Check for generic AI purple/blue gradients if not part of design
  if (lower.includes('linear-gradient') && design.antiPatterns.some((a) => a.toLowerCase().includes('gradient'))) {
    issues.push({
      rule: 'no-forbidden-gradients',
      severity: 'warning',
      message: 'Detected `linear-gradient` in implementation, but the selected design forbids gradients.',
      suggestion: `Use flat surface colors (${design.lightPalette.surface}) and 1px borders (${design.lightPalette.border}).`,
    });
  }

  // Check for rounded corners in Swiss Minimalism (0px radius)
  if (
    design.geometry.borderRadius.md === '0px' &&
    (lower.includes('rounded-lg') || lower.includes('rounded-xl') || lower.includes('border-radius: 8px'))
  ) {
    issues.push({
      rule: 'strict-border-radius',
      severity: 'error',
      message: `Detected rounded corners, but ${design.name} requires 0px sharp corners.`,
      suggestion: 'Replace rounded classes with `rounded-none` / `border-radius: 0px`.',
    });
  }

  // Check if CSS custom properties or accent color are referenced
  const usesTokens =
    lower.includes('var(--') ||
    lower.includes(design.lightPalette.accent.toLowerCase()) ||
    lower.includes(design.darkPalette.accent.toLowerCase());

  if (!usesTokens && implementationCode.trim().length > 0) {
    issues.push({
      rule: 'design-token-adoption',
      severity: 'info',
      message: 'No CSS custom properties (`var(--...)`) or exact theme accent hex codes detected.',
      suggestion: 'Import `design-system.css` and reference `var(--bg)`, `var(--surface)`, `var(--accent)`, and `var(--border)`.',
    });
  }

  const hasErrors = issues.some((i) => i.severity === 'error');

  return {
    supportedChecks: [
      'Anti-pattern gradient detection',
      'Border-radius geometry compliance',
      'Design token / CSS variable adoption check',
    ],
    futureChecks: [
      'Playwright headless screenshot capture & visual diffing',
      'Computed font-family & WCAG contrast ratio audit',
    ],
    passed: !hasErrors,
    issues,
    summary:
      issues.length === 0
        ? `Implementation aligns with ${design.name} static rules.`
        : `Found ${issues.length} static deviation(s) from ${design.name}.`,
  };
}
