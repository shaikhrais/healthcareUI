import AsyncStorage from '@react-native-async-storage/async-storage';
import { errorHandler, validateRequired } from '../utilities/errorHandler';

class MFAService {
  static instance = null;

  constructor() {
    if (MFAService.instance) {
      return MFAService.instance;
    }
    MFAService.instance = this;
  }

  // Helper function for consistent error handling
  async makeRequest(url, options = {}, operation = 'MFA operation') {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      const appError = errorHandler.handleFetchError(error, operation);
      errorHandler.logError(appError, { url, operation });
      throw appError;
    }
  }

  // Check if MFA is required for user
  async checkMFARequired(userId = null) {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        return { success: false, required: false, message: 'No authentication token available' };
      }

      const result = await this.makeRequest('/api/mfa/required', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ userId }),
      }, 'MFA requirement check');

      return {
        success: true,
        required: result.required || false,
        devices: result.devices || [],
        message: result.message,
      };
    } catch (error) {
      return {
        success: false,
        required: false,
        message: errorHandler.getUserFriendlyMessage(error),
      };
    }
  }

  // Get user's MFA devices
  async getMFADevices() {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token available');
      }

      const result = await this.makeRequest('/api/mfa/devices', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      }, 'Get MFA devices');

      return {
        success: true,
        devices: result.data || [],
        message: result.message,
      };
    } catch (error) {
      return {
        success: false,
        devices: [],
        message: errorHandler.getUserFriendlyMessage(error),
      };
    }
  }

  // Setup TOTP device
  async setupTOTP(deviceName = 'Authenticator App') {
    try {
      validateRequired({ deviceName }, ['deviceName']);

      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token available');
      }

      const result = await this.makeRequest('/api/mfa/setup/totp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ deviceName: deviceName.trim() }),
      }, 'TOTP setup');

      return {
        success: true,
        data: result.data,
        message: result.message,
      };
    } catch (error) {
      return {
        success: false,
        message: errorHandler.getUserFriendlyMessage(error),
      };
    }
  }

  // Setup SMS device
  async setupSMS(phoneNumber, deviceName = 'SMS Phone') {
    try {
      validateRequired({ phoneNumber }, ['phoneNumber']);

      // Basic phone number validation
      const cleanPhone = phoneNumber.replace(/[^\d]/g, '');
      if (cleanPhone.length < 10 || cleanPhone.length > 15) {
        throw new Error('Please enter a valid phone number');
      }

      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token available');
      }

      const result = await this.makeRequest('/api/mfa/setup/sms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          phoneNumber: phoneNumber.trim(),
          deviceName: deviceName.trim() || 'SMS Phone',
        }),
      }, 'SMS setup');

      return {
        success: true,
        data: result.data,
        message: result.message,
      };
    } catch (error) {
      return {
        success: false,
        message: errorHandler.getUserFriendlyMessage(error),
      };
    }
  }

  // Verify MFA setup
  async verifySetup(deviceId, code, deviceType) {
    try {
      validateRequired({ deviceId, code, deviceType }, ['deviceId', 'code', 'deviceType']);

      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token available');
      }

      const result = await this.makeRequest('/api/mfa/verify/setup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          deviceId,
          code: code.trim(),
          deviceType,
        }),
      }, 'MFA setup verification');

      return {
        success: true,
        backupCodes: result.backupCodes || [],
        message: result.message,
      };
    } catch (error) {
      return {
        success: false,
        message: errorHandler.getUserFriendlyMessage(error),
      };
    }
  }

  // Verify MFA code
  async verifyMFA(code, userId = null) {
    try {
      validateRequired({ code }, ['code']);

      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token available');
      }

      const result = await this.makeRequest('/api/mfa/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          code: code.trim(),
          userId,
        }),
      }, 'MFA verification');

      return {
        success: true,
        mfaToken: result.mfaToken,
        message: result.message,
      };
    } catch (error) {
      return {
        success: false,
        message: errorHandler.getUserFriendlyMessage(error),
      };
    }
  }

  // Verify backup code
  async verifyBackupCode(code, userId = null) {
    try {
      validateRequired({ code }, ['code']);

      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token available');
      }

      const result = await this.makeRequest('/api/mfa/verify/backup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          code: code.trim(),
          userId,
        }),
      }, 'Backup code verification');

      return {
        success: true,
        mfaToken: result.mfaToken,
        message: result.message,
      };
    } catch (error) {
      return {
        success: false,
        message: errorHandler.getUserFriendlyMessage(error),
      };
    }
  }

  // Resend verification code (for SMS)
  async resendCode(userId = null) {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token available');
      }

      const result = await this.makeRequest('/api/mfa/resend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ userId }),
      }, 'Resend MFA code');

      return {
        success: true,
        message: result.message,
      };
    } catch (error) {
      return {
        success: false,
        message: errorHandler.getUserFriendlyMessage(error),
      };
    }
  }

  // Disable MFA device
  async disableDevice(deviceId) {
    try {
      validateRequired({ deviceId }, ['deviceId']);

      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token available');
      }

      const result = await this.makeRequest(`/api/mfa/devices/${deviceId}/disable`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      }, 'Disable MFA device');

      return {
        success: true,
        message: result.message,
      };
    } catch (error) {
      return {
        success: false,
        message: errorHandler.getUserFriendlyMessage(error),
      };
    }
  }

  // Generate new backup codes
  async generateBackupCodes(deviceId) {
    try {
      validateRequired({ deviceId }, ['deviceId']);

      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token available');
      }

      const result = await this.makeRequest(`/api/mfa/devices/${deviceId}/backup-codes`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      }, 'Generate backup codes');

      return {
        success: true,
        backupCodes: result.backupCodes || [],
        message: result.message,
      };
    } catch (error) {
      return {
        success: false,
        message: errorHandler.getUserFriendlyMessage(error),
      };
    }
  }

  // Store MFA verification session
  async storeMFASession(mfaToken, expiryMinutes = 30) {
    try {
      validateRequired({ mfaToken }, ['mfaToken']);

      await AsyncStorage.setItem('mfaToken', mfaToken);

      const expiryTime = new Date();
      expiryTime.setMinutes(expiryTime.getMinutes() + expiryMinutes);
      await AsyncStorage.setItem('mfaTokenExpiry', expiryTime.toISOString());

      return true;
    } catch (error) {
      errorHandler.handleStorageError(error, 'store MFA session');
      return false;
    }
  }

  // Check if MFA session is valid
  async isMFASessionValid() {
    try {
      const mfaToken = await AsyncStorage.getItem('mfaToken');
      const tokenExpiry = await AsyncStorage.getItem('mfaTokenExpiry');

      if (!mfaToken || !tokenExpiry) {
        return false;
      }

      const expiryTime = new Date(tokenExpiry);
      const now = new Date();

      return now < expiryTime;
    } catch (error) {
      errorHandler.handleStorageError(error, 'check MFA session validity');
      return false;
    }
  }

  // Clear MFA session
  async clearMFASession() {
    try {
      await AsyncStorage.multiRemove(['mfaToken', 'mfaTokenExpiry']);
      return true;
    } catch (error) {
      errorHandler.handleStorageError(error, 'clear MFA session');
      return false;
    }
  }

  // Get MFA token for API requests
  async getMFAToken() {
    try {
      const isValid = await this.isMFASessionValid();
      if (!isValid) {
        await this.clearMFASession();
        return null;
      }

      return await AsyncStorage.getItem('mfaToken');
    } catch (error) {
      errorHandler.handleStorageError(error, 'get MFA token');
      return null;
    }
  }

  // Helper: Format phone number for display
  formatPhoneNumber(phoneNumber) {
    if (!phoneNumber) return '';
    
    // Mask phone number (show only last 4 digits)
    const cleaned = phoneNumber.replace(/[^\d]/g, '');
    if (cleaned.length >= 4) {
      const masked = '*'.repeat(cleaned.length - 4) + cleaned.slice(-4);
      return `+${masked}`;
    }
    
    return phoneNumber;
  }

  // Helper: Validate verification code format
  validateVerificationCode(code, isBackupCode = false) {
    try {
      if (!code || typeof code !== 'string') {
        return { valid: false, message: 'Code is required' };
      }

      const trimmed = code.trim();

      if (isBackupCode) {
        // Backup codes are typically 8-10 alphanumeric characters
        if (trimmed.length < 6 || trimmed.length > 12) {
          return { valid: false, message: 'Backup code must be 6-12 characters' };
        }
        // Allow alphanumeric characters for backup codes
        if (!/^[a-zA-Z0-9]+$/.test(trimmed)) {
          return { valid: false, message: 'Backup code can only contain letters and numbers' };
        }
      } else {
        // TOTP/SMS codes are 6 digits
        if (!/^\d{6}$/.test(trimmed)) {
          return { valid: false, message: 'Code must be exactly 6 digits' };
        }
      }

      return { valid: true, message: 'Valid code format' };
    } catch (error) {
      errorHandler.logError(error, { operation: 'validate verification code', service: 'mfaService' });
      return { valid: false, message: 'Error validating code format' };
    }
  }

  // Helper: Get device type display name
  getDeviceTypeDisplayName(type) {
    try {
      if (!type || typeof type !== 'string') {
        return 'Unknown';
      }

      const typeMap = {
        'totp': 'Authenticator App',
        'sms': 'SMS Text Message',
        'email': 'Email',
        'backup_codes': 'Backup Codes',
      };

      return typeMap[type.toLowerCase()] || type.toUpperCase();
    } catch (error) {
      errorHandler.logError(error, { operation: 'get device type display name', service: 'mfaService', type });
      return 'Unknown';
    }
  }
}

// Export singleton instance
const mfaService = new MFAService();
export default mfaService;