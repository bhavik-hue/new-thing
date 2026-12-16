import { CURATED_TEMPLATES } from './templates/index.js';
import { DesignSystem, GenerationRequest } from './types.js';

/**
 * Generates 10-20 distinct design options tailored to the project request.
 * Ranks curated templates by relevance to applicationType & themePreference,
 * and synthesizes distinct structural/palette variants if more than 10 are requested.
 */
export function generateDesignOptions(request: GenerationRequest): DesignSystem[] {
  const count = Math.min(20, Math.max(1, request.numberOfOptions || 10));

  const scored = CURATED_TEMPLATES.map((tpl) => {
    let score = 0;
    if (tpl.bestFor.includes(request.applicationType)) score += 3;
    if (request.themePreference === 'dark' && tpl.supportsDark) score += 2;
    if (request.themePreference === 'light' && tpl.supportsLight) score += 2;
    if (request.themePreference === 'both' && tpl.supportsDark && tpl.supportsLight) score += 2;

    const prefs = [
      ...(request.designPreferences || []),
      ...(request.inspirationReferences || []),
    ]
      .join(' ')
      .toLowerCase();

    if (prefs) {
      if (tpl.name.toLowerCase().includes(prefs) || tpl.tagline.toLowerCase().includes(prefs)) {
        score += 2;
      }
      if ((prefs.includes('uber') || prefs.includes('apple')) && tpl.id === 'modern-monochrome') score += 4;
      if ((prefs.includes('tailwind') || prefs.includes('vercel')) && tpl.id === 'minimal-saas') score += 4;
      if (prefs.includes('linear') && tpl.id === 'premium-dark') score += 4;
      if ((prefs.includes('amazon') || prefs.includes('enterprise')) && tpl.id === 'enterprise-professional') score += 4;
      if (prefs.includes('stripe') && tpl.id === 'modern-fintech') score += 4;
      if (prefs.includes('notion') && tpl.id === 'editorial-design') score += 4;
    }
    return { tpl, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const baseResults = scored.map((s) => s.tpl);

  if (count <= baseResults.length) {
    return baseResults.slice(0, count);
  }

  // Synthesize additional distinct variants (e.g., inverted mode or density shift)
  const extras: DesignSystem[] = [];
  const variantAccents = [
    { suffix: 'Cobalt', accent: '#2563EB', darkAccent: '#60A5FA' },
    { suffix: 'Crimson', accent: '#DC2626', darkAccent: '#F87171' },
    { suffix: 'Amber', accent: '#D97706', darkAccent: '#FBBF24' },
    { suffix: 'Violet', accent: '#7C3AED', darkAccent: '#A78BFA' },
    { suffix: 'Teal', accent: '#0D9488', darkAccent: '#2DD4BF' },
    { suffix: 'Slate', accent: '#334155', darkAccent: '#94A3B8' },
    { suffix: 'Rose', accent: '#E11D48', darkAccent: '#FB7185' },
    { suffix: 'Emerald', accent: '#059669', darkAccent: '#34D399' },
    { suffix: 'Indigo', accent: '#4F46E5', darkAccent: '#818CF8' },
    { suffix: 'Copper', accent: '#B45309', darkAccent: '#F59E0B' },
  ];

  let idx = 0;
  while (baseResults.length + extras.length < count && idx < variantAccents.length) {
    const base = baseResults[idx % baseResults.length];
    const v = variantAccents[idx];
    extras.push({
      ...base,
      id: `${base.id}-${v.suffix.toLowerCase()}`,
      name: `${base.name} (${v.suffix})`,
      tagline: `${base.tagline} — ${v.suffix} accent edition`,
      lightPalette: { ...base.lightPalette, accent: v.accent },
      darkPalette: { ...base.darkPalette, accent: v.darkAccent },
    });
    idx++;
  }

  return [...baseResults, ...extras].slice(0, count);
}
