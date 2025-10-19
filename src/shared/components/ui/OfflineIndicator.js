import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { Snackbar, Chip, Text, Button } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import OfflineManager from '../../utils/OfflineManager';

const OfflineIndicator = ({ visible = true, style }) => {
  const [isOnline, setIsOnline] = useState(true);
  const [syncStatus, setSyncStatus] = useState(null);
  const [showSyncSnackbar, setShowSyncSnackbar] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  useEffect(() => {
    // Set initial online status
    setIsOnline(OfflineManager.getIsOnline());

    // Listen for connectivity changes
    const handleConnectivityChange = ({ isOnline: online }) => {
      setIsOnline(online);

      if (online) {
        setSyncMessage('Back online! Syncing data...');
        setShowSyncSnackbar(true);
      } else {
        setSyncMessage('You are offline. Changes will be saved locally.');
        setShowSyncSnackbar(true);
      }
    };

    const handleSyncSuccess = ({ operationId }) => {
      setSyncMessage('Data synced successfully');
      setShowSyncSnackbar(true);
    };

    const handleSyncFailed = ({ operationId, error }) => {
      setSyncMessage('Sync failed. Will retry automatically.');
      setShowSyncSnackbar(true);
    };

    OfflineManager.on('connectivity', handleConnectivityChange);
    OfflineManager.on('syncSuccess', handleSyncSuccess);
    OfflineManager.on('syncFailed', handleSyncFailed);

    // Update sync status periodically
    const updateSyncStatus = () => {
      setSyncStatus(OfflineManager.getSyncQueueStatus());
    };

    const interval = setInterval(updateSyncStatus, 5000); // Update every 5 seconds
    updateSyncStatus(); // Initial update

    return () => {
      clearInterval(interval);
    };
  }, []);

  const handleRetrySync = () => {
    OfflineManager.processSyncQueue();
  };

  const handleDismissSnackbar = () => {
    setShowSyncSnackbar(false);
  };

  if (!visible) return null;

  const pendingCount = syncStatus?.pendingCount || 0;

  return (
    <>
      {/* Offline Status Bar */}
      {!isOnline && (
        <View style={[styles.offlineBar, style]}>
          <MaterialCommunityIcons
            name="wifi-off"
            size={20}
            color="#FF6B35"
            style={styles.offlineIcon}
          />
          <Text style={styles.offlineText}>
            You're offline. Changes will sync when connection is restored.
          </Text>
          {pendingCount > 0 && (
            <Chip
              size="small"
              style={styles.pendingChip}
              textStyle={styles.pendingChipText}
            >
              {pendingCount} pending
            </Chip>
          )}
        </View>
      )}

      {/* Online with Pending Syncs */}
      {isOnline && pendingCount > 0 && (
        <View style={[styles.syncingBar, style]}>
          <MaterialCommunityIcons
            name="sync"
            size={20}
            color="#4CAF50"
            style={styles.syncIcon}
          />
          <Text style={styles.syncText}>
            Syncing {pendingCount} item{pendingCount !== 1 ? 's' : ''}...
          </Text>
          <Button
            mode="text"
            compact
            onPress={handleRetrySync}
            style={styles.retryButton}
            labelStyle={styles.retryButtonText}
          >
            Retry
          </Button>
        </View>
      )}

      {/* Sync Status Snackbar */}
      <Snackbar
        visible={showSyncSnackbar}
        onDismiss={handleDismissSnackbar}
        duration={4000}
        action={{
          label: 'OK',
          onPress: handleDismissSnackbar,
        }}
        style={[
          styles.snackbar,
          !isOnline && styles.offlineSnackbar,
          isOnline && styles.onlineSnackbar,
        ]}
      >
        {syncMessage}
      </Snackbar>
    </>
  );
};

const styles = StyleSheet.create({
  offlineBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3CD',
    borderBottomWidth: 1,
    borderBottomColor: '#FFEAA7',
    paddingHorizontal: 16,
    paddingVertical: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  offlineIcon: {
    marginRight: 8,
  },
  offlineText: {
    flex: 1,
    fontSize: 14,
    color: '#856404',
  },
  pendingChip: {
    backgroundColor: '#856404',
    marginLeft: 8,
  },
  pendingChipText: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  syncingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    borderBottomWidth: 1,
    borderBottomColor: '#C8E6C9',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  syncIcon: {
    marginRight: 8,
  },
  syncText: {
    flex: 1,
    fontSize: 14,
    color: '#2E7D32',
  },
  retryButton: {
    marginLeft: 8,
  },
  retryButtonText: {
    fontSize: 12,
    color: '#2E7D32',
  },
  snackbar: {
    marginBottom: 80, // Account for bottom navigation
  },
  offlineSnackbar: {
    backgroundColor: '#FF6B35',
  },
  onlineSnackbar: {
    backgroundColor: '#4CAF50',
  },
});

export default OfflineIndicator;