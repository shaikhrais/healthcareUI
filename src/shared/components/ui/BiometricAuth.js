/**
 * Biometric Authentication Component
 * Provides biometric authentication UI with Face ID, Touch ID, and Fingerprint support
 */
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Button, Card, IconButton, ActivityIndicator } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BiometricManager from '../../utils/BiometricManager';
import PlatformUtils from '../../utils/PlatformUtils';
import { errorHandler } from '../../utilities/errorHandler';

const BiometricAuth = ({
  onSuccess,
  onFailure,
  onCancel,
  promptMessage = 'Authenticate to continue',
  fallbackLabel = 'Use PIN',
  cancelLabel = 'Cancel',
  autoPrompt = false,
  timeoutMinutes = 5,
  style,
}) => {
  const [isAvailable, setIsAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState('Biometric');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [enrollmentStatus, setEnrollmentStatus] = useState(null);

  useEffect(() => {
    initializeBiometric();
  }, []);

  useEffect(() => {
    if (autoPrompt && isAvailable && !isAuthenticating) {
      // Auto-prompt after component mounts if enabled
      const timer = setTimeout(() => {
        handleAuthenticate();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [autoPrompt, isAvailable, isAuthenticating]);

  const initializeBiometric = async () => {
    try {
      const available = await BiometricManager.isBiometricAvailable();
      setIsAvailable(available);

      if (available) {
        const type = BiometricManager.getBiometricTypeName();
        setBiometricType(type);

        const status = await BiometricManager.getEnrollmentStatus();
        setEnrollmentStatus(status);
      }
    } catch (error) {
      errorHandler.logError(error, { operation: 'initialize biometric auth', component: 'BiometricAuth' });
      setIsAvailable(false);
    }
  };

  const handleAuthenticate = async () => {
    if (!isAvailable || isAuthenticating) return;

    setIsAuthenticating(true);

    try {
      // Check if auth is still valid within timeout
      const stillValid = await BiometricManager.isAuthStillValid(timeoutMinutes);
      if (stillValid) {
        onSuccess && onSuccess({ method: 'cached' });
        return;
      }

      const result = await BiometricManager.authenticate({
        promptMessage,
        fallbackLabel,
        cancelLabel,
      });

      if (result.success) {
        onSuccess && onSuccess({ method: 'biometric', type: biometricType });
      } else {
        if (result.error === 'user_cancel') {
          onCancel && onCancel(result);
        } else {
          onFailure && onFailure(result);
        }
      }
    } catch (error) {
      errorHandler.logError(error, { operation: 'biometric authentication', component: 'BiometricAuth', biometricType });
      onFailure && onFailure({ error: error.message });
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleSetupBiometric = () => {
    Alert.alert(
      'Set Up Biometric Authentication',
      `To use ${biometricType}, please set it up in your device settings.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Open Settings',
          onPress: () => {
            // In a real app, you'd open device settings
            console.log('Open device settings for biometric setup');
          }
        }
      ]
    );
  };

  const getBiometricIcon = () => {
    if (!isAvailable) return 'fingerprint-off';

    switch (biometricType) {
      case 'Face ID':
        return 'face-recognition';
      case 'Touch ID':
        return 'fingerprint';
      case 'Fingerprint':
        return 'fingerprint';
      case 'Face Recognition':
        return 'face-recognition';
      default:
        return 'fingerprint';
    }
  };

  if (!isAvailable) {
    return (
      <Card style={[styles.card, style]}>
        <Card.Content style={styles.content}>
          <MaterialCommunityIcons
            name="fingerprint-off"
            size={48}
            color="#6c757d"
            style={styles.icon}
          />
          <Text style={styles.title}>Biometric Authentication</Text>
          <Text style={styles.description}>
            Biometric authentication is not available on this device.
          </Text>
          {enrollmentStatus && !enrollmentStatus.hasHardware && (
            <Text style={styles.note}>
              This device doesn't support biometric authentication.
            </Text>
          )}
          {enrollmentStatus && enrollmentStatus.hasHardware && !enrollmentStatus.isEnrolled && (
            <Button
              mode="outlined"
              onPress={handleSetupBiometric}
              style={styles.setupButton}
            >
              Set Up {biometricType}
            </Button>
          )}
        </Card.Content>
      </Card>
    );
  }

  return (
    <Card style={[styles.card, style]}>
      <Card.Content style={styles.content}>
        {isAuthenticating ? (
          <>
            <ActivityIndicator size="large" color="#667eea" style={styles.icon} />
            <Text style={styles.title}>Authenticating...</Text>
            <Text style={styles.description}>
              Please {biometricType === 'Face ID' ? 'look at the camera' :
                     biometricType === 'Touch ID' ? 'place your finger on the home button' :
                     'use your biometric authentication'}
            </Text>
          </>
        ) : (
          <>
            <TouchableOpacity
              onPress={handleAuthenticate}
              style={styles.authButton}
              disabled={isAuthenticating}
            >
              <MaterialCommunityIcons
                name={getBiometricIcon()}
                size={48}
                color="#667eea"
                style={styles.icon}
              />
            </TouchableOpacity>
            <Text style={styles.title}>Use {biometricType}</Text>
            <Text style={styles.description}>
              Tap the icon above to authenticate securely
            </Text>
            <Button
              mode="text"
              onPress={handleAuthenticate}
              style={styles.authenticateButton}
              disabled={isAuthenticating}
            >
              Authenticate
            </Button>
          </>
        )}
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    margin: 16,
    elevation: 4,
  },
  content: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  icon: {
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  note: {
    fontSize: 12,
    color: '#6c757d',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  authButton: {
    padding: 16,
    borderRadius: 50,
    backgroundColor: '#f8f9fa',
    marginBottom: 16,
  },
  setupButton: {
    marginTop: 16,
  },
  authenticateButton: {
    marginTop: 8,
  },
});

export default BiometricAuth;