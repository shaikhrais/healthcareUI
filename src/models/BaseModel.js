/**
 * Base Model Class for MVC Architecture
 * Provides common functionality for all models
 */
import CrossPlatformFixes from '../shared/utils/CrossPlatformFixes';
import OfflineManager from '../shared/utils/OfflineManager';
import { errorHandler } from '../shared/utilities/errorHandler';

// Cross-platform EventEmitter
class EventEmitter {
  constructor() {
    this.events = {};
  }

  on(event, listener) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(listener);
  }

  emit(event, ...args) {
    if (this.events[event]) {
      this.events[event].forEach(listener => listener(...args));
    }
  }

  removeListener(event, listener) {
    if (this.events[event]) {
      this.events[event] = this.events[event].filter(l => l !== listener);
    }
  }

  removeAllListeners(event) {
    if (event) {
      delete this.events[event];
    } else {
      this.events = {};
    }
  }
}

export class BaseModel extends EventEmitter {
  constructor(initialData = {}) {
    super();
    this.data = { ...initialData };
    this.isLoading = false;
    this.errors = {};
    this.isDirty = false;
    this.apiBaseUrl = this.getApiBaseUrl();
    this.offlineKey = null; // Set in child classes for offline storage
    this.isOfflineMode = false;

    // Initialize offline manager
    this.initializeOfflineSupport();
  }

  async initializeOfflineSupport() {
    await OfflineManager.initialize();

    // Listen for connectivity changes
    OfflineManager.on('connectivity', ({ isOnline }) => {
      this.handleConnectivityChange(isOnline);
    });

    // Listen for sync events
    OfflineManager.on('syncSuccess', ({ operationId }) => {
      this.emit('syncSuccess', operationId);
    });

    OfflineManager.on('syncFailed', ({ operationId, error }) => {
      this.emit('syncFailed', operationId, error);
    });
  }

  handleConnectivityChange(isOnline) {
    const wasOffline = this.isOfflineMode;
    this.isOfflineMode = !isOnline;

    if (wasOffline && !this.isOfflineMode) {
      // Came back online, trigger sync
      this.emit('cameOnline');
      this.performPendingSync();
    } else if (!wasOffline && this.isOfflineMode) {
      // Went offline
      this.emit('wentOffline');
    }
  }

  getApiBaseUrl() {
    // Get API URL from app config
    const config = require('../../app.json');
    const environment = __DEV__ ? 'development' : 'production';
    return config.expo?.extra?.apiUrl?.[environment] || 'http://localhost:3001';
  }

  set(key, value) {
    const oldValue = this.data[key];
    if (oldValue !== value) {
      this.data[key] = value;
      this.isDirty = true;
      this.emit('change', key, value, oldValue);
      this.emit(`change:${key}`, value, oldValue);
    }
  }

  get(key, defaultValue = null) {
    return this.data.hasOwnProperty(key) ? this.data[key] : defaultValue;
  }

  setAll(data) {
    Object.keys(data).forEach(key => {
      this.set(key, data[key]);
    });
  }

  getData() {
    return { ...this.data };
  }

  clearData() {
    const keys = Object.keys(this.data);
    keys.forEach(key => {
      this.set(key, null);
    });
    this.isDirty = false;
  }

  validate() {
    // Override in child classes
    return {};
  }

  isValid() {
    const errors = this.validate();
    return Object.keys(errors).length === 0;
  }

  async save() {
    if (!this.isValid()) {
      const validationError = new errorHandler.ValidationError('Validation failed');
      errorHandler.logError(validationError, { model: this.constructor.name, operation: 'save' });
      throw validationError;
    }

    this.setLoading(true);
    try {
      let result;

      if (this.isOfflineMode && this.offlineKey) {
        // Store offline and queue for sync
        await this.storeOffline();
        result = this.getData();
        this.emit('savedOffline', result);
      } else {
        // Normal online save
        result = await this.performSave();
        this.isDirty = false;
        this.emit('saved', result);
      }

      return result;
    } catch (error) {
      const appError = errorHandler.handleApiError(error, `save ${this.constructor.name}`);
      this.emit('error', appError);
      throw appError;
    } finally {
      this.setLoading(false);
    }
  }

  async load(id) {
    this.setLoading(true);
    try {
      let result;

      if (this.isOfflineMode && this.offlineKey) {
        // Try to load from offline storage first
        const offlineData = await this.loadOffline();
        if (offlineData) {
          result = offlineData;
          this.emit('loadedOffline', result);
        } else {
          const offlineError = new errorHandler.AppError('No offline data available', 'OFFLINE_DATA_NOT_FOUND');
          errorHandler.logError(offlineError, { model: this.constructor.name, operation: 'load', id });
          throw offlineError;
        }
      } else {
        // Normal online load
        result = await this.performLoad(id);
        this.emit('loaded', result);

        // Also store for offline access
        if (this.offlineKey) {
          await this.storeOffline();
        }
      }

      this.setAll(result);
      this.isDirty = false;
      return result;
    } catch (error) {
      const appError = errorHandler.handleApiError(error, `load ${this.constructor.name}`);
      this.emit('error', appError);
      throw appError;
    } finally {
      this.setLoading(false);
    }
  }

  async delete(id) {
    this.setLoading(true);
    try {
      const result = await this.performDelete(id);
      this.emit('deleted', result);
      return result;
    } catch (error) {
      const appError = errorHandler.handleApiError(error, `delete ${this.constructor.name}`);
      this.emit('error', appError);
      throw appError;
    } finally {
      this.setLoading(false);
    }
  }

  // Override these methods in child classes
  async performSave() {
    throw new Error('performSave method must be implemented');
  }

  async performLoad(id) {
    throw new Error('performLoad method must be implemented');
  }

  async performDelete(id) {
    throw new Error('performDelete method must be implemented');
  }

  setLoading(loading) {
    this.isLoading = loading;
    this.emit('loadingChanged', loading);
  }

  setError(field, error) {
    this.errors[field] = error;
    this.emit('errorChanged', field, error);
  }

  clearErrors() {
    this.errors = {};
    this.emit('errorsCleared');
  }

  // API Helper Methods
  async apiRequest(endpoint, options = {}) {
    const networkConfig = CrossPlatformFixes.getNetworkConfig();
    const url = `${this.apiBaseUrl}${endpoint}`;

    const config = {
      method: 'GET',
      headers: {
        ...networkConfig.headers,
        ...options.headers,
      },
      ...options,
    };

    // Add authentication token if available
    const token = await this.getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), networkConfig.timeout);

    try {
      const response = await fetch(url, {
        ...config,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.text().catch(() => 'Unknown error');
        const httpError = new Error(`HTTP ${response.status}: ${response.statusText} - ${errorData}`);
        httpError.response = { status: response.status, statusText: response.statusText };
        throw httpError;
      }

      return await response.json();
    } catch (error) {
      clearTimeout(timeoutId);

      // If offline, don't throw error for read operations
      if (!OfflineManager.getIsOnline() && config.method === 'GET') {
        const offlineError = new errorHandler.NetworkError('Network unavailable - operating in offline mode', error);
        errorHandler.logError(offlineError, { model: this.constructor.name, endpoint, method: config.method });
        throw offlineError;
      }

      const appError = errorHandler.handleFetchError(error, `API request to ${endpoint}`);
      throw appError;
    }
  }

  // Offline Storage Methods
  async storeOffline() {
    if (!this.offlineKey) return false;

    try {
      const dataToStore = {
        ...this.getData(),
        _offlineTimestamp: Date.now(),
        _isOffline: true,
      };

      return await OfflineManager.storeOffline(this.offlineKey, dataToStore);
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, `store offline ${this.constructor.name}`);
      errorHandler.logError(storageError, { model: this.constructor.name, offlineKey: this.offlineKey });
      throw storageError;
    }
  }

  async loadOffline() {
    if (!this.offlineKey) return null;

    try {
      const offlineData = await OfflineManager.getOffline(this.offlineKey);
      return offlineData ? offlineData : null;
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, `load offline ${this.constructor.name}`);
      errorHandler.logError(storageError, { model: this.constructor.name, offlineKey: this.offlineKey });
      throw storageError;
    }
  }

  async removeOffline() {
    if (!this.offlineKey) return false;

    try {
      return await OfflineManager.removeOffline(this.offlineKey);
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, `remove offline ${this.constructor.name}`);
      errorHandler.logError(storageError, { model: this.constructor.name, offlineKey: this.offlineKey });
      throw storageError;
    }
  }

  async queueForSync(operationType, operationData) {
    if (!this.offlineKey) return null;

    try {
      const operation = {
        type: operationType,
        data: {
          offlineKey: this.offlineKey,
          ...operationData,
          timestamp: Date.now(),
        },
      };

      return await OfflineManager.queueForSync(operation);
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, `queue sync ${this.constructor.name}`);
      errorHandler.logError(storageError, { model: this.constructor.name, operationType, offlineKey: this.offlineKey });
      throw storageError;
    }
  }

  async performPendingSync() {
    try {
      // Trigger sync queue processing
      await OfflineManager.processSyncQueue();
    } catch (error) {
      const syncError = errorHandler.handleApiError(error, `sync ${this.constructor.name}`);
      errorHandler.logError(syncError, { model: this.constructor.name, operation: 'sync' });
      throw syncError;
    }
  }

  getOfflineStatus() {
    return {
      isOnline: !this.isOfflineMode,
      hasOfflineData: this.offlineKey ? true : false,
      syncQueueStatus: OfflineManager.getSyncQueueStatus(),
    };
  }

  async getAuthToken() {
    try {
      // Get stored authentication token
      return await CrossPlatformFixes.getStorageValue('authToken');
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, `get auth token ${this.constructor.name}`);
      errorHandler.logError(storageError, { model: this.constructor.name, operation: 'getAuthToken' });
      return null; // Return null instead of throwing to avoid breaking auth flow
    }
  }

  async setAuthToken(token) {
    try {
      // Store authentication token
      await CrossPlatformFixes.setStorageValue('authToken', token);
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, `set auth token ${this.constructor.name}`);
      errorHandler.logError(storageError, { model: this.constructor.name, operation: 'setAuthToken' });
      throw storageError; // This is important for auth, so we throw
    }
  }

  async clearAuthToken() {
    try {
      // Clear stored authentication token
      await CrossPlatformFixes.setStorageValue('authToken', null);
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, `clear auth token ${this.constructor.name}`);
      errorHandler.logError(storageError, { model: this.constructor.name, operation: 'clearAuthToken' });
      // Don't throw here as clearing auth token failure shouldn't break logout
    }
  }

  dispose() {
    this.removeAllListeners();
  }
}

export default BaseModel;