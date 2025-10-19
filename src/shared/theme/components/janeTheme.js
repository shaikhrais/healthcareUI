/**
 * Jane App Theme Configuration
 * Based on actual Jane App UI analysis (October 7, 2025)
 * Matches the cyan/orange color scheme and design patterns
 */

import { DefaultTheme, configureFonts } from 'react-native-paper';

// Color Palette (extracted from Jane App screenshot)
export const colors = {
  // Primary Colors
  primary: '#00C1CA',        // Cyan/Turquoise - main brand color
  primaryDark: '#00A5AD',    // Darker cyan for hover states
  primaryLight: '#33D1D9',   // Lighter cyan for backgrounds

  // Secondary/Accent Colors
  accent: '#FF9500',         // Orange - highlights, "Today", available slots
  accentLight: '#FFB84D',    // Lighter orange for hover
  accentPale: '#FFF3E0',     // Very light orange for backgrounds

  // Semantic Colors
  success: '#4CAF50',        // Green - confirmed appointments
  warning: '#FF9800',        // Orange/amber - pending, attention needed
  error: '#F44336',          // Red - cancelled, errors, conflicts
  info: '#00C1CA',           // Cyan - info messages (matches primary)

  // Neutral Colors
  white: '#FFFFFF',
  black: '#000000',

  // Grays
  gray50: '#FAFAFA',         // Lightest gray - subtle backgrounds
  gray100: '#F5F5F5',        // Very light gray - section backgrounds
  gray200: '#EEEEEE',        // Light gray - hover states
  gray300: '#E0E0E0',        // Medium light gray - borders
  gray400: '#BDBDBD',        // Medium gray - dividers
  gray500: '#9E9E9E',        // Gray - inactive text, disabled
  gray600: '#757575',        // Medium dark gray - secondary text
  gray700: '#616161',        // Dark gray - body text
  gray800: '#424242',        // Darker gray - headings
  gray900: '#212121',        // Darkest gray - primary text

  // Special Colors
  lightCyan: '#D4F4F6',      // Light cyan - notification banners
  shiftBackground: '#E3F2FD', // Light blue - shift/availability background

  // Status Colors (for appointments)
  scheduled: '#2196F3',      // Blue - scheduled appointment
  confirmed: '#4CAF50',      // Green - confirmed appointment
  checkedIn: '#009688',      // Teal - patient checked in
  completed: '#607D8B',      // Blue gray - completed appointment
  noShow: '#FF5722',         // Deep orange - no-show
  cancelled: '#F44336',      // Red - cancelled
  blocked: '#9E9E9E',        // Gray - blocked time

  // Treatment Category Colors (examples)
  massage: '#9C27B0',        // Purple
  physiotherapy: '#3F51B5',  // Indigo
  acupuncture: '#FF5722',    // Deep orange
  chiropractic: '#009688',   // Teal
  therapy: '#795548',        // Brown
  consultation: '#607D8B',   // Blue gray
};

// Typography Configuration
const fontConfig = {
  web: {
    regular: {
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      fontWeight: '400',
    },
    medium: {
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      fontWeight: '500',
    },
    light: {
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      fontWeight: '300',
    },
    thin: {
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      fontWeight: '200',
    },
  },
  ios: {
    regular: {
      fontFamily: 'System',
      fontWeight: '400',
    },
    medium: {
      fontFamily: 'System',
      fontWeight: '500',
    },
    light: {
      fontFamily: 'System',
      fontWeight: '300',
    },
    thin: {
      fontFamily: 'System',
      fontWeight: '200',
    },
  },
  android: {
    regular: {
      fontFamily: 'Roboto',
      fontWeight: 'normal',
    },
    medium: {
      fontFamily: 'Roboto',
      fontWeight: '500',
    },
    light: {
      fontFamily: 'Roboto',
      fontWeight: '300',
    },
    thin: {
      fontFamily: 'Roboto',
      fontWeight: '100',
    },
  },
};

// Spacing System (8px base unit)
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,

  // Specific spacing
  navHeight: 60,
  bottomToolbar: 48,
  sidebarWidth: 240,
  timeColumnWidth: 60,

  // Padding
  paddingTiny: 4,
  paddingSmall: 8,
  paddingMedium: 12,
  paddingBase: 16,
  paddingLarge: 24,

  // Margins
  marginTiny: 4,
  marginSmall: 8,
  marginMedium: 12,
  marginBase: 16,
  marginLarge: 24,
};

// Border Radius
export const borderRadius = {
  none: 0,
  small: 4,
  medium: 8,
  large: 12,
  xl: 16,
  round: 9999,
};

// Shadows
export const shadows = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
};

// Jane App Theme (extends React Native Paper)
export const janeTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    accent: colors.accent,
    background: colors.white,
    surface: colors.white,
    error: colors.error,
    text: colors.gray900,
    onSurface: colors.gray900,
    disabled: colors.gray500,
    placeholder: colors.gray500,
    backdrop: 'rgba(0, 0, 0, 0.5)',
    notification: colors.accent,
  },
  fonts: configureFonts(fontConfig),
  roundness: borderRadius.small,

  // Custom extensions
  custom: {
    colors,
    spacing,
    borderRadius,
    shadows,

    // Typography helpers
    typography: {
      h1: {
        fontSize: 28,
        fontWeight: '700',
        color: colors.gray900,
        lineHeight: 36,
      },
      h2: {
        fontSize: 24,
        fontWeight: '700',
        color: colors.gray900,
        lineHeight: 32,
      },
      h3: {
        fontSize: 20,
        fontWeight: '600',
        color: colors.gray900,
        lineHeight: 28,
      },
      h4: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.gray900,
        lineHeight: 24,
      },
      h5: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.gray900,
        lineHeight: 22,
      },
      h6: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.gray900,
        lineHeight: 20,
      },
      body1: {
        fontSize: 16,
        fontWeight: '400',
        color: colors.gray700,
        lineHeight: 24,
      },
      body2: {
        fontSize: 14,
        fontWeight: '400',
        color: colors.gray700,
        lineHeight: 20,
      },
      caption: {
        fontSize: 12,
        fontWeight: '400',
        color: colors.gray600,
        lineHeight: 16,
      },
      button: {
        fontSize: 14,
        fontWeight: '500',
        textTransform: 'none',
        letterSpacing: 0,
      },
    },

    // Component styles
    components: {
      card: {
        backgroundColor: colors.white,
        borderRadius: borderRadius.medium,
        padding: spacing.md,
        ...shadows.medium,
      },
      button: {
        height: 40,
        borderRadius: borderRadius.small,
        paddingHorizontal: spacing.md,
      },
      input: {
        height: 44,
        borderRadius: borderRadius.small,
        borderWidth: 1,
        borderColor: colors.gray300,
        paddingHorizontal: spacing.md,
        fontSize: 14,
      },
      badge: {
        minWidth: 20,
        height: 20,
        borderRadius: borderRadius.round,
        paddingHorizontal: 6,
        fontSize: 11,
        fontWeight: '600',
      },
    },

    // Layout helpers
    layout: {
      container: {
        flex: 1,
        backgroundColor: colors.gray100,
      },
      row: {
        flexDirection: 'row',
        alignItems: 'center',
      },
      column: {
        flexDirection: 'column',
      },
      center: {
        justifyContent: 'center',
        alignItems: 'center',
      },
    },
  },
};

// Export individual elements for convenience
export default janeTheme;

// Helper function to get status color
export const getStatusColor = (status) => {
  const statusColors = {
    scheduled: colors.scheduled,
    confirmed: colors.confirmed,
    'checked-in': colors.checkedIn,
    'checked_in': colors.checkedIn,
    completed: colors.completed,
    'no-show': colors.noShow,
    'no_show': colors.noShow,
    cancelled: colors.cancelled,
    blocked: colors.blocked,
  };

  return statusColors[status] || colors.gray500;
};

// Helper function to get treatment category color
export const getTreatmentColor = (category) => {
  const categoryColors = {
    massage: colors.massage,
    physiotherapy: colors.physiotherapy,
    acupuncture: colors.acupuncture,
    chiropractic: colors.chiropractic,
    therapy: colors.therapy,
    consultation: colors.consultation,
  };

  return categoryColors[category?.toLowerCase()] || colors.primary;
};

// Helper to get initials from name
export const getInitials = (firstName, lastName) => {
  const first = firstName?.charAt(0)?.toUpperCase() || '';
  const last = lastName?.charAt(0)?.toUpperCase() || '';
  return `${first}${last}`;
};

// Helper to format time for display
export const formatTime = (date) => {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

// Helper to format date for display
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};
