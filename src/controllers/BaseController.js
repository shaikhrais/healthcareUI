/**
 * Base Controller Class for MVC Architecture
 * Provides common functionality for all controllers
 */
import PlatformUtils from '../shared/utils/PlatformUtils';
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

export class BaseController extends EventEmitter {
  constructor(model, view) {
    super();
    this.model = model;
    this.view = view;
    this.isLoading = false;
    this.errors = {};
    this.isOffline = false;
    this.syncStatus = 'idle';
    this.setupEventListeners();
    this.setupOfflineListeners();
  }

  setupEventListeners() {
    // Override in child classes
  }

  setupOfflineListeners() {
    OfflineManager.on('connectivityChanged', this.handleConnectivityChange);
    OfflineManager.on('syncStatusChanged', this.handleSyncStatusChange);
    OfflineManager.on('syncError', this.handleSyncError);
  }

  setLoading(loading) {
    this.isLoading = loading;
    this.emit('loadingChanged', loading);
    if (this.view && this.view.setLoading) {
      this.view.setLoading(loading);
    }
  }

  setError(field, error) {
    this.errors[field] = error;
    this.emit('errorChanged', field, error);
    if (this.view && this.view.setError) {
      this.view.setError(field, error);
    }
  }

  clearErrors() {
    this.errors = {};
    this.emit('errorsCleared');
    if (this.view && this.view.clearErrors) {
      this.view.clearErrors();
    }
  }

  async handleAsyncAction(action, errorMessage = 'An error occurred', options = {}) {
    try {
      this.setLoading(true);
      this.clearErrors();

      // Check if offline and operation should be queued
      if (this.isOffline && options.queueOffline !== false) {
        // Queue the action for later sync
        await this.queueOfflineAction(action, options);
        this.showToast('Operation queued for when you\'re back online', 'info');
        return { queued: true };
      }

      const result = await action();
      return result;
    } catch (error) {
      errorHandler.logError(error, { operation: 'async action', controller: this.constructor.name });
      this.setError('general', errorMessage);
      this.handleError(error);
      return null;
    } finally {
      this.setLoading(false);
    }
  }

  async queueOfflineAction(action, options) {
    // Store the action for later execution
    const actionData = {
      action: action.toString(),
      timestamp: Date.now(),
      options: options,
    };

    await OfflineManager.queueForSync('controller_action', actionData);
  }

  handleError(error) {
    // Platform-specific error handling
    PlatformUtils.handlePlatformSpecificAction(
      () => this.defaultErrorHandler(error),
      {
        web: () => this.webErrorHandler(error),
        mobile: () => this.mobileErrorHandler(error),
        tv: () => this.tvErrorHandler(error),
      }
    );
  }

  defaultErrorHandler(error) {
    // Log to centralized error handler and emit error event
    errorHandler.logError(error, { operation: 'default error handler', controller: this.constructor.name });
    this.emit('error', error);
  }

  webErrorHandler(error) {
    // Web-specific error handling
    this.defaultErrorHandler(error);
    // Could show toast notifications
  }

  mobileErrorHandler(error) {
    // Mobile-specific error handling
    this.defaultErrorHandler(error);
    // Could show native alerts
  }

  tvErrorHandler(error) {
    // TV-specific error handling
    this.defaultErrorHandler(error);
    // TV-friendly error display
  }

  handleConnectivityChange = (isConnected) => {
    this.isOffline = !isConnected;
    this.emit('offlineChanged', this.isOffline);
  };

  handleSyncStatusChange = (status) => {
    this.syncStatus = status;
    this.emit('syncStatusChanged', status);
  };

  handleSyncError = (error) => {
    errorHandler.logError(error, { operation: 'sync error', controller: this.constructor.name });
    this.setError('sync', 'Failed to sync data. Please try again.');
  };

  retrySync = async () => {
    try {
      this.setLoading(true);
      await OfflineManager.processSyncQueue();
      this.showToast('Data synchronized successfully', 'success');
    } catch (error) {
      errorHandler.logError(error, { operation: 'retry sync', controller: this.constructor.name });
      this.setError('sync', 'Sync failed. Please check your connection.');
    } finally {
      this.setLoading(false);
    }
  };

  validateField(field, value, rules) {
    const errors = [];
    
    if (rules.required && (!value || value.trim() === '')) {
      errors.push(`${field} is required`);
    }
    
    if (rules.email && value && !this.isValidEmail(value)) {
      errors.push('Please enter a valid email address');
    }
    
    if (rules.phone && value && !this.isValidPhone(value)) {
      errors.push('Please enter a valid phone number');
    }
    
    if (rules.minLength && value && value.length < rules.minLength) {
      errors.push(`${field} must be at least ${rules.minLength} characters`);
    }
    
    if (rules.pattern && value && !rules.pattern.test(value)) {
      errors.push(rules.message || `${field} format is invalid`);
    }
    
    return errors;
  }

  isValidEmail(email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email);
  }

  isValidPhone(phone) {
    const phonePattern = /^[\+]?[1-9][\d]{0,15}$/;
    return phonePattern.test(phone.replace(/[\s\-\(\)]/g, ''));
  }

  navigate(route, params = {}) {
    this.emit('navigate', route, params);
  }

  showToast(message, type = 'info') {
    this.emit('toast', { message, type });
  }

  showModal(modalName, data = {}) {
    this.emit('modal', { name: modalName, data, visible: true });
  }

  hideModal(modalName) {
    this.emit('modal', { name: modalName, visible: false });
  }

  dispose() {
    this.removeAllListeners();
    OfflineManager.removeListener('connectivityChanged', this.handleConnectivityChange);
    OfflineManager.removeListener('syncStatusChanged', this.handleSyncStatusChange);
    OfflineManager.removeListener('syncError', this.handleSyncError);
    if (this.model && this.model.dispose) {
      this.model.dispose();
    }
    if (this.view && this.view.dispose) {
      this.view.dispose();
    }
  }
}

export default BaseController;