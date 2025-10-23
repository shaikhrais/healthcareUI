/**
 * Font System Configuration
 * Supports: Inter, Poppins, Roboto
 */

// ==========================================
// FONT FAMILIES
// ==========================================
export const fontFamilies = {
  inter: {
    regular: 'Inter_400Regular',
    medium: 'Inter_500Medium',
    semiBold: 'Inter_600SemiBold',
    bold: 'Inter_700Bold',
  },
  poppins: {
    regular: 'Poppins_400Regular',
    medium: 'Poppins_500Medium',
    semiBold: 'Poppins_600SemiBold',
    bold: 'Poppins_700Bold',
  },
  roboto: {
    regular: 'Roboto_400Regular',
    medium: 'Roboto_500Medium',
    bold: 'Roboto_700Bold',
  },
};

// ==========================================
// FONT SIZES
// ==========================================
export const fontSizes = {
  xs: 10,
  sm: 12,
  base: 14,
  md: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
  '5xl': 48,
};

// ==========================================
// FONT WEIGHTS
// ==========================================
export const fontWeights = {
  regular: '400',
  medium: '500',
  semiBold: '600',
  bold: '700',
};

// ==========================================
// LINE HEIGHTS
// ==========================================
export const lineHeights = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.75,
  loose: 2,
};

// ==========================================
// LETTER SPACING
// ==========================================
export const letterSpacing = {
  tighter: -0.05,
  tight: -0.025,
  normal: 0,
  wide: 0.025,
  wider: 0.05,
  widest: 0.1,
};

// ==========================================
// TYPOGRAPHY PRESETS
// ==========================================
export const typography = {
  h1: {
    fontSize: fontSizes['4xl'],
    fontWeight: fontWeights.bold,
    lineHeight: lineHeights.tight,
    letterSpacing: letterSpacing.tight,
  },
  h2: {
    fontSize: fontSizes['3xl'],
    fontWeight: fontWeights.bold,
    lineHeight: lineHeights.tight,
    letterSpacing: letterSpacing.tight,
  },
  h3: {
    fontSize: fontSizes['2xl'],
    fontWeight: fontWeights.semiBold,
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacing.normal,
  },
  h4: {
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.semiBold,
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacing.normal,
  },
  h5: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacing.normal,
  },
  h6: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacing.normal,
  },
  body1: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacing.normal,
  },
  body2: {
    fontSize: fontSizes.base,
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacing.normal,
  },
  subtitle1: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacing.wide,
  },
  subtitle2: {
    fontSize: fontSizes.base,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacing.wide,
  },
  caption: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.regular,
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacing.wide,
  },
  overline: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.medium,
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacing.widest,
    textTransform: 'uppercase',
  },
  button: {
    fontSize: fontSizes.base,
    fontWeight: fontWeights.semiBold,
    lineHeight: lineHeights.normal,
    letterSpacing: letterSpacing.wide,
    textTransform: 'uppercase',
  },
};

// ==========================================
// FONT LOADING MAP (for expo-google-fonts)
// ==========================================
export const fontsToLoad = {
  // Inter
  Inter_400Regular: require('@expo-google-fonts/inter').Inter_400Regular,
  Inter_500Medium: require('@expo-google-fonts/inter').Inter_500Medium,
  Inter_600SemiBold: require('@expo-google-fonts/inter').Inter_600SemiBold,
  Inter_700Bold: require('@expo-google-fonts/inter').Inter_700Bold,

  // Poppins
  Poppins_400Regular: require('@expo-google-fonts/poppins').Poppins_400Regular,
  Poppins_500Medium: require('@expo-google-fonts/poppins').Poppins_500Medium,
  Poppins_600SemiBold: require('@expo-google-fonts/poppins').Poppins_600SemiBold,
  Poppins_700Bold: require('@expo-google-fonts/poppins').Poppins_700Bold,

  // Roboto
  Roboto_400Regular: require('@expo-google-fonts/roboto').Roboto_400Regular,
  Roboto_500Medium: require('@expo-google-fonts/roboto').Roboto_500Medium,
  Roboto_700Bold: require('@expo-google-fonts/roboto').Roboto_700Bold,
};

export default {
  fontFamilies,
  fontSizes,
  fontWeights,
  lineHeights,
  letterSpacing,
  typography,
  fontsToLoad,
};
