import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { errorHandler } from '../utilities/errorHandler';

class OfflineManager {
  constructor() {
    this.isOnline = true;
    this.listeners = [];
    this.syncQueue = [];
    this.isInitialized = false;
  }

  /**
   * Initialize offline manager
   */
  async initialize() {
    if (this.isInitialized) return;

    // Set up network state listener
    this.unsubscribe = NetInfo.addEventListener(state => {
      const wasOnline = this.isOnline;
      this.isOnline = state.isConnected && state.isInternetReachable;

      // Notify listeners of connectivity change
      if (wasOnline !== this.isOnline) {
        this.notifyListeners('connectivity', { isOnline: this.isOnline });
      }
    });

    // Load pending sync operations from storage
    await this.loadSyncQueue();

    this.isInitialized = true;
  }

  /**
   * Add event listener
   */
  on(event, callback) {
    this.listeners.push({ event, callback });
  }

  /**
   * Remove event listener
   */
  off(event, callback) {
    this.listeners = this.listeners.filter(
      listener => !(listener.event === event && listener.callback === callback)
    );
  }

  /**
   * Notify listeners of events
   */
  notifyListeners(event, data) {
    this.listeners
      .filter(listener => listener.event === event)
      .forEach(listener => {
        try {
          listener.callback(data);
        } catch (error) {
          const listenerError = errorHandler.handleApiError(error, 'offline manager listener');
        }
      });
  }

  /**
   * Check if device is online
   */
  getIsOnline() {
    return this.isOnline;
  }

  /**
   * Store data locally for offline access
   */
  async storeOffline(key, data) {
    try {
      const offlineKey = `offline_${key}`;
      const dataWithTimestamp = {
        ...data,
        _offlineTimestamp: Date.now(),
        _isOffline: true,
      };

      await AsyncStorage.setItem(offlineKey, JSON.stringify(dataWithTimestamp));
      return true;
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, 'store offline data');
      return false;
    }
  }

  /**
   * Retrieve data from offline storage
   */
  async getOffline(key) {
    try {
      const offlineKey = `offline_${key}`;
      const data = await AsyncStorage.getItem(offlineKey);

      if (data) {
        return JSON.parse(data);
      }
      return null;
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, 'retrieve offline data');
      return null;
    }
  }

  /**
   * Remove offline data
   */
  async removeOffline(key) {
    try {
      const offlineKey = `offline_${key}`;
      await AsyncStorage.removeItem(offlineKey);
      return true;
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, 'remove offline data');
      return false;
    }
  }

  /**
   * Queue operation for sync when online
   */
  async queueForSync(operation) {
    const syncOperation = {
      id: `sync_${Date.now()}_${Math.random()}`,
      operation,
      timestamp: Date.now(),
      retryCount: 0,
    };

    this.syncQueue.push(syncOperation);
    await this.saveSyncQueue();

    // Try to sync immediately if online
    if (this.isOnline) {
      this.processSyncQueue();
    }

    return syncOperation.id;
  }

  /**
   * Process sync queue
   */
  async processSyncQueue() {
    if (!this.isOnline || this.syncQueue.length === 0) return;

    const operationsToProcess = [...this.syncQueue];

    for (const syncOp of operationsToProcess) {
      try {
        await this.executeSyncOperation(syncOp);

        // Remove from queue on success
        this.syncQueue = this.syncQueue.filter(op => op.id !== syncOp.id);
        await this.saveSyncQueue();

        this.notifyListeners('syncSuccess', { operationId: syncOp.id });
      } catch (error) {
        const syncError = errorHandler.handleApiError(error, 'sync operation');

        // Increment retry count
        syncOp.retryCount++;

        // Remove from queue if max retries exceeded
        if (syncOp.retryCount >= 3) {
          this.syncQueue = this.syncQueue.filter(op => op.id !== syncOp.id);
          await this.saveSyncQueue();
          this.notifyListeners('syncFailed', {
            operationId: syncOp.id,
            error: syncError.message
          });
        } else {
          // Update retry count
          await this.saveSyncQueue();
        }
      }
    }
  }

  /**
   * Execute sync operation
   */
  async executeSyncOperation(syncOp) {
    const { operation } = syncOp;

    switch (operation.type) {
      case 'CREATE_PATIENT':
        return await this.syncCreatePatient(operation.data);
      case 'UPDATE_PATIENT':
        return await this.syncUpdatePatient(operation.data);
      case 'CREATE_APPOINTMENT':
        return await this.syncCreateAppointment(operation.data);
      case 'UPDATE_APPOINTMENT':
        return await this.syncUpdateAppointment(operation.data);
      case 'SEND_MESSAGE':
        return await this.syncSendMessage(operation.data);
      case 'UPDATE_CHART':
        return await this.syncUpdateChart(operation.data);
      default:
        const unknownOpError = new errorHandler.AppError(`Unknown sync operation type: ${operation.type}`, 'UNKNOWN_SYNC_OPERATION');
        throw unknownOpError;
    }
  }

  /**
   * Sync operations (these would call the actual API endpoints)
   */
  async syncCreatePatient(data) {
    try {
      // Implementation would call patient creation API
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      const syncError = errorHandler.handleApiError(error, 'sync create patient');
      throw syncError;
    }
  }

  async syncUpdatePatient(data) {
    try {
      // Implementation would call patient update API
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      const syncError = errorHandler.handleApiError(error, 'sync update patient');
      throw syncError;
    }
  }

  async syncCreateAppointment(data) {
    try {
      // Implementation would call appointment creation API
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      const syncError = errorHandler.handleApiError(error, 'sync create appointment');
      throw syncError;
    }
  }

  async syncUpdateAppointment(data) {
    try {
      // Implementation would call appointment update API
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      const syncError = errorHandler.handleApiError(error, 'sync update appointment');
      throw syncError;
    }
  }

  async syncSendMessage(data) {
    try {
      // Implementation would call message sending API
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      const syncError = errorHandler.handleApiError(error, 'sync send message');
      throw syncError;
    }
  }

  async syncUpdateChart(data) {
    try {
      // Implementation would call chart update API
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      const syncError = errorHandler.handleApiError(error, 'sync update chart');
      throw syncError;
    }
  }

  /**
   * Save sync queue to storage
   */
  async saveSyncQueue() {
    try {
      await AsyncStorage.setItem('syncQueue', JSON.stringify(this.syncQueue));
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, 'save sync queue');
    }
  }

  /**
   * Load sync queue from storage
   */
  async loadSyncQueue() {
    try {
      const queueData = await AsyncStorage.getItem('syncQueue');
      if (queueData) {
        this.syncQueue = JSON.parse(queueData);
      }
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, 'load sync queue');
    }
  }

  /**
   * Get sync queue status
   */
  getSyncQueueStatus() {
    return {
      pendingCount: this.syncQueue.length,
      isOnline: this.isOnline,
      operations: this.syncQueue.map(op => ({
        id: op.id,
        type: op.operation.type,
        timestamp: op.timestamp,
        retryCount: op.retryCount,
      })),
    };
  }

  /**
   * Clear all offline data (for testing or reset)
   */
  async clearOfflineData() {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const offlineKeys = keys.filter(key => key.startsWith('offline_'));
      await AsyncStorage.multiRemove(offlineKeys);
      this.syncQueue = [];
      await this.saveSyncQueue();
      return true;
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, 'clear offline data');
      return false;
    }
  }

  /**
   * Cleanup
   */
  destroy() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
    this.listeners = [];
  }
}

// Create singleton instance
const offlineManager = new OfflineManager();

export default offlineManager;