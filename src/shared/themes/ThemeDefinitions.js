/**
 * Theme Definitions
 * Comprehensive theme system for the healthcare application
 */

// Base color palette
const Colors = {
  // Primary healthcare colors
  primary: {
    main: '#2E7D9A',
    light: '#5AA5C4',
    dark: '#1E5A72',
    contrastText: '#FFFFFF',
  },
  secondary: {
    main: '#4CAF50',
    light: '#81C784',
    dark: '#388E3C',
    contrastText: '#FFFFFF',
  },
  // Status colors
  error: {
    main: '#F44336',
    light: '#E57373',
    dark: '#D32F2F',
    contrastText: '#FFFFFF',
  },
  warning: {
    main: '#FF9800',
    light: '#FFB74D',
    dark: '#F57C00',
    contrastText: '#000000',
  },
  info: {
    main: '#2196F3',
    light: '#64B5F6',
    dark: '#1976D2',
    contrastText: '#FFFFFF',
  },
  success: {
    main: '#4CAF50',
    light: '#81C784',
    dark: '#388E3C',
    contrastText: '#FFFFFF',
  },
  // Neutral colors
  grey: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#EEEEEE',
    300: '#E0E0E0',
    400: '#BDBDBD',
    500: '#9E9E9E',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },
};

// Typography definitions
const Typography = {
  fontFamily: {
    primary: 'System, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    secondary: 'Georgia, "Times New Roman", serif',
    monospace: '"Courier New", Courier, monospace',
  },
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  fontWeight: {
    light: '300',
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.6,
    loose: 1.8,
  },
};

// Spacing system
const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

// Border radius
const BorderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

// Shadows
const Shadows = {
  none: 'none',
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
};

// Theme definitions
export const THEME_DEFINITIONS = {
  // Light Theme (Default)
  light: {
    id: 'light',
    name: 'Light',
    description: 'Clean and bright interface for daily use',
    colors: {
      primary: Colors.primary,
      secondary: Colors.secondary,
      error: Colors.error,
      warning: Colors.warning,
      info: Colors.info,
      success: Colors.success,
      background: {
        default: '#FFFFFF',
        paper: '#FFFFFF',
        elevated: '#F8F9FA',
        disabled: '#F5F5F5',
      },
      surface: {
        main: '#FFFFFF',
        variant: '#F8F9FA',
        disabled: '#F5F5F5',
      },
      text: {
        primary: '#212121',
        secondary: '#666666',
        disabled: '#9E9E9E',
        hint: '#BDBDBD',
      },
      divider: '#E0E0E0',
      border: '#E0E0E0',
    },
    typography: Typography,
    spacing: Spacing,
    borderRadius: BorderRadius,
    shadows: Shadows,
  },

  // Dark Theme
  dark: {
    id: 'dark',
    name: 'Dark',
    description: 'Easy on the eyes for low-light environments',
    colors: {
      primary: {
        main: '#4FC3F7',
        light: '#81D4FA',
        dark: '#0288D1',
        contrastText: '#000000',
      },
      secondary: {
        main: '#66BB6A',
        light: '#A5D6A7',
        dark: '#388E3C',
        contrastText: '#000000',
      },
      error: Colors.error,
      warning: Colors.warning,
      info: Colors.info,
      success: Colors.success,
      background: {
        default: '#121212',
        paper: '#1E1E1E',
        elevated: '#2A2A2A',
        disabled: '#2C2C2C',
      },
      surface: {
        main: '#1E1E1E',
        variant: '#2A2A2A',
        disabled: '#2C2C2C',
      },
      text: {
        primary: '#FFFFFF',
        secondary: '#B0B0B0',
        disabled: '#666666',
        hint: '#666666',
      },
      divider: '#333333',
      border: '#333333',
    },
    typography: Typography,
    spacing: Spacing,
    borderRadius: BorderRadius,
    shadows: Shadows,
  },

  // High Contrast Theme
  highContrast: {
    id: 'highContrast',
    name: 'High Contrast',
    description: 'Maximum contrast for accessibility',
    colors: {
      primary: {
        main: '#000000',
        light: '#333333',
        dark: '#000000',
        contrastText: '#FFFFFF',
      },
      secondary: {
        main: '#FFFFFF',
        light: '#FFFFFF',
        dark: '#E0E0E0',
        contrastText: '#000000',
      },
      error: {
        main: '#FF0000',
        light: '#FF3333',
        dark: '#CC0000',
        contrastText: '#FFFFFF',
      },
      warning: {
        main: '#FFFF00',
        light: '#FFFF66',
        dark: '#CCCC00',
        contrastText: '#000000',
      },
      info: {
        main: '#0000FF',
        light: '#3333FF',
        dark: '#0000CC',
        contrastText: '#FFFFFF',
      },
      success: {
        main: '#00FF00',
        light: '#33FF33',
        dark: '#00CC00',
        contrastText: '#000000',
      },
      background: {
        default: '#FFFFFF',
        paper: '#FFFFFF',
        elevated: '#F0F0F0',
        disabled: '#E0E0E0',
      },
      surface: {
        main: '#FFFFFF',
        variant: '#F0F0F0',
        disabled: '#E0E0E0',
      },
      text: {
        primary: '#000000',
        secondary: '#000000',
        disabled: '#666666',
        hint: '#666666',
      },
      divider: '#000000',
      border: '#000000',
    },
    typography: {
      ...Typography,
      fontWeight: {
        light: '500',
        normal: '600',
        medium: '700',
        semibold: '700',
        bold: '800',
      },
    },
    spacing: Spacing,
    borderRadius: BorderRadius,
    shadows: {
      ...Shadows,
      md: '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)',
      lg: '0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.2)',
    },
  },

  // Healthcare Professional Theme
  medical: {
    id: 'medical',
    name: 'Medical Professional',
    description: 'Professional medical interface design',
    colors: {
      primary: {
        main: '#1B5E20',
        light: '#4CAF50',
        dark: '#0D2E0F',
        contrastText: '#FFFFFF',
      },
      secondary: {
        main: '#0277BD',
        light: '#4FC3F7',
        dark: '#01579B',
        contrastText: '#FFFFFF',
      },
      error: Colors.error,
      warning: Colors.warning,
      info: Colors.info,
      success: {
        main: '#2E7D32',
        light: '#66BB6A',
        dark: '#1B5E20',
        contrastText: '#FFFFFF',
      },
      background: {
        default: '#F8F9FA',
        paper: '#FFFFFF',
        elevated: '#F0F4F8',
        disabled: '#E9ECEF',
      },
      surface: {
        main: '#FFFFFF',
        variant: '#F0F4F8',
        disabled: '#E9ECEF',
      },
      text: {
        primary: '#1B2D3A',
        secondary: '#4A5568',
        disabled: '#9E9E9E',
        hint: '#BDBDBD',
      },
      divider: '#E2E8F0',
      border: '#E2E8F0',
    },
    typography: Typography,
    spacing: Spacing,
    borderRadius: BorderRadius,
    shadows: Shadows,
  },

  // Calm Theme
  calm: {
    id: 'calm',
    name: 'Calm',
    description: 'Soothing colors for reduced stress',
    colors: {
      primary: {
        main: '#5E72E4',
        light: '#8A9CF2',
        dark: '#3A4BC8',
        contrastText: '#FFFFFF',
      },
      secondary: {
        main: '#11CAB5',
        light: '#4EDBC9',
        dark: '#0C9B8E',
        contrastText: '#FFFFFF',
      },
      error: {
        main: '#F5365C',
        light: '#F86A85',
        dark: '#D91E3B',
        contrastText: '#FFFFFF',
      },
      warning: {
        main: '#FB6340',
        light: '#FC8F70',
        dark: '#E8421F',
        contrastText: '#FFFFFF',
      },
      info: {
        main: '#11CAB5',
        light: '#4EDBC9',
        dark: '#0C9B8E',
        contrastText: '#FFFFFF',
      },
      success: {
        main: '#2DCE89',
        light: '#5DD6A5',
        dark: '#1FA26B',
        contrastText: '#FFFFFF',
      },
      background: {
        default: '#F7F9FC',
        paper: '#FFFFFF',
        elevated: '#F1F5F9',
        disabled: '#E7EBF0',
      },
      surface: {
        main: '#FFFFFF',
        variant: '#F1F5F9',
        disabled: '#E7EBF0',
      },
      text: {
        primary: '#32325D',
        secondary: '#525F7F',
        disabled: '#8898AA',
        hint: '#ADB5BD',
      },
      divider: '#E9ECEF',
      border: '#E9ECEF',
    },
    typography: Typography,
    spacing: Spacing,
    borderRadius: BorderRadius,
    shadows: Shadows,
  },
};

// Theme utilities
export const THEME_TYPES = Object.keys(THEME_DEFINITIONS);

export const getThemeById = (themeId) => {
  return THEME_DEFINITIONS[themeId] || THEME_DEFINITIONS.light;
};

export const getAllThemes = () => {
  return Object.values(THEME_DEFINITIONS);
};

export const getThemePreview = (themeId) => {
  const theme = getThemeById(themeId);
  return {
    id: theme.id,
    name: theme.name,
    description: theme.description,
    primaryColor: theme.colors.primary.main,
    backgroundColor: theme.colors.background.default,
    textColor: theme.colors.text.primary,
    surfaceColor: theme.colors.surface.main,
  };
};

export default THEME_DEFINITIONS;