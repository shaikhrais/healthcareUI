/**
 * Push Notifications Screen
 * Manage push notification preferences and settings
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import CoreLibrary from '../../core/registry';
import { ErrorManager } from '../../shared/ErrorManager';

const PushNotificationsScreen = ({ navigation, route }) => {
  const [permissions, setPermissions] = useState(null);
  const [notificationSettings, setNotificationSettings] = useState({
    enabled: true,
    appointmentReminders: true,
    medicationReminders: true,
    testResults: true,
    messages: true,
    emergencyAlerts: true,
    marketing: false,
    soundEnabled: true,
    vibrationEnabled: true,
    quietHours: {
      enabled: false,
      startTime: '22:00',
      endTime: '08:00',
    },
  });

  const [isLoading, setIsLoading] = useState(false);
  const [testNotificationSent, setTestNotificationSent] = useState(false);

  useEffect(() => {
    checkPermissions();
    loadNotificationSettings();
  }, []);

  const checkPermissions = async () => {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      setPermissions(status);

      if (status !== 'granted') {
        // Request permissions if not granted
        const { status: newStatus } = await Notifications.requestPermissionsAsync();
        setPermissions(newStatus);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'PushNotificationsScreen',
        error: 'Failed to check notification permissions',
        stack: error.stack
      });
      setPermissions('denied');
    }
  };

  const loadNotificationSettings = async () => {
    try {
      const settings = await CoreLibrary.getNotificationSettings();
      setNotificationSettings(settings);
    } catch (error) {
      ErrorManager.logError({
        component: 'PushNotificationsScreen',
        error: 'Failed to load notification settings',
        stack: error.stack
      });
    }
  };

  const updateSetting = async (key, value) => {
    const newSettings = { ...notificationSettings, [key]: value };
    setNotificationSettings(newSettings);

    try {
      await CoreLibrary.updateNotificationSettings(newSettings);
    } catch (error) {
      ErrorManager.logError({
        component: 'PushNotificationsScreen',
        error: 'Failed to update notification setting',
        stack: error.stack
      });

      // Revert the change
      setNotificationSettings(notificationSettings);
      Alert.alert('Error', 'Failed to update setting. Please try again.');
    }
  };

  const updateNestedSetting = async (parentKey, childKey, value) => {
    const newSettings = {
      ...notificationSettings,
      [parentKey]: {
        ...notificationSettings[parentKey],
        [childKey]: value,
      },
    };
    setNotificationSettings(newSettings);

    try {
      await CoreLibrary.updateNotificationSettings(newSettings);
    } catch (error) {
      ErrorManager.logError({
        component: 'PushNotificationsScreen',
        error: 'Failed to update nested notification setting',
        stack: error.stack
      });

      // Revert the change
      setNotificationSettings(notificationSettings);
      Alert.alert('Error', 'Failed to update setting. Please try again.');
    }
  };

  const requestPermissions = async () => {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      setPermissions(status);

      if (status === 'granted') {
        Alert.alert('Success', 'Notification permissions granted!');
      } else {
        Alert.alert(
          'Permissions Required',
          'Please enable notifications in your device settings to receive important health updates.'
        );
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'PushNotificationsScreen',
        error: 'Failed to request notification permissions',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to request permissions. Please try again.');
    }
  };

  const sendTestNotification = async () => {
    if (permissions !== 'granted') {
      Alert.alert('Permissions Required', 'Please enable notifications first.');
      return;
    }

    setIsLoading(true);
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Test Notification',
          body: 'This is a test notification from your healthcare app.',
          sound: notificationSettings.soundEnabled,
          vibrate: notificationSettings.vibrationEnabled ? [0, 250, 250, 250] : false,
        },
        trigger: null, // Send immediately
      });

      setTestNotificationSent(true);
      setTimeout(() => setTestNotificationSent(false), 3000);

      Alert.alert('Test Sent', 'Check your device for the test notification.');
    } catch (error) {
      ErrorManager.logError({
        component: 'PushNotificationsScreen',
        error: 'Failed to send test notification',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to send test notification. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderPermissionsStatus = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Notification Permissions</Text>

      <View style={styles.permissionCard}>
        <View style={styles.permissionRow}>
          <MaterialIcons
            name={permissions === 'granted' ? "notifications-active" : "notifications-off"}
            size={24}
            color={permissions === 'granted' ? "#28A745" : "#DC3545"}
          />
          <View style={styles.permissionText}>
            <Text style={styles.permissionTitle}>
              {permissions === 'granted' ? 'Notifications Enabled' : 'Notifications Disabled'}
            </Text>
            <Text style={styles.permissionDescription}>
              {permissions === 'granted'
                ? 'You will receive notifications for important health updates.'
                : 'Enable notifications to receive appointment reminders and health alerts.'
              }
            </Text>
          </View>
          {permissions !== 'granted' && (
            <TouchableOpacity
              style={styles.permissionButton}
              onPress={requestPermissions}
            >
              <Text style={styles.permissionButtonText}>Enable</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

  const renderGeneralSettings = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>General Settings</Text>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>Enable Notifications</Text>
          <Text style={styles.settingDescription}>
            Receive push notifications from the app
          </Text>
        </View>
        <Switch
          value={notificationSettings.enabled}
          onValueChange={(value) => updateSetting('enabled', value)}
          disabled={permissions !== 'granted'}
        />
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>Sound</Text>
          <Text style={styles.settingDescription}>
            Play notification sounds
          </Text>
        </View>
        <Switch
          value={notificationSettings.soundEnabled}
          onValueChange={(value) => updateSetting('soundEnabled', value)}
          disabled={!notificationSettings.enabled}
        />
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>Vibration</Text>
          <Text style={styles.settingDescription}>
            Vibrate device for notifications
          </Text>
        </View>
        <Switch
          value={notificationSettings.vibrationEnabled}
          onValueChange={(value) => updateSetting('vibrationEnabled', value)}
          disabled={!notificationSettings.enabled}
        />
      </View>
    </View>
  );

  const renderNotificationTypes = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Notification Types</Text>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <MaterialIcons name="event" size={24} color="#007AFF" />
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Appointment Reminders</Text>
            <Text style={styles.settingDescription}>
              Get notified about upcoming appointments
            </Text>
          </View>
        </View>
        <Switch
          value={notificationSettings.appointmentReminders}
          onValueChange={(value) => updateSetting('appointmentReminders', value)}
          disabled={!notificationSettings.enabled}
        />
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <MaterialIcons name="medication" size={24} color="#28A745" />
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Medication Reminders</Text>
            <Text style={styles.settingDescription}>
              Reminders to take your medications
            </Text>
          </View>
        </View>
        <Switch
          value={notificationSettings.medicationReminders}
          onValueChange={(value) => updateSetting('medicationReminders', value)}
          disabled={!notificationSettings.enabled}
        />
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <MaterialIcons name="science" size={24} color="#FFC107" />
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Test Results</Text>
            <Text style={styles.settingDescription}>
              Notifications when test results are available
            </Text>
          </View>
        </View>
        <Switch
          value={notificationSettings.testResults}
          onValueChange={(value) => updateSetting('testResults', value)}
          disabled={!notificationSettings.enabled}
        />
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <MaterialIcons name="message" size={24} color="#9C27B0" />
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Messages</Text>
            <Text style={styles.settingDescription}>
              Secure messages from healthcare providers
            </Text>
          </View>
        </View>
        <Switch
          value={notificationSettings.messages}
          onValueChange={(value) => updateSetting('messages', value)}
          disabled={!notificationSettings.enabled}
        />
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <MaterialIcons name="warning" size={24} color="#DC3545" />
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Emergency Alerts</Text>
            <Text style={styles.settingDescription}>
              Critical health alerts and emergency notifications
            </Text>
          </View>
        </View>
        <Switch
          value={notificationSettings.emergencyAlerts}
          onValueChange={(value) => updateSetting('emergencyAlerts', value)}
          disabled={!notificationSettings.enabled}
        />
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <MaterialIcons name="campaign" size={24} color="#FF5722" />
          <View style={styles.settingText}>
            <Text style={styles.settingTitle}>Marketing</Text>
            <Text style={styles.settingDescription}>
              Health tips, wellness content, and promotional offers
            </Text>
          </View>
        </View>
        <Switch
          value={notificationSettings.marketing}
          onValueChange={(value) => updateSetting('marketing', value)}
          disabled={!notificationSettings.enabled}
        />
      </View>
    </View>
  );

  const renderQuietHours = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Quiet Hours</Text>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>Enable Quiet Hours</Text>
          <Text style={styles.settingDescription}>
            Suppress notifications during specified hours
          </Text>
        </View>
        <Switch
          value={notificationSettings.quietHours.enabled}
          onValueChange={(value) => updateNestedSetting('quietHours', 'enabled', value)}
          disabled={!notificationSettings.enabled}
        />
      </View>

      {notificationSettings.quietHours.enabled && (
        <View style={styles.quietHoursSettings}>
          <View style={styles.timeSetting}>
            <Text style={styles.timeLabel}>Start Time</Text>
            <TouchableOpacity style={styles.timeButton}>
              <Text style={styles.timeText}>
                {notificationSettings.quietHours.startTime}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.timeSetting}>
            <Text style={styles.timeLabel}>End Time</Text>
            <TouchableOpacity style={styles.timeButton}>
              <Text style={styles.timeText}>
                {notificationSettings.quietHours.endTime}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );

  const renderTestSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Test Notifications</Text>

      <TouchableOpacity
        style={[
          styles.testButton,
          (!notificationSettings.enabled || permissions !== 'granted') && styles.testButtonDisabled
        ]}
        onPress={sendTestNotification}
        disabled={!notificationSettings.enabled || permissions !== 'granted' || isLoading}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#FFF" />
        ) : (
          <MaterialIcons name="send" size={20} color="#FFF" />
        )}
        <Text style={styles.testButtonText}>
          {isLoading ? 'Sending...' : 'Send Test Notification'}
        </Text>
      </TouchableOpacity>

      {testNotificationSent && (
        <View style={styles.testSuccess}>
          <MaterialIcons name="check-circle" size={20} color="#28A745" />
          <Text style={styles.testSuccessText}>Test notification sent!</Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Push Notifications</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
      >
        {renderPermissionsStatus()}
        {renderGeneralSettings()}
        {renderNotificationTypes()}
        {renderQuietHours()}
        {renderTestSection()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  section: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  permissionCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
  },
  permissionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  permissionText: {
    flex: 1,
    marginLeft: 12,
  },
  permissionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  permissionDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  permissionButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  permissionButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '500',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 16,
  },
  settingText: {
    marginLeft: 12,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  quietHoursSettings: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
    marginTop: 16,
  },
  timeSetting: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  timeLabel: {
    fontSize: 16,
    color: '#333',
  },
  timeButton: {
    backgroundColor: '#FFF',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  timeText: {
    fontSize: 16,
    color: '#333',
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#28A745',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  testButtonDisabled: {
    backgroundColor: '#CCC',
  },
  testButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  testSuccess: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#D4EDDA',
    borderRadius: 8,
  },
  testSuccessText: {
    color: '#155724',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
});

export default PushNotificationsScreen;