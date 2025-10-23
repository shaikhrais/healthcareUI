/**
 * Multi-Color Theme System
 * Supports: Light, Dark, Blue, Green, Purple themes
 */

// ==========================================
// LIGHT THEME
// ==========================================
export const lightTheme = {
  name: 'light',
  colors: {
    primary: '#2E7D9A',
    primaryDark: '#1E5D7A',
    primaryLight: '#5AA5C4',

    secondary: '#FF6B6B',
    secondaryDark: '#E85555',
    secondaryLight: '#FF8787',

    background: '#F8F9FA',
    surface: '#FFFFFF',
    card: '#FFFFFF',

    text: '#212529',
    textSecondary: '#6C757D',
    textLight: '#ADB5BD',

    border: '#DEE2E6',
    divider: '#E9ECEF',

    success: '#4CAF50',
    warning: '#FF9800',
    error: '#F44336',
    info: '#2196F3',

    shadow: 'rgba(0, 0, 0, 0.1)',
    overlay: 'rgba(0, 0, 0, 0.5)',
  }
};

// ==========================================
// DARK THEME
// ==========================================
export const darkTheme = {
  name: 'dark',
  colors: {
    primary: '#4DA8C7',
    primaryDark: '#2E7D9A',
    primaryLight: '#7CC4DC',

    secondary: '#FF8787',
    secondaryDark: '#FF6B6B',
    secondaryLight: '#FFA3A3',

    background: '#121212',
    surface: '#1E1E1E',
    card: '#2C2C2C',

    text: '#FFFFFF',
    textSecondary: '#B0B0B0',
    textLight: '#808080',

    border: '#3C3C3C',
    divider: '#2C2C2C',

    success: '#66BB6A',
    warning: '#FFA726',
    error: '#EF5350',
    info: '#42A5F5',

    shadow: 'rgba(0, 0, 0, 0.3)',
    overlay: 'rgba(0, 0, 0, 0.7)',
  }
};

// ==========================================
// BLUE THEME
// ==========================================
export const blueTheme = {
  name: 'blue',
  colors: {
    primary: '#1976D2',
    primaryDark: '#115293',
    primaryLight: '#4791DB',

    secondary: '#FFC107',
    secondaryDark: '#FFA000',
    secondaryLight: '#FFCD38',

    background: '#E3F2FD',
    surface: '#FFFFFF',
    card: '#FAFAFA',

    text: '#263238',
    textSecondary: '#546E7A',
    textLight: '#90A4AE',

    border: '#B3E5FC',
    divider: '#BBDEFB',

    success: '#4CAF50',
    warning: '#FF9800',
    error: '#F44336',
    info: '#03A9F4',

    shadow: 'rgba(25, 118, 210, 0.15)',
    overlay: 'rgba(0, 0, 0, 0.5)',
  }
};

// ==========================================
// GREEN THEME (Healthcare)
// ==========================================
export const greenTheme = {
  name: 'green',
  colors: {
    primary: '#00897B',
    primaryDark: '#00695C',
    primaryLight: '#26A69A',

    secondary: '#FF7043',
    secondaryDark: '#F4511E',
    secondaryLight: '#FF8A65',

    background: '#E0F2F1',
    surface: '#FFFFFF',
    card: '#FAFAFA',

    text: '#1B5E20',
    textSecondary: '#388E3C',
    textLight: '#66BB6A',

    border: '#B2DFDB',
    divider: '#B2DFDB',

    success: '#4CAF50',
    warning: '#FFC107',
    error: '#F44336',
    info: '#00BCD4',

    shadow: 'rgba(0, 137, 123, 0.15)',
    overlay: 'rgba(0, 0, 0, 0.5)',
  }
};

// ==========================================
// PURPLE THEME
// ==========================================
export const purpleTheme = {
  name: 'purple',
  colors: {
    primary: '#7B1FA2',
    primaryDark: '#4A148C',
    primaryLight: '#9C27B0',

    secondary: '#FF4081',
    secondaryDark: '#F50057',
    secondaryLight: '#FF80AB',

    background: '#F3E5F5',
    surface: '#FFFFFF',
    card: '#FAFAFA',

    text: '#4A148C',
    textSecondary: '#7B1FA2',
    textLight: '#9C27B0',

    border: '#E1BEE7',
    divider: '#E1BEE7',

    success: '#4CAF50',
    warning: '#FF9800',
    error: '#F44336',
    info: '#9C27B0',

    shadow: 'rgba(123, 31, 162, 0.15)',
    overlay: 'rgba(0, 0, 0, 0.5)',
  }
};

// ==========================================
// THEME COLLECTION
// ==========================================
export const themes = {
  light: lightTheme,
  dark: darkTheme,
  blue: blueTheme,
  green: greenTheme,
  purple: purpleTheme,
};

export default themes;
