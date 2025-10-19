/**
 * Theme Selection Screen
 * Allows users to select and customize their preferred theme
 */
import React from 'react';
import { View, StyleSheet, ScrollView, Alert, Dimensions } from 'react-native';
import { 
  Text, 
  Card, 
  Button, 
  RadioButton, 
  Switch, 
  Divider,
  Chip,
  Snackbar,
  ActivityIndicator,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BaseView from '../../views/BaseView';
import ThemeModel from '../../models/theme/ThemeModel';
import UserModel from '../../models/auth/UserModel';
import { errorHandler } from '../../shared/utilities/errorHandler';
import { getAllThemes } from '../../shared/themes/ThemeDefinitions';

const { width: screenWidth } = Dimensions.get('window');

class ThemeSelectionScreen extends BaseView {
  constructor(props) {
    super(props);
    this.state = {
      ...this.state,
      // Theme selection
      selectedThemeId: 'light',
      availableThemes: [],
      // Customization options
      fontSize: 'md',
      compactMode: false,
      animationsEnabled: true,
      highContrast: false,
      // UI state
      isSaving: false,
      showPreview: false,
      snackbarVisible: false,
      snackbarMessage: '',
      // User data
      currentUser: null,
    };

    this.themeModel = new ThemeModel();
    this.userModel = new UserModel();
  }

  componentDidMount() {
    super.componentDidMount();
    this.loadAvailableThemes();
    this.loadCurrentUser();
    this.loadUserThemePreferences();
  }

  /**
   * Load all available themes
   */
  loadAvailableThemes = () => {
    try {
      const themes = this.themeModel.getAllThemePreviews();
      this.setState({ availableThemes: themes });
    } catch (error) {
      errorHandler.logError(error, { operation: 'load available themes', screen: 'ThemeSelectionScreen' });
    }
  };

  /**
   * Load current user information
   */
  loadCurrentUser = async () => {
    try {
      // In a real app, this would come from authentication context
      // For now, we'll use a mock user or get from props
      const user = this.props.user || {
        id: 'user_001',
        email: 'demo@healthcare.demo',
        firstName: 'Demo',
        lastName: 'User',
      };
      
      this.setState({ currentUser: user });
    } catch (error) {
      errorHandler.logError(error, { operation: 'load current user', screen: 'ThemeSelectionScreen' });
    }
  };

  /**
   * Load user's current theme preferences
   */
  loadUserThemePreferences = async () => {
    try {
      const { currentUser } = this.state;
      if (!currentUser?.id) return;

      this.setLoading(true);
      
      const preferences = await this.themeModel.loadThemePreferences(currentUser.id);
      
      if (preferences) {
        this.setState({
          selectedThemeId: preferences.themeId || 'light',
          fontSize: preferences.customizations?.fontSize || 'md',
          compactMode: preferences.customizations?.compactMode || false,
          animationsEnabled: preferences.customizations?.animationsEnabled !== false,
          highContrast: preferences.customizations?.highContrast || false,
        });
      }
    } catch (error) {
      errorHandler.logError(error, { operation: 'load user theme preferences', screen: 'ThemeSelectionScreen' });
    } finally {
      this.setLoading(false);
    }
  };

  /**
   * Handle theme selection
   */
  handleThemeSelection = (themeId) => {
    this.setState({ selectedThemeId: themeId });
    this.showPreview();
  };

  /**
   * Handle customization changes
   */
  handleCustomizationChange = (key, value) => {
    this.setState({ [key]: value });
  };

  /**
   * Show theme preview
   */
  showPreview = () => {
    this.setState({ showPreview: true });
    // Hide preview after 3 seconds
    setTimeout(() => {
      this.setState({ showPreview: false });
    }, 3000);
  };

  /**
   * Save theme preferences
   */
  handleSaveTheme = async () => {
    try {
      const { currentUser, selectedThemeId, fontSize, compactMode, animationsEnabled, highContrast } = this.state;
      
      if (!currentUser?.id) {
        this.showSnackbar('User not found. Please log in again.');
        return;
      }

      this.setState({ isSaving: true });

      const customizations = {
        fontSize,
        compactMode,
        animationsEnabled,
        highContrast,
      };

      const success = await this.themeModel.saveThemePreferences(
        currentUser.id,
        selectedThemeId,
        customizations
      );

      if (success) {
        this.showSnackbar('Theme preferences saved successfully!');
        
        // Emit theme change event for app-wide update
        if (this.props.onThemeChange) {
          const currentTheme = this.themeModel.getCurrentTheme();
          this.props.onThemeChange(currentTheme);
        }
        
        // Navigate back or close modal
        if (this.props.onClose) {
          setTimeout(() => this.props.onClose(), 1500);
        }
      } else {
        this.showSnackbar('Failed to save theme preferences. Please try again.');
      }
    } catch (error) {
      errorHandler.logError(error, { operation: 'save theme', screen: 'ThemeSelectionScreen' });
      this.showSnackbar('An error occurred while saving. Please try again.');
    } finally {
      this.setState({ isSaving: false });
    }
  };

  /**
   * Reset to default theme
   */
  handleResetToDefault = () => {
    Alert.alert(
      'Reset Theme',
      'Are you sure you want to reset to the default theme? This will remove all customizations.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reset', 
          style: 'destructive',
          onPress: () => {
            this.setState({
              selectedThemeId: 'light',
              fontSize: 'md',
              compactMode: false,
              animationsEnabled: true,
              highContrast: false,
            });
            this.showSnackbar('Theme reset to default');
          }
        },
      ]
    );
  };

  /**
   * Show snackbar message
   */
  showSnackbar = (message) => {
    this.setState({
      snackbarMessage: message,
      snackbarVisible: true,
    });
  };

  /**
   * Render theme preview card
   */
  renderThemeCard = (theme) => {
    const { selectedThemeId } = this.state;
    const isSelected = selectedThemeId === theme.id;

    return (
      <Card 
        key={theme.id}
        style={[
          styles.themeCard,
          isSelected && styles.selectedThemeCard
        ]}
        onPress={() => this.handleThemeSelection(theme.id)}
      >
        <Card.Content>
          <View style={styles.themeHeader}>
            <Text style={styles.themeName}>{theme.name}</Text>
            <RadioButton
              value={theme.id}
              status={isSelected ? 'checked' : 'unchecked'}
              onPress={() => this.handleThemeSelection(theme.id)}
            />
          </View>
          
          <Text style={styles.themeDescription}>{theme.description}</Text>
          
          {/* Theme Preview */}
          <View style={styles.themePreview}>
            <View 
              style={[
                styles.colorSwatch,
                { backgroundColor: theme.preview.primaryColor }
              ]}
            />
            <View 
              style={[
                styles.colorSwatch,
                { backgroundColor: theme.preview.secondaryColor }
              ]}
            />
            <View 
              style={[
                styles.colorSwatch,
                { backgroundColor: theme.preview.backgroundColor }
              ]}
            />
            <View 
              style={[
                styles.colorSwatch,
                { backgroundColor: theme.preview.surfaceColor }
              ]}
            />
          </View>
        </Card.Content>
      </Card>
    );
  };

  /**
   * Render customization options
   */
  renderCustomizationOptions = () => {
    const { fontSize, compactMode, animationsEnabled, highContrast } = this.state;

    return (
      <Card style={styles.customizationCard}>
        <Card.Title 
          title="Customization Options"
          left={(props) => <MaterialCommunityIcons name="tune" size={24} color="#666" />}
        />
        <Card.Content>
          {/* Font Size */}
          <View style={styles.optionRow}>
            <Text style={styles.optionLabel}>Font Size</Text>
            <View style={styles.fontSizeChips}>
              {['xs', 'sm', 'md', 'lg', 'xl'].map((size) => (
                <Chip
                  key={size}
                  mode={fontSize === size ? 'flat' : 'outlined'}
                  selected={fontSize === size}
                  onPress={() => this.handleCustomizationChange('fontSize', size)}
                  style={styles.sizeChip}
                >
                  {size.toUpperCase()}
                </Chip>
              ))}
            </View>
          </View>

          <Divider style={styles.divider} />

          {/* Compact Mode */}
          <View style={styles.optionRow}>
            <View style={styles.optionInfo}>
              <Text style={styles.optionLabel}>Compact Mode</Text>
              <Text style={styles.optionSubtitle}>Reduce spacing for more content</Text>
            </View>
            <Switch
              value={compactMode}
              onValueChange={(value) => this.handleCustomizationChange('compactMode', value)}
            />
          </View>

          <Divider style={styles.divider} />

          {/* Animations */}
          <View style={styles.optionRow}>
            <View style={styles.optionInfo}>
              <Text style={styles.optionLabel}>Animations</Text>
              <Text style={styles.optionSubtitle}>Enable smooth transitions</Text>
            </View>
            <Switch
              value={animationsEnabled}
              onValueChange={(value) => this.handleCustomizationChange('animationsEnabled', value)}
            />
          </View>

          <Divider style={styles.divider} />

          {/* High Contrast */}
          <View style={styles.optionRow}>
            <View style={styles.optionInfo}>
              <Text style={styles.optionLabel}>High Contrast</Text>
              <Text style={styles.optionSubtitle}>Improve text readability</Text>
            </View>
            <Switch
              value={highContrast}
              onValueChange={(value) => this.handleCustomizationChange('highContrast', value)}
            />
          </View>
        </Card.Content>
      </Card>
    );
  };

  render() {
    const { 
      availableThemes, 
      isLoading, 
      isSaving, 
      showPreview,
      snackbarVisible,
      snackbarMessage 
    } = this.state;

    if (isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
          <Text style={styles.loadingText}>Loading themes...</Text>
        </View>
      );
    }

    return (
      <View style={styles.container}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <MaterialCommunityIcons name="palette" size={32} color="#2E7D9A" />
            <Text style={styles.title}>Choose Your Theme</Text>
            <Text style={styles.subtitle}>
              Customize the appearance to match your preferences
            </Text>
          </View>

          {/* Theme Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Available Themes</Text>
            {availableThemes.map(this.renderThemeCard)}
          </View>

          {/* Customization Options */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Customization</Text>
            {this.renderCustomizationOptions()}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <Button
              mode="outlined"
              onPress={this.handleResetToDefault}
              style={styles.resetButton}
              icon="restore"
            >
              Reset to Default
            </Button>
            
            <Button
              mode="contained"
              onPress={this.handleSaveTheme}
              loading={isSaving}
              disabled={isSaving}
              style={styles.saveButton}
              icon="check"
            >
              {isSaving ? 'Saving...' : 'Save Theme'}
            </Button>
          </View>

          {/* Preview Notice */}
          {showPreview && (
            <View style={styles.previewNotice}>
              <MaterialCommunityIcons name="eye" size={20} color="#4CAF50" />
              <Text style={styles.previewText}>Preview applied temporarily</Text>
            </View>
          )}
        </ScrollView>

        {/* Snackbar */}
        <Snackbar
          visible={snackbarVisible}
          onDismiss={() => this.setState({ snackbarVisible: false })}
          duration={3000}
          style={styles.snackbar}
        >
          {snackbarMessage}
        </Snackbar>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    marginTop: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 16,
  },
  themeCard: {
    marginBottom: 12,
    borderRadius: 12,
    elevation: 2,
  },
  selectedThemeCard: {
    borderColor: '#2E7D9A',
    borderWidth: 2,
  },
  themeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  themeName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
  },
  themeDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  themePreview: {
    flexDirection: 'row',
    gap: 8,
  },
  colorSwatch: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  customizationCard: {
    borderRadius: 12,
    elevation: 2,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  optionInfo: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#212121',
  },
  optionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  fontSizeChips: {
    flexDirection: 'row',
    gap: 8,
  },
  sizeChip: {
    minWidth: 40,
  },
  divider: {
    marginVertical: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    paddingBottom: 32,
  },
  resetButton: {
    flex: 1,
  },
  saveButton: {
    flex: 1,
  },
  previewNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F5E8',
    margin: 16,
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  previewText: {
    color: '#4CAF50',
    fontWeight: '500',
  },
  snackbar: {
    backgroundColor: '#323232',
  },
});

export default ThemeSelectionScreen;