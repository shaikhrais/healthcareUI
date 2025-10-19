/**
 * Accessibility Settings Screen
 * TASK-14.19 - Accessibility (VoiceOver/TalkBack)
 *
 * Comprehensive accessibility settings with full screen reader support
 * Features:
 * - Screen reader optimization
 * - Visual accessibility (font size, contrast, color blindness)
 * - Motor accessibility (touch targets, gestures)
 * - Cognitive accessibility (simplified mode)
 * - Hearing accessibility (captions, visual alerts)
 * - Profile management
 * - System integration
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
  Platform,
  AccessibilityInfo,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { errorHandler } from './shared/utilities/errorHandler';

const API_BASE_URL = 'http://localhost:3001/api';

const AccessibilitySettingsScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [preferences, setPreferences] = useState(null);
  const [systemSettings, setSystemSettings] = useState({});
  const [expandedSection, setExpandedSection] = useState(null);

  useEffect(() => {
    loadPreferences();
    detectSystemSettings();
  }, []);

  const loadPreferences = async () => {
    try {
      const userId = await AsyncStorage.getItem('user_id');
      const response = await fetch(`${API_BASE_URL}/accessibility`, {
        headers: { 'x-user-id': userId },
      });
      const data = await response.json();

      if (data.success) {
        setPreferences(data.data);
      }
    } catch (error) {
      errorHandler.logError(error, { operation: 'load accessibility preferences', screen: 'AccessibilitySettingsScreen' });
      Alert.alert('Error', 'Failed to load accessibility preferences');
    } finally {
      setLoading(false);
    }
  };

  const detectSystemSettings = async () => {
    try {
      const [
        screenReaderEnabled,
        reduceMotionEnabled,
        boldTextEnabled,
        grayscaleEnabled,
        invertColorsEnabled,
      ] = await Promise.all([
        AccessibilityInfo.isScreenReaderEnabled(),
        AccessibilityInfo.isReduceMotionEnabled ? AccessibilityInfo.isReduceMotionEnabled() : Promise.resolve(false),
        AccessibilityInfo.isBoldTextEnabled ? AccessibilityInfo.isBoldTextEnabled() : Promise.resolve(false),
        AccessibilityInfo.isGrayscaleEnabled ? AccessibilityInfo.isGrayscaleEnabled() : Promise.resolve(false),
        AccessibilityInfo.isInvertColorsEnabled ? AccessibilityInfo.isInvertColorsEnabled() : Promise.resolve(false),
      ]);

      const settings = {
        voiceOverEnabled: Platform.OS === 'ios' && screenReaderEnabled,
        talkBackEnabled: Platform.OS === 'android' && screenReaderEnabled,
        reduceMotionEnabled,
        boldTextEnabled,
        grayscaleEnabled,
        invertColorsEnabled,
      };

      setSystemSettings(settings);
    } catch (error) {
      errorHandler.logError(error, { operation: 'detect system settings', screen: 'AccessibilitySettingsScreen' });
    }
  };

  const savePreferences = async (updates) => {
    try {
      setSaving(true);
      const userId = await AsyncStorage.getItem('user_id');

      const response = await fetch(`${API_BASE_URL}/accessibility`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify(updates),
      });

      const data = await response.json();

      if (data.success) {
        setPreferences(data.data);
        AccessibilityInfo.announceForAccessibility('Settings saved successfully');
      }
    } catch (error) {
      errorHandler.logError(error, { operation: 'save accessibility preferences', screen: 'AccessibilitySettingsScreen' });
      Alert.alert('Error', 'Failed to save preferences');
    } finally {
      setSaving(false);
    }
  };

  const syncSystemSettings = async () => {
    try {
      const userId = await AsyncStorage.getItem('user_id');

      const response = await fetch(`${API_BASE_URL}/accessibility/sync-system`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify(systemSettings),
      });

      const data = await response.json();

      if (data.success) {
        setPreferences(data.data);
        Alert.alert('Success', 'System settings synced successfully');
        AccessibilityInfo.announceForAccessibility('System settings synced');
      }
    } catch (error) {
      errorHandler.logError(error, { operation: 'sync system settings', screen: 'AccessibilitySettingsScreen' });
      Alert.alert('Error', 'Failed to sync system settings');
    }
  };

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
    AccessibilityInfo.announceForAccessibility(
      `${section} section ${expandedSection === section ? 'collapsed' : 'expanded'}`
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color="#00C1CA"
          accessible={true}
          accessibilityLabel="Loading accessibility settings"
        />
        <Text style={styles.loadingText}>Loading settings...</Text>
      </View>
    );
  }

  if (!preferences) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load preferences</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        accessible={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text
            style={styles.title}
            accessible={true}
            accessibilityRole="header"
            accessibilityLabel="Accessibility Settings"
          >
            Accessibility Settings
          </Text>
          <Text
            style={styles.subtitle}
            accessible={true}
            accessibilityLabel="Customize the app to meet your needs"
          >
            Customize the app to meet your needs
          </Text>
        </View>

        {/* System Settings Alert */}
        {(systemSettings.voiceOverEnabled || systemSettings.talkBackEnabled) && (
          <View
            style={styles.systemAlert}
            accessible={true}
            accessibilityRole="alert"
            accessibilityLabel="Screen reader detected. Tap to sync system settings."
          >
            <Text style={styles.systemAlertTitle}>Screen Reader Detected</Text>
            <Text style={styles.systemAlertText}>
              {Platform.OS === 'ios' ? 'VoiceOver' : 'TalkBack'} is enabled on your device
            </Text>
            <TouchableOpacity
              style={styles.systemAlertButton}
              onPress={syncSystemSettings}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Sync system settings"
              accessibilityHint="Double tap to apply system accessibility settings to the app"
            >
              <Text style={styles.systemAlertButtonText}>Sync Settings</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Screen Reader Section */}
        <AccessibilitySection
          title="Screen Reader"
          expanded={expandedSection === 'screenReader'}
          onToggle={() => toggleSection('screenReader')}
          icon="📱"
        >
          <SettingRow
            label="Enable Screen Reader Support"
            description="Optimize app for VoiceOver and TalkBack"
            value={preferences.screenReader.enabled}
            onValueChange={(value) =>
              savePreferences({
                screenReader: { ...preferences.screenReader, enabled: value },
              })
            }
          />

          {preferences.screenReader.enabled && (
            <>
              <SettingPicker
                label="Verbosity Level"
                description="Amount of information announced"
                value={preferences.screenReader.verbosity}
                options={[
                  { label: 'Minimal', value: 'minimal' },
                  { label: 'Moderate', value: 'moderate' },
                  { label: 'Detailed', value: 'detailed' },
                ]}
                onValueChange={(value) =>
                  savePreferences({
                    screenReader: { ...preferences.screenReader, verbosity: value },
                  })
                }
              />

              <SettingRow
                label="Announce Changes"
                description="Announce dynamic content updates"
                value={preferences.screenReader.announceChanges}
                onValueChange={(value) =>
                  savePreferences({
                    screenReader: { ...preferences.screenReader, announceChanges: value },
                  })
                }
              />

              <SettingRow
                label="Announce Hints"
                description="Read accessibility hints and tips"
                value={preferences.screenReader.announceHints}
                onValueChange={(value) =>
                  savePreferences({
                    screenReader: { ...preferences.screenReader, announceHints: value },
                  })
                }
              />
            </>
          )}
        </AccessibilitySection>

        {/* Visual Accessibility Section */}
        <AccessibilitySection
          title="Visual"
          expanded={expandedSection === 'visual'}
          onToggle={() => toggleSection('visual')}
          icon="👁️"
        >
          <SettingSlider
            label="Font Size"
            description={`${(preferences.visual.fontSize.scale * 100).toFixed(0)}% of default size`}
            value={preferences.visual.fontSize.scale}
            minimumValue={0.5}
            maximumValue={3.0}
            step={0.1}
            onValueChange={(value) =>
              savePreferences({
                visual: {
                  ...preferences.visual,
                  fontSize: { ...preferences.visual.fontSize, scale: value },
                },
              })
            }
          />

          <SettingRow
            label="High Contrast"
            description="Increase contrast for better visibility"
            value={preferences.visual.highContrast.enabled}
            onValueChange={(value) =>
              savePreferences({
                visual: {
                  ...preferences.visual,
                  highContrast: { ...preferences.visual.highContrast, enabled: value },
                },
              })
            }
          />

          <SettingRow
            label="Bold Text"
            description="Make all text bold and easier to read"
            value={preferences.visual.boldText.enabled}
            onValueChange={(value) =>
              savePreferences({
                visual: {
                  ...preferences.visual,
                  boldText: { ...preferences.visual.boldText, enabled: value },
                },
              })
            }
          />

          <SettingRow
            label="Reduce Motion"
            description="Minimize animations and transitions"
            value={preferences.visual.reduceMotion.enabled}
            onValueChange={(value) =>
              savePreferences({
                visual: {
                  ...preferences.visual,
                  reduceMotion: { ...preferences.visual.reduceMotion, enabled: value },
                },
              })
            }
          />

          <SettingRow
            label="Button Shapes"
            description="Show clear button borders"
            value={preferences.visual.buttonShapes}
            onValueChange={(value) =>
              savePreferences({
                visual: { ...preferences.visual, buttonShapes: value },
              })
            }
          />

          <SettingPicker
            label="Color Blindness Mode"
            description="Adjust colors for color vision deficiency"
            value={preferences.visual.colorBlindness.type}
            options={[
              { label: 'None', value: 'none' },
              { label: 'Protanopia (Red-Blind)', value: 'protanopia' },
              { label: 'Deuteranopia (Green-Blind)', value: 'deuteranopia' },
              { label: 'Tritanopia (Blue-Blind)', value: 'tritanopia' },
              { label: 'Monochromacy', value: 'monochromacy' },
            ]}
            onValueChange={(value) =>
              savePreferences({
                visual: {
                  ...preferences.visual,
                  colorBlindness: {
                    ...preferences.visual.colorBlindness,
                    type: value,
                    enabled: value !== 'none',
                  },
                },
              })
            }
          />
        </AccessibilitySection>

        {/* Motor Accessibility Section */}
        <AccessibilitySection
          title="Motor"
          expanded={expandedSection === 'motor'}
          onToggle={() => toggleSection('motor')}
          icon="✋"
        >
          <SettingPicker
            label="Touch Target Size"
            description="Size of buttons and interactive elements"
            value={preferences.motor.touchTarget.size}
            options={[
              { label: 'Standard (44px)', value: 'standard' },
              { label: 'Large (48px)', value: 'large' },
              { label: 'Extra Large (56px)', value: 'extra-large' },
            ]}
            onValueChange={(value) =>
              savePreferences({
                motor: {
                  ...preferences.motor,
                  touchTarget: { ...preferences.motor.touchTarget, size: value },
                },
              })
            }
          />

          <SettingRow
            label="Gesture Alternatives"
            description="Replace swipes with buttons"
            value={preferences.motor.gestureAlternatives.enabled}
            onValueChange={(value) =>
              savePreferences({
                motor: {
                  ...preferences.motor,
                  gestureAlternatives: {
                    ...preferences.motor.gestureAlternatives,
                    enabled: value,
                  },
                },
              })
            }
          />

          <SettingRow
            label="Tap Assistance"
            description="Visual feedback for taps"
            value={preferences.motor.tapAssistance.enabled}
            onValueChange={(value) =>
              savePreferences({
                motor: {
                  ...preferences.motor,
                  tapAssistance: { ...preferences.motor.tapAssistance, enabled: value },
                },
              })
            }
          />

          <SettingSlider
            label="Hold Duration"
            description={`${preferences.motor.holdDuration.toFixed(1)} seconds for long press`}
            value={preferences.motor.holdDuration}
            minimumValue={0.5}
            maximumValue={4.0}
            step={0.5}
            onValueChange={(value) =>
              savePreferences({
                motor: { ...preferences.motor, holdDuration: value },
              })
            }
          />
        </AccessibilitySection>

        {/* Cognitive Accessibility Section */}
        <AccessibilitySection
          title="Cognitive"
          expanded={expandedSection === 'cognitive'}
          onToggle={() => toggleSection('cognitive')}
          icon="🧠"
        >
          <SettingRow
            label="Simplified Mode"
            description="Hide non-essential UI elements"
            value={preferences.cognitive.simplifiedMode.enabled}
            onValueChange={(value) =>
              savePreferences({
                cognitive: {
                  ...preferences.cognitive,
                  simplifiedMode: {
                    ...preferences.cognitive.simplifiedMode,
                    enabled: value,
                  },
                },
              })
            }
          />

          <SettingPicker
            label="Focus Indicators"
            description="Visual style for focused elements"
            value={preferences.cognitive.focusIndicators.style}
            options={[
              { label: 'Subtle', value: 'subtle' },
              { label: 'Standard', value: 'standard' },
              { label: 'Prominent', value: 'prominent' },
            ]}
            onValueChange={(value) =>
              savePreferences({
                cognitive: {
                  ...preferences.cognitive,
                  focusIndicators: {
                    ...preferences.cognitive.focusIndicators,
                    style: value,
                  },
                },
              })
            }
          />

          <SettingRow
            label="Reading Mode"
            description="Increase line height and spacing"
            value={preferences.cognitive.readingMode.enabled}
            onValueChange={(value) =>
              savePreferences({
                cognitive: {
                  ...preferences.cognitive,
                  readingMode: { ...preferences.cognitive.readingMode, enabled: value },
                },
              })
            }
          />

          <SettingRow
            label="Auto-play Videos"
            description="Automatically play video content"
            value={preferences.cognitive.autoplay.videos}
            onValueChange={(value) =>
              savePreferences({
                cognitive: {
                  ...preferences.cognitive,
                  autoplay: { ...preferences.cognitive.autoplay, videos: value },
                },
              })
            }
          />
        </AccessibilitySection>

        {/* Hearing Accessibility Section */}
        <AccessibilitySection
          title="Hearing"
          expanded={expandedSection === 'hearing'}
          onToggle={() => toggleSection('hearing')}
          icon="👂"
        >
          <SettingRow
            label="Captions"
            description="Show captions for video and audio content"
            value={preferences.hearing.captions.enabled}
            onValueChange={(value) =>
              savePreferences({
                hearing: {
                  ...preferences.hearing,
                  captions: { ...preferences.hearing.captions, enabled: value },
                },
              })
            }
          />

          <SettingRow
            label="Visual Alerts"
            description="Flash screen or show banner for notifications"
            value={preferences.hearing.visualAlerts.enabled}
            onValueChange={(value) =>
              savePreferences({
                hearing: {
                  ...preferences.hearing,
                  visualAlerts: { ...preferences.hearing.visualAlerts, enabled: value },
                },
              })
            }
          />

          <SettingRow
            label="Mono Audio"
            description="Combine left and right audio channels"
            value={preferences.hearing.monoAudio}
            onValueChange={(value) =>
              savePreferences({
                hearing: { ...preferences.hearing, monoAudio: value },
              })
            }
          />
        </AccessibilitySection>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('AccessibilityProfiles')}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Manage Profiles"
            accessibilityHint="Double tap to manage accessibility profiles"
          >
            <Text style={styles.quickActionIcon}>📋</Text>
            <Text style={styles.quickActionText}>Manage Profiles</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('AccessibilityPresets')}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Browse Presets"
            accessibilityHint="Double tap to browse accessibility presets"
          >
            <Text style={styles.quickActionIcon}>⚡</Text>
            <Text style={styles.quickActionText}>Browse Presets</Text>
          </TouchableOpacity>
        </View>

        {/* Saving Indicator */}
        {saving && (
          <View
            style={styles.savingIndicator}
            accessible={true}
            accessibilityLiveRegion="polite"
            accessibilityLabel="Saving settings"
          >
            <ActivityIndicator size="small" color="#00C1CA" />
            <Text style={styles.savingText}>Saving...</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

// Reusable Components

const AccessibilitySection = ({ title, expanded, onToggle, icon, children }) => (
  <View style={styles.section}>
    <TouchableOpacity
      style={styles.sectionHeader}
      onPress={onToggle}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={`${title} settings`}
      accessibilityHint={`Double tap to ${expanded ? 'collapse' : 'expand'}`}
      accessibilityState={{ expanded }}
    >
      <View style={styles.sectionHeaderLeft}>
        <Text style={styles.sectionIcon}>{icon}</Text>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <Text style={styles.sectionArrow}>{expanded ? '▼' : '▶'}</Text>
    </TouchableOpacity>

    {expanded && (
      <View
        style={styles.sectionContent}
        accessible={false}
      >
        {children}
      </View>
    )}
  </View>
);

const SettingRow = ({ label, description, value, onValueChange }) => (
  <View
    style={styles.settingRow}
    accessible={true}
    accessibilityRole="switch"
    accessibilityLabel={label}
    accessibilityHint={description}
    accessibilityState={{ checked: value }}
  >
    <View style={styles.settingInfo}>
      <Text style={styles.settingLabel}>{label}</Text>
      <Text style={styles.settingDescription}>{description}</Text>
    </View>
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ false: '#D1D1D6', true: '#00C1CA' }}
      thumbColor="#FFFFFF"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    />
  </View>
);

const SettingSlider = ({
  label,
  description,
  value,
  minimumValue,
  maximumValue,
  step,
  onValueChange,
}) => (
  <View style={styles.settingRow}>
    <View style={styles.settingInfo}>
      <Text
        style={styles.settingLabel}
        accessible={true}
        accessibilityLabel={`${label}: ${description}`}
      >
        {label}
      </Text>
      <Text style={styles.settingDescription}>{description}</Text>
    </View>
    <Slider
      style={styles.slider}
      value={value}
      minimumValue={minimumValue}
      maximumValue={maximumValue}
      step={step}
      onValueChange={onValueChange}
      minimumTrackTintColor="#00C1CA"
      maximumTrackTintColor="#D1D1D6"
      thumbTintColor="#00C1CA"
      accessible={true}
      accessibilityRole="adjustable"
      accessibilityLabel={`${label} slider`}
      accessibilityHint="Swipe up or down to adjust"
      accessibilityValue={{
        min: minimumValue,
        max: maximumValue,
        now: value,
      }}
    />
  </View>
);

const SettingPicker = ({ label, description, value, options, onValueChange }) => {
  const [showPicker, setShowPicker] = useState(false);
  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <View style={styles.settingRow}>
      <View style={styles.settingInfo}>
        <Text
          style={styles.settingLabel}
          accessible={true}
          accessibilityLabel={label}
        >
          {label}
        </Text>
        <Text style={styles.settingDescription}>{description}</Text>
        <TouchableOpacity
          style={styles.pickerButton}
          onPress={() => setShowPicker(!showPicker)}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={`Current selection: ${selectedOption?.label || 'None'}`}
          accessibilityHint="Double tap to change"
        >
          <Text style={styles.pickerButtonText}>{selectedOption?.label || 'Select'}</Text>
        </TouchableOpacity>

        {showPicker && (
          <View style={styles.pickerOptions}>
            {options.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.pickerOption,
                  option.value === value && styles.pickerOptionSelected,
                ]}
                onPress={() => {
                  onValueChange(option.value);
                  setShowPicker(false);
                  AccessibilityInfo.announceForAccessibility(`${option.label} selected`);
                }}
                accessible={true}
                accessibilityRole="radio"
                accessibilityLabel={option.label}
                accessibilityState={{ selected: option.value === value }}
              >
                <Text
                  style={[
                    styles.pickerOptionText,
                    option.value === value && styles.pickerOptionTextSelected,
                  ]}
                >
                  {option.label}
                </Text>
                {option.value === value && (
                  <Text style={styles.pickerOptionCheck}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  errorText: {
    fontSize: 16,
    color: '#F44336',
  },
  header: {
    padding: 20,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  systemAlert: {
    backgroundColor: '#E3F2FD',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  systemAlertTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1976D2',
    marginBottom: 8,
  },
  systemAlertText: {
    fontSize: 14,
    color: '#1565C0',
    marginBottom: 12,
  },
  systemAlertButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  systemAlertButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FAFAFA',
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sectionIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  sectionArrow: {
    fontSize: 14,
    color: '#999',
  },
  sectionContent: {
    padding: 16,
    paddingTop: 0,
  },
  settingRow: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  settingInfo: {
    flex: 1,
    marginBottom: 8,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
  },
  slider: {
    width: '100%',
    height: 40,
    marginTop: 8,
  },
  pickerButton: {
    backgroundColor: '#F5F5F5',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#D1D1D6',
  },
  pickerButtonText: {
    fontSize: 16,
    color: '#333',
  },
  pickerOptions: {
    marginTop: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    overflow: 'hidden',
  },
  pickerOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  pickerOptionSelected: {
    backgroundColor: '#E8F5E9',
  },
  pickerOptionText: {
    fontSize: 16,
    color: '#333',
  },
  pickerOptionTextSelected: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  pickerOptionCheck: {
    fontSize: 18,
    color: '#4CAF50',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 24,
  },
  quickActionButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  quickActionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  savingIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  savingText: {
    marginLeft: 12,
    fontSize: 14,
    color: '#666',
  },
});

export default AccessibilitySettingsScreen;
