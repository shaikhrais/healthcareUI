import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  ActivityIndicator,
  TextInput,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const MFAManager = ({
  visible = false,
  onClose,
  userId,
}) => {
  const [loading, setLoading] = useState(false);
  const [devices, setDevices] = useState([]);
  const [showSetup, setShowSetup] = useState(false);
  const [setupType, setSetupType] = useState(null);
  const [setupData, setSetupData] = useState(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [deviceName, setDeviceName] = useState('');
  const [backupCodes, setBackupCodes] = useState([]);
  const [showBackupCodes, setShowBackupCodes] = useState(false);

  useEffect(() => {
    if (visible && userId) {
      loadMFADevices();
    }
  }, [visible, userId]);

  const loadMFADevices = async () => {
    setLoading(true);
    try {
      // In real implementation, fetch from API
      const response = await fetch('/api/mfa/devices', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      const result = await response.json();
      
      if (result.success) {
        setDevices(result.data);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load MFA devices');
    } finally {
      setLoading(false);
    }
  };

  const handleSetupMFA = async (type) => {
    setSetupType(type);
    setSetupData(null);
    setVerificationCode('');
    setPhoneNumber('');
    setDeviceName(type === 'totp' ? 'Authenticator App' : 'SMS Phone');
    
    if (type === 'totp') {
      await setupTOTP();
    } else if (type === 'sms') {
      setShowSetup(true);
    }
  };

  const setupTOTP = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/mfa/setup/totp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ deviceName }),
      });
      
      const result = await response.json();
      
      if (result.success) {
        setSetupData(result.data);
        setShowSetup(true);
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to setup TOTP');
    } finally {
      setLoading(false);
    }
  };

  const setupSMS = async () => {
    if (!phoneNumber.trim()) {
      Alert.alert('Error', 'Please enter a phone number');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/mfa/setup/sms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ 
          phoneNumber: phoneNumber.trim(),
          deviceName 
        }),
      });
      
      const result = await response.json();
      
      if (result.success) {
        setSetupData(result.data);
        Alert.alert('Success', 'Verification code sent to your phone');
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to setup SMS MFA');
    } finally {
      setLoading(false);
    }
  };

  const verifySetup = async () => {
    if (!verificationCode.trim()) {
      Alert.alert('Error', 'Please enter the verification code');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/mfa/verify/setup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          deviceId: setupData.deviceId,
          code: verificationCode.trim(),
          deviceType: setupType,
        }),
      });
      
      const result = await response.json();
      
      if (result.success) {
        setBackupCodes(result.backupCodes || []);
        setShowBackupCodes(true);
        setShowSetup(false);
        await loadMFADevices();
        Alert.alert('Success', 'MFA device activated successfully!');
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to verify MFA setup');
    } finally {
      setLoading(false);
    }
  };

  const disableDevice = async (deviceId) => {
    Alert.alert(
      'Disable MFA Device',
      'Are you sure you want to disable this MFA device?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disable',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`/api/mfa/devices/${deviceId}/disable`, {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
              });
              
              const result = await response.json();
              
              if (result.success) {
                await loadMFADevices();
                Alert.alert('Success', 'MFA device disabled');
              } else {
                Alert.alert('Error', result.message);
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to disable MFA device');
            }
          }
        }
      ]
    );
  };

  const generateBackupCodes = async (deviceId) => {
    Alert.alert(
      'Generate New Backup Codes',
      'This will invalidate your current backup codes. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Generate',
          onPress: async () => {
            try {
              const response = await fetch(`/api/mfa/devices/${deviceId}/backup-codes`, {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
              });
              
              const result = await response.json();
              
              if (result.success) {
                setBackupCodes(result.backupCodes);
                setShowBackupCodes(true);
              } else {
                Alert.alert('Error', result.message);
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to generate backup codes');
            }
          }
        }
      ]
    );
  };

  const getDeviceIcon = (type) => {
    switch (type) {
      case 'totp': return 'shield-checkmark';
      case 'sms': return 'phone-portrait';
      case 'email': return 'mail';
      default: return 'lock-closed';
    }
  };

  const renderDevice = (device) => (
    <View key={device.id} style={styles.deviceCard}>
      <View style={styles.deviceHeader}>
        <View style={styles.deviceInfo}>
          <Ionicons 
            name={getDeviceIcon(device.type)} 
            size={24} 
            color={device.isActive ? '#4CAF50' : '#999'} 
          />
          <View style={styles.deviceDetails}>
            <Text style={styles.deviceName}>{device.name}</Text>
            <Text style={styles.deviceType}>
              {device.type.toUpperCase()}
              {device.maskedTarget && ` • ${device.maskedTarget}`}
            </Text>
          </View>
        </View>
        
        <View style={styles.deviceStatus}>
          <View style={[
            styles.statusBadge,
            { backgroundColor: device.isActive ? '#4CAF50' : '#999' }
          ]}>
            <Text style={styles.statusText}>
              {device.isActive ? 'Active' : 'Disabled'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.deviceMeta}>
        <Text style={styles.deviceMetaText}>
          Last used: {device.lastUsed 
            ? new Date(device.lastUsed).toLocaleDateString()
            : 'Never'
          }
        </Text>
        <Text style={styles.deviceMetaText}>
          Uses: {device.useCount}
        </Text>
      </View>

      <View style={styles.deviceActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => generateBackupCodes(device.id)}
        >
          <Text style={styles.actionButtonText}>Backup Codes</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.dangerButton]}
          onPress={() => disableDevice(device.id)}
        >
          <Text style={[styles.actionButtonText, styles.dangerButtonText]}>
            Disable
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderSetupModal = () => (
    <Modal
      visible={showSetup}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowSetup(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.setupModal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              Setup {setupType?.toUpperCase()} Authentication
            </Text>
            <TouchableOpacity 
              onPress={() => setShowSetup(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.setupContent}>
            {setupType === 'totp' && setupData && (
              <View style={styles.totpSetup}>
                <Text style={styles.setupInstruction}>
                  1. Install an authenticator app (Google Authenticator, Authy, etc.)
                </Text>
                
                <Text style={styles.setupInstruction}>
                  2. Scan this QR code with your authenticator app:
                </Text>
                
                {setupData.qrCodeUrl && (
                  <View style={styles.qrContainer}>
                    <Image 
                      source={{ uri: setupData.qrCodeUrl }}
                      style={styles.qrCode}
                      resizeMode="contain"
                    />
                  </View>
                )}
                
                <Text style={styles.setupInstruction}>
                  3. Enter the 6-digit code from your authenticator app:
                </Text>
              </View>
            )}

            {setupType === 'sms' && !setupData && (
              <View style={styles.smsSetup}>
                <Text style={styles.setupInstruction}>
                  Enter your phone number to receive verification codes:
                </Text>
                
                <TextInput
                  style={styles.input}
                  placeholder="Phone number (e.g., +1234567890)"
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  keyboardType="phone-pad"
                />
                
                <TouchableOpacity
                  style={styles.sendCodeButton}
                  onPress={setupSMS}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <Text style={styles.sendCodeButtonText}>Send Code</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {setupData && (
              <View style={styles.verificationSection}>
                <TextInput
                  style={styles.codeInput}
                  placeholder="Enter 6-digit code"
                  value={verificationCode}
                  onChangeText={setVerificationCode}
                  keyboardType="numeric"
                  maxLength={6}
                />
                
                <TouchableOpacity
                  style={styles.verifyButton}
                  onPress={verifySetup}
                  disabled={loading || !verificationCode.trim()}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <Text style={styles.verifyButtonText}>Verify & Activate</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderBackupCodesModal = () => (
    <Modal
      visible={showBackupCodes}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowBackupCodes(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.backupModal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Backup Codes</Text>
            <TouchableOpacity 
              onPress={() => setShowBackupCodes(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <View style={styles.backupContent}>
            <Text style={styles.backupWarning}>
              ⚠️ Save these backup codes in a secure place. Each code can only be used once.
            </Text>
            
            <View style={styles.codesGrid}>
              {backupCodes.map((code, index) => (
                <View key={index} style={styles.codeItem}>
                  <Text style={styles.codeText}>{code}</Text>
                </View>
              ))}
            </View>
            
            <TouchableOpacity
              style={styles.doneButton}
              onPress={() => setShowBackupCodes(false)}
            >
              <Text style={styles.doneButtonText}>I've Saved My Codes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Multi-Factor Authentication</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content}>
            {loading && devices.length === 0 ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2196F3" />
                <Text style={styles.loadingText}>Loading MFA devices...</Text>
              </View>
            ) : (
              <>
                <View style={styles.infoSection}>
                  <Text style={styles.infoText}>
                    Multi-factor authentication adds an extra layer of security to your account.
                  </Text>
                </View>

                <View style={styles.devicesSection}>
                  <Text style={styles.sectionTitle}>Active MFA Devices</Text>
                  
                  {devices.length === 0 ? (
                    <View style={styles.emptyState}>
                      <Ionicons name="shield-outline" size={48} color="#CCC" />
                      <Text style={styles.emptyStateText}>
                        No MFA devices configured
                      </Text>
                    </View>
                  ) : (
                    devices.map(renderDevice)
                  )}
                </View>

                <View style={styles.setupSection}>
                  <Text style={styles.sectionTitle}>Add New MFA Device</Text>
                  
                  <TouchableOpacity
                    style={styles.setupButton}
                    onPress={() => handleSetupMFA('totp')}
                  >
                    <Ionicons name="shield-checkmark" size={24} color="#2196F3" />
                    <View style={styles.setupButtonText}>
                      <Text style={styles.setupButtonTitle}>Authenticator App</Text>
                      <Text style={styles.setupButtonSubtitle}>
                        Use Google Authenticator, Authy, or similar apps
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#666" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.setupButton}
                    onPress={() => handleSetupMFA('sms')}
                  >
                    <Ionicons name="phone-portrait" size={24} color="#2196F3" />
                    <View style={styles.setupButtonText}>
                      <Text style={styles.setupButtonTitle}>SMS Text Message</Text>
                      <Text style={styles.setupButtonSubtitle}>
                        Receive codes via text message
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#666" />
                  </TouchableOpacity>
                </View>
              </>
            )}
          </ScrollView>
        </View>
      </View>

      {renderSetupModal()}
      {renderBackupCodesModal()}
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
    width: '95%',
    height: '90%',
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  infoSection: {
    padding: 20,
    backgroundColor: '#F8F9FA',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  devicesSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  deviceCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  deviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  deviceDetails: {
    marginLeft: 12,
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  deviceType: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  deviceStatus: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  deviceMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  deviceMetaText: {
    fontSize: 12,
    color: '#999',
  },
  deviceActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#2196F3',
    marginLeft: 8,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  dangerButton: {
    backgroundColor: '#F44336',
  },
  dangerButtonText: {
    color: 'white',
  },
  setupSection: {
    padding: 20,
  },
  setupButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  setupButtonText: {
    flex: 1,
    marginLeft: 12,
  },
  setupButtonTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  setupButtonSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },

  // Setup Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  setupModal: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  setupContent: {
    flex: 1,
    padding: 20,
  },
  setupInstruction: {
    fontSize: 16,
    color: '#333',
    marginBottom: 16,
    lineHeight: 24,
  },
  qrContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  qrCode: {
    width: 200,
    height: 200,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  codeInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 18,
    textAlign: 'center',
    letterSpacing: 4,
    marginBottom: 20,
  },
  sendCodeButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  sendCodeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  verifyButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  verifyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },

  // Backup Codes Modal Styles
  backupModal: {
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
  },
  backupContent: {
    padding: 20,
  },
  backupWarning: {
    fontSize: 14,
    color: '#FF9800',
    marginBottom: 20,
    textAlign: 'center',
    fontWeight: '600',
  },
  codesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  codeItem: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  codeText: {
    fontFamily: 'monospace',
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  doneButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  doneButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MFAManager;