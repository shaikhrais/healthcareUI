/**
 * Theme Context - Manages theme, direction (RTL/LTR), and fonts
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { I18nManager } from 'react-native';
import * as Font from 'expo-font';
import themes from './colors';
import { fontsToLoad, fontFamilies } from './fonts';
import spacing from './spacing';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState('light');
  const [direction, setDirection] = useState(I18nManager.isRTL ? 'rtl' : 'ltr');
  const [fontFamily, setFontFamily] = useState('inter');
  const [fontsLoaded, setFontsLoaded] = useState(false);

  // Load fonts on mount
  useEffect(() => {
    async function loadFonts() {
      try {
        await Font.loadAsync(fontsToLoad);
        setFontsLoaded(true);
      } catch (error) {
        console.error('Error loading fonts:', error);
        setFontsLoaded(true); // Continue even if fonts fail
      }
    }
    loadFonts();
  }, []);

  // Change theme
  const changeTheme = (themeName) => {
    if (themes[themeName]) {
      setCurrentTheme(themeName);
    }
  };

  // Toggle direction (RTL/LTR)
  const toggleDirection = () => {
    const newDirection = direction === 'ltr' ? 'rtl' : 'ltr';
    setDirection(newDirection);
    // Note: Changing I18nManager requires app restart
    // I18nManager.forceRTL(newDirection === 'rtl');
  };

  // Change font family
  const changeFontFamily = (family) => {
    if (fontFamilies[family]) {
      setFontFamily(family);
    }
  };

  // Get current theme object
  const theme = themes[currentTheme];

  // Get current font family object
  const fonts = fontFamilies[fontFamily];

  const value = {
    // Theme
    theme,
    currentTheme,
    changeTheme,
    availableThemes: Object.keys(themes),

    // Direction
    direction,
    toggleDirection,
    isRTL: direction === 'rtl',

    // Fonts
    fonts,
    fontFamily,
    changeFontFamily,
    availableFonts: Object.keys(fontFamilies),
    fontsLoaded,

    // Spacing
    spacing: spacing.spacing,
    borderRadius: spacing.borderRadius,
    shadows: spacing.shadows,
    sizes: spacing.sizes,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// Hook to use theme
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export default ThemeContext;
