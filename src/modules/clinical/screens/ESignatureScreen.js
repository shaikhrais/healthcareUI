/**
 * E-Signature Screen
 *
 * Features:
 * - Signature canvas for drawing
 * - Typed signature option
 * - Document preview
 * - Signature verification
 * - Biometric capture
 * - Multi-party signing
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  Dimensions,
  Platform,
} from 'react-native';
import axios from 'axios';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { WebView } from 'react-native-webview';
import SignatureCanvas from 'react-native-signature-canvas';
import * as Location from 'expo-location';

const API_URL = 'http://localhost:3001/api';
const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;

const ESignatureScreen = ({ navigation, route }) => {
  const { signatureId, patientId } = route.params || {};

  // State
  const [loading, setLoading] = useState(true);
  const [signature, setSignature] = useState(null);
  const [pendingSignatures, setPendingSignatures] = useState([]);
  const [activeTab, setActiveTab] = useState('document'); // document, sign, review

  // Signature capture
  const [signatureMode, setSignatureMode] = useState('drawn'); // drawn, typed
  const [signatureData, setSignatureData] = useState(null);
  const [typedSignature, setTypedSignature] = useState('');
  const [signerName, setSignerName] = useState('');
  const [signerEmail, setSignerEmail] = useState('');
  const [signerType, setSignerType] = useState('patient');

  // Biometric data
  const [biometricData, setBiometricData] = useState({
    touchPressure: [],
    signatureSpeed: 0,
    signatureDuration: 0,
    strokeCount: 0,
  });
  const [signatureStartTime, setSignatureStartTime] = useState(null);

  // Device info
  const [deviceInfo, setDeviceInfo] = useState({
    platform: Platform.OS,
    osVersion: Platform.Version,
  });
  const [location, setLocation] = useState(null);

  // Modals
  const [signModalVisible, setSignModalVisible] = useState(false);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);

  const signatureRef = useRef();

  useEffect(() => {
    loadInitialData();
    requestLocationPermission();
  }, []);

  // ==================== DATA LOADING ====================

  const loadInitialData = async () => {
    try {
      setLoading(true);

      if (signatureId) {
        await loadSignature();
      } else if (patientId) {
        await loadPendingSignatures();
      }

      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Error', 'Failed to load signature data');
      setLoading(false);
    }
  };

  const loadSignature = async () => {
    try {
      const token = 'your-auth-token'; // Get from auth context
      const response = await axios.get(`${API_URL}/esignatures/${signatureId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setSignature(response.data.data);
    } catch (error) {
      console.error('Error loading signature:', error);
      Alert.alert('Error', 'Failed to load signature');
    }
  };

  const loadPendingSignatures = async () => {
    try {
      const token = 'your-auth-token';
      const response = await axios.get(`${API_URL}/esignatures/patient/${patientId}/pending`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setPendingSignatures(response.data.data);
      if (response.data.data.length > 0) {
        setSignature(response.data.data[0]);
      }
    } catch (error) {
      console.error('Error loading pending signatures:', error);
      Alert.alert('Error', 'Failed to load pending signatures');
    }
  };

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setLocation({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          accuracy: loc.coords.accuracy,
        });
      }
    } catch (error) {
      console.log('Location permission denied');
    }
  };

  // ==================== SIGNATURE ACTIONS ====================

  const handleSignatureBegin = () => {
    setSignatureStartTime(Date.now());
    setBiometricData({
      touchPressure: [],
      signatureSpeed: 0,
      signatureDuration: 0,
      strokeCount: 0,
    });
  };

  const handleSignatureEnd = () => {
    if (signatureStartTime) {
      const duration = Date.now() - signatureStartTime;
      setBiometricData(prev => ({
        ...prev,
        signatureDuration: duration,
      }));
    }
  };

  const handleSignatureOK = (signatureDataUrl) => {
    setSignatureData(signatureDataUrl);
    setActiveTab('review');
  };

  const handleSignatureClear = () => {
    setSignatureData(null);
    signatureRef.current?.clearSignature();
  };

  const generateTypedSignature = () => {
    if (!typedSignature.trim()) {
      Alert.alert('Validation Error', 'Please enter your name');
      return;
    }

    // Generate a simple typed signature as SVG (in production, use a signature font)
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 150;
    const ctx = canvas.getContext('2d');

    ctx.font = '48px "Brush Script MT", cursive';
    ctx.fillStyle = '#000';
    ctx.fillText(typedSignature, 20, 100);

    const dataUrl = canvas.toDataURL();
    setSignatureData(dataUrl);
    setSignatureMode('typed');
    setActiveTab('review');
  };

  const handleSubmitSignature = async () => {
    try {
      if (!signatureData) {
        Alert.alert('Validation Error', 'Please provide a signature');
        return;
      }

      if (!signerName.trim()) {
        Alert.alert('Validation Error', 'Please enter your name');
        return;
      }

      setLoading(true);

      const token = 'your-auth-token';
      const response = await axios.post(
        `${API_URL}/esignatures/${signature._id}/sign`,
        {
          signerType,
          signerName,
          signerEmail,
          signatureType: signatureMode,
          signatureData,
          deviceInfo,
          location,
          biometricData,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert(
        'Success',
        'Document signed successfully',
        [
          {
            text: 'OK',
            onPress: () => {
              setConfirmModalVisible(false);
              navigation.goBack();
            },
          },
        ]
      );

      setLoading(false);
    } catch (error) {
      console.error('Error submitting signature:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to submit signature');
      setLoading(false);
    }
  };

  const handleDeclineSignature = () => {
    Alert.alert(
      'Decline Signature',
      'Are you sure you want to decline this signature request?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Decline',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = 'your-auth-token';
              await axios.post(
                `${API_URL}/esignatures/${signature._id}/decline`,
                { reason: 'Declined by user' },
                { headers: { Authorization: `Bearer ${token}` } }
              );

              Alert.alert('Declined', 'Signature request declined');
              navigation.goBack();
            } catch (error) {
              console.error('Error declining signature:', error);
              Alert.alert('Error', 'Failed to decline signature');
            }
          },
        },
      ]
    );
  };

  // ==================== RENDER HELPERS ====================

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Icon name="arrow-left" size={24} color="#007AFF" />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>
        {signature?.documentTitle || 'E-Signature'}
      </Text>
      <TouchableOpacity onPress={handleDeclineSignature}>
        <Text style={styles.declineButton}>Decline</Text>
      </TouchableOpacity>
    </View>
  );

  const renderTabs = () => (
    <View style={styles.tabs}>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'document' && styles.activeTab]}
        onPress={() => setActiveTab('document')}
      >
        <Icon name="file-document" size={20} color={activeTab === 'document' ? '#007AFF' : '#666'} />
        <Text style={[styles.tabText, activeTab === 'document' && styles.activeTabText]}>
          Document
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.tab, activeTab === 'sign' && styles.activeTab]}
        onPress={() => setActiveTab('sign')}
      >
        <Icon name="pen" size={20} color={activeTab === 'sign' ? '#007AFF' : '#666'} />
        <Text style={[styles.tabText, activeTab === 'sign' && styles.activeTabText]}>
          Sign
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.tab, activeTab === 'review' && styles.activeTab]}
        onPress={() => setActiveTab('review')}
        disabled={!signatureData}
      >
        <Icon name="check-circle" size={20} color={activeTab === 'review' ? '#007AFF' : '#666'} />
        <Text style={[styles.tabText, activeTab === 'review' && styles.activeTabText]}>
          Review
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderDocumentTab = () => (
    <ScrollView style={styles.content}>
      <View style={styles.card}>
        <View style={styles.documentHeader}>
          <Icon name="file-document-outline" size={48} color="#007AFF" />
          <Text style={styles.documentTitle}>{signature?.documentTitle}</Text>
          <Text style={styles.documentType}>
            {signature?.documentType?.replace(/_/g, ' ')}
          </Text>
        </View>

        <View style={styles.documentInfo}>
          <View style={styles.infoRow}>
            <Icon name="calendar" size={16} color="#666" />
            <Text style={styles.infoText}>
              Created: {new Date(signature?.createdAt).toLocaleDateString()}
            </Text>
          </View>
          {signature?.expiresAt && (
            <View style={styles.infoRow}>
              <Icon name="clock-alert" size={16} color="#FF9500" />
              <Text style={styles.infoText}>
                Expires: {new Date(signature.expiresAt).toLocaleDateString()}
              </Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <Icon name="account" size={16} color="#666" />
            <Text style={styles.infoText}>
              Patient: {signature?.patientId?.firstName} {signature?.patientId?.lastName}
            </Text>
          </View>
        </View>

        <View style={styles.progressContainer}>
          <Text style={styles.progressLabel}>Signature Progress</Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${signature?.completionPercentage || 0}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {signature?.signatures?.filter(s => s.signedAt).length || 0} of{' '}
            {signature?.signatures?.length || 0} signatures completed
          </Text>
        </View>

        <View style={styles.signaturesRequired}>
          <Text style={styles.sectionTitle}>Required Signatures</Text>
          {signature?.signatures?.map((sig, index) => (
            <View key={index} style={styles.signatureItem}>
              <Icon
                name={sig.signedAt ? 'check-circle' : 'circle-outline'}
                size={24}
                color={sig.signedAt ? '#34C759' : '#ccc'}
              />
              <View style={styles.signatureInfo}>
                <Text style={styles.signatureName}>
                  {sig.signerName || sig.signerType}
                </Text>
                {sig.signedAt && (
                  <Text style={styles.signatureDate}>
                    Signed: {new Date(sig.signedAt).toLocaleString()}
                  </Text>
                )}
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Document Content</Text>
        <WebView
          source={{ html: signature?.documentContent || '<p>Loading...</p>' }}
          style={styles.webview}
          scrollEnabled={true}
        />
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => setActiveTab('sign')}
        >
          <Icon name="pen" size={20} color="#fff" />
          <Text style={styles.primaryButtonText}>Proceed to Sign</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderSignTab = () => (
    <ScrollView style={styles.content}>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Signature Information</Text>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Full Name *</Text>
          <TextInput
            style={styles.input}
            value={signerName}
            onChangeText={setSignerName}
            placeholder="Enter your full name"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Email (Optional)</Text>
          <TextInput
            style={styles.input}
            value={signerEmail}
            onChangeText={setSignerEmail}
            placeholder="Enter your email"
            keyboardType="email-address"
          />
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.signatureModeSelector}>
          <TouchableOpacity
            style={[
              styles.modeButton,
              signatureMode === 'drawn' && styles.modeButtonActive,
            ]}
            onPress={() => setSignatureMode('drawn')}
          >
            <Icon
              name="gesture"
              size={24}
              color={signatureMode === 'drawn' ? '#007AFF' : '#666'}
            />
            <Text
              style={[
                styles.modeButtonText,
                signatureMode === 'drawn' && styles.modeButtonTextActive,
              ]}
            >
              Draw
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.modeButton,
              signatureMode === 'typed' && styles.modeButtonActive,
            ]}
            onPress={() => setSignatureMode('typed')}
          >
            <Icon
              name="keyboard"
              size={24}
              color={signatureMode === 'typed' ? '#007AFF' : '#666'}
            />
            <Text
              style={[
                styles.modeButtonText,
                signatureMode === 'typed' && styles.modeButtonTextActive,
              ]}
            >
              Type
            </Text>
          </TouchableOpacity>
        </View>

        {signatureMode === 'drawn' ? (
          <View style={styles.signatureCanvasContainer}>
            <Text style={styles.canvasLabel}>Sign below with your finger</Text>
            <View style={styles.canvasWrapper}>
              <SignatureCanvas
                ref={signatureRef}
                onBegin={handleSignatureBegin}
                onEnd={handleSignatureEnd}
                onOK={handleSignatureOK}
                descriptionText=""
                clearText="Clear"
                confirmText="Done"
                webStyle={`
                  .m-signature-pad {
                    box-shadow: none;
                    border: 2px solid #e0e0e0;
                    border-radius: 8px;
                  }
                  .m-signature-pad--body {
                    border: none;
                  }
                  .m-signature-pad--footer {
                    display: none;
                  }
                `}
              />
            </View>
            <View style={styles.canvasActions}>
              <TouchableOpacity
                style={styles.canvasButton}
                onPress={handleSignatureClear}
              >
                <Icon name="close" size={20} color="#FF3B30" />
                <Text style={styles.canvasButtonText}>Clear</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.canvasButton, styles.canvasButtonPrimary]}
                onPress={() => signatureRef.current?.readSignature()}
              >
                <Icon name="check" size={20} color="#fff" />
                <Text style={[styles.canvasButtonText, { color: '#fff' }]}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.typedSignatureContainer}>
            <Text style={styles.canvasLabel}>Type your name</Text>
            <TextInput
              style={styles.typedSignatureInput}
              value={typedSignature}
              onChangeText={setTypedSignature}
              placeholder="Enter your name"
              autoCapitalize="words"
            />
            <View style={styles.typedSignaturePreview}>
              <Text style={styles.typedSignatureText}>{typedSignature}</Text>
            </View>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={generateTypedSignature}
            >
              <Text style={styles.primaryButtonText}>Use This Signature</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );

  const renderReviewTab = () => (
    <ScrollView style={styles.content}>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Review Your Signature</Text>

        <View style={styles.signaturePreview}>
          {signatureData && (
            <img
              src={signatureData}
              alt="Signature"
              style={styles.signatureImage}
            />
          )}
        </View>

        <View style={styles.reviewInfo}>
          <View style={styles.reviewRow}>
            <Text style={styles.reviewLabel}>Name:</Text>
            <Text style={styles.reviewValue}>{signerName}</Text>
          </View>
          {signerEmail && (
            <View style={styles.reviewRow}>
              <Text style={styles.reviewLabel}>Email:</Text>
              <Text style={styles.reviewValue}>{signerEmail}</Text>
            </View>
          )}
          <View style={styles.reviewRow}>
            <Text style={styles.reviewLabel}>Signature Type:</Text>
            <Text style={styles.reviewValue}>
              {signatureMode === 'drawn' ? 'Drawn' : 'Typed'}
            </Text>
          </View>
          <View style={styles.reviewRow}>
            <Text style={styles.reviewLabel}>Date:</Text>
            <Text style={styles.reviewValue}>
              {new Date().toLocaleString()}
            </Text>
          </View>
          {location && (
            <View style={styles.reviewRow}>
              <Text style={styles.reviewLabel}>Location:</Text>
              <Text style={styles.reviewValue}>
                {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.legalNotice}>
          <Icon name="information" size={20} color="#007AFF" />
          <Text style={styles.legalText}>
            By signing this document, you agree that your electronic signature is the legal
            equivalent of your manual signature and has the same legal effect and validity.
          </Text>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => setActiveTab('sign')}
          >
            <Text style={styles.secondaryButtonText}>Edit Signature</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => setConfirmModalVisible(true)}
          >
            <Icon name="check-circle" size={20} color="#fff" />
            <Text style={styles.primaryButtonText}>Confirm & Sign</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );

  const renderConfirmModal = () => (
    <Modal
      visible={confirmModalVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setConfirmModalVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Icon name="check-circle" size={48} color="#34C759" />
            <Text style={styles.modalTitle}>Confirm Signature</Text>
            <Text style={styles.modalSubtitle}>
              Are you sure you want to sign this document?
            </Text>
          </View>

          <View style={styles.modalBody}>
            <View style={styles.modalInfo}>
              <Text style={styles.modalInfoLabel}>Document:</Text>
              <Text style={styles.modalInfoValue}>{signature?.documentTitle}</Text>
            </View>
            <View style={styles.modalInfo}>
              <Text style={styles.modalInfoLabel}>Your Name:</Text>
              <Text style={styles.modalInfoValue}>{signerName}</Text>
            </View>
            <View style={styles.modalInfo}>
              <Text style={styles.modalInfoLabel}>Date & Time:</Text>
              <Text style={styles.modalInfoValue}>
                {new Date().toLocaleString()}
              </Text>
            </View>
          </View>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.modalButtonSecondary}
              onPress={() => setConfirmModalVisible(false)}
            >
              <Text style={styles.modalButtonSecondaryText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalButtonPrimary}
              onPress={handleSubmitSignature}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.modalButtonPrimaryText}>Confirm</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  // ==================== MAIN RENDER ====================

  if (loading && !signature) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading signature...</Text>
      </View>
    );
  }

  if (!signature) {
    return (
      <View style={styles.emptyContainer}>
        <Icon name="file-document-outline" size={64} color="#ccc" />
        <Text style={styles.emptyText}>No signature found</Text>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.primaryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderHeader()}
      {renderTabs()}

      {activeTab === 'document' && renderDocumentTab()}
      {activeTab === 'sign' && renderSignTab()}
      {activeTab === 'review' && renderReviewTab()}

      {renderConfirmModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    marginLeft: 16,
  },
  declineButton: {
    color: '#FF3B30',
    fontWeight: '600',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#007AFF',
  },
  tabText: {
    marginLeft: 4,
    fontSize: 12,
    color: '#666',
  },
  activeTabText: {
    color: '#007AFF',
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  card: {
    backgroundColor: '#fff',
    margin: 16,
    marginBottom: 0,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  documentHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  documentTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 12,
    textAlign: 'center',
  },
  documentType: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    textTransform: 'capitalize',
  },
  documentInfo: {
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
  },
  progressContainer: {
    marginBottom: 24,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#34C759',
  },
  progressText: {
    fontSize: 12,
    color: '#666',
  },
  signaturesRequired: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  signatureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  signatureInfo: {
    marginLeft: 12,
    flex: 1,
  },
  signatureName: {
    fontSize: 14,
    fontWeight: '600',
  },
  signatureDate: {
    fontSize: 12,
    color: '#34C759',
    marginTop: 2,
  },
  webview: {
    height: 300,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
  },
  signatureModeSelector: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  modeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    marginHorizontal: 4,
  },
  modeButtonActive: {
    borderColor: '#007AFF',
    backgroundColor: '#E5F2FF',
  },
  modeButtonText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
  },
  modeButtonTextActive: {
    color: '#007AFF',
    fontWeight: '600',
  },
  signatureCanvasContainer: {
    marginBottom: 16,
  },
  canvasLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  canvasWrapper: {
    height: 200,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 12,
  },
  canvasActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  canvasButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    marginHorizontal: 4,
  },
  canvasButtonPrimary: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  canvasButtonText: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: '600',
  },
  typedSignatureContainer: {
    marginBottom: 16,
  },
  typedSignatureInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  typedSignaturePreview: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    marginBottom: 16,
  },
  typedSignatureText: {
    fontSize: 36,
    fontFamily: 'cursive',
    color: '#000',
  },
  signaturePreview: {
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    marginBottom: 24,
  },
  signatureImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  reviewInfo: {
    marginBottom: 24,
  },
  reviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  reviewLabel: {
    fontSize: 14,
    color: '#666',
  },
  reviewValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  legalNotice: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#E5F2FF',
    borderRadius: 8,
    marginBottom: 24,
  },
  legalText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 12,
    color: '#007AFF',
    lineHeight: 18,
  },
  actionButtons: {
    flexDirection: 'row',
    marginTop: 16,
  },
  primaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  secondaryButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  secondaryButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
    marginBottom: 24,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '90%',
    maxWidth: 500,
    padding: 24,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 12,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  modalBody: {
    marginBottom: 24,
  },
  modalInfo: {
    marginBottom: 12,
  },
  modalInfoLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  modalInfoValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalFooter: {
    flexDirection: 'row',
  },
  modalButtonSecondary: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    marginRight: 8,
  },
  modalButtonSecondaryText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalButtonPrimary: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
  },
  modalButtonPrimaryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ESignatureScreen;
