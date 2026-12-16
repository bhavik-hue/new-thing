export type ApplicationType =
  | 'SaaS Dashboard'
  | 'Admin Panel'
  | 'Landing Page'
  | 'E-commerce'
  | 'CRM'
  | 'Project Management'
  | 'Developer Tool'
  | 'Analytics Dashboard'
  | 'Portfolio'
  | 'Custom Application';

export type FrameworkType =
  | 'React'
  | 'Next.js'
  | 'Vue'
  | 'Angular'
  | 'Svelte'
  | 'HTML/CSS';

export type ThemePreference = 'light' | 'dark' | 'both';

export type NavigationStyle =
  | 'sidebar-compact'
  | 'sidebar-classic'
  | 'top-bar-minimal'
  | 'top-bar-centered'
  | 'command-rail';

export interface ColorPalette {
  background: string;
  surface: string;
  surfaceElevated: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentForeground: string;
  border: string;
  success: string;
  warning: string;
  danger: string;
}

export interface TypographySpec {
  headingFont: string;
  bodyFont: string;
  monoFont: string;
  googleFontsUrl?: string;
  scale: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    '2xl': string;
    '3xl': string;
  };
  headingWeight: string;
  bodyWeight: string;
  letterSpacingHeading: string;
}

export interface SpacingAndGeometry {
  density: 'compact' | 'balanced' | 'airy';
  borderRadius: {
    sm: string;
    md: string;
    lg: string;
    full: string;
  };
  borderWidth: string;
  shadowStyle: 'none' | 'subtle' | 'crisp-offset' | 'soft-diffuse';
  shadowSm: string;
  shadowMd: string;
  containerMaxWidth: string;
}

export interface DesignSystem {
  id: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  bestFor: ApplicationType[];
  navigationStyle: NavigationStyle;
  supportsDark: boolean;
  supportsLight: boolean;
  lightPalette: ColorPalette;
  darkPalette: ColorPalette;
  typography: TypographySpec;
  geometry: SpacingAndGeometry;
  layoutGuidelines: string[];
  componentRules: {
    buttons: string;
    cards: string;
    inputs: string;
    tables: string;
    navigation: string;
  };
  antiPatterns: string[];
  isCustom?: boolean;
}

export interface GenerationRequest {
  projectName: string;
  projectDescription: string;
  applicationType: ApplicationType;
  targetAudience?: string;
  framework: FrameworkType;
  themePreference: ThemePreference;
  designPreferences?: string[];
  inspirationReferences?: string[];
  additionalInstructions?: string;
  numberOfOptions: number;
}

export interface GenerationSession {
  id: string;
  projectId: string;
  projectName: string;
  projectDescription: string;
  applicationType: ApplicationType;
  framework: FrameworkType;
  themePreference: ThemePreference;
  options: DesignSystem[];
  selectedDesignId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SavedDesignRecord {
  id: string;
  projectId: string;
  generationId: string;
  designId: string;
  design: DesignSystem;
  framework: FrameworkType;
  selectedAt: string;
}

export interface ActivityRecord {
  id: string;
  type: 'generation' | 'selection' | 'export' | 'validation';
  message: string;
  projectId?: string;
  createdAt: string;
}

export interface ValidationIssue {
  rule: string;
  severity: 'error' | 'warning' | 'info';
  message: string;
  suggestion: string;
}

export interface ValidationResult {
  supportedChecks: string[];
  futureChecks: string[];
  passed: boolean;
  issues: ValidationIssue[];
  summary: string;
}

export interface AgentConfigAdapter {
  agent: 'claude-code' | 'cursor' | 'codex' | 'antigravity';
  displayName: string;
  configPath: string;
  configFormat: 'json' | 'toml' | 'cli';
  configSnippet: string;
  rulesFile: string;
  rulesSnippet: string;
  setupSteps: string[];
}
