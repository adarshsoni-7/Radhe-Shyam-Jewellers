export type StudioLightingPreset = 'gallery-daylight' | 'atelier-warm';

export interface StudioLightingConfig {
  id: StudioLightingPreset;
  label: string;
  note: string;
  backgroundHex: number;
  keyColor: number;
  keyIntensity: number;
  keyPosition: [number, number, number];
  fillSkyColor: number;
  fillGroundColor: number;
  fillIntensity: number;
  rimColor: number;
  rimIntensity: number;
  rimPosition: [number, number, number];
  exposure: number;
}

export const STUDIO_LIGHTING_PRESETS: Record<StudioLightingPreset, StudioLightingConfig> = {
  'gallery-daylight': {
    id: 'gallery-daylight',
    label: 'Gallery Daylight',
    note: 'Balanced neutral studio softboxes showing accurate obsidian crystal depth and gold tone.',
    backgroundHex: 0xf6f2ea,
    keyColor: 0xfff8ee,
    keyIntensity: 2.35,
    keyPosition: [3.6, 4.8, 4.2],
    fillSkyColor: 0xeef3fa,
    fillGroundColor: 0xd9ccb8,
    fillIntensity: 0.85,
    rimColor: 0xf5e8d3,
    rimIntensity: 1.35,
    rimPosition: [-3.5, 2.8, -3.4],
    exposure: 1.08,
  },
  'atelier-warm': {
    id: 'atelier-warm',
    label: 'Warm Atelier Angle',
    note: 'Angled side illumination highlighting polished crystal bevel edges without altering true stone color.',
    backgroundHex: 0xf3ede2,
    keyColor: 0xffe8c8,
    keyIntensity: 2.55,
    keyPosition: [-3.8, 3.6, 3.9],
    fillSkyColor: 0xf0ece6,
    fillGroundColor: 0xcab89e,
    fillIntensity: 0.72,
    rimColor: 0xfff1dc,
    rimIntensity: 1.75,
    rimPosition: [3.8, 2.6, -2.8],
    exposure: 1.06,
  },
};

export const CRYSTAL_VIEWER_COPY = {
  eyebrow: '360° CRYSTAL EXPERIENCE',
  heading: 'Discover Every Reflection.',
  description:
    'Explore the depth, finish, and distinctive character of this crystal from every angle.',
} as const;
