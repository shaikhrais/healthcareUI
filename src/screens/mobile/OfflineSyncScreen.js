import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BaseView from '../../views/BaseView';
import CoreLibrary from '../../core/registry';

class OfflineSyncScreen extends BaseView {
  constructor(props) {
    super(props);
    this.state = {
      ...this.state,
      isOnline: false,
      syncStatus: 'idle', // idle, syncing, completed, failed
      lastSyncTime: null,
      pendingSyncItems: [],
      syncProgress: 0,
      loading: false,
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.checkConnectivity();
    this.loadSyncData();
  }

  checkConnectivity = async () => {
    // Simulate connectivity check
    const isOnline = Math.random() > 0.3; // 70% chance of being online
    this.setState({ isOnline });
  };

  loadSyncData = async () => {
    this.setState({ loading: true });
    try {
      // Simulate loading sync data
      const mockPendingItems = [
        { id: 1, type: 'patient_records', count: 15, size: '2.3 MB' },
        { id: 2, type: 'appointments', count: 8, size: '1.1 MB' },
        { id: 3, type: 'lab_results', count: 5, size: '850 KB' },
        { id: 4, type: 'prescriptions', count: 12, size: '1.7 MB' },
      ];

      const lastSyncTime = new Date(Date.now() - 2 * 60 * 60 * 1000); // 2 hours ago

      this.setState({
        pendingSyncItems: mockPendingItems,
        lastSyncTime,
      });
    } catch (error) {
      this.setError('syncData', 'Failed to load sync data');
    } finally {
      this.setState({ loading: false });
    }
  };

  handleSyncNow = async () => {
    if (!this.state.isOnline) {
      Alert.alert('Offline', 'Cannot sync while offline. Please check your internet connection.');
      return;
    }

    this.setState({ syncStatus: 'syncing', syncProgress: 0 });

    try {
      // Simulate sync process
      const totalItems = this.state.pendingSyncItems.length;

      for (let i = 0; i <= totalItems; i++) {
        await new Promise(resolve => setTimeout(resolve, 500));
        this.setState({ syncProgress: (i / totalItems) * 100 });
      }

      this.setState({
        syncStatus: 'completed',
        lastSyncTime: new Date(),
        pendingSyncItems: [],
        syncProgress: 100,
      });

      Alert.alert('Success', 'Data synchronized successfully!');
    } catch (error) {
      this.setState({ syncStatus: 'failed' });
      Alert.alert('Error', 'Sync failed. Please try again.');
    }
  };

  handleRetryConnectivity = () => {
    this.checkConnectivity();
  };

  getSyncStatusColor = (status) => {
    switch (status) {
      case 'syncing': return '#ffc107';
      case 'completed': return '#28a745';
      case 'failed': return '#dc3545';
      default: return '#6c757d';
    }
  };

  getSyncStatusText = (status) => {
    switch (status) {
      case 'syncing': return 'Syncing...';
      case 'completed': return 'Synced';
      case 'failed': return 'Failed';
      default: return 'Idle';
    }
  };

  renderSyncItem = (item) => {
    return (
      <View key={item.id} style={styles.syncItem} testID={`sync-item-${item.id}`}>
        <View style={styles.itemInfo}>
          <Text style={styles.itemType}>
            {item.type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
          </Text>
          <Text style={styles.itemDetails}>
            {item.count} items • {item.size}
          </Text>
        </View>
        <View style={styles.syncIcon}>
          <Text style={styles.syncIconText}>⏳</Text>
        </View>
      </View>
    );
  };

  render() {
    const {
      isOnline,
      syncStatus,
      lastSyncTime,
      pendingSyncItems,
      syncProgress,
      loading
    } = this.state;

    const totalPendingSize = pendingSyncItems.reduce((total, item) => {
      const size = parseFloat(item.size.replace(/[^\d.]/g, ''));
      return total + size;
    }, 0);

    return this.renderWithWrapper(
      <ScrollView style={styles.container} testID="offline-sync-scroll-view">
        <Text style={styles.title}>Offline Sync</Text>

        {/* Connectivity Status */}
        <View style={styles.statusCard}>
          <View style={styles.connectivityIndicator}>
            <View style={[styles.statusDot, { backgroundColor: isOnline ? '#28a745' : '#dc3545' }]} />
            <Text style={styles.connectivityText}>
              {isOnline ? 'Online' : 'Offline'}
            </Text>
          </View>

          {!isOnline && (
            <TouchableOpacity
              style={styles.retryButton}
              onPress={this.handleRetryConnectivity}
              testID="retry-connectivity-button"
            >
              <Text style={styles.retryButtonText}>Retry Connection</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Sync Status */}
        <View style={styles.statusCard}>
          <Text style={styles.sectionTitle}>Sync Status</Text>
          <View style={styles.syncStatusContainer}>
            <Text style={styles.syncStatusText}>
              Status: {this.getSyncStatusText(syncStatus)}
            </Text>
            <View style={[styles.statusIndicator, { backgroundColor: this.getSyncStatusColor(syncStatus) }]}>
              <Text style={styles.statusIndicatorText}>
                {this.getSyncStatusText(syncStatus)}
              </Text>
            </View>
          </View>

          {syncStatus === 'syncing' && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View
                  style={[styles.progressFill, { width: `${syncProgress}%` }]}
                />
              </View>
              <Text style={styles.progressText}>{Math.round(syncProgress)}%</Text>
            </View>
          )}

          {lastSyncTime && (
            <Text style={styles.lastSyncText}>
              Last sync: {lastSyncTime.toLocaleString()}
            </Text>
          )}
        </View>

        {/* Pending Sync Items */}
        {pendingSyncItems.length > 0 && (
          <View style={styles.statusCard}>
            <Text style={styles.sectionTitle}>Pending Sync Items</Text>
            <Text style={styles.pendingSummary}>
              {pendingSyncItems.length} categories • {totalPendingSize.toFixed(1)} MB total
            </Text>
            {pendingSyncItems.map(this.renderSyncItem)}
          </View>
        )}

        {/* Sync Button */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.syncButton,
              (!isOnline || syncStatus === 'syncing') && styles.syncButtonDisabled
            ]}
            onPress={this.handleSyncNow}
            disabled={!isOnline || syncStatus === 'syncing'}
            testID="sync-now-button"
          >
            <Text style={[
              styles.syncButtonText,
              (!isOnline || syncStatus === 'syncing') && styles.syncButtonTextDisabled
            ]}>
              {syncStatus === 'syncing' ? 'Syncing...' : 'Sync Now'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Instructions */}
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionsTitle}>How Offline Sync Works</Text>
          <Text style={styles.instructionText}>
            • Data is automatically saved locally when offline{'\n'}
            • Sync occurs when connection is restored{'\n'}
            • Large files may take time to sync{'\n'}
            • Critical data is prioritized during sync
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
  connectivityIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  connectivityText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
  },
  retryButton: {
    backgroundColor: '#007bff',
    padding: 8,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 12,
  },
  syncStatusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  syncStatusText: {
    fontSize: 16,
    color: '#495057',
  },
  statusIndicator: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusIndicatorText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e9ecef',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007bff',
    borderRadius: 4,
  },
  progressText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#6c757d',
    marginTop: 4,
  },
  lastSyncText: {
    fontSize: 14,
    color: '#6c757d',
  },
  pendingSummary: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 12,
  },
  syncItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  itemInfo: {
    flex: 1,
  },
  itemType: {
    fontSize: 16,
    fontWeight: '500',
    color: '#212529',
    marginBottom: 2,
  },
  itemDetails: {
    fontSize: 14,
    color: '#6c757d',
  },
  syncIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fff3cd',
    alignItems: 'center',
    justifyContent: 'center',
  },
  syncIconText: {
    fontSize: 16,
  },
  buttonContainer: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  syncButton: {
    backgroundColor: '#28a745',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  syncButtonDisabled: {
    backgroundColor: '#6c757d',
  },
  syncButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  syncButtonTextDisabled: {
    color: '#ffffff',
  },
  instructionsContainer: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 12,
  },
  instructionText: {
    fontSize: 14,
    color: '#495057',
    lineHeight: 20,
  },
});

export default OfflineSyncScreen;