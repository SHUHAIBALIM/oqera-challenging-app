export type ChallengeUiTemplateId =
  | 'MINIMAL_LIGHT'
  | 'ROYAL_MAROON'
  | 'CHARCOAL_LIME'
  | 'OCEAN_INDIGO'
  | 'SAFFRON_SUNSET'
  | 'FOREST_BOTANICAL'
  | 'SLATE_MONO'
  | 'TEAL_CORAL';

export interface ChallengeUiTemplateSpec {
  readonly id: ChallengeUiTemplateId;
  readonly name: string;
  readonly previewAccent: string;
  readonly previewBg: string;
  readonly isDark: boolean;
  readonly cssVars: Record<string, string>;
}

export const CHALLENGE_UI_TEMPLATES: Record<ChallengeUiTemplateId, ChallengeUiTemplateSpec> = {
  MINIMAL_LIGHT: {
    id: 'MINIMAL_LIGHT',
    name: 'Minimalist White',
    previewAccent: '#16a34a',
    previewBg: '#f8fafc',
    isDark: false,
    cssVars: {
      '--backdrop': '#eef2f6',
      '--bg': '#f8fafc',
      '--surface': '#ffffff',
      '--surface-elevated': '#f1f5f9',
      '--border': '#e2e8f0',
      '--border-strong': '#cbd5e1',
      '--text': '#0f172a',
      '--text-muted': '#64748b',
      '--lime': '#16a34a',
      '--lime-strong': '#15803d',
      '--lime-soft': '#dcfce7',
      '--gold': '#d97706',
      '--gold-soft': '#fef3c7',
    },
  },
  ROYAL_MAROON: {
    id: 'ROYAL_MAROON',
    name: 'Royal Maroon & Gold',
    previewAccent: '#881337',
    previewBg: '#fdfaf5',
    isDark: false,
    cssVars: {
      '--backdrop': '#f5efe6',
      '--bg': '#fdfaf5',
      '--surface': '#ffffff',
      '--surface-elevated': '#f7f1e7',
      '--border': '#e7dccb',
      '--border-strong': '#d4c3aa',
      '--text': '#1c1917',
      '--text-muted': '#6b5e54',
      '--lime': '#881337',
      '--lime-strong': '#6b0f2b',
      '--lime-soft': '#ffe4e6',
      '--gold': '#d97706',
      '--gold-soft': '#fef3c7',
    },
  },
  CHARCOAL_LIME: {
    id: 'CHARCOAL_LIME',
    name: 'Charcoal & Lime',
    previewAccent: '#a3e635',
    previewBg: '#0b0f0e',
    isDark: true,
    cssVars: {
      '--backdrop': '#060807',
      '--bg': '#0b0f0e',
      '--surface': '#131817',
      '--surface-elevated': '#1b2220',
      '--border': 'rgba(255,255,255,0.09)',
      '--border-strong': 'rgba(255,255,255,0.18)',
      '--text': '#f8fafc',
      '--text-muted': '#94a3b8',
      '--lime': '#84cc16',
      '--lime-strong': '#65a30d',
      '--lime-soft': 'rgba(163,230,53,0.14)',
      '--gold': '#facc15',
      '--gold-soft': 'rgba(250,204,21,0.14)',
    },
  },
  OCEAN_INDIGO: {
    id: 'OCEAN_INDIGO',
    name: 'Ocean Indigo',
    previewAccent: '#4f46e5',
    previewBg: '#f8faff',
    isDark: false,
    cssVars: {
      '--backdrop': '#eef2ff',
      '--bg': '#f8faff',
      '--surface': '#ffffff',
      '--surface-elevated': '#eef2ff',
      '--border': '#e0e7ff',
      '--border-strong': '#c7d2fe',
      '--text': '#0f172a',
      '--text-muted': '#64748b',
      '--lime': '#4f46e5',
      '--lime-strong': '#4338ca',
      '--lime-soft': '#e0e7ff',
      '--gold': '#0284c7',
      '--gold-soft': '#e0f2fe',
    },
  },
  SAFFRON_SUNSET: {
    id: 'SAFFRON_SUNSET',
    name: 'Saffron Sunset',
    previewAccent: '#ea580c',
    previewBg: '#fffbf5',
    isDark: false,
    cssVars: {
      '--backdrop': '#ffedd5',
      '--bg': '#fffbf5',
      '--surface': '#ffffff',
      '--surface-elevated': '#fff7ed',
      '--border': '#fed7aa',
      '--border-strong': '#fdba74',
      '--text': '#1c1917',
      '--text-muted': '#78716c',
      '--lime': '#ea580c',
      '--lime-strong': '#c2410c',
      '--lime-soft': '#ffedd5',
      '--gold': '#d97706',
      '--gold-soft': '#fef3c7',
    },
  },
  FOREST_BOTANICAL: {
    id: 'FOREST_BOTANICAL',
    name: 'Forest Botanical',
    previewAccent: '#14532d',
    previewBg: '#f3faf5',
    isDark: false,
    cssVars: {
      '--backdrop': '#e6f4ea',
      '--bg': '#f3faf5',
      '--surface': '#ffffff',
      '--surface-elevated': '#ecfdf5',
      '--border': '#d1fae5',
      '--border-strong': '#a7f3d0',
      '--text': '#064e3b',
      '--text-muted': '#4b5563',
      '--lime': '#15803d',
      '--lime-strong': '#14532d',
      '--lime-soft': '#dcfce7',
      '--gold': '#ca8a04',
      '--gold-soft': '#fef9c3',
    },
  },
  SLATE_MONO: {
    id: 'SLATE_MONO',
    name: 'Editorial Mono',
    previewAccent: '#18181b',
    previewBg: '#fafafa',
    isDark: false,
    cssVars: {
      '--backdrop': '#f4f4f5',
      '--bg': '#fafafa',
      '--surface': '#ffffff',
      '--surface-elevated': '#f4f4f5',
      '--border': '#e4e4e7',
      '--border-strong': '#d4d4d8',
      '--text': '#09090b',
      '--text-muted': '#71717a',
      '--lime': '#18181b',
      '--lime-strong': '#09090b',
      '--lime-soft': '#f4f4f5',
      '--gold': '#52525b',
      '--gold-soft': '#e4e4e7',
    },
  },
  TEAL_CORAL: {
    id: 'TEAL_CORAL',
    name: 'Coastal Teal',
    previewAccent: '#0d9488',
    previewBg: '#f7fefe',
    isDark: false,
    cssVars: {
      '--backdrop': '#e6fffa',
      '--bg': '#f7fefe',
      '--surface': '#ffffff',
      '--surface-elevated': '#f0fdfa',
      '--border': '#ccfbf1',
      '--border-strong': '#99f6e4',
      '--text': '#0f172a',
      '--text-muted': '#64748b',
      '--lime': '#0d9488',
      '--lime-strong': '#0f766e',
      '--lime-soft': '#ccfbf1',
      '--gold': '#f43f5e',
      '--gold-soft': '#ffe4e6',
    },
  },
};

export const CHALLENGE_UI_TEMPLATE_LIST: ChallengeUiTemplateSpec[] = Object.values(
  CHALLENGE_UI_TEMPLATES
);
