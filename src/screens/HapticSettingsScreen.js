/**
 * Haptic Settings Screen
 * TASK-14.20 - Haptic Feedback
 *
 * Comprehensive haptic feedback settings with real-time testing
 * Features:
 * - Global haptic toggle
 * - Master intensity control
 * - Per-interaction settings
 * - Context-aware settings (quiet hours, battery saver, focus mode)
 * - Profile management
 * - Test haptics for each interaction
 * - Presets for common use cases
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
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';

const API_BASE_URL = 'http://localhost:3001/api';

const HAPTIC_TYPES = {
  light: Haptics.ImpactFeedbackStyle.Light,
  medium: Haptics.ImpactFeedbackStyle.Medium,
  heavy: Haptics.ImpactFeedbackStyle.Heavy,
  selection: Haptics.NotificationFeedbackType.Success,
  soft: Haptics.ImpactFeedbackStyle.Soft,
  rigid: Haptics.ImpactFeedbackStyle.Rigid,
};

const HapticSettingsScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [preferences, setPreferences] = useState(null);
  const [expandedSection, setExpandedSection] = useState(null);

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const userId = await AsyncStorage.getItem('user_id');
      const response = await fetch(`${API_BASE_URL}/haptics`, {
        headers: { 'x-user-id': userId },
      });
      const data = await response.json();

      if (data.success) {
        setPreferences(data.data);
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
      Alert.alert('Error', 'Failed to load haptic preferences');
    } finally {
      setLoading(false);
    }
  };

  const savePreferences = async (updates) => {
    try {
      setSaving(true);
      const userId = await AsyncStorage.getItem('user_id');

      const response = await fetch(`${API_BASE_URL}/haptics`, {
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
      }
    } catch (error) {
      console.error('Error saving preferences:', error);
      Alert.alert('Error', 'Failed to save preferences');
    } finally {
      setSaving(false);
    }
  };

  const toggleHaptics = async (enabled) => {
    try {
      if (enabled) {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }

      const userId = await AsyncStorage.getItem('user_id');
      const response = await fetch(`${API_BASE_URL}/haptics/toggle`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify({ enabled }),
      });

      const data = await response.json();
      if (data.success) {
        setPreferences({ ...preferences, enabled });
      }
    } catch (error) {
      console.error('Error toggling haptics:', error);
    }
  };

  const updateMasterIntensity = async (intensity) => {
    try {
      const userId = await AsyncStorage.getItem('user_id');
      const response = await fetch(`${API_BASE_URL}/haptics/master-intensity`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify({ intensity }),
      });

      const data = await response.json();
      if (data.success) {
        setPreferences({ ...preferences, masterIntensity: intensity });
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    } catch (error) {
      console.error('Error updating master intensity:', error);
    }
  };

  const testHaptic = async (interactionType) => {
    try {
      const userId = await AsyncStorage.getItem('user_id');
      const response = await fetch(`${API_BASE_URL}/haptics/test/${interactionType}`, {
        method: 'POST',
        headers: { 'x-user-id': userId },
      });

      const data = await response.json();
      if (data.success && data.data.enabled) {
        const hapticType = HAPTIC_TYPES[data.data.type] || Haptics.ImpactFeedbackStyle.Medium;

        if (Platform.OS === 'ios') {
          await Haptics.impactAsync(hapticType);
        } else {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
      }
    } catch (error) {
      console.error('Error testing haptic:', error);
    }
  };

  const updateInteraction = async (interactionType, updates) => {
    try {
      const userId = await AsyncStorage.getItem('user_id');
      const response = await fetch(`${API_BASE_URL}/haptics/interactions/${interactionType}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify(updates),
      });

      const data = await response.json();
      if (data.success) {
        const newInteractions = { ...preferences.interactions };
        newInteractions[interactionType] = data.data;
        setPreferences({ ...preferences, interactions: newInteractions });
      }
    } catch (error) {
      console.error('Error updating interaction:', error);
    }
  };

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00C1CA" />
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
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Haptic Feedback</Text>
          <Text style={styles.subtitle}>Customize vibration and touch feedback</Text>
        </View>

        {/* Master Control */}
        <View style={styles.masterControl}>
          <View style={styles.masterToggle}>
            <View>
              <Text style={styles.masterLabel}>Haptic Feedback</Text>
              <Text style={styles.masterSubtitle}>
                {preferences.enabled ? 'Enabled' : 'Disabled'}
              </Text>
            </View>
            <Switch
              value={preferences.enabled}
              onValueChange={toggleHaptics}
              trackColor={{ false: '#D1D1D6', true: '#00C1CA' }}
              thumbColor="#FFFFFF"
            />
          </View>

          {preferences.enabled && (
            <View style={styles.intensityControl}>
              <View style={styles.intensityHeader}>
                <Text style={styles.intensityLabel}>Master Intensity</Text>
                <Text style={styles.intensityValue}>
                  {Math.round(preferences.masterIntensity * 100)}%
                </Text>
              </View>
              <Slider
                style={styles.slider}
                value={preferences.masterIntensity}
                minimumValue={0}
                maximumValue={1}
                step={0.05}
                onValueChange={updateMasterIntensity}
                minimumTrackTintColor="#00C1CA"
                maximumTrackTintColor="#D1D1D6"
                thumbTintColor="#00C1CA"
              />
              <View style={styles.intensityLabels}>
                <Text style={styles.intensityLabelText}>Soft</Text>
                <Text style={styles.intensityLabelText}>Strong</Text>
              </View>
            </View>
          )}
        </View>

        {/* UI Interactions */}
        <HapticSection
          title="UI Interactions"
          icon="📱"
          expanded={expandedSection === 'ui'}
          onToggle={() => toggleSection('ui')}
        >
          <InteractionRow
            label="Button Press"
            description="Feedback when tapping buttons"
            interaction={preferences.interactions.buttonPress}
            onUpdate={(updates) => updateInteraction('buttonPress', updates)}
            onTest={() => testHaptic('buttonPress')}
          />
          <InteractionRow
            label="Switch Toggle"
            description="Feedback when toggling switches"
            interaction={preferences.interactions.switchToggle}
            onUpdate={(updates) => updateInteraction('switchToggle', updates)}
            onTest={() => testHaptic('switchToggle')}
          />
          <InteractionRow
            label="Slider Change"
            description="Feedback when adjusting sliders"
            interaction={preferences.interactions.sliderChange}
            onUpdate={(updates) => updateInteraction('sliderChange', updates)}
            onTest={() => testHaptic('sliderChange')}
          />
          <InteractionRow
            label="Picker Scroll"
            description="Feedback when scrolling pickers"
            interaction={preferences.interactions.pickerScroll}
            onUpdate={(updates) => updateInteraction('pickerScroll', updates)}
            onTest={() => testHaptic('pickerScroll')}
          />
        </HapticSection>

        {/* Navigation */}
        <HapticSection
          title="Navigation"
          icon="🧭"
          expanded={expandedSection === 'navigation'}
          onToggle={() => toggleSection('navigation')}
        >
          <InteractionRow
            label="Screen Navigation"
            description="Feedback when switching screens"
            interaction={preferences.interactions.navigation}
            onUpdate={(updates) => updateInteraction('navigation', updates)}
            onTest={() => testHaptic('navigation')}
          />
          <InteractionRow
            label="Swipe Gestures"
            description="Feedback for swipe actions"
            interaction={preferences.interactions.swipeGesture}
            onUpdate={(updates) => updateInteraction('swipeGesture', updates)}
            onTest={() => testHaptic('swipeGesture')}
          />
          <InteractionRow
            label="Pull to Refresh"
            description="Feedback when refreshing content"
            interaction={preferences.interactions.pullToRefresh}
            onUpdate={(updates) => updateInteraction('pullToRefresh', updates)}
            onTest={() => testHaptic('pullToRefresh')}
          />
        </HapticSection>

        {/* Notifications */}
        <HapticSection
          title="Notifications & Alerts"
          icon="🔔"
          expanded={expandedSection === 'notifications'}
          onToggle={() => toggleSection('notifications')}
        >
          <InteractionRow
            label="Notification Received"
            description="Feedback for new notifications"
            interaction={preferences.interactions.notificationReceived}
            onUpdate={(updates) => updateInteraction('notificationReceived', updates)}
            onTest={() => testHaptic('notificationReceived')}
          />
          <InteractionRow
            label="Error Alert"
            description="Feedback for error messages"
            interaction={preferences.interactions.errorAlert}
            onUpdate={(updates) => updateInteraction('errorAlert', updates)}
            onTest={() => testHaptic('errorAlert')}
          />
          <InteractionRow
            label="Success Feedback"
            description="Feedback for successful actions"
            interaction={preferences.interactions.successFeedback}
            onUpdate={(updates) => updateInteraction('successFeedback', updates)}
            onTest={() => testHaptic('successFeedback')}
          />
          <InteractionRow
            label="Warning Alert"
            description="Feedback for warnings"
            interaction={preferences.interactions.warningAlert}
            onUpdate={(updates) => updateInteraction('warningAlert', updates)}
            onTest={() => testHaptic('warningAlert')}
          />
        </HapticSection>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('HapticProfiles')}
            onPressIn={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          >
            <Text style={styles.quickActionIcon}>📋</Text>
            <Text style={styles.quickActionText}>Profiles</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('HapticPresets')}
            onPressIn={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          >
            <Text style={styles.quickActionIcon}>⚡</Text>
            <Text style={styles.quickActionText}>Presets</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('HapticContextual')}
            onPressIn={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          >
            <Text style={styles.quickActionIcon}>⚙️</Text>
            <Text style={styles.quickActionText}>Advanced</Text>
          </TouchableOpacity>
        </View>

        {/* Saving Indicator */}
        {saving && (
          <View style={styles.savingIndicator}>
            <ActivityIndicator size="small" color="#00C1CA" />
            <Text style={styles.savingText}>Saving...</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

// Reusable Components

const HapticSection = ({ title, icon, expanded, onToggle, children }) => (
  <View style={styles.section}>
    <TouchableOpacity
      style={styles.sectionHeader}
      onPress={onToggle}
      onPressIn={() => Haptics.selectionAsync()}
    >
      <View style={styles.sectionHeaderLeft}>
        <Text style={styles.sectionIcon}>{icon}</Text>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <Text style={styles.sectionArrow}>{expanded ? '▼' : '▶'}</Text>
    </TouchableOpacity>

    {expanded && <View style={styles.sectionContent}>{children}</View>}
  </View>
);

const InteractionRow = ({ label, description, interaction, onUpdate, onTest }) => {
  return (
    <View style={styles.interactionRow}>
      <View style={styles.interactionHeader}>
        <View style={styles.interactionInfo}>
          <Text style={styles.interactionLabel}>{label}</Text>
          <Text style={styles.interactionDescription}>{description}</Text>
        </View>
        <View style={styles.interactionControls}>
          <Switch
            value={interaction.enabled}
            onValueChange={(enabled) => {
              onUpdate({ enabled });
              if (enabled) {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
            }}
            trackColor={{ false: '#D1D1D6', true: '#00C1CA' }}
            thumbColor="#FFFFFF"
          />
          {interaction.enabled && (
            <TouchableOpacity
              style={styles.testButton}
              onPress={onTest}
            >
              <Text style={styles.testButtonText}>Test</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {interaction.enabled && (
        <View style={styles.interactionDetails}>
          <View style={styles.intensityRow}>
            <Text style={styles.detailLabel}>Intensity</Text>
            <Text style={styles.detailValue}>
              {Math.round((interaction.intensity || 0.75) * 100)}%
            </Text>
          </View>
          <Slider
            style={styles.miniSlider}
            value={interaction.intensity || 0.75}
            minimumValue={0}
            maximumValue={1}
            step={0.05}
            onValueChange={(intensity) => {
              onUpdate({ intensity });
            }}
            onSlidingComplete={() => {
              Haptics.selectionAsync();
            }}
            minimumTrackTintColor="#00C1CA"
            maximumTrackTintColor="#D1D1D6"
            thumbTintColor="#00C1CA"
          />
        </View>
      )}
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
  masterControl: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 20,
    borderRadius: 12,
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
  masterToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  masterLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  masterSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  intensityControl: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  intensityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  intensityLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  intensityValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#00C1CA',
  },
  slider: {
    width: '100%',
    height: 40,
  },
  intensityLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  intensityLabelText: {
    fontSize: 12,
    color: '#999',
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
  interactionRow: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  interactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  interactionInfo: {
    flex: 1,
    marginRight: 12,
  },
  interactionLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  interactionDescription: {
    fontSize: 14,
    color: '#666',
  },
  interactionControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  testButton: {
    backgroundColor: '#00C1CA',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginLeft: 8,
  },
  testButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  interactionDetails: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  intensityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#00C1CA',
  },
  miniSlider: {
    width: '100%',
    height: 30,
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
    marginHorizontal: 4,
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

export default HapticSettingsScreen;
