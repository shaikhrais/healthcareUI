import { DefaultTheme } from 'react-native-paper';

export const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#00C1CA', // Jane.app cyan
    secondary: '#00a8b0', // Dark cyan
    accent: '#667eea', // Purple accent
    background: '#f5f5f5',
    surface: '#ffffff',
    error: '#dc3545',
    success: '#28a745',
    text: '#333333',
    disabled: '#999999',
    placeholder: '#999999',
  },
  roundness: 4, // Jane uses less rounded corners
};

export const gradientColors = ['#00C1CA', '#00a8b0'];

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const typography = {
  h1: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  h2: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  h3: {
    fontSize: 20,
    fontWeight: '600',
  },
  body: {
    fontSize: 16,
  },
  caption: {
    fontSize: 14,
    color: '#666',
  },
};
