import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#201915',
    background: '#f6efe3',
    backgroundElement: '#fff7ec',
    backgroundSelected: '#ecd7b5',
    textSecondary: '#6c6054',
    surface: '#fffaf3',
    surfaceMuted: '#efe2cf',
    border: '#dcc9ad',
    borderStrong: '#ba8f56',
    accent: '#8f4e32',
    accentSoft: '#e9c5a0',
    accentContrast: '#fff4e6',
    success: '#597241',
    danger: '#ab4b36',
    warning: '#bb7c30',
    shadow: 'rgba(60, 38, 18, 0.16)',
    navy: '#1c304a',
    gold: '#c99645',
  },
  dark: {
    text: '#f9f2e8',
    background: '#11151d',
    backgroundElement: '#1b2230',
    backgroundSelected: '#2c3850',
    textSecondary: '#b8b1a9',
    surface: '#18202d',
    surfaceMuted: '#222c3f',
    border: '#38465f',
    borderStrong: '#c7964c',
    accent: '#d57a57',
    accentSoft: '#3a2c27',
    accentContrast: '#fff5e8',
    success: '#8ea86f',
    danger: '#e58167',
    warning: '#d2a05d',
    shadow: 'rgba(0, 0, 0, 0.4)',
    navy: '#9bb8e0',
    gold: '#edc877',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'ui-rounded',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'sans-serif-medium',
    serif: 'serif',
    rounded: 'sans-serif',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-sans)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  two: 10,
  three: 16,
  four: 22,
  five: 30,
  pill: 999,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 1120;
