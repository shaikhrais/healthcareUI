/**
 * Offline Mode Screen
 * Configure offline functionality and data synchronization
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
  ProgressBarAndroid,
  ProgressViewIOS,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import CoreLibrary from '../../core/registry';
import { ErrorManager } from '../../shared/ErrorManager';

const OfflineModeScreen = ({ navigation, route }) => {
  const [isOnline, setIsOnline] = useState(true);
  const [isOfflineModeEnabled, setIsOfflineModeEnabled] = useState(false);
  const [syncStatus, setSyncStatus] = useState('idle'); // idle, syncing, completed, error
  const [syncProgress, setSyncProgress] = useState(0);
  const [lastSyncTime, setLastSyncTime] = useState(null);
  const [settings, setSettings] = useState({
    autoSyncOnConnection: true,
    syncMedicalRecords: true,
    syncAppointments: true,
    syncMessages: true,
    syncPrescriptions: true,
    maxOfflineDays: 7,
    dataRetentionPolicy: 'auto_delete', // keep_all, auto_delete, manual_only
  });
  const [storageInfo, setStorageInfo] = useState({
    usedStorage: 0,
    totalStorage: 0,
    cachedRecords: 0,
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadOfflineSettings();
    checkConnectivity();
    loadStorageInfo();
  }, []);

  const loadOfflineSettings = async () => {
    try {
      const offlineSettings = await CoreLibrary.getOfflineSettings();
      setSettings(offlineSettings);
      setIsOfflineModeEnabled(offlineSettings.enabled);
      setLastSyncTime(offlineSettings.lastSyncTime);
    } catch (error) {
      ErrorManager.logError({
        component: 'OfflineModeScreen',
        error: 'Failed to load offline settings',
        stack: error.stack
      });
    }
  };

  const checkConnectivity = async () => {
    try {
      const connected = await CoreLibrary.checkConnectivity();
      setIsOnline(connected);
    } catch (error) {
      setIsOnline(false);
    }
  };

  const loadStorageInfo = async () => {
    try {
      const info = await CoreLibrary.getOfflineStorageInfo();
      setStorageInfo(info);
    } catch (error) {
      ErrorManager.logError({
        component: 'OfflineModeScreen',
        error: 'Failed to load storage info',
        stack: error.stack
      });
    }
  };

  const updateSetting = async (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);

    try {
      await CoreLibrary.updateOfflineSettings(newSettings);
    } catch (error) {
      ErrorManager.logError({
        component: 'OfflineModeScreen',
        error: 'Failed to update offline setting',
        stack: error.stack
      });
      // Revert the change on error
      setSettings(settings);
      Alert.alert('Error', 'Failed to update setting. Please try again.');
    }
  };

  const toggleOfflineMode = async (enabled) => {
    setIsLoading(true);
    try {
      if (enabled) {
        // Enable offline mode - download initial data
        await CoreLibrary.enableOfflineMode();
        setIsOfflineModeEnabled(true);
        Alert.alert(
          'Offline Mode Enabled',
          'Your data is being downloaded for offline access. This may take a few minutes.'
        );
      } else {
        // Disable offline mode - clear cached data
        Alert.alert(
          'Disable Offline Mode',
          'This will clear all locally stored data. Are you sure?',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Disable',
              style: 'destructive',
              onPress: async () => {
                await CoreLibrary.disableOfflineMode();
                setIsOfflineModeEnabled(false);
                await loadStorageInfo(); // Refresh storage info
              }
            }
          ]
        );
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'OfflineModeScreen',
        error: 'Failed to toggle offline mode',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to change offline mode. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const startManualSync = async () => {
    if (!isOnline) {
      Alert.alert('No Connection', 'Please check your internet connection and try again.');
      return;
    }

    setSyncStatus('syncing');
    setSyncProgress(0);

    try {
      await CoreLibrary.syncOfflineData((progress) => {
        setSyncProgress(progress);
      });

      setSyncStatus('completed');
      setLastSyncTime(new Date());
      await loadStorageInfo(); // Refresh storage info

      Alert.alert('Success', 'Data synchronization completed successfully!');
    } catch (error) {
      setSyncStatus('error');
      ErrorManager.logError({
        component: 'OfflineModeScreen',
        error: 'Manual sync failed',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to synchronize data. Please try again.');
    }
  };

  const clearOfflineData = async () => {
    Alert.alert(
      'Clear Offline Data',
      'This will remove all locally stored data. You will need to sync again to access your information offline. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Data',
          style: 'destructive',
          onPress: async () => {
            try {
              await CoreLibrary.clearOfflineData();
              await loadStorageInfo();
              Alert.alert('Success', 'Offline data cleared successfully.');
            } catch (error) {
              ErrorManager.logError({
                component: 'OfflineModeScreen',
                error: 'Failed to clear offline data',
                stack: error.stack
              });
              Alert.alert('Error', 'Failed to clear offline data. Please try again.');
            }
          }
        }
      ]
    );
  };

  const formatStorageSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const renderConnectivityStatus = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Connection Status</Text>

      <View style={styles.statusCard}>
        <View style={styles.statusRow}>
          <MaterialIcons
            name={isOnline ? "wifi" : "wifi-off"}
            size={24}
            color={isOnline ? "#28A745" : "#DC3545"}
          />
          <View style={styles.statusText}>
            <Text style={styles.statusTitle}>
              {isOnline ? 'Online' : 'Offline'}
            </Text>
            <Text style={styles.statusDescription}>
              {isOnline
                ? 'Connected to the internet'
                : 'No internet connection detected'
              }
            </Text>
          </View>
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={checkConnectivity}
          >
            <MaterialIcons name="refresh" size={20} color="#007AFF" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderOfflineModeToggle = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Offline Mode</Text>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>Enable Offline Mode</Text>
          <Text style={styles.settingDescription}>
            Store data locally for offline access. Requires initial data download.
          </Text>
        </View>
        <Switch
          value={isOfflineModeEnabled}
          onValueChange={toggleOfflineMode}
          disabled={isLoading}
        />
      </View>

      {isOfflineModeEnabled && (
        <View style={styles.offlineStatus}>
          <Text style={styles.offlineStatusText}>
            Offline mode is active. You can access your data without an internet connection.
          </Text>
        </View>
      )}
    </View>
  );

  const renderSyncSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Data Synchronization</Text>

      <View style={styles.syncStatus}>
        <View style={styles.syncStatusRow}>
          <Text style={styles.syncStatusTitle}>Last Sync:</Text>
          <Text style={styles.syncStatusValue}>
            {lastSyncTime ? lastSyncTime.toLocaleString() : 'Never'}
          </Text>
        </View>

        <View style={styles.syncStatusRow}>
          <Text style={styles.syncStatusTitle}>Status:</Text>
          <Text style={[
            styles.syncStatusValue,
            syncStatus === 'syncing' && styles.syncStatusSyncing,
            syncStatus === 'completed' && styles.syncStatusCompleted,
            syncStatus === 'error' && styles.syncStatusError,
          ]}>
            {syncStatus === 'idle' && 'Ready'}
            {syncStatus === 'syncing' && 'Syncing...'}
            {syncStatus === 'completed' && 'Completed'}
            {syncStatus === 'error' && 'Error'}
          </Text>
        </View>
      </View>

      {syncStatus === 'syncing' && (
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>Synchronizing data...</Text>
          {Platform.OS === 'android' ? (
            <ProgressBarAndroid
              styleAttr="Horizontal"
              indeterminate={false}
              progress={syncProgress / 100}
              color="#007AFF"
            />
          ) : (
            <ProgressViewIOS
              progress={syncProgress / 100}
              trackTintColor="#E9ECEF"
              progressTintColor="#007AFF"
            />
          )}
          <Text style={styles.progressPercent}>{Math.round(syncProgress)}%</Text>
        </View>
      )}

      <TouchableOpacity
        style={[
          styles.syncButton,
          (!isOnline || syncStatus === 'syncing') && styles.syncButtonDisabled
        ]}
        onPress={startManualSync}
        disabled={!isOnline || syncStatus === 'syncing'}
      >
        <MaterialIcons name="sync" size={20} color="#FFF" />
        <Text style={styles.syncButtonText}>
          {syncStatus === 'syncing' ? 'Syncing...' : 'Sync Now'}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderSyncSettings = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Sync Settings</Text>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>Auto-sync on Connection</Text>
          <Text style={styles.settingDescription}>
            Automatically sync data when internet connection is restored
          </Text>
        </View>
        <Switch
          value={settings.autoSyncOnConnection}
          onValueChange={(value) => updateSetting('autoSyncOnConnection', value)}
        />
      </View>

      <Text style={styles.subsectionTitle}>Data Types to Sync</Text>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>Medical Records</Text>
          <Text style={styles.settingDescription}>
            Sync medical history, test results, and health records
          </Text>
        </View>
        <Switch
          value={settings.syncMedicalRecords}
          onValueChange={(value) => updateSetting('syncMedicalRecords', value)}
        />
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>Appointments</Text>
          <Text style={styles.settingDescription}>
            Sync appointment schedules and visit history
          </Text>
        </View>
        <Switch
          value={settings.syncAppointments}
          onValueChange={(value) => updateSetting('syncAppointments', value)}
        />
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>Messages</Text>
          <Text style={styles.settingDescription}>
            Sync secure messages with healthcare providers
          </Text>
        </View>
        <Switch
          value={settings.syncMessages}
          onValueChange={(value) => updateSetting('syncMessages', value)}
        />
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>Prescriptions</Text>
          <Text style={styles.settingDescription}>
            Sync medication and prescription information
          </Text>
        </View>
        <Switch
          value={settings.syncPrescriptions}
          onValueChange={(value) => updateSetting('syncPrescriptions', value)}
        />
      </View>
    </View>
  );

  const renderStorageInfo = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Storage Information</Text>

      <View style={styles.storageCard}>
        <View style={styles.storageRow}>
          <Text style={styles.storageLabel}>Used Storage:</Text>
          <Text style={styles.storageValue}>
            {formatStorageSize(storageInfo.usedStorage)}
          </Text>
        </View>

        <View style={styles.storageRow}>
          <Text style={styles.storageLabel}>Total Available:</Text>
          <Text style={styles.storageValue}>
            {formatStorageSize(storageInfo.totalStorage)}
          </Text>
        </View>

        <View style={styles.storageRow}>
          <Text style={styles.storageLabel}>Cached Records:</Text>
          <Text style={styles.storageValue}>
            {storageInfo.cachedRecords} items
          </Text>
        </View>

        <View style={styles.storageBar}>
          <View
            style={[
              styles.storageBarFill,
              {
                width: `${(storageInfo.usedStorage / storageInfo.totalStorage) * 100}%`,
                backgroundColor:
                  (storageInfo.usedStorage / storageInfo.totalStorage) > 0.8 ? '#DC3545' : '#28A745'
              }
            ]}
          />
        </View>
      </View>

      <TouchableOpacity
        style={styles.clearDataButton}
        onPress={clearOfflineData}
      >
        <MaterialIcons name="delete-sweep" size={20} color="#DC3545" />
        <Text style={styles.clearDataButtonText}>Clear Offline Data</Text>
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
        <Text style={styles.headerTitle}>Offline Mode</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
      >
        {renderConnectivityStatus()}
        {renderOfflineModeToggle()}
        {renderSyncSection()}
        {renderSyncSettings()}
        {renderStorageInfo()}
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
    alignItems: 'center',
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
  refreshButton: {
    padding: 8,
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
  offlineStatus: {
    backgroundColor: '#E8F5E8',
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
  },
  offlineStatusText: {
    fontSize: 14,
    color: '#155724',
    textAlign: 'center',
  },
  syncStatus: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  syncStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  syncStatusTitle: {
    fontSize: 14,
    color: '#666',
  },
  syncStatusValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  syncStatusSyncing: {
    color: '#FFC107',
  },
  syncStatusCompleted: {
    color: '#28A745',
  },
  syncStatusError: {
    color: '#DC3545',
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  progressPercent: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
  },
  syncButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#28A745',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  syncButtonDisabled: {
    backgroundColor: '#CCC',
  },
  syncButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  storageCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  storageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  storageLabel: {
    fontSize: 14,
    color: '#666',
  },
  storageValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  storageBar: {
    height: 8,
    backgroundColor: '#E9ECEF',
    borderRadius: 4,
    overflow: 'hidden',
  },
  storageBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  clearDataButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DC3545',
    backgroundColor: '#FFF',
  },
  clearDataButtonText: {
    color: '#DC3545',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
});

export default OfflineModeScreen;