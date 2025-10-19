/**
 * Biometric Authentication Manager
 * Handles biometric authentication (Face ID, Touch ID, Fingerprint) for secure access
 */
import { Platform } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CrossPlatformFixes from './CrossPlatformFixes';
import { errorHandler } from '../utilities/errorHandler';

class BiometricManager {
  constructor() {
    this.isAvailable = false;
    this.biometricTypes = [];
    this.initialized = false;
  }

  /**
   * Initialize biometric authentication
   */
  async initialize() {
    if (this.initialized) return;

    try {
      // Check if biometric authentication is available
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      this.isAvailable = hasHardware && isEnrolled;

      if (this.isAvailable) {
        const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();
        this.biometricTypes = supportedTypes;
      }

      this.initialized = true;
    } catch (error) {
      const biometricError = errorHandler.handleApiError(error, 'initialize biometric authentication');
      this.isAvailable = false;
    }
  }

  /**
   * Check if biometric authentication is available
   */
  async isBiometricAvailable() {
    if (!this.initialized) {
      await this.initialize();
    }
    return this.isAvailable;
  }

  /**
   * Get available biometric types
   */
  getBiometricTypes() {
    return this.biometricTypes;
  }

  /**
   * Get user-friendly biometric type name
   */
  getBiometricTypeName() {
    if (!this.biometricTypes || this.biometricTypes.length === 0) {
      return 'Biometric';
    }

    const type = this.biometricTypes[0];
    switch (type) {
      case LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION:
        return Platform.OS === 'ios' ? 'Face ID' : 'Face Recognition';
      case LocalAuthentication.AuthenticationType.FINGERPRINT:
        return Platform.OS === 'ios' ? 'Touch ID' : 'Fingerprint';
      case LocalAuthentication.AuthenticationType.IRIS:
        return 'Iris';
      default:
        return 'Biometric';
    }
  }

  /**
   * Authenticate using biometrics
   */
  async authenticate(options = {}) {
    const {
      promptMessage = 'Authenticate to continue',
      fallbackLabel = 'Use PIN',
      cancelLabel = 'Cancel',
      disableDeviceFallback = false,
    } = options;

    try {
      if (!await this.isBiometricAvailable()) {
        const availabilityError = new errorHandler.AppError('Biometric authentication not available', 'BIOMETRIC_NOT_AVAILABLE');
        return {
          success: false,
          error: availabilityError.message,
          reason: 'Biometric authentication not available'
        };
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage,
        fallbackLabel,
        cancelLabel,
        disableDeviceFallback,
      });

      if (result.success) {
        // Store successful authentication timestamp
        await this.storeLastAuthTime();
        return { success: true };
      } else {
        return {
          success: false,
          error: result.error,
          reason: this.getAuthErrorReason(result.error)
        };
      }
    } catch (error) {
      const authError = errorHandler.handleApiError(error, 'biometric authentication');
      return {
        success: false,
        error: authError.message,
        reason: 'Authentication failed'
      };
    }
  }

  /**
   * Get human-readable error reason
   */
  getAuthErrorReason(error) {
    switch (error) {
      case 'user_cancel':
        return 'User cancelled authentication';
      case 'user_fallback':
        return 'User chose alternative authentication';
      case 'system_cancel':
        return 'System cancelled authentication';
      case 'biometry_not_enrolled':
        return 'Biometric authentication not set up';
      case 'biometry_lockout':
        return 'Biometric authentication temporarily locked';
      case 'biometry_not_available':
        return 'Biometric authentication not available';
      default:
        return 'Authentication failed';
    }
  }

  /**
   * Store last successful authentication time
   */
  async storeLastAuthTime() {
    try {
      const timestamp = Date.now().toString();
      await AsyncStorage.setItem('biometric_last_auth', timestamp);
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, 'store biometric auth time');
    }
  }

  /**
   * Get last successful authentication time
   */
  async getLastAuthTime() {
    try {
      const timestamp = await AsyncStorage.getItem('biometric_last_auth');
      return timestamp ? parseInt(timestamp) : null;
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, 'get biometric auth time');
      return null;
    }
  }

  /**
   * Check if authentication is still valid (within timeout)
   */
  async isAuthStillValid(timeoutMinutes = 5) {
    const lastAuth = await this.getLastAuthTime();
    if (!lastAuth) return false;

    const now = Date.now();
    const timeoutMs = timeoutMinutes * 60 * 1000;
    return (now - lastAuth) < timeoutMs;
  }

  /**
   * Clear stored authentication data
   */
  async clearAuthData() {
    try {
      await AsyncStorage.removeItem('biometric_last_auth');
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, 'clear biometric auth data');
    }
  }

  /**
   * Securely store sensitive data with biometric protection
   */
  async storeSecureData(key, data) {
    try {
      // First authenticate
      const authResult = await this.authenticate({
        promptMessage: 'Authenticate to store secure data'
      });

      if (!authResult.success) {
        const authRequiredError = new errorHandler.AuthenticationError('Authentication required to store secure data');
        return false;
      }

      // Encrypt and store data
      const encryptedData = await this.encryptData(data);
      await AsyncStorage.setItem(`secure_${key}`, encryptedData);
      return true;
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, 'store secure biometric data');
      return false;
    }
  }

  /**
   * Retrieve securely stored data with biometric verification
   */
  async retrieveSecureData(key) {
    try {
      // First authenticate
      const authResult = await this.authenticate({
        promptMessage: 'Authenticate to access secure data'
      });

      if (!authResult.success) {
        const authRequiredError = new errorHandler.AuthenticationError('Authentication required to access secure data');
        return null;
      }

      // Retrieve and decrypt data
      const encryptedData = await AsyncStorage.getItem(`secure_${key}`);
      if (!encryptedData) return null;

      const decryptedData = await this.decryptData(encryptedData);
      return decryptedData;
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, 'retrieve secure biometric data');
      return null;
    }
  }

  /**
   * Simple encryption/decryption (in production, use proper encryption)
   */
  async encryptData(data) {
    // In production, use proper encryption like AES
    const encoded = btoa(JSON.stringify(data));
    return encoded;
  }

  async decryptData(encryptedData) {
    // In production, use proper decryption
    const decoded = atob(encryptedData);
    return JSON.parse(decoded);
  }

  /**
   * Get biometric enrollment status
   */
  async getEnrollmentStatus() {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();

      return {
        hasHardware,
        isEnrolled,
        supportedTypes,
        available: hasHardware && isEnrolled
      };
    } catch (error) {
      const biometricError = errorHandler.handleApiError(error, 'get biometric enrollment status');
      return {
        hasHardware: false,
        isEnrolled: false,
        supportedTypes: [],
        available: false
      };
    }
  }
}

// Create singleton instance
const biometricManager = new BiometricManager();

export default biometricManager;