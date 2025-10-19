/**
 * Health Integrations Screen
 * Manage connections to health data sources (Apple Health, Google Fit, etc.)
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
  Image,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import CoreLibrary from '../../core/registry';
import { ErrorManager } from '../../shared/ErrorManager';

const HealthIntegrationsScreen = ({ navigation, route }) => {
  const [integrations, setIntegrations] = useState({
    appleHealth: {
      connected: false,
      lastSync: null,
      permissions: [],
      dataTypes: [],
      status: 'disconnected', // disconnected, connecting, connected, error
    },
    googleFit: {
      connected: false,
      lastSync: null,
      permissions: [],
      dataTypes: [],
      status: 'disconnected',
    },
    fitbit: {
      connected: false,
      lastSync: null,
      permissions: [],
      dataTypes: [],
      status: 'disconnected',
    },
    garmin: {
      connected: false,
      lastSync: null,
      permissions: [],
      dataTypes: [],
      status: 'disconnected',
    },
  });

  const [autoSync, setAutoSync] = useState(true);
  const [syncFrequency, setSyncFrequency] = useState('daily'); // hourly, daily, weekly
  const [isLoading, setIsLoading] = useState(false);
  const [syncingIntegration, setSyncingIntegration] = useState(null);

  useEffect(() => {
    loadIntegrationStatus();
    loadSettings();
  }, []);

  const loadIntegrationStatus = async () => {
    try {
      const status = await CoreLibrary.getHealthIntegrationStatus();
      setIntegrations(status);
    } catch (error) {
      ErrorManager.logError({
        component: 'HealthIntegrationsScreen',
        error: 'Failed to load integration status',
        stack: error.stack
      });
    }
  };

  const loadSettings = async () => {
    try {
      const settings = await CoreLibrary.getHealthIntegrationSettings();
      setAutoSync(settings.autoSync);
      setSyncFrequency(settings.syncFrequency);
    } catch (error) {
      ErrorManager.logError({
        component: 'HealthIntegrationsScreen',
        error: 'Failed to load integration settings',
        stack: error.stack
      });
    }
  };

  const connectIntegration = async (integrationKey) => {
    setIntegrations(prev => ({
      ...prev,
      [integrationKey]: {
        ...prev[integrationKey],
        status: 'connecting',
      },
    }));

    try {
      const result = await CoreLibrary.connectHealthIntegration(integrationKey);

      if (result.success) {
        setIntegrations(prev => ({
          ...prev,
          [integrationKey]: {
            ...prev[integrationKey],
            connected: true,
            status: 'connected',
            lastSync: new Date(),
            permissions: result.permissions,
            dataTypes: result.dataTypes,
          },
        }));

        Alert.alert(
          'Success',
          `${getIntegrationName(integrationKey)} connected successfully!`
        );
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      setIntegrations(prev => ({
        ...prev,
        [integrationKey]: {
          ...prev[integrationKey],
          status: 'error',
        },
      }));

      ErrorManager.logError({
        component: 'HealthIntegrationsScreen',
        error: `Failed to connect ${integrationKey}`,
        stack: error.stack
      });

      Alert.alert(
        'Connection Failed',
        `Unable to connect to ${getIntegrationName(integrationKey)}. Please try again.`
      );
    }
  };

  const disconnectIntegration = async (integrationKey) => {
    Alert.alert(
      'Disconnect Integration',
      `Are you sure you want to disconnect ${getIntegrationName(integrationKey)}? This will stop syncing health data from this source.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disconnect',
          style: 'destructive',
          onPress: async () => {
            try {
              await CoreLibrary.disconnectHealthIntegration(integrationKey);

              setIntegrations(prev => ({
                ...prev,
                [integrationKey]: {
                  ...prev[integrationKey],
                  connected: false,
                  status: 'disconnected',
                  lastSync: null,
                  permissions: [],
                  dataTypes: [],
                },
              }));

              Alert.alert(
                'Disconnected',
                `${getIntegrationName(integrationKey)} has been disconnected.`
              );
            } catch (error) {
              ErrorManager.logError({
                component: 'HealthIntegrationsScreen',
                error: `Failed to disconnect ${integrationKey}`,
                stack: error.stack
              });

              Alert.alert('Error', 'Failed to disconnect. Please try again.');
            }
          }
        }
      ]
    );
  };

  const syncIntegration = async (integrationKey) => {
    if (!integrations[integrationKey].connected) return;

    setSyncingIntegration(integrationKey);

    try {
      const result = await CoreLibrary.syncHealthIntegration(integrationKey);

      if (result.success) {
        setIntegrations(prev => ({
          ...prev,
          [integrationKey]: {
            ...prev[integrationKey],
            lastSync: new Date(),
          },
        }));

        Alert.alert('Success', 'Health data synced successfully!');
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'HealthIntegrationsScreen',
        error: `Failed to sync ${integrationKey}`,
        stack: error.stack
      });

      Alert.alert('Sync Failed', 'Failed to sync health data. Please try again.');
    } finally {
      setSyncingIntegration(null);
    }
  };

  const updateSetting = async (key, value) => {
    try {
      if (key === 'autoSync') {
        setAutoSync(value);
      } else if (key === 'syncFrequency') {
        setSyncFrequency(value);
      }

      await CoreLibrary.updateHealthIntegrationSettings({
        autoSync,
        syncFrequency,
        [key]: value,
      });
    } catch (error) {
      ErrorManager.logError({
        component: 'HealthIntegrationsScreen',
        error: 'Failed to update integration setting',
        stack: error.stack
      });

      // Revert the change
      if (key === 'autoSync') {
        setAutoSync(!value);
      } else if (key === 'syncFrequency') {
        setSyncFrequency(syncFrequency);
      }

      Alert.alert('Error', 'Failed to update setting. Please try again.');
    }
  };

  const getIntegrationName = (key) => {
    const names = {
      appleHealth: 'Apple Health',
      googleFit: 'Google Fit',
      fitbit: 'Fitbit',
      garmin: 'Garmin',
    };
    return names[key] || key;
  };

  const getIntegrationIcon = (key) => {
    const icons = {
      appleHealth: 'apple',
      googleFit: 'fitness-center',
      fitbit: 'watch',
      garmin: 'directions-bike',
    };
    return icons[key] || 'health-and-safety';
  };

  const getStatusColor = (status) => {
    const colors = {
      disconnected: '#DC3545',
      connecting: '#FFC107',
      connected: '#28A745',
      error: '#DC3545',
    };
    return colors[status] || '#666';
  };

  const renderIntegrationCard = (integrationKey) => {
    const integration = integrations[integrationKey];
    const isSyncing = syncingIntegration === integrationKey;

    return (
      <View key={integrationKey} style={styles.integrationCard}>
        <View style={styles.integrationHeader}>
          <View style={styles.integrationInfo}>
            <MaterialIcons
              name={getIntegrationIcon(integrationKey)}
              size={32}
              color="#007AFF"
            />
            <View style={styles.integrationText}>
              <Text style={styles.integrationName}>
                {getIntegrationName(integrationKey)}
              </Text>
              <Text style={styles.integrationStatus}>
                {integration.status === 'connected' && 'Connected'}
                {integration.status === 'connecting' && 'Connecting...'}
                {integration.status === 'disconnected' && 'Not Connected'}
                {integration.status === 'error' && 'Connection Error'}
              </Text>
            </View>
          </View>

          <View style={styles.statusIndicator}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: getStatusColor(integration.status) }
              ]}
            />
          </View>
        </View>

        {integration.connected && (
          <View style={styles.integrationDetails}>
            {integration.lastSync && (
              <Text style={styles.lastSyncText}>
                Last sync: {integration.lastSync.toLocaleString()}
              </Text>
            )}

            {integration.dataTypes.length > 0 && (
              <View style={styles.dataTypesContainer}>
                <Text style={styles.dataTypesLabel}>Data types:</Text>
                <Text style={styles.dataTypesText}>
                  {integration.dataTypes.join(', ')}
                </Text>
              </View>
            )}
          </View>
        )}

        <View style={styles.integrationActions}>
          {!integration.connected ? (
            <TouchableOpacity
              style={[
                styles.actionButton,
                styles.connectButton,
                integration.status === 'connecting' && styles.buttonDisabled
              ]}
              onPress={() => connectIntegration(integrationKey)}
              disabled={integration.status === 'connecting'}
            >
              {integration.status === 'connecting' ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <MaterialIcons name="link" size={20} color="#FFF" />
              )}
              <Text style={styles.actionButtonText}>
                {integration.status === 'connecting' ? 'Connecting...' : 'Connect'}
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.connectedActions}>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  styles.syncButton,
                  isSyncing && styles.buttonDisabled
                ]}
                onPress={() => syncIntegration(integrationKey)}
                disabled={isSyncing}
              >
                {isSyncing ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <MaterialIcons name="sync" size={20} color="#FFF" />
                )}
                <Text style={styles.actionButtonText}>
                  {isSyncing ? 'Syncing...' : 'Sync Now'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.disconnectButton]}
                onPress={() => disconnectIntegration(integrationKey)}
              >
                <MaterialIcons name="link-off" size={20} color="#FFF" />
                <Text style={styles.actionButtonText}>Disconnect</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderSettings = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Sync Settings</Text>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>Auto-sync</Text>
          <Text style={styles.settingDescription}>
            Automatically sync health data in the background
          </Text>
        </View>
        <Switch
          value={autoSync}
          onValueChange={(value) => updateSetting('autoSync', value)}
        />
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>Sync Frequency</Text>
          <Text style={styles.settingDescription}>
            How often to sync health data
          </Text>
        </View>
        <View style={styles.frequencySelector}>
          {['hourly', 'daily', 'weekly'].map((freq) => (
            <TouchableOpacity
              key={freq}
              style={[
                styles.frequencyButton,
                syncFrequency === freq && styles.frequencyButtonActive
              ]}
              onPress={() => updateSetting('syncFrequency', freq)}
            >
              <Text style={[
                styles.frequencyButtonText,
                syncFrequency === freq && styles.frequencyButtonTextActive
              ]}>
                {freq.charAt(0).toUpperCase() + freq.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderDataPrivacy = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Data Privacy</Text>

      <View style={styles.privacyInfo}>
        <MaterialIcons name="security" size={24} color="#28A745" />
        <Text style={styles.privacyText}>
          Your health data is encrypted and stored securely. We only access the data types you explicitly authorize, and you can revoke access at any time.
        </Text>
      </View>

      <TouchableOpacity style={styles.privacyButton}>
        <MaterialIcons name="policy" size={20} color="#007AFF" />
        <Text style={styles.privacyButtonText}>View Privacy Policy</Text>
      </TouchableOpacity>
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
        <Text style={styles.headerTitle}>Health Integrations</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Integration cards */}
        {Object.keys(integrations).map(renderIntegrationCard)}

        {/* Settings */}
        {renderSettings()}

        {/* Data Privacy */}
        {renderDataPrivacy()}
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
  integrationCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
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
  integrationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  integrationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  integrationText: {
    marginLeft: 16,
    flex: 1,
  },
  integrationName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  integrationStatus: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  statusIndicator: {
    alignItems: 'center',
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  integrationDetails: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  lastSyncText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  dataTypesContainer: {
    flexDirection: 'row',
  },
  dataTypesLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    marginRight: 8,
  },
  dataTypesText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  integrationActions: {
    marginTop: 16,
  },
  connectedActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 4,
  },
  connectButton: {
    backgroundColor: '#28A745',
  },
  syncButton: {
    backgroundColor: '#007AFF',
  },
  disconnectButton: {
    backgroundColor: '#DC3545',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  actionButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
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
  frequencySelector: {
    flexDirection: 'row',
  },
  frequencyButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    backgroundColor: '#F0F0F0',
    marginLeft: 8,
  },
  frequencyButtonActive: {
    backgroundColor: '#007AFF',
  },
  frequencyButtonText: {
    fontSize: 14,
    color: '#666',
  },
  frequencyButtonTextActive: {
    color: '#FFF',
  },
  privacyInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  privacyText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginLeft: 12,
    flex: 1,
  },
  privacyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
    backgroundColor: '#FFF',
  },
  privacyButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
});

export default HealthIntegrationsScreen;