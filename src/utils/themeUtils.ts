import { LocalizedText, ThemeSettings } from '../types/figure';

export interface VocaloidPreset {
  id: string;
  label: LocalizedText;
  hex: string;
  secondaryHex?: string;
}

export const VOCALOID_THEME_PRESETS: VocaloidPreset[] = [
  {
    id: 'miku',
    label: { ko: '하츠네 미쿠', en: 'Hatsune Miku' },
    hex: '#39C5BB',
  },
  {
    id: 'rin-len',
    label: { ko: '카가미네 린·렌', en: 'Kagamine Rin & Len' },
    hex: '#FFA500',
    secondaryHex: '#FFE211',
  },
  {
    id: 'luka',
    label: { ko: '메구리네 루카', en: 'Megurine Luka' },
    hex: '#F898B8',
  },
  {
    id: 'kaito',
    label: { ko: 'KAITO', en: 'KAITO' },
    hex: '#3366CC',
  },
  {
    id: 'meiko',
    label: { ko: 'MEIKO', en: 'MEIKO' },
    hex: '#D80000',
  },
];

export const DEFAULT_THEME_SETTINGS: ThemeSettings = {
  mode: 'light',
  accentColor: '#39C5BB',
  presetId: 'miku',
};

export const THEME_STORAGE_KEY = 'vocaloid_archive_theme_v1';

function normalizeHex(hex: string): string {
  const clean = hex.trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(clean)) return clean.toUpperCase();
  if (/^#[0-9A-Fa-f]{3}$/.test(clean)) {
    const r = clean[1];
    const g = clean[2];
    const b = clean[3];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return '#39C5BB';
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const normalized = normalizeHex(hex);
  const num = parseInt(normalized.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((c) => c.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbToHsl(r: number, g: number, b: number): {
  h: number;
  s: number;
  l: number;
} {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return { h, s, l };
}

function hslToRgb(h: number, s: number, l: number): {
  r: number;
  g: number;
  b: number;
} {
  if (s === 0) {
    const val = l * 255;
    return { r: val, g: val, b: val };
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return {
    r: hue2rgb(p, q, h + 1 / 3) * 255,
    g: hue2rgb(p, q, h) * 255,
    b: hue2rgb(p, q, h - 1 / 3) * 255,
  };
}

function getRelativeLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const srgb = c / 255;
    return srgb <= 0.03928
      ? srgb / 12.92
      : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function getContrastRatio(hexA: string, hexB: string): number {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const lumA = getRelativeLuminance(a.r, a.g, a.b);
  const lumB = getRelativeLuminance(b.r, b.g, b.b);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

export function getReadableForeground(bgHex: string): string {
  const darkInk = '#141416';
  const whiteInk = '#FFFFFF';
  return getContrastRatio(bgHex, darkInk) >= getContrastRatio(bgHex, whiteInk)
    ? darkInk
    : whiteInk;
}

export function getReadableAccentText(hex: string, isDark: boolean): string {
  const normalized = normalizeHex(hex);
  const surface = isDark ? '#14161A' : '#FFFFFF';
  if (getContrastRatio(normalized, surface) >= 4.5) {
    return normalized;
  }

  const { r, g, b } = hexToRgb(normalized);
  const hsl = rgbToHsl(r, g, b);
  let low = isDark ? hsl.l : 0.05;
  let high = isDark ? 0.96 : hsl.l;
  let best = normalized;

  for (let i = 0; i < 16; i += 1) {
    const mid = (low + high) / 2;
    const candidateRgb = hslToRgb(hsl.h, Math.min(1, hsl.s * 1.05), mid);
    const candidateHex = rgbToHex(
      candidateRgb.r,
      candidateRgb.g,
      candidateRgb.b
    );
    const passes = getContrastRatio(candidateHex, surface) >= 4.7;
    if (isDark) {
      if (passes) {
        best = candidateHex;
        high = mid;
      } else {
        low = mid;
      }
    } else {
      if (passes) {
        best = candidateHex;
        low = mid;
      } else {
        high = mid;
      }
    }
  }

  return best;
}

export function getAccentHover(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  const hsl = rgbToHsl(r, g, b);
  const nextL = hsl.l > 0.45 ? Math.max(0.15, hsl.l - 0.08) : Math.min(0.85, hsl.l + 0.08);
  const rgb = hslToRgb(hsl.h, hsl.s, nextL);
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

export function applyThemeToDocument(settings: ThemeSettings): void {
  const root = document.documentElement;
  const isDark = settings.mode === 'dark';

  if (isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  const hex = normalizeHex(settings.accentColor);
  const { r, g, b } = hexToRgb(hex);
  const fg = getReadableForeground(hex);
  const hover = getAccentHover(hex);
  const readableText = getReadableAccentText(hex, isDark);

  root.style.setProperty('--accent', hex);
  root.style.setProperty('--accent-hover', hover);
  root.style.setProperty('--accent-fg', fg);
  root.style.setProperty('--accent-text', readableText);
  root.style.setProperty(
    '--accent-soft',
    `rgba(${r}, ${g}, ${b}, ${isDark ? 0.18 : 0.14})`
  );
  root.style.setProperty(
    '--accent-border',
    `rgba(${r}, ${g}, ${b}, ${isDark ? 0.48 : 0.42})`
  );
}

export function loadStoredTheme(): ThemeSettings {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return DEFAULT_THEME_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<ThemeSettings>;
    return {
      mode: parsed.mode === 'dark' ? 'dark' : 'light',
      accentColor: parsed.accentColor
        ? normalizeHex(parsed.accentColor)
        : DEFAULT_THEME_SETTINGS.accentColor,
      presetId:
        typeof parsed.presetId === 'string' || parsed.presetId === null
          ? parsed.presetId
          : DEFAULT_THEME_SETTINGS.presetId,
    };
  } catch {
    return DEFAULT_THEME_SETTINGS;
  }
}
