import type { Theme, ThemeName } from '@/types';

export const THEMES: Record<ThemeName, Theme> = {
  meadow: {
    sky: 0x7dc4e8,
    hillFar: 0x9fd39a,
    hillNear: 0x6fb56a,
    cloud: 0xf6fbff,
    accent: 0x3f8f4a,
  },
  cave: {
    sky: 0x191a2b,
    hillFar: 0x2b2d46,
    hillNear: 0x3a3d5c,
    cloud: 0x4b4e73,
    accent: 0x8f7bd8,
  },
  dusk: {
    sky: 0x3b2b57,
    hillFar: 0x5b3f74,
    hillNear: 0x7c4f7e,
    cloud: 0xf0b8a8,
    accent: 0xe38f5c,
  },
  cyber: {
    sky: 0x0b1024,
    hillFar: 0x162247,
    hillNear: 0x1f3566,
    cloud: 0x2f5f98,
    accent: 0x3bf0e4,
  },
  volcano: {
    sky: 0x240c14,
    hillFar: 0x451520,
    hillNear: 0x691e28,
    cloud: 0xb84335,
    accent: 0xff7b3b,
  },
};

export function resolveTheme(name?: string): Theme {
  if (name && name in THEMES) return THEMES[name as ThemeName];
  return THEMES.meadow;
}