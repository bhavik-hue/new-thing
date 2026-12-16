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

export interface DesignSystem {
  id: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  bestFor: string[];
  navigationStyle: string;
  supportsDark: boolean;
  supportsLight: boolean;
  lightPalette: ColorPalette;
  darkPalette: ColorPalette;
  typography: {
    headingFont: string;
    bodyFont: string;
    monoFont: string;
    headingWeight: string;
  };
  geometry: {
    density: string;
    borderRadius: { sm: string; md: string; lg: string };
    borderWidth: string;
    shadowMd: string;
  };
  antiPatterns: string[];
}

export interface GenerationSession {
  id: string;
  projectId: string;
  projectName: string;
  projectDescription: string;
  applicationType: string;
  framework: string;
  themePreference: string;
  options: DesignSystem[];
  selectedDesignId: string | null;
  createdAt: string;
}

export interface SavedDesignRecord {
  id: string;
  projectId: string;
  generationId: string;
  designId: string;
  design: DesignSystem;
  framework: string;
  selectedAt: string;
}

export interface AgentConfigAdapter {
  agent: string;
  displayName: string;
  configPath: string;
  configFormat: string;
  configSnippet: string;
  rulesFile: string;
  rulesSnippet: string;
  setupSteps: string[];
}
