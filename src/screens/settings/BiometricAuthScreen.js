/**
 * Biometric Authentication Screen
 * Configure and manage biometric authentication settings
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  StyleSheet,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import CoreLibrary from '../../core/registry';
import { ErrorManager } from '../../shared/ErrorManager';

const BiometricAuthScreen = ({ navigation, route }) => {
  const [biometricTypes, setBiometricTypes] = useState([]);
  const [isBiometricAvailable, setIsBiometricAvailable] = useState(false);
  const [isBiometricEnrolled, setIsBiometricEnrolled] = useState(false);
  const [settings, setSettings] = useState({
    biometricEnabled: false,
    requireBiometricOnAppStart: false,
    requireBiometricAfterInactivity: false,
    inactivityTimeout: 5, // minutes
    allowFallbackToPin: true,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [testingBiometric, setTestingBiometric] = useState(false);

  useEffect(() => {
    checkBiometricAvailability();
    loadBiometricSettings();
  }, []);

  const checkBiometricAvailability = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      setIsBiometricAvailable(compatible);

      if (compatible) {
        const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
        setBiometricTypes(types);

        const enrolled = await LocalAuthentication.isEnrolledAsync();
        setIsBiometricEnrolled(enrolled);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'BiometricAuthScreen',
        error: 'Failed to check biometric availability',
        stack: error.stack
      });
    }
  };

  const loadBiometricSettings = async () => {
    try {
      const biometricSettings = await CoreLibrary.getBiometricSettings();
      setSettings(biometricSettings);
    } catch (error) {
      ErrorManager.logError({
        component: 'BiometricAuthScreen',
        error: 'Failed to load biometric settings',
        stack: error.stack
      });
    }
  };

  const updateSetting = async (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);

    try {
      await CoreLibrary.updateBiometricSettings(newSettings);
    } catch (error) {
      ErrorManager.logError({
        component: 'BiometricAuthScreen',
        error: 'Failed to update biometric setting',
        stack: error.stack
      });
      // Revert the change on error
      setSettings(settings);
      Alert.alert('Error', 'Failed to update setting. Please try again.');
    }
  };

  const testBiometricAuthentication = async () => {
    if (!isBiometricAvailable || !isBiometricEnrolled) {
      Alert.alert('Not Available', 'Biometric authentication is not available on this device.');
      return;
    }

    setTestingBiometric(true);

    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to test biometric settings',
        fallbackLabel: settings.allowFallbackToPin ? 'Use PIN' : '',
        disableDeviceFallback: !settings.allowFallbackToPin,
      });

      if (result.success) {
        Alert.alert('Success', 'Biometric authentication successful!');
      } else {
        Alert.alert('Failed', 'Biometric authentication failed or was cancelled.');
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'BiometricAuthScreen',
        error: 'Biometric authentication test failed',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to test biometric authentication.');
    } finally {
      setTestingBiometric(false);
    }
  };

  const getBiometricTypeName = (type) => {
    switch (type) {
      case LocalAuthentication.AuthenticationType.FINGERPRINT:
        return 'Fingerprint';
      case LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION:
        return 'Face ID';
      case LocalAuthentication.AuthenticationType.IRIS:
        return 'Iris';
      default:
        return 'Biometric';
    }
  };

  const renderBiometricStatus = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Biometric Status</Text>

      <View style={styles.statusCard}>
        <View style={styles.statusRow}>
          <MaterialIcons
            name={isBiometricAvailable ? "check-circle" : "cancel"}
            size={24}
            color={isBiometricAvailable ? "#28A745" : "#DC3545"}
          />
          <View style={styles.statusText}>
            <Text style={styles.statusTitle}>Hardware Available</Text>
            <Text style={styles.statusDescription}>
              {isBiometricAvailable
                ? 'Your device supports biometric authentication'
                : 'Biometric authentication is not supported on this device'
              }
            </Text>
          </View>
        </View>

        {isBiometricAvailable && (
          <View style={styles.statusRow}>
            <MaterialIcons
              name={isBiometricEnrolled ? "check-circle" : "cancel"}
              size={24}
              color={isBiometricEnrolled ? "#28A745" : "#DC3545"}
            />
            <View style={styles.statusText}>
              <Text style={styles.statusTitle}>Biometric Enrolled</Text>
              <Text style={styles.statusDescription}>
                {isBiometricEnrolled
                  ? `${biometricTypes.map(getBiometricTypeName).join(', ')} enrolled`
                  : 'No biometric authentication methods are enrolled'
                }
              </Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );

  const renderBiometricSettings = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Authentication Settings</Text>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>Enable Biometric Authentication</Text>
          <Text style={styles.settingDescription}>
            Use biometric authentication to access the app
          </Text>
        </View>
        <Switch
          value={settings.biometricEnabled}
          onValueChange={(value) => updateSetting('biometricEnabled', value)}
          disabled={!isBiometricAvailable || !isBiometricEnrolled}
        />
      </View>

      {settings.biometricEnabled && (
        <>
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Require on App Start</Text>
              <Text style={styles.settingDescription}>
                Always require biometric authentication when opening the app
              </Text>
            </View>
            <Switch
              value={settings.requireBiometricOnAppStart}
              onValueChange={(value) => updateSetting('requireBiometricOnAppStart', value)}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Require After Inactivity</Text>
              <Text style={styles.settingDescription}>
                Require biometric authentication after period of inactivity
              </Text>
            </View>
            <Switch
              value={settings.requireBiometricAfterInactivity}
              onValueChange={(value) => updateSetting('requireBiometricAfterInactivity', value)}
            />
          </View>

          {settings.requireBiometricAfterInactivity && (
            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingTitle}>Inactivity Timeout</Text>
                <Text style={styles.settingDescription}>
                  Minutes of inactivity before requiring authentication
                </Text>
              </View>
              <View style={styles.timeoutSelector}>
                <TouchableOpacity
                  style={styles.timeoutButton}
                  onPress={() => {
                    const newTimeout = Math.max(1, settings.inactivityTimeout - 1);
                    updateSetting('inactivityTimeout', newTimeout);
                  }}
                >
                  <MaterialIcons name="remove" size={20} color="#007AFF" />
                </TouchableOpacity>
                <Text style={styles.timeoutValue}>{settings.inactivityTimeout}</Text>
                <TouchableOpacity
                  style={styles.timeoutButton}
                  onPress={() => {
                    const newTimeout = Math.min(60, settings.inactivityTimeout + 1);
                    updateSetting('inactivityTimeout', newTimeout);
                  }}
                >
                  <MaterialIcons name="add" size={20} color="#007AFF" />
                </TouchableOpacity>
              </View>
            </View>
          )}

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Allow PIN Fallback</Text>
              <Text style={styles.settingDescription}>
                Allow fallback to device PIN when biometric fails
              </Text>
            </View>
            <Switch
              value={settings.allowFallbackToPin}
              onValueChange={(value) => updateSetting('allowFallbackToPin', value)}
            />
          </View>
        </>
      )}
    </View>
  );

  const renderTestSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Test Authentication</Text>

      <TouchableOpacity
        style={[
          styles.testButton,
          (!isBiometricAvailable || !isBiometricEnrolled) && styles.testButtonDisabled
        ]}
        onPress={testBiometricAuthentication}
        disabled={!isBiometricAvailable || !isBiometricEnrolled || testingBiometric}
      >
        {testingBiometric ? (
          <ActivityIndicator color="#FFF" size="small" />
        ) : (
          <>
            <MaterialIcons name="fingerprint" size={20} color="#FFF" />
            <Text style={styles.testButtonText}>Test Biometric Authentication</Text>
          </>
        )}
      </TouchableOpacity>

      {(!isBiometricAvailable || !isBiometricEnrolled) && (
        <Text style={styles.testNote}>
          {!isBiometricAvailable
            ? 'Biometric authentication is not supported on this device.'
            : 'No biometric authentication methods are enrolled on this device.'
          }
        </Text>
      )}
    </View>
  );

  const renderSecurityInfo = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Security Information</Text>

      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <MaterialIcons name="security" size={20} color="#007AFF" />
          <Text style={styles.infoText}>
            Biometric data is stored securely on your device and never transmitted to our servers.
          </Text>
        </View>

        <View style={styles.infoRow}>
          <MaterialIcons name="privacy-tip" size={20} color="#007AFF" />
          <Text style={styles.infoText}>
            Your biometric authentication preferences are encrypted and stored locally.
          </Text>
        </View>

        <View style={styles.infoRow}>
          <MaterialIcons name="info" size={20} color="#007AFF" />
          <Text style={styles.infoText}>
            You can change these settings at any time in your device settings.
          </Text>
        </View>
      </View>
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
        <Text style={styles.headerTitle}>Biometric Authentication</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
      >
        {renderBiometricStatus()}
        {renderBiometricSettings()}
        {renderTestSection()}
        {renderSecurityInfo()}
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
  statusCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  statusText: {
    flex: 1,
    marginLeft: 12,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  statusDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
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
    flex: 1,
    marginRight: 16,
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
  timeoutSelector: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeoutButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0F8FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeoutValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginHorizontal: 16,
    minWidth: 30,
    textAlign: 'center',
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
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
  testNote: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 12,
    fontStyle: 'italic',
  },
  infoCard: {
    backgroundColor: '#F0F8FF',
    borderRadius: 8,
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 12,
    lineHeight: 20,
    flex: 1,
  },
});

export default BiometricAuthScreen;