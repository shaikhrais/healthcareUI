/**
 * Theme Model
 * Handles theme preferences storage and retrieval
 */

import BaseModel from '../BaseModel';
import { errorHandler } from '../../shared/utilities/errorHandler';
import { THEME_DEFINITIONS, getThemeById, getAllThemes } from '../../shared/themes/ThemeDefinitions';

class ThemeModel extends BaseModel {
  constructor(themeData = {}) {
    // Define default theme data structure
    const defaultData = {
      id: null,
      userId: null,
      themeId: 'light',
      customizations: {
        fontSize: 'md',
        compactMode: false,
        animationsEnabled: true,
        highContrast: false,
      },
      metadata: {
        createdAt: null,
        updatedAt: null,
        appliedAt: null,
      }
    };

    // Merge defaults with provided data and pass to BaseModel
    super({ ...defaultData, ...themeData });

    this.apiEndpoint = '/api/themes';
    this.offlineKey = 'theme_preferences';
  }

  /**
   * Get current theme configuration
   * @returns {Object} Complete theme object with user customizations
   */
  getCurrentTheme() {
    try {
      const themeId = this.get('themeId', 'light');
      const customizations = this.get('customizations', {});
      
      const baseTheme = getThemeById(themeId);
      
      // Apply customizations to base theme
      return this.applyCustomizations(baseTheme, customizations);
    } catch (error) {
      errorHandler.logError(error, { operation: 'get current theme', context: 'ThemeModel' });
      return getThemeById('light'); // Fallback to light theme
    }
  }

  /**
   * Apply user customizations to base theme
   * @param {Object} baseTheme - Base theme configuration
   * @param {Object} customizations - User customizations
   * @returns {Object} Customized theme
   */
  applyCustomizations(baseTheme, customizations) {
    try {
      const customizedTheme = { ...baseTheme };

      // Apply font size customization
      if (customizations.fontSize && customizations.fontSize !== 'md') {
        const fontSizeMultiplier = this.getFontSizeMultiplier(customizations.fontSize);
        customizedTheme.typography = {
          ...customizedTheme.typography,
          fontSize: Object.fromEntries(
            Object.entries(customizedTheme.typography.fontSize).map(([key, value]) => [
              key,
              Math.round(value * fontSizeMultiplier)
            ])
          )
        };
      }

      // Apply high contrast if enabled
      if (customizations.highContrast) {
        customizedTheme.colors = {
          ...customizedTheme.colors,
          text: {
            ...customizedTheme.colors.text,
            primary: '#000000',
            secondary: '#000000',
          },
          border: '#000000',
          divider: '#000000',
        };
      }

      // Apply compact mode
      if (customizations.compactMode) {
        customizedTheme.spacing = Object.fromEntries(
          Object.entries(customizedTheme.spacing).map(([key, value]) => [
            key,
            Math.round(value * 0.8)
          ])
        );
      }

      return customizedTheme;
    } catch (error) {
      errorHandler.logError(error, { operation: 'apply customizations', context: 'ThemeModel' });
      return baseTheme;
    }
  }

  /**
   * Get font size multiplier based on preference
   * @param {string} sizePreference - xs, sm, md, lg, xl
   * @returns {number} Multiplier value
   */
  getFontSizeMultiplier(sizePreference) {
    const multipliers = {
      xs: 0.8,
      sm: 0.9,
      md: 1.0,
      lg: 1.1,
      xl: 1.2,
    };
    return multipliers[sizePreference] || 1.0;
  }

  /**
   * Save theme preferences for a user
   * @param {string} userId - User ID
   * @param {string} themeId - Selected theme ID
   * @param {Object} customizations - Theme customizations
   * @returns {Promise<boolean>} Success status
   */
  async saveThemePreferences(userId, themeId, customizations = {}) {
    try {
      this.set('userId', userId);
      this.set('themeId', themeId);
      this.set('customizations', customizations);
      this.set('metadata', {
        ...this.get('metadata'),
        updatedAt: new Date().toISOString(),
        appliedAt: new Date().toISOString(),
      });

      const result = await this.save();
      
      if (result) {
        console.log(`✅ Theme preferences saved for user: ${userId}`, { themeId, customizations });
        this.emit('themeChanged', { userId, themeId, customizations });
        return true;
      }
      
      return false;
    } catch (error) {
      errorHandler.logError(error, { operation: 'save theme preferences', userId, themeId, context: 'ThemeModel' });
      return false;
    }
  }

  /**
   * Load theme preferences for a user
   * @param {string} userId - User ID
   * @returns {Promise<Object|null>} Theme preferences or null
   */
  async loadThemePreferences(userId) {
    try {
      // Try to load from API/database first
      const response = await this.apiRequest(`${this.apiEndpoint}/${userId}`, {
        method: 'GET',
      });

      if (response && response.success && response.data) {
        this.setAll(response.data);
        return this.getData();
      }

      // Fallback to offline storage
      const offlineData = await this.getOfflineData(`theme_${userId}`);
      if (offlineData) {
        this.setAll(offlineData);
        return this.getData();
      }

      // Return default preferences
      return {
        userId,
        themeId: 'light',
        customizations: {
          fontSize: 'md',
          compactMode: false,
          animationsEnabled: true,
          highContrast: false,
        }
      };
    } catch (error) {
      errorHandler.logError(error, { operation: 'load theme preferences', userId, context: 'ThemeModel' });
      return null;
    }
  }

  /**
   * Get all available themes with preview data
   * @returns {Array} Array of theme preview objects
   */
  getAllThemePreviews() {
    try {
      return getAllThemes().map(theme => ({
        id: theme.id,
        name: theme.name,
        description: theme.description,
        preview: {
          primaryColor: theme.colors.primary.main,
          backgroundColor: theme.colors.background.default,
          surfaceColor: theme.colors.surface.main,
          textColor: theme.colors.text.primary,
          secondaryColor: theme.colors.secondary.main,
        }
      }));
    } catch (error) {
      errorHandler.logError(error, { operation: 'get all theme previews', context: 'ThemeModel' });
      return [];
    }
  }

  /**
   * Validate theme ID
   * @param {string} themeId - Theme ID to validate
   * @returns {boolean} Valid status
   */
  isValidThemeId(themeId) {
    return Object.keys(THEME_DEFINITIONS).includes(themeId);
  }

  /**
   * Reset to default theme
   * @param {string} userId - User ID
   * @returns {Promise<boolean>} Success status
   */
  async resetToDefault(userId) {
    try {
      return await this.saveThemePreferences(userId, 'light', {
        fontSize: 'md',
        compactMode: false,
        animationsEnabled: true,
        highContrast: false,
      });
    } catch (error) {
      errorHandler.logError(error, { operation: 'reset to default theme', userId, context: 'ThemeModel' });
      return false;
    }
  }

  /**
   * Export theme settings
   * @returns {Object} Exportable theme data
   */
  exportThemeSettings() {
    try {
      return {
        themeId: this.get('themeId'),
        customizations: this.get('customizations'),
        exportedAt: new Date().toISOString(),
        version: '1.0',
      };
    } catch (error) {
      errorHandler.logError(error, { operation: 'export theme settings', context: 'ThemeModel' });
      return null;
    }
  }

  /**
   * Import theme settings
   * @param {Object} themeSettings - Theme settings to import
   * @param {string} userId - User ID
   * @returns {Promise<boolean>} Success status
   */
  async importThemeSettings(themeSettings, userId) {
    try {
      if (!themeSettings || !themeSettings.themeId) {
        throw new Error('Invalid theme settings format');
      }

      if (!this.isValidThemeId(themeSettings.themeId)) {
        throw new Error('Invalid theme ID');
      }

      return await this.saveThemePreferences(
        userId,
        themeSettings.themeId,
        themeSettings.customizations || {}
      );
    } catch (error) {
      errorHandler.logError(error, { operation: 'import theme settings', userId, context: 'ThemeModel' });
      return false;
    }
  }

  /**
   * Validate theme model data
   * @returns {Object} Validation errors
   */
  validate() {
    const errors = {};

    if (!this.get('userId')) {
      errors.userId = 'User ID is required';
    }

    const themeId = this.get('themeId');
    if (!themeId) {
      errors.themeId = 'Theme ID is required';
    } else if (!this.isValidThemeId(themeId)) {
      errors.themeId = 'Invalid theme ID';
    }

    const customizations = this.get('customizations');
    if (customizations) {
      if (customizations.fontSize && !['xs', 'sm', 'md', 'lg', 'xl'].includes(customizations.fontSize)) {
        errors.fontSize = 'Invalid font size preference';
      }
    }

    return errors;
  }
}

export default ThemeModel;