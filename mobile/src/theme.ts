import { useColorScheme } from 'react-native';

const shared = {
  beet: '#8a1246',
  onBeet: '#ffffff',
  onBeetMuted: '#ffdbe8',
  sun: '#ffd23f',
  onSun: '#2a0f1c',
  edge: '#94707f',
};

export const COLORS = {
  light: {
    ...shared,
    ground: '#ffffff',
    soft: '#fbf1f5',
    ink: '#2a0f1c',
    muted: '#6f5562',
    line: '#ead9e0',
    link: '#8a1246',
    leaf: '#2f7d32',
  },
  dark: {
    ...shared,
    ground: '#1b0f15',
    soft: '#291720',
    ink: '#f9eaf0',
    muted: '#c3a5b3',
    line: '#432734',
    link: '#ff9cc2',
    leaf: '#8fd18f',
  },
};

export type Colors = typeof COLORS.light;
export const useColors = (): Colors => COLORS[useColorScheme() === 'dark' ? 'dark' : 'light'];
