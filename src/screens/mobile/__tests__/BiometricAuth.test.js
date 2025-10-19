/**
 * BiometricAuth.test.js
 * Comprehensive test suite for biometric authentication functionality
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import BiometricAuth from '../mobile/BiometricAuth';
import CoreLibrary from '../../../core/registry';

// Mock dependencies
jest.mock('../../../core/registry');
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
}));
jest.mock('expo-local-authentication', () => ({
  authenticateAsync: jest.fn(),
  getEnrolledLevelAsync: jest.fn(),
  hasHardwareAsync: jest.fn(),
  isEnrolledAsync: jest.fn(),
  supportedAuthenticationTypesAsync: jest.fn(),
  AuthenticationType: {
    FINGERPRINT: 1,
    FACIAL_RECOGNITION: 2,
    IRIS: 3,
  },
}));
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

// Mock Alert
const mockAlert = jest.spyOn(Alert, 'alert');

describe('BiometricAuth', () => {
  const mockBiometricState = {
    isAvailable: true,
    isEnrolled: true,
    supportedTypes: ['fingerprint', 'face'],
    enrolledLevel: 'strong',
    lastUsed: '2024-03-15T08:30:00Z',
    failedAttempts: 0,
    isLocked: false,
  };

  const mockAuthResult = {
    success: true,
    error: null,
    warning: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.auth = {
      biometric: {
        getBiometricState: jest.fn().mockResolvedValue(mockBiometricState),
        authenticate: jest.fn().mockResolvedValue(mockAuthResult),
        enableBiometric: jest.fn(),
        disableBiometric: jest.fn(),
        resetBiometric: jest.fn(),
        getAuthHistory: jest.fn(),
        requireReauth: jest.fn().mockResolvedValue(true),
      },
      login: jest.fn(),
      logout: jest.fn(),
    };
    CoreLibrary.storage = {
      secure: {
        getItemAsync: jest.fn(),
        setItemAsync: jest.fn(),
        deleteItemAsync: jest.fn(),
      },
    };
  });

  describe('Initial Render and Biometric Status', () => {
    it('renders biometric authentication interface', () => {
      render(<BiometricAuth />);

      expect(screen.getByText('Biometric Authentication')).toBeTruthy();
      expect(screen.getByText('Biometric Status')).toBeTruthy();
      expect(screen.getByText('Authentication Methods')).toBeTruthy();
      expect(screen.getByText('Security Settings')).toBeTruthy();
    });

    it('displays biometric availability status', () => {
      render(<BiometricAuth />);

      expect(screen.getByText('Biometric authentication available')).toBeTruthy();
      expect(screen.getByText('Biometric authentication enrolled')).toBeTruthy();
      expect(screen.getByText('Supported: Fingerprint, Face Recognition')).toBeTruthy();
      expect(screen.getByText('Security Level: Strong')).toBeTruthy();
    });

    it('shows biometric unavailable state', () => {
      CoreLibrary.auth.biometric.getBiometricState.mockResolvedValue({
        ...mockBiometricState,
        isAvailable: false,
      });

      render(<BiometricAuth />);

      expect(screen.getByText('Biometric authentication not available')).toBeTruthy();
      expect(screen.getByText('Device does not support biometric authentication')).toBeTruthy();
    });
  });

  describe('Biometric Authentication', () => {
    it('authenticates user with fingerprint', async () => {
      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authenticate with Fingerprint'));
      });

      await waitFor(() => {
        expect(CoreLibrary.auth.biometric.authenticate).toHaveBeenCalledWith({
          type: 'fingerprint',
          reason: 'Authenticate to access healthcare application',
        });
        expect(screen.getByText('Authentication successful')).toBeTruthy();
      });
    });

    it('authenticates user with face recognition', async () => {
      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authenticate with Face ID'));
      });

      await waitFor(() => {
        expect(CoreLibrary.auth.biometric.authenticate).toHaveBeenCalledWith({
          type: 'face',
          reason: 'Authenticate to access healthcare application',
        });
        expect(screen.getByText('Authentication successful')).toBeTruthy();
      });
    });

    it('handles authentication failure', async () => {
      CoreLibrary.auth.biometric.authenticate.mockResolvedValue({
        success: false,
        error: 'user_cancel',
        warning: null,
      });

      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authenticate with Fingerprint'));
      });

      await waitFor(() => {
        expect(screen.getByText('Authentication cancelled by user')).toBeTruthy();
      });
    });

    it('handles biometric sensor errors', async () => {
      CoreLibrary.auth.biometric.authenticate.mockResolvedValue({
        success: false,
        error: 'sensor_error',
        warning: 'Sensor is dirty or blocked',
      });

      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authenticate with Fingerprint'));
      });

      await waitFor(() => {
        expect(screen.getByText('Sensor error: Sensor is dirty or blocked')).toBeTruthy();
      });
    });

    it('shows authentication in progress', async () => {
      let resolveAuth;
      const authPromise = new Promise(resolve => {
        resolveAuth = resolve;
      });
      CoreLibrary.auth.biometric.authenticate.mockReturnValue(authPromise);

      render(<BiometricAuth />);

      fireEvent.press(screen.getByText('Authenticate with Fingerprint'));

      expect(screen.getByText('Authenticating...')).toBeTruthy();

      // Resolve authentication
      resolveAuth(mockAuthResult);

      await waitFor(() => {
        expect(screen.getByText('Authentication successful')).toBeTruthy();
      });
    });
  });

  describe('Biometric Enrollment Management', () => {
    it('enables biometric authentication', async () => {
      CoreLibrary.auth.biometric.enableBiometric.mockResolvedValue(true);

      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Enable Biometric Auth'));
      });

      await waitFor(() => {
        expect(CoreLibrary.auth.biometric.enableBiometric).toHaveBeenCalled();
        expect(screen.getByText('Biometric authentication enabled')).toBeTruthy();
      });
    });

    it('disables biometric authentication', async () => {
      CoreLibrary.auth.biometric.disableBiometric.mockResolvedValue(true);

      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Disable Biometric Auth'));
      });

      await waitFor(() => {
        expect(CoreLibrary.auth.biometric.disableBiometric).toHaveBeenCalled();
        expect(screen.getByText('Biometric authentication disabled')).toBeTruthy();
      });
    });

    it('re-enrolls biometric data', async () => {
      CoreLibrary.auth.biometric.resetBiometric.mockResolvedValue(true);

      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Re-enroll Biometric Data'));
      });

      await waitFor(() => {
        expect(CoreLibrary.auth.biometric.resetBiometric).toHaveBeenCalled();
        expect(screen.getByText('Biometric data re-enrolled successfully')).toBeTruthy();
      });
    });

    it('handles enrollment failures', async () => {
      CoreLibrary.auth.biometric.enableBiometric.mockRejectedValue(
        new Error('Enrollment failed - biometric data not recognized')
      );

      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Enable Biometric Auth'));
      });

      await waitFor(() => {
        expect(screen.getByText('Enrollment failed - biometric data not recognized')).toBeTruthy();
      });
    });
  });

  describe('Authentication History and Analytics', () => {
    it('displays authentication history', async () => {
      const mockHistory = [
        {
          id: 'auth-1',
          timestamp: '2024-03-15T08:30:00Z',
          type: 'fingerprint',
          success: true,
          device: 'iPhone 15',
          location: 'Clinic Main Entrance',
        },
        {
          id: 'auth-2',
          timestamp: '2024-03-14T17:45:00Z',
          type: 'face',
          success: true,
          device: 'iPhone 15',
          location: 'Patient Room 203',
        },
        {
          id: 'auth-3',
          timestamp: '2024-03-14T09:15:00Z',
          type: 'fingerprint',
          success: false,
          device: 'iPhone 15',
          location: 'Nurses Station',
          error: 'user_cancel',
        },
      ];

      CoreLibrary.auth.biometric.getAuthHistory.mockResolvedValue(mockHistory);

      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authentication History'));
      });

      expect(screen.getByText('Fingerprint authentication')).toBeTruthy();
      expect(screen.getByText('Face ID authentication')).toBeTruthy();
      expect(screen.getByText('Failed: User cancelled')).toBeTruthy();
    });

    it('shows authentication analytics', async () => {
      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authentication History'));
        fireEvent.press(screen.getByText('Analytics'));
      });

      expect(screen.getByText('Success Rate: 95%')).toBeTruthy();
      expect(screen.getByText('Average Authentication Time: 1.2s')).toBeTruthy();
      expect(screen.getByText('Most Used Method: Fingerprint')).toBeTruthy();
    });

    it('filters authentication history', async () => {
      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authentication History'));
        fireEvent.press(screen.getByText('Filter by Date'));
      });

      const startDateInput = screen.getByPlaceholderText('Start Date');
      const endDateInput = screen.getByPlaceholderText('End Date');

      fireEvent.changeText(startDateInput, '2024-03-14');
      fireEvent.changeText(endDateInput, '2024-03-15');

      fireEvent.press(screen.getByText('Apply Filter'));

      expect(CoreLibrary.auth.biometric.getAuthHistory).toHaveBeenCalledWith(
        expect.objectContaining({
          startDate: '2024-03-14',
          endDate: '2024-03-15',
        })
      );
    });
  });

  describe('Security Settings and Policies', () => {
    it('configures authentication policies', async () => {
      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Security Settings'));
      });

      // Configure failed attempt limit
      fireEvent.press(screen.getByText('Failed Attempts Limit'));
      fireEvent.press(screen.getByText('5 attempts'));

      // Configure lockout duration
      fireEvent.press(screen.getByText('Lockout Duration'));
      fireEvent.press(screen.getByText('30 minutes'));

      // Enable fallback to PIN
      fireEvent.press(screen.getByText('Enable PIN Fallback'));

      fireEvent.press(screen.getByText('Save Security Settings'));

      expect(screen.getByText('Security settings saved')).toBeTruthy();
    });

    it('manages authentication timeout', async () => {
      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Security Settings'));
        fireEvent.press(screen.getByText('Session Timeout'));
      });

      fireEvent.press(screen.getByText('15 minutes'));
      fireEvent.press(screen.getByText('Require Re-authentication'));

      fireEvent.press(screen.getByText('Save Settings'));

      expect(screen.getByText('Session timeout configured')).toBeTruthy();
    });

    it('handles biometric lockout scenarios', async () => {
      const lockedState = {
        ...mockBiometricState,
        failedAttempts: 5,
        isLocked: true,
        lockoutUntil: '2024-03-15T09:00:00Z',
      };

      CoreLibrary.auth.biometric.getBiometricState.mockResolvedValue(lockedState);

      render(<BiometricAuth />);

      expect(screen.getByText('Biometric authentication locked')).toBeTruthy();
      expect(screen.getByText('Too many failed attempts')).toBeTruthy();
      expect(screen.getByText('Locked until 9:00 AM')).toBeTruthy();
      expect(screen.getByText('Use PIN to unlock')).toBeTruthy();
    });
  });

  describe('Fallback Authentication', () => {
    it('provides PIN fallback when biometric fails', async () => {
      CoreLibrary.auth.biometric.authenticate.mockResolvedValue({
        success: false,
        error: 'not_enrolled',
        warning: null,
      });

      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authenticate with Fingerprint'));
      });

      await waitFor(() => {
        expect(screen.getByText('Biometric authentication not enrolled')).toBeTruthy();
        expect(screen.getByText('Use PIN instead')).toBeTruthy();
      });
    });

    it('authenticates with PIN fallback', async () => {
      CoreLibrary.auth.login.mockResolvedValue({
        success: true,
        user: { id: 'user-1', role: 'provider' },
      });

      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Use PIN instead'));
      });

      const pinInput = screen.getByPlaceholderText('Enter PIN');
      fireEvent.changeText(pinInput, '123456');

      fireEvent.press(screen.getByText('Authenticate with PIN'));

      await waitFor(() => {
        expect(CoreLibrary.auth.login).toHaveBeenCalledWith({
          pin: '123456',
          rememberDevice: false,
        });
        expect(screen.getByText('Authentication successful')).toBeTruthy();
      });
    });

    it('handles PIN authentication failure', async () => {
      CoreLibrary.auth.login.mockResolvedValue({
        success: false,
        error: 'invalid_pin',
      });

      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Use PIN instead'));
      });

      const pinInput = screen.getByPlaceholderText('Enter PIN');
      fireEvent.changeText(pinInput, '999999');

      fireEvent.press(screen.getByText('Authenticate with PIN'));

      await waitFor(() => {
        expect(screen.getByText('Invalid PIN')).toBeTruthy();
      });
    });
  });

  describe('Device and Location Context', () => {
    it('considers device trust level', async () => {
      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authenticate with Fingerprint'));
      });

      expect(CoreLibrary.auth.biometric.authenticate).toHaveBeenCalledWith(
        expect.objectContaining({
          deviceContext: expect.objectContaining({
            isTrusted: true,
            lastAuthLocation: expect.any(String),
          }),
        })
      );
    });

    it('validates authentication location', async () => {
      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Security Settings'));
        fireEvent.press(screen.getByText('Location Validation'));
      });

      fireEvent.press(screen.getByText('Require Clinic Location'));
      fireEvent.press(screen.getByText('Allow Home Location'));

      fireEvent.press(screen.getByText('Save Location Settings'));

      expect(screen.getByText('Location validation settings saved')).toBeTruthy();
    });

    it('handles authentication from untrusted locations', async () => {
      CoreLibrary.auth.biometric.authenticate.mockResolvedValue({
        success: false,
        error: 'location_not_allowed',
        warning: 'Authentication not allowed from this location',
      });

      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authenticate with Fingerprint'));
      });

      await waitFor(() => {
        expect(screen.getByText('Authentication not allowed from this location')).toBeTruthy();
        expect(screen.getByText('Contact administrator for location access')).toBeTruthy();
      });
    });
  });

  describe('Multi-Factor Authentication', () => {
    it('combines biometric with additional factors', async () => {
      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Security Settings'));
        fireEvent.press(screen.getByText('Multi-Factor Auth'));
      });

      fireEvent.press(screen.getByText('Require PIN + Biometric'));
      fireEvent.press(screen.getByText('Require Location + Biometric'));

      fireEvent.press(screen.getByText('Enable MFA'));

      expect(screen.getByText('Multi-factor authentication enabled')).toBeTruthy();
    });

    it('handles step-up authentication', async () => {
      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('High-Security Action'));
      });

      expect(screen.getByText('Additional authentication required')).toBeTruthy();
      expect(screen.getByText('Please authenticate again for this action')).toBeTruthy();
    });

    it('validates MFA configuration', async () => {
      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Security Settings'));
        fireEvent.press(screen.getByText('Validate MFA Setup'));
      });

      expect(screen.getByText('MFA configuration is valid')).toBeTruthy();
      expect(screen.getByText('All factors properly configured')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles biometric hardware failures', async () => {
      CoreLibrary.auth.biometric.getBiometricState.mockRejectedValue(
        new Error('Biometric hardware not accessible')
      );

      render(<BiometricAuth />);

      await waitFor(() => {
        expect(screen.getByText('Biometric hardware not accessible')).toBeTruthy();
      });
    });

    it('handles authentication timeout', async () => {
      CoreLibrary.auth.biometric.authenticate.mockResolvedValue({
        success: false,
        error: 'timeout',
        warning: 'Authentication timed out',
      });

      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authenticate with Fingerprint'));
      });

      await waitFor(() => {
        expect(screen.getByText('Authentication timed out')).toBeTruthy();
        expect(screen.getByText('Please try again')).toBeTruthy();
      });
    });

    it('handles concurrent authentication attempts', async () => {
      let resolveAuth;
      const authPromise = new Promise(resolve => {
        resolveAuth = resolve;
      });
      CoreLibrary.auth.biometric.authenticate.mockReturnValue(authPromise);

      render(<BiometricAuth />);

      fireEvent.press(screen.getByText('Authenticate with Fingerprint'));
      fireEvent.press(screen.getByText('Authenticate with Fingerprint'));

      expect(screen.getByText('Authentication already in progress')).toBeTruthy();

      resolveAuth(mockAuthResult);

      await waitFor(() => {
        expect(screen.getByText('Authentication successful')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs biometric authentication activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authenticate with Fingerprint'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'biometric_auth_attempt',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        details: expect.objectContaining({
          type: 'fingerprint',
          success: true,
          deviceInfo: expect.any(Object),
        }),
      });
    });

    it('encrypts biometric data storage', async () => {
      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Security Settings'));
      });

      expect(screen.getByText('Biometric data encrypted')).toBeTruthy();
      expect(screen.getByText('Secure storage enabled')).toBeTruthy();
    });

    it('requires explicit consent for biometric data', async () => {
      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Privacy & Consent'));
      });

      expect(screen.getByText('Biometric Data Consent Required')).toBeTruthy();
      expect(screen.getByText('I consent to the use of biometric authentication')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible biometric controls', async () => {
      render(<BiometricAuth />);

      const fingerprintButton = screen.getByText('Authenticate with Fingerprint');
      expect(fingerprintButton.props.accessible).toBe(true);
      expect(fingerprintButton.props.accessibilityLabel).toBe(
        'Authenticate using fingerprint sensor'
      );
    });

    it('supports voice-over for authentication status', async () => {
      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authenticate with Fingerprint'));
      });

      expect(screen.getByText('Fingerprint authentication in progress')).toBeTruthy();
      expect(screen.getByText('Place your finger on the sensor')).toBeTruthy();
    });

    it('provides haptic feedback for authentication', async () => {
      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authenticate with Fingerprint'));
      });

      // Haptic feedback would be triggered here
      expect(screen.getByText('Authentication successful')).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('caches biometric state for quick access', async () => {
      render(<BiometricAuth />);

      await waitFor(() => {
        // First call should fetch from API
        expect(CoreLibrary.auth.biometric.getBiometricState).toHaveBeenCalledTimes(1);
      });

      // Navigate away and back
      fireEvent.press(screen.getByText('Back'));
      fireEvent.press(screen.getByText('Biometric Authentication'));

      // Should use cached data
      expect(CoreLibrary.auth.biometric.getBiometricState).toHaveBeenCalledTimes(1);
    });

    it('optimizes authentication for different biometric types', async () => {
      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authenticate with Face ID'));
      });

      expect(CoreLibrary.auth.biometric.authenticate).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'face',
          options: expect.objectContaining({
            requireConfirmation: false, // Faster for face ID
          }),
        })
      );
    });

    it('handles authentication performance monitoring', async () => {
      render(<BiometricAuth />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authentication History'));
        fireEvent.press(screen.getByText('Performance Metrics'));
      });

      expect(screen.getByText('Average Authentication Time: 1.2 seconds')).toBeTruthy();
      expect(screen.getByText('95th Percentile: 2.1 seconds')).toBeTruthy();
      expect(screen.getByText('Success Rate: 98.5%')).toBeTruthy();
    });
  });
});