export type ThemeId = 'obsidian' | 'emerald' | 'amber';
export type OrigamiModelId = 'silhouette' | 'crane' | 'lotus' | 'butterfly';

export interface OrigamiStageInfo {
  stage: number;
  name: string;
  foldType: string;
}

export interface OrigamiModelConfig {
  id: OrigamiModelId;
  name: string;
  stages: OrigamiStageInfo[];
}

export interface OrigamiThemeConfig {
  id: ThemeId;
  indexLabel: string;
  label: string;
  /** Background radial/linear stops */
  bgDeep: string;
  bgMid: string;
  bgLight: string;
  /** Volumetric light ray color */
  rayColor: string;
  rayOpacity: number;
  /** Paper material colors */
  paperBase: string;
  paperInner: string;
  paperSheen: string;
  paperTranslucency: string;
  creaseColor: string;
  /** Typography & UI colors */
  titleGradient: string;
  textPrimary: string;
  textMuted: string;
  borderSubtle: string;
  accentGlow: string;
  /** 3D Light colors */
  keyLightColor: string;
  fillLightColor: string;
  rimLightColor: string;
}

export const ORIGAMI_MODELS: Record<OrigamiModelId, OrigamiModelConfig> = {
  silhouette: {
    id: 'silhouette',
    name: 'THE SILHOUETTE',
    stages: [
      { stage: 1, name: 'Washi Sheet', foldType: 'Planar Base' },
      { stage: 2, name: 'Skirt Pleats', foldType: 'Diagonal Sweeps' },
      { stage: 3, name: 'Sleeve Tuck', foldType: 'Arm & Elbow' },
      { stage: 4, name: 'Brim & Lapel', foldType: 'Collar Fold' },
      { stage: 5, name: 'Layered Coat', foldType: 'Deep Creasing' },
      { stage: 6, name: 'Inner Peace', foldType: 'Poised Figure' },
    ],
  },
  crane: {
    id: 'crane',
    name: 'ORIZURU CRANE',
    stages: [
      { stage: 1, name: 'Washi Sheet', foldType: 'Unfolded Square' },
      { stage: 2, name: 'Diagonal Valley', foldType: 'Triangle Fold' },
      { stage: 3, name: 'Preliminary Base', foldType: 'Square Collapse' },
      { stage: 4, name: 'Bird Base', foldType: 'Petal Fold' },
      { stage: 5, name: 'Neck & Tail', foldType: 'Reverse Folds' },
      { stage: 6, name: 'Orizuru Poised', foldType: 'Head & Wing Spread' },
    ],
  },
  lotus: {
    id: 'lotus',
    name: 'SACRED LOTUS',
    stages: [
      { stage: 1, name: 'Jade Washi', foldType: 'Unfolded Square' },
      { stage: 2, name: 'First Blintz', foldType: 'Four-Corner Fold' },
      { stage: 3, name: 'Second Blintz', foldType: 'Layered Center' },
      { stage: 4, name: 'Base Inversion', foldType: 'Crown Tuck' },
      { stage: 5, name: 'Outer Unfurl', foldType: 'Petal Curl' },
      { stage: 6, name: 'Lotus Bloom', foldType: 'Full Blossom' },
    ],
  },
  butterfly: {
    id: 'butterfly',
    name: 'GOLDEN BUTTERFLY',
    stages: [
      { stage: 1, name: 'Amber Washi', foldType: 'Unfolded Square' },
      { stage: 2, name: 'Center Valley', foldType: 'Rectangle Fold' },
      { stage: 3, name: 'Waterbomb Base', foldType: 'Triangle Collapse' },
      { stage: 4, name: 'Forewing Pleats', foldType: 'Wing Fold' },
      { stage: 5, name: 'Spine & Lift', foldType: 'Abdomen Crease' },
      { stage: 6, name: 'Papilio Flight', foldType: 'Wing Spread' },
    ],
  },
};

export const MODEL_ORDER: OrigamiModelId[] = [
  'silhouette',
  'crane',
  'lotus',
  'butterfly',
];

export const ORIGAMI_THEMES: Record<ThemeId, OrigamiThemeConfig> = {
  obsidian: {
    id: 'obsidian',
    indexLabel: '01',
    label: 'OBSIDIAN',
    bgDeep: '#070a0d',
    bgMid: '#1d252c',
    bgLight: '#7b8a96',
    rayColor: '#e2eaf2',
    rayOpacity: 0.22,
    paperBase: '#a8b2bc',
    paperInner: '#6b747e',
    paperSheen: '#eef4fa',
    paperTranslucency: '#d8e4f0',
    creaseColor: '#252c33',
    titleGradient: 'linear-gradient(125deg, #ffffff 0%, #c6cfd8 48%, #737e8a 100%)',
    textPrimary: '#e8edf2',
    textMuted: '#8a949e',
    borderSubtle: 'rgba(232, 237, 242, 0.22)',
    accentGlow: 'rgba(220, 232, 245, 0.35)',
    keyLightColor: '#f4f8fc',
    fillLightColor: '#485666',
    rimLightColor: '#ffffff',
  },
  emerald: {
    id: 'emerald',
    indexLabel: '02',
    label: 'EMERALD',
    bgDeep: '#061a11',
    bgMid: '#113c28',
    bgLight: '#4ba376',
    rayColor: '#9cf5c8',
    rayOpacity: 0.24,
    paperBase: '#3d7c5b',
    paperInner: '#1e4a34',
    paperSheen: '#9effcc',
    paperTranslucency: '#72f0ae',
    creaseColor: '#0c291b',
    titleGradient: 'linear-gradient(125deg, #dcffed 0%, #58b987 48%, #216342 100%)',
    textPrimary: '#d8f5e6',
    textMuted: '#6fa88c',
    borderSubtle: 'rgba(180, 245, 210, 0.22)',
    accentGlow: 'rgba(110, 240, 175, 0.35)',
    keyLightColor: '#c8ffe2',
    fillLightColor: '#194d34',
    rimLightColor: '#9effce',
  },
  amber: {
    id: 'amber',
    indexLabel: '03',
    label: 'AMBER',
    bgDeep: '#1c140b',
    bgMid: '#593e1e',
    bgLight: '#dfb06a',
    rayColor: '#ffd996',
    rayOpacity: 0.26,
    paperBase: '#bc8848',
    paperInner: '#6e471c',
    paperSheen: '#ffe0a3',
    paperTranslucency: '#ffb84d',
    creaseColor: '#38220b',
    titleGradient: 'linear-gradient(125deg, #fff2d4 0%, #dfb06c 48%, #8c5e25 100%)',
    textPrimary: '#f7ead0',
    textMuted: '#b3956c',
    borderSubtle: 'rgba(247, 234, 208, 0.24)',
    accentGlow: 'rgba(255, 200, 110, 0.38)',
    keyLightColor: '#ffe7bd',
    fillLightColor: '#5c3c19',
    rimLightColor: '#ffd480',
  },
};

export const THEME_ORDER: ThemeId[] = ['obsidian', 'emerald', 'amber'];
