import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BaseView from '../../views/BaseView';
import CoreLibrary from '../../core/registry';

class DeviceIntegrationScreen extends BaseView {
  constructor(props) {
    super(props);
    this.state = {
      ...this.state,
      connectedDevices: [],
      availableDevices: [],
      devicePermissions: {},
      syncStatus: 'idle', // idle, syncing, completed, failed
      lastSyncTime: null,
      loading: false,
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.loadDevices();
    this.checkPermissions();
  }

  loadDevices = async () => {
    this.setState({ loading: true });
    try {
      // Simulate loading connected and available devices
      const mockConnectedDevices = [
        {
          id: 1,
          name: 'Fitbit Charge 5',
          type: 'fitness_tracker',
          connected: true,
          lastSync: new Date(Date.now() - 3600000),
          batteryLevel: 85,
          dataTypes: ['heart_rate', 'steps', 'sleep']
        },
        {
          id: 2,
          name: 'Omron Blood Pressure Monitor',
          type: 'blood_pressure',
          connected: true,
          lastSync: new Date(Date.now() - 7200000),
          batteryLevel: 92,
          dataTypes: ['blood_pressure', 'pulse']
        },
      ];

      const mockAvailableDevices = [
        {
          id: 3,
          name: 'Apple Watch Series 8',
          type: 'smart_watch',
          connected: false,
          dataTypes: ['heart_rate', 'steps', 'sleep', 'ecg']
        },
        {
          id: 4,
          name: 'Glucometer Pro',
          type: 'glucose_monitor',
          connected: false,
          dataTypes: ['blood_glucose']
        },
        {
          id: 5,
          name: 'ScaleX Smart Scale',
          type: 'smart_scale',
          connected: false,
          dataTypes: ['weight', 'body_fat', 'bmi']
        },
      ];

      this.setState({
        connectedDevices: mockConnectedDevices,
        availableDevices: mockAvailableDevices,
      });
    } catch (error) {
      this.setError('devices', 'Failed to load devices');
    } finally {
      this.setState({ loading: false });
    }
  };

  checkPermissions = async () => {
    try {
      // Simulate checking device permissions
      const mockPermissions = {
        bluetooth: true,
        location: true,
        health: false,
        notifications: true,
      };
      this.setState({ devicePermissions: mockPermissions });
    } catch (error) {
      this.setError('permissions', 'Failed to check permissions');
    }
  };

  connectDevice = async (device) => {
    this.setState({ loading: true });

    try {
      // Simulate device connection
      await new Promise(resolve => setTimeout(resolve, 2000));

      const connectedDevice = {
        ...device,
        connected: true,
        lastSync: new Date(),
        batteryLevel: Math.floor(Math.random() * 100) + 1,
      };

      this.setState(prevState => ({
        connectedDevices: [...prevState.connectedDevices, connectedDevice],
        availableDevices: prevState.availableDevices.filter(d => d.id !== device.id),
      }));

      Alert.alert('Success', `${device.name} connected successfully!`);
    } catch (error) {
      Alert.alert('Error', `Failed to connect ${device.name}`);
    } finally {
      this.setState({ loading: false });
    }
  };

  disconnectDevice = (device) => {
    Alert.alert(
      'Disconnect Device',
      `Are you sure you want to disconnect ${device.name}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Disconnect',
          onPress: () => {
            this.setState(prevState => ({
              connectedDevices: prevState.connectedDevices.filter(d => d.id !== device.id),
              availableDevices: [...prevState.availableDevices, { ...device, connected: false }],
            }));
            Alert.alert('Success', `${device.name} disconnected`);
          },
        },
      ]
    );
  };

  syncDeviceData = async (device) => {
    this.setState({ syncStatus: 'syncing' });

    try {
      // Simulate data sync
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Update last sync time
      this.setState(prevState => ({
        connectedDevices: prevState.connectedDevices.map(d =>
          d.id === device.id ? { ...d, lastSync: new Date() } : d
        ),
        syncStatus: 'completed',
        lastSyncTime: new Date(),
      }));

      Alert.alert('Success', `${device.name} data synchronized!`);
    } catch (error) {
      this.setState({ syncStatus: 'failed' });
      Alert.alert('Error', `Failed to sync ${device.name} data`);
    }
  };

  requestPermission = (permissionType) => {
    Alert.alert(
      'Permission Required',
      `This app needs ${permissionType} permission to connect to devices. Would you like to grant it?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Grant',
          onPress: () => {
            this.setState(prevState => ({
              devicePermissions: {
                ...prevState.devicePermissions,
                [permissionType]: true,
              },
            }));
            Alert.alert('Success', `${permissionType} permission granted`);
          },
        },
      ]
    );
  };

  getDeviceIcon = (type) => {
    switch (type) {
      case 'fitness_tracker': return '🏃‍♂️';
      case 'smart_watch': return '⌚';
      case 'blood_pressure': return '🩸';
      case 'glucose_monitor': return '💉';
      case 'smart_scale': return '⚖️';
      default: return '📱';
    }
  };

  getDeviceTypeName = (type) => {
    switch (type) {
      case 'fitness_tracker': return 'Fitness Tracker';
      case 'smart_watch': return 'Smart Watch';
      case 'blood_pressure': return 'Blood Pressure Monitor';
      case 'glucose_monitor': return 'Glucose Monitor';
      case 'smart_scale': return 'Smart Scale';
      default: return type;
    }
  };

  renderDeviceCard = (device, isConnected = false) => {
    return (
      <View key={device.id} style={styles.deviceCard}>
        <View style={styles.deviceHeader}>
          <View style={styles.deviceIcon}>
            <Text style={styles.deviceIconText}>
              {this.getDeviceIcon(device.type)}
            </Text>
          </View>
          <View style={styles.deviceInfo}>
            <Text style={styles.deviceName}>{device.name}</Text>
            <Text style={styles.deviceType}>
              {this.getDeviceTypeName(device.type)}
            </Text>
          </View>
          <View style={styles.connectionIndicator}>
            <View style={[
              styles.connectionDot,
              { backgroundColor: isConnected ? '#28a745' : '#6c757d' }
            ]} />
            <Text style={styles.connectionText}>
              {isConnected ? 'Connected' : 'Available'}
            </Text>
          </View>
        </View>

        {isConnected && (
          <View style={styles.deviceDetails}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Battery:</Text>
              <Text style={styles.detailValue}>{device.batteryLevel}%</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Last Sync:</Text>
              <Text style={styles.detailValue}>
                {device.lastSync.toLocaleString()}
              </Text>
            </View>
            <View style={styles.dataTypesRow}>
              <Text style={styles.detailLabel}>Data Types:</Text>
              <View style={styles.dataTypesContainer}>
                {device.dataTypes.map((dataType, index) => (
                  <View key={index} style={styles.dataTypeChip}>
                    <Text style={styles.dataTypeText}>
                      {dataType.replace('_', ' ')}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        <View style={styles.deviceActions}>
          {isConnected ? (
            <>
              <TouchableOpacity
                style={styles.syncButton}
                onPress={() => this.syncDeviceData(device)}
                disabled={this.state.syncStatus === 'syncing'}
                testID={`sync-${device.id}`}
              >
                <Text style={styles.syncButtonText}>
                  {this.state.syncStatus === 'syncing' ? 'Syncing...' : 'Sync Data'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.disconnectButton}
                onPress={() => this.disconnectDevice(device)}
                testID={`disconnect-${device.id}`}
              >
                <Text style={styles.disconnectButtonText}>Disconnect</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              style={styles.connectButton}
              onPress={() => this.connectDevice(device)}
              disabled={this.state.loading}
              testID={`connect-${device.id}`}
            >
              <Text style={styles.connectButtonText}>
                {this.state.loading ? 'Connecting...' : 'Connect'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  renderPermissionItem = (permissionType, granted) => {
    const permissionNames = {
      bluetooth: 'Bluetooth',
      location: 'Location',
      health: 'Health Data',
      notifications: 'Notifications',
    };

    return (
      <View key={permissionType} style={styles.permissionItem}>
        <View style={styles.permissionInfo}>
          <Text style={styles.permissionName}>
            {permissionNames[permissionType] || permissionType}
          </Text>
          <Text style={styles.permissionStatus}>
            {granted ? 'Granted' : 'Required'}
          </Text>
        </View>
        {!granted && (
          <TouchableOpacity
            style={styles.requestButton}
            onPress={() => this.requestPermission(permissionType)}
            testID={`request-${permissionType}`}
          >
            <Text style={styles.requestButtonText}>Request</Text>
          </TouchableOpacity>
        )}
        {granted && (
          <View style={styles.grantedIndicator}>
            <Text style={styles.grantedText}>✓</Text>
          </View>
        )}
      </View>
    );
  };

  render() {
    const {
      connectedDevices,
      availableDevices,
      devicePermissions,
      syncStatus,
      lastSyncTime,
      loading
    } = this.state;

    return this.renderWithWrapper(
      <ScrollView style={styles.container} testID="device-integration-scroll-view">
        <Text style={styles.title}>Device Integration</Text>

        {/* Permissions */}
        <View style={styles.permissionsCard}>
          <Text style={styles.sectionTitle}>Required Permissions</Text>
          {Object.entries(devicePermissions).map(([type, granted]) =>
            this.renderPermissionItem(type, granted)
          )}
        </View>

        {/* Connected Devices */}
        {connectedDevices.length > 0 && (
          <View style={styles.devicesCard}>
            <Text style={styles.sectionTitle}>Connected Devices</Text>
            {connectedDevices.map(device => this.renderDeviceCard(device, true))}
          </View>
        )}

        {/* Available Devices */}
        {availableDevices.length > 0 && (
          <View style={styles.devicesCard}>
            <Text style={styles.sectionTitle}>Available Devices</Text>
            {availableDevices.map(device => this.renderDeviceCard(device, false))}
          </View>
        )}

        {/* Sync Status */}
        <View style={styles.statusCard}>
          <Text style={styles.sectionTitle}>Sync Status</Text>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Last Sync:</Text>
            <Text style={styles.statusValue}>
              {lastSyncTime ? lastSyncTime.toLocaleString() : 'Never'}
            </Text>
          </View>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Status:</Text>
            <Text style={[styles.statusValue, styles[`status${syncStatus}`]]}>
              {syncStatus.charAt(0).toUpperCase() + syncStatus.slice(1)}
            </Text>
          </View>
        </View>

        {/* Device Information */}
        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Device Integration Info</Text>
          <Text style={styles.infoText}>
            • Connect fitness trackers, smart watches, and medical devices{'\n'}
            • Automatic data synchronization when connected{'\n'}
            • Secure Bluetooth and Wi-Fi connections{'\n'}
            • Real-time health monitoring and alerts{'\n'}
            • Data privacy and encryption protection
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
  permissionsCard: {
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
  permissionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  permissionInfo: {
    flex: 1,
  },
  permissionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 2,
  },
  permissionStatus: {
    fontSize: 14,
    color: '#6c757d',
  },
  requestButton: {
    backgroundColor: '#007bff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  requestButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  grantedIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#28a745',
    alignItems: 'center',
    justifyContent: 'center',
  },
  grantedText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  devicesCard: {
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
  deviceCard: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  deviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  deviceIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#e9ecef',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  deviceIconText: {
    fontSize: 24,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 2,
  },
  deviceType: {
    fontSize: 14,
    color: '#6c757d',
  },
  connectionIndicator: {
    alignItems: 'center',
  },
  connectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 4,
  },
  connectionText: {
    fontSize: 12,
    color: '#6c757d',
  },
  deviceDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  detailLabel: {
    fontSize: 14,
    color: '#6c757d',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212529',
  },
  dataTypesRow: {
    marginTop: 8,
  },
  dataTypesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  dataTypeChip: {
    backgroundColor: '#e9ecef',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  dataTypeText: {
    fontSize: 12,
    color: '#495057',
  },
  deviceActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  connectButton: {
    backgroundColor: '#28a745',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    flex: 1,
    marginRight: 8,
    alignItems: 'center',
  },
  connectButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  syncButton: {
    backgroundColor: '#007bff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    flex: 1,
    marginRight: 8,
    alignItems: 'center',
  },
  syncButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  disconnectButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  disconnectButtonText: {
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
  statussyncing: {
    color: '#ffc107',
  },
  statuscompleted: {
    color: '#28a745',
  },
  statusfailed: {
    color: '#dc3545',
  },
  statusidle: {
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

export default DeviceIntegrationScreen;