import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BaseView from '../../views/BaseView';
import CoreLibrary from '../../core/registry';

class BiometricAuthScreen extends BaseView {
  constructor(props) {
    super(props);
    this.state = {
      ...this.state,
      biometricEnabled: false,
      availableBiometrics: [],
      authStatus: 'idle', // idle, authenticating, success, failed
      lastAuthTime: null,
      authHistory: [],
      loading: false,
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.checkBiometricAvailability();
    this.loadAuthSettings();
  }

  checkBiometricAvailability = async () => {
    try {
      // Simulate checking biometric availability
      const mockBiometrics = [
        { type: 'fingerprint', available: true, enrolled: true },
        { type: 'face', available: true, enrolled: false },
        { type: 'iris', available: false, enrolled: false },
      ];

      this.setState({
        availableBiometrics: mockBiometrics.filter(bio => bio.available)
      });
    } catch (error) {
      this.setError('biometricCheck', 'Failed to check biometric availability');
    }
  };

  loadAuthSettings = async () => {
    try {
      // Simulate loading auth settings
      const mockHistory = [
        { id: 1, timestamp: new Date(Date.now() - 3600000), method: 'fingerprint', success: true },
        { id: 2, timestamp: new Date(Date.now() - 7200000), method: 'fingerprint', success: true },
        { id: 3, timestamp: new Date(Date.now() - 86400000), method: 'pin', success: false },
      ];

      this.setState({
        biometricEnabled: true,
        authHistory: mockHistory,
        lastAuthTime: mockHistory[0].timestamp,
      });
    } catch (error) {
      this.setError('authSettings', 'Failed to load authentication settings');
    }
  };

  toggleBiometricAuth = async (enabled) => {
    this.setState({ loading: true });

    try {
      // Simulate toggling biometric auth
      await new Promise(resolve => setTimeout(resolve, 1000));

      this.setState({ biometricEnabled: enabled });

      Alert.alert(
        'Success',
        `Biometric authentication ${enabled ? 'enabled' : 'disabled'}`
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to update biometric settings');
    } finally {
      this.setState({ loading: false });
    }
  };

  authenticateWithBiometric = async (biometricType) => {
    if (!this.state.biometricEnabled) {
      Alert.alert('Disabled', 'Biometric authentication is disabled');
      return;
    }

    const biometric = this.state.availableBiometrics.find(b => b.type === biometricType);
    if (!biometric?.enrolled) {
      Alert.alert('Not Enrolled', `Please enroll your ${biometricType} first`);
      return;
    }

    this.setState({ authStatus: 'authenticating' });

    try {
      // Simulate biometric authentication
      await new Promise(resolve => setTimeout(resolve, 2000));

      const success = Math.random() > 0.2; // 80% success rate

      if (success) {
        this.setState({
          authStatus: 'success',
          lastAuthTime: new Date(),
        });

        // Add to history
        const newEntry = {
          id: Date.now(),
          timestamp: new Date(),
          method: biometricType,
          success: true,
        };

        this.setState(prevState => ({
          authHistory: [newEntry, ...prevState.authHistory.slice(0, 9)] // Keep last 10
        }));

        Alert.alert('Success', 'Authentication successful!');
      } else {
        this.setState({ authStatus: 'failed' });
        Alert.alert('Failed', 'Authentication failed. Please try again.');
      }
    } catch (error) {
      this.setState({ authStatus: 'failed' });
      Alert.alert('Error', 'Authentication error occurred');
    }
  };

  enrollBiometric = (biometricType) => {
    Alert.alert(
      'Enroll Biometric',
      `Would you like to enroll your ${biometricType}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Enroll',
          onPress: () => {
            // Simulate enrollment process
            Alert.alert('Enrollment Started', `Please follow the ${biometricType} enrollment process.`);
          },
        },
      ]
    );
  };

  clearAuthHistory = () => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to clear authentication history?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clear',
          onPress: () => {
            this.setState({ authHistory: [] });
            Alert.alert('Success', 'Authentication history cleared');
          },
        },
      ]
    );
  };

  getBiometricIcon = (type) => {
    switch (type) {
      case 'fingerprint': return '👆';
      case 'face': return '😀';
      case 'iris': return '👁️';
      default: return '🔐';
    }
  };

  getBiometricName = (type) => {
    switch (type) {
      case 'fingerprint': return 'Fingerprint';
      case 'face': return 'Face ID';
      case 'iris': return 'Iris Scan';
      default: return type;
    }
  };

  renderBiometricOption = (biometric) => {
    return (
      <View key={biometric.type} style={styles.biometricCard}>
        <View style={styles.biometricHeader}>
          <View style={styles.biometricIcon}>
            <Text style={styles.biometricIconText}>
              {this.getBiometricIcon(biometric.type)}
            </Text>
          </View>
          <View style={styles.biometricInfo}>
            <Text style={styles.biometricName}>
              {this.getBiometricName(biometric.type)}
            </Text>
            <Text style={styles.biometricStatus}>
              {biometric.enrolled ? 'Enrolled' : 'Not enrolled'}
            </Text>
          </View>
        </View>

        <View style={styles.biometricActions}>
          {biometric.enrolled ? (
            <TouchableOpacity
              style={styles.authButton}
              onPress={() => this.authenticateWithBiometric(biometric.type)}
              disabled={this.state.authStatus === 'authenticating'}
              testID={`auth-${biometric.type}-button`}
            >
              <Text style={styles.authButtonText}>
                {this.state.authStatus === 'authenticating' ? 'Authenticating...' : 'Authenticate'}
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.enrollButton}
              onPress={() => this.enrollBiometric(biometric.type)}
              testID={`enroll-${biometric.type}-button`}
            >
              <Text style={styles.enrollButtonText}>Enroll</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  renderAuthHistoryItem = (item) => {
    return (
      <View key={item.id} style={styles.historyItem}>
        <View style={styles.historyIcon}>
          <Text style={styles.historyIconText}>
            {item.success ? '✅' : '❌'}
          </Text>
        </View>
        <View style={styles.historyInfo}>
          <Text style={styles.historyMethod}>
            {this.getBiometricName(item.method)}
          </Text>
          <Text style={styles.historyTime}>
            {item.timestamp.toLocaleString()}
          </Text>
        </View>
      </View>
    );
  };

  render() {
    const {
      biometricEnabled,
      availableBiometrics,
      authStatus,
      lastAuthTime,
      authHistory,
      loading
    } = this.state;

    return this.renderWithWrapper(
      <ScrollView style={styles.container} testID="biometric-auth-scroll-view">
        <Text style={styles.title}>Biometric Authentication</Text>

        {/* Biometric Toggle */}
        <View style={styles.settingsCard}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Enable Biometric Auth</Text>
              <Text style={styles.settingDescription}>
                Use biometric authentication for app access
              </Text>
            </View>
            <Switch
              value={biometricEnabled}
              onValueChange={this.toggleBiometricAuth}
              disabled={loading}
              testID="biometric-toggle"
            />
          </View>
        </View>

        {/* Available Biometrics */}
        {biometricEnabled && availableBiometrics.length > 0 && (
          <View style={styles.biometricsCard}>
            <Text style={styles.sectionTitle}>Available Biometrics</Text>
            {availableBiometrics.map(this.renderBiometricOption)}
          </View>
        )}

        {/* Authentication Status */}
        <View style={styles.statusCard}>
          <Text style={styles.sectionTitle}>Authentication Status</Text>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Current Status:</Text>
            <Text style={[styles.statusValue, styles[`status${authStatus}`]]}>
              {authStatus.charAt(0).toUpperCase() + authStatus.slice(1)}
            </Text>
          </View>

          {lastAuthTime && (
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Last Authentication:</Text>
              <Text style={styles.statusValue}>
                {lastAuthTime.toLocaleString()}
              </Text>
            </View>
          )}
        </View>

        {/* Authentication History */}
        {authHistory.length > 0 && (
          <View style={styles.historyCard}>
            <View style={styles.historyHeader}>
              <Text style={styles.sectionTitle}>Recent Authentication</Text>
              <TouchableOpacity
                style={styles.clearButton}
                onPress={this.clearAuthHistory}
                testID="clear-history-button"
              >
                <Text style={styles.clearButtonText}>Clear</Text>
              </TouchableOpacity>
            </View>
            {authHistory.slice(0, 5).map(this.renderAuthHistoryItem)}
          </View>
        )}

        {/* Security Information */}
        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Security Information</Text>
          <Text style={styles.infoText}>
            • Biometric data is stored securely on your device{'\n'}
            • Authentication fails after 5 unsuccessful attempts{'\n'}
            • You can always use PIN as backup authentication{'\n'}
            • Biometric settings are device-specific
          </Text>
        </View>
      </ScrollView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212529',
    textAlign: 'center',
    marginVertical: 20,
  },
  settingsCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: '#6c757d',
  },
  biometricsCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  biometricCard: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  biometricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  biometricIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#e9ecef',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  biometricIconText: {
    fontSize: 24,
  },
  biometricInfo: {
    flex: 1,
  },
  biometricName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 2,
  },
  biometricStatus: {
    fontSize: 14,
    color: '#6c757d',
  },
  biometricActions: {
    alignItems: 'flex-end',
  },
  authButton: {
    backgroundColor: '#007bff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  authButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  enrollButton: {
    backgroundColor: '#28a745',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  enrollButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  statusCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 14,
    color: '#6c757d',
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212529',
  },
  statusauthenticating: {
    color: '#ffc107',
  },
  statussuccess: {
    color: '#28a745',
  },
  statusfailed: {
    color: '#dc3545',
  },
  statusidle: {
    color: '#6c757d',
  },
  historyCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  clearButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  clearButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  historyIcon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  historyIconText: {
    fontSize: 16,
  },
  historyInfo: {
    flex: 1,
  },
  historyMethod: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 2,
  },
  historyTime: {
    fontSize: 12,
    color: '#6c757d',
  },
  infoCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 24,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoText: {
    fontSize: 14,
    color: '#495057',
    lineHeight: 20,
  },
});

export default BiometricAuthScreen;