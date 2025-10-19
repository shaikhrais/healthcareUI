/**
 * Theme Context
 * Provides app-wide theme management and real-time theme switching
 */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Appearance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ThemeModel from '../../models/theme/ThemeModel';
import { getThemeById } from '../../shared/themes/ThemeDefinitions';
import { errorHandler } from '../../shared/utilities/errorHandler';

// Create Theme Context
const ThemeContext = createContext({
  theme: null,
  themeId: 'light',
  customizations: {},
  isDarkMode: false,
  isLoading: true,
  followSystem: true,
  // Methods
  setTheme: () => {},
  updateCustomizations: () => {},
  resetTheme: () => {},
  loadUserTheme: () => {},
  saveUserTheme: () => {},
});

// Theme Provider Component
export const ThemeProvider = ({ children, initialUserId = null }) => {
  // Get system theme as default
  const getSystemTheme = () => {
    const colorScheme = Appearance.getColorScheme();
    return colorScheme === 'dark' ? 'dark' : 'light';
  };

  const [themeId, setThemeId] = useState(getSystemTheme());
  const [customizations, setCustomizations] = useState({
    fontSize: 'md',
    compactMode: false,
    animationsEnabled: true,
    highContrast: false,
  });
  const [theme, setTheme] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState(initialUserId);
  const [followSystem, setFollowSystem] = useState(true);

  const themeModel = new ThemeModel();

  /**
   * Calculate if current theme is dark mode
   */
  const isDarkMode = theme?.colors?.background?.default === '#121212' || 
                     theme?.id === 'dark';

  /**
   * Update theme based on themeId and customizations
   */
  const updateTheme = useCallback(() => {
    try {
      const baseTheme = getThemeById(themeId);
      const customizedTheme = themeModel.applyCustomizations(baseTheme, customizations);
      setTheme(customizedTheme);
    } catch (error) {
      errorHandler.logError(error, { operation: 'update theme', context: 'ThemeContext' });
      // Fallback to light theme
      const fallbackTheme = getThemeById('light');
      setTheme(fallbackTheme);
    }
  }, [themeId, customizations]);

  /**
   * Load user's theme preferences
   */
  const loadUserTheme = useCallback(async (userId) => {
    if (!userId) return;

    try {
      setIsLoading(true);
      setCurrentUserId(userId);

      const preferences = await themeModel.loadThemePreferences(userId);
      
      if (preferences) {
        setThemeId(preferences.themeId || 'light');
        setCustomizations(preferences.customizations || {
          fontSize: 'md',
          compactMode: false,
          animationsEnabled: true,
          highContrast: false,
        });
        
        console.log('✅ User theme loaded:', { 
          userId, 
          themeId: preferences.themeId, 
          customizations: preferences.customizations 
        });
      } else {
        // Load from local storage as fallback
        const localTheme = await AsyncStorage.getItem(`theme_${userId}`);
        if (localTheme) {
          const parsed = JSON.parse(localTheme);
          setThemeId(parsed.themeId || 'light');
          setCustomizations(parsed.customizations || customizations);
        }
      }
    } catch (error) {
      errorHandler.logError(error, { operation: 'load user theme', userId, context: 'ThemeContext' });
    } finally {
      setIsLoading(false);
    }
  }, [customizations]);

  /**
   * Save user's theme preferences
   */
  const saveUserTheme = useCallback(async (userId, newThemeId = themeId, newCustomizations = customizations) => {
    if (!userId) return false;

    try {
      const success = await themeModel.saveThemePreferences(userId, newThemeId, newCustomizations);
      
      if (success) {
        // Also save to local storage for offline access
        await AsyncStorage.setItem(`theme_${userId}`, JSON.stringify({
          themeId: newThemeId,
          customizations: newCustomizations,
          updatedAt: new Date().toISOString(),
        }));
        
        console.log('✅ User theme saved:', { userId, themeId: newThemeId, customizations: newCustomizations });
        return true;
      }
      
      return false;
    } catch (error) {
      errorHandler.logError(error, { operation: 'save user theme', userId, context: 'ThemeContext' });
      return false;
    }
  }, [themeId, customizations]);

  /**
   * Set new theme
   */
  const setNewTheme = useCallback(async (newThemeId, saveToDb = true) => {
    try {
      // If setting to 'system', follow system theme
      if (newThemeId === 'system') {
        setFollowSystem(true);
        const systemTheme = getSystemTheme();
        setThemeId(systemTheme);
        newThemeId = systemTheme; // Save the actual theme, not 'system'
      } else {
        setFollowSystem(false);
        setThemeId(newThemeId);
      }
      
      if (saveToDb && currentUserId) {
        await saveUserTheme(currentUserId, newThemeId, customizations);
      }
      
      console.log('🎨 Theme changed to:', newThemeId, followSystem ? '(following system)' : '');
    } catch (error) {
      errorHandler.logError(error, { operation: 'set theme', themeId: newThemeId, context: 'ThemeContext' });
    }
  }, [currentUserId, customizations, saveUserTheme, followSystem]);

  /**
   * Update customizations
   */
  const updateCustomizations = useCallback(async (newCustomizations, saveToDb = true) => {
    try {
      const mergedCustomizations = { ...customizations, ...newCustomizations };
      setCustomizations(mergedCustomizations);
      
      if (saveToDb && currentUserId) {
        await saveUserTheme(currentUserId, themeId, mergedCustomizations);
      }
      
      console.log('🎨 Customizations updated:', newCustomizations);
    } catch (error) {
      errorHandler.logError(error, { operation: 'update customizations', customizations: newCustomizations, context: 'ThemeContext' });
    }
  }, [customizations, currentUserId, themeId, saveUserTheme]);

  /**
   * Reset to default theme (system)
   */
  const resetTheme = useCallback(async (saveToDb = true) => {
    try {
      const defaultCustomizations = {
        fontSize: 'md',
        compactMode: false,
        animationsEnabled: true,
        highContrast: false,
      };
      
      // Reset to system theme
      setFollowSystem(true);
      const systemTheme = getSystemTheme();
      setThemeId(systemTheme);
      setCustomizations(defaultCustomizations);
      
      if (saveToDb && currentUserId) {
        await saveUserTheme(currentUserId, systemTheme, defaultCustomizations);
      }
      
      console.log('🎨 Theme reset to system default:', systemTheme);
    } catch (error) {
      errorHandler.logError(error, { operation: 'reset theme', context: 'ThemeContext' });
    }
  }, [currentUserId, saveUserTheme]);

  /**
   * Initialize theme on mount
   */
  useEffect(() => {
    updateTheme();
  }, [updateTheme]);

  /**
   * Listen for system theme changes
   */
  useEffect(() => {
    if (!followSystem) return;

    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      const systemTheme = colorScheme === 'dark' ? 'dark' : 'light';
      console.log('🎨 System theme changed to:', systemTheme);
      setThemeId(systemTheme);
    });

    return () => subscription?.remove();
  }, [followSystem]);

  /**
   * Load user theme when user changes
   */
  useEffect(() => {
    if (initialUserId) {
      loadUserTheme(initialUserId);
    } else {
      setIsLoading(false);
    }
  }, [initialUserId, loadUserTheme]);

  /**
   * Auto-save theme changes to local storage
   */
  useEffect(() => {
    const saveToLocalStorage = async () => {
      try {
        await AsyncStorage.setItem('current_theme', JSON.stringify({
          themeId,
          customizations,
          updatedAt: new Date().toISOString(),
        }));
      } catch (error) {
        console.warn('Failed to save theme to local storage:', error);
      }
    };

    if (!isLoading) {
      saveToLocalStorage();
    }
  }, [themeId, customizations, isLoading]);

  // Context value
  const contextValue = {
    theme,
    themeId,
    customizations,
    isDarkMode,
    isLoading,
    currentUserId,
    followSystem,
    // Methods
    setTheme: setNewTheme,
    updateCustomizations,
    resetTheme,
    loadUserTheme,
    saveUserTheme,
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      {/* Update status bar based on theme */}
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      {children}
    </ThemeContext.Provider>
  );
};

// Hook to use theme context
export const useTheme = () => {
  const context = useContext(ThemeContext);
  
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  
  return context;
};

// HOC for class components
export const withTheme = (WrappedComponent) => {
  return React.forwardRef((props, ref) => {
    const themeContext = useTheme();
    return <WrappedComponent {...props} ref={ref} theme={themeContext} />;
  });
};

// Helper hook for styles
export const useThemedStyles = (createStyles) => {
  const { theme } = useTheme();
  
  return React.useMemo(() => {
    if (!theme || typeof createStyles !== 'function') {
      return {};
    }
    return createStyles(theme);
  }, [theme, createStyles]);
};

// Helper hook for colors
export const useThemeColors = () => {
  const { theme } = useTheme();
  return theme?.colors || {};
};

// Helper hook for typography
export const useThemeTypography = () => {
  const { theme } = useTheme();
  return theme?.typography || {};
};

// Helper hook for spacing
export const useThemeSpacing = () => {
  const { theme } = useTheme();
  return theme?.spacing || {};
};

export default ThemeContext;