import { DesignSystem, FrameworkType } from './types.js';

export function generateDesignTokensJson(design: DesignSystem): string {
  const tokens = {
    $schema: 'https://tr.designtokens.org/format/',
    name: design.name,
    id: design.id,
    category: design.category,
    colors: {
      light: design.lightPalette,
      dark: design.darkPalette,
    },
    typography: design.typography,
    geometry: design.geometry,
    navigationStyle: design.navigationStyle,
  };
  return JSON.stringify(tokens, null, 2);
}

export function generateDesignSystemCss(design: DesignSystem): string {
  const l = design.lightPalette;
  const d = design.darkPalette;
  const g = design.geometry;
  const t = design.typography;

  const fontImport = t.googleFontsUrl ? `@import url('${t.googleFontsUrl}');\n\n` : '';

  return `${fontImport}:root {
  --bg: ${l.background};
  --surface: ${l.surface};
  --surface-elevated: ${l.surfaceElevated};
  --text-primary: ${l.textPrimary};
  --text-secondary: ${l.textSecondary};
  --text-muted: ${l.textMuted};
  --accent: ${l.accent};
  --accent-foreground: ${l.accentForeground};
  --border: ${l.border};
  --success: ${l.success};
  --warning: ${l.warning};
  --danger: ${l.danger};

  --font-heading: ${t.headingFont};
  --font-body: ${t.bodyFont};
  --font-mono: ${t.monoFont};

  --radius-sm: ${g.borderRadius.sm};
  --radius-md: ${g.borderRadius.md};
  --radius-lg: ${g.borderRadius.lg};
  --border-width: ${g.borderWidth};
  --shadow-sm: ${g.shadowSm};
  --shadow-md: ${g.shadowMd};
}

[data-theme="dark"], .dark {
  --bg: ${d.background};
  --surface: ${d.surface};
  --surface-elevated: ${d.surfaceElevated};
  --text-primary: ${d.textPrimary};
  --text-secondary: ${d.textSecondary};
  --text-muted: ${d.textMuted};
  --accent: ${d.accent};
  --accent-foreground: ${d.accentForeground};
  --border: ${d.border};
  --success: ${d.success};
  --warning: ${d.warning};
  --danger: ${d.danger};
}

body {
  background-color: var(--bg);
  color: var(--text-primary);
  font-family: var(--font-body);
  -webkit-font-smoothing: antialiased;
}

h1, h2, h3, h4 {
  font-family: var(--font-heading);
  font-weight: ${t.headingWeight};
  letter-spacing: ${t.letterSpacingHeading};
}

code, pre, .font-mono {
  font-family: var(--font-mono);
}
`;
}

export function generateDesignMarkdown(design: DesignSystem, framework: FrameworkType): string {
  return `# DESIGN.md — ${design.name}

> ${design.tagline}

## 1. Design Philosophy
${design.description}

- **Category:** ${design.category}
- **Target Framework:** ${framework}
- **Navigation Style:** \`${design.navigationStyle}\`
- **Density:** \`${design.geometry.density}\`

## 2. Color Tokens
| Token | Light | Dark |
| --- | --- | --- |
| Background | \`${design.lightPalette.background}\` | \`${design.darkPalette.background}\` |
| Surface | \`${design.lightPalette.surface}\` | \`${design.darkPalette.surface}\` |
| Text Primary | \`${design.lightPalette.textPrimary}\` | \`${design.darkPalette.textPrimary}\` |
| Accent | \`${design.lightPalette.accent}\` | \`${design.darkPalette.accent}\` |
| Border | \`${design.lightPalette.border}\` | \`${design.darkPalette.border}\` |

## 3. Typography
- **Heading Font:** \`${design.typography.headingFont}\` (weight ${design.typography.headingWeight})
- **Body Font:** \`${design.typography.bodyFont}\`
- **Mono Font:** \`${design.typography.monoFont}\`

## 4. Layout & Component Rules
${design.layoutGuidelines.map((g) => `- ${g}`).join('\n')}

- **Buttons:** ${design.componentRules.buttons}
- **Cards:** ${design.componentRules.cards}
- **Inputs:** ${design.componentRules.inputs}
- **Tables:** ${design.componentRules.tables}
- **Navigation:** ${design.componentRules.navigation}

## 5. Anti-Patterns (STRICTLY AVOID)
${design.antiPatterns.map((a) => `- ❌ ${a}`).join('\n')}
`;
}
