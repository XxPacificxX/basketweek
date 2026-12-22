import { useColorScheme } from 'react-native';

export const COLORS = {
  light: {
    ground: '#ffffff',
    soft: '#fff3ea',
    ink: '#33180f',
    muted: '#77564a',
    line: '#f2dccd',
    edge: '#a07563',
    link: '#b0310b',
    leaf: '#2f6f4e',
    onLeaf: '#ffffff',
    header: '#ffbd8a',
    onHeader: '#33180f',
    onHeaderMuted: '#6b3a22',
    main: '#c2380f',
    onMain: '#ffffff',
    logo: '#c2380f',
  },
  dark: {
    ground: '#1c110c',
    soft: '#2b1b13',
    ink: '#fdeee3',
    muted: '#cfae9d',
    line: '#4a3226',
    edge: '#a07563',
    link: '#ffb07a',
    leaf: '#8ccfa5',
    onLeaf: '#1c110c',
    header: '#4a2212',
    onHeader: '#fff1e6',
    onHeaderMuted: '#f3c9ac',
    main: '#ffb07a',
    onMain: '#33180f',
    logo: '#ffbd8a',
  },
};

export type Colors = typeof COLORS.light;
export const useColors = (): Colors => COLORS[useColorScheme() === 'dark' ? 'dark' : 'light'];
