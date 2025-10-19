import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const MFAVerification = ({
  visible = false,
  onClose,
  onVerificationSuccess,
  userId,
  requireMFA = false,
  title = 'Multi-Factor Authentication',
  subtitle = 'Please enter your verification code to continue',
}) => {
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  const handleVerification = async () => {
    if (!verificationCode.trim()) {
      Alert.alert('Error', 'Please enter a verification code');
      return;
    }

    setLoading(true);
    try {
      const endpoint = useBackupCode ? '/api/mfa/verify/backup' : '/api/mfa/verify';
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          code: verificationCode.trim(),
          userId,
        }),
      });

      const result = await response.json();

      if (result.success) {
        // Store MFA verification token if provided
        if (result.mfaToken) {
          localStorage.setItem('mfaToken', result.mfaToken);
        }
        
        setVerificationCode('');
        onVerificationSuccess?.(result);
        onClose?.();
        
        Alert.alert('Success', 'Verification successful!');
      } else {
        Alert.alert('Error', result.message || 'Verification failed');
        
        // Clear invalid code
        if (result.message?.toLowerCase().includes('invalid') || 
            result.message?.toLowerCase().includes('incorrect')) {
          setVerificationCode('');
        }
      }
    } catch (error) {
      console.error('MFA verification error:', error);
      Alert.alert('Error', 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (useBackupCode) {
      Alert.alert('Info', 'Backup codes cannot be resent. Please use your authenticator app or switch to SMS.');
      return;
    }

    setResendLoading(true);
    try {
      const response = await fetch('/api/mfa/resend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ userId }),
      });

      const result = await response.json();

      if (result.success) {
        Alert.alert('Success', 'New verification code sent!');
      } else {
        Alert.alert('Error', result.message || 'Failed to resend code');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to resend verification code');
    } finally {
      setResendLoading(false);
    }
  };

  const handleCancel = () => {
    if (requireMFA) {
      Alert.alert(
        'MFA Required',
        'Multi-factor authentication is required to access this feature.',
        [{ text: 'OK' }]
      );
      return;
    }
    
    setVerificationCode('');
    onClose?.();
  };

  const formatCodeInput = (text) => {
    // Remove non-numeric characters and limit to 6 digits
    const cleaned = text.replace(/[^0-9]/g, '').substring(0, 6);
    setVerificationCode(cleaned);
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <Ionicons name="shield-checkmark" size={32} color="#2196F3" />
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>
            
            {!requireMFA && (
              <TouchableOpacity 
                onPress={handleCancel} 
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.content}>
            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>
                {useBackupCode ? 'Backup Code' : 'Verification Code'}
              </Text>
              
              <TextInput
                style={styles.codeInput}
                placeholder={useBackupCode ? "Enter backup code" : "Enter 6-digit code"}
                value={verificationCode}
                onChangeText={formatCodeInput}
                keyboardType="numeric"
                maxLength={6}
                autoFocus={true}
                editable={!loading}
                placeholderTextColor="#999"
              />

              <View style={styles.inputHint}>
                <Text style={styles.hintText}>
                  {useBackupCode 
                    ? 'Use one of your saved backup codes'
                    : 'Check your authenticator app or SMS messages'
                  }
                </Text>
              </View>
            </View>

            <View style={styles.actionSection}>
              <TouchableOpacity
                style={[
                  styles.verifyButton,
                  (!verificationCode.trim() || loading) && styles.disabledButton
                ]}
                onPress={handleVerification}
                disabled={!verificationCode.trim() || loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text style={styles.verifyButtonText}>Verify</Text>
                )}
              </TouchableOpacity>

              <View style={styles.alternativeActions}>
                <TouchableOpacity
                  style={styles.linkButton}
                  onPress={() => setUseBackupCode(!useBackupCode)}
                >
                  <Text style={styles.linkButtonText}>
                    {useBackupCode 
                      ? 'Use authenticator code instead' 
                      : 'Use backup code instead'
                    }
                  </Text>
                </TouchableOpacity>

                {!useBackupCode && (
                  <TouchableOpacity
                    style={[styles.linkButton, resendLoading && styles.disabledLink]}
                    onPress={handleResendCode}
                    disabled={resendLoading}
                  >
                    {resendLoading ? (
                      <ActivityIndicator size="small" color="#2196F3" />
                    ) : (
                      <Text style={styles.linkButtonText}>Resend code</Text>
                    )}
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {requireMFA && (
              <View style={styles.warningSection}>
                <View style={styles.warningContainer}>
                  <Ionicons name="warning" size={20} color="#FF9800" />
                  <Text style={styles.warningText}>
                    MFA verification is required to continue
                  </Text>
                </View>
              </View>
            )}
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Having trouble? Contact support for assistance.
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '90%',
    maxWidth: 400,
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
  },
  header: {
    padding: 24,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    position: 'relative',
  },
  headerContent: {
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    padding: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
  },
  content: {
    padding: 24,
  },
  inputSection: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  codeInput: {
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 24,
    textAlign: 'center',
    letterSpacing: 8,
    fontWeight: 'bold',
    color: '#333',
    backgroundColor: '#F8F9FA',
  },
  inputHint: {
    marginTop: 8,
  },
  hintText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  actionSection: {
    marginBottom: 24,
  },
  verifyButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  disabledButton: {
    backgroundColor: '#CCC',
  },
  verifyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  alternativeActions: {
    alignItems: 'center',
  },
  linkButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  disabledLink: {
    opacity: 0.5,
  },
  linkButtonText: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: '500',
  },
  warningSection: {
    marginTop: 16,
  },
  warningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 8,
  },
  warningText: {
    color: '#F57C00',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  footer: {
    padding: 16,
    backgroundColor: '#F8F9FA',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
});

export default MFAVerification;