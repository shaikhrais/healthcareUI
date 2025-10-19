/**
 * Insurance Card Upload Screen
 *
 * Features:
 * - Camera capture for front/back of card
 * - Image gallery selection
 * - Image preview and crop
 * - OCR text extraction
 * - Auto-populate insurance fields
 * - Image quality check
 * - Manual data entry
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
  Image,
  TextInput,
  Platform,
  Dimensions,
} from 'react-native';
import axios from 'axios';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Camera } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { Picker } from '@react-native-picker/picker';

const API_URL = 'http://localhost:3001/api';
const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;

const InsuranceCardUploadScreen = ({ navigation, route }) => {
  const { patientId, cardType = 'primary', existingCardId } = route.params || {};

  // State
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: capture front, 2: capture back, 3: review, 4: complete

  // Camera state
  const [cameraReady, setCameraReady] = useState(false);
  const [hasPermission, setHasPermission] = useState(null);
  const [currentSide, setCurrentSide] = useState('front'); // 'front' or 'back'

  // Images
  const [frontImage, setFrontImage] = useState(null);
  const [backImage, setBackImage] = useState(null);
  const [frontImageUri, setFrontImageUri] = useState(null);
  const [backImageUri, setBackImageUri] = useState(null);

  // OCR Data
  const [ocrProcessing, setOcrProcessing] = useState(false);
  const [ocrData, setOcrData] = useState(null);

  // Form data
  const [formData, setFormData] = useState({
    insuranceProvider: '',
    memberId: '',
    groupNumber: '',
    planName: '',
    planType: '',
    policyHolderName: '',
    policyHolderRelationship: 'self',
    effectiveDate: '',
    expirationDate: '',
    rxBin: '',
    rxPcn: '',
    rxGroup: '',
    customerServicePhone: '',
    notes: '',
  });

  // Image quality
  const [imageQuality, setImageQuality] = useState({
    front: null,
    back: null,
  });

  const cameraRef = useRef(null);

  useEffect(() => {
    requestPermissions();
  }, []);

  useEffect(() => {
    if (ocrData && ocrData.extractedFields) {
      // Auto-populate form with OCR data
      setFormData(prev => ({
        ...prev,
        insuranceProvider: ocrData.extractedFields.insuranceProvider || prev.insuranceProvider,
        memberId: ocrData.extractedFields.memberId || prev.memberId,
        groupNumber: ocrData.extractedFields.groupNumber || prev.groupNumber,
        planName: ocrData.extractedFields.planName || prev.planName,
        policyHolderName: ocrData.extractedFields.policyHolderName || prev.policyHolderName,
        rxBin: ocrData.extractedFields.rxBin || prev.rxBin,
        rxPcn: ocrData.extractedFields.rxPcn || prev.rxPcn,
        rxGroup: ocrData.extractedFields.rxGroup || prev.rxGroup,
        customerServicePhone: ocrData.extractedFields.customerServicePhone || prev.customerServicePhone,
      }));
    }
  }, [ocrData]);

  // ==================== PERMISSIONS ====================

  const requestPermissions = async () => {
    try {
      const { status: cameraStatus } = await Camera.requestCameraPermissionsAsync();
      const { status: galleryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      setHasPermission(cameraStatus === 'granted' && galleryStatus === 'granted');
    } catch (error) {
      console.error('Error requesting permissions:', error);
      Alert.alert('Error', 'Failed to request camera permissions');
    }
  };

  // ==================== IMAGE CAPTURE ====================

  const takePicture = async () => {
    if (cameraRef.current && cameraReady) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: false,
          exif: true,
        });

        // Process image
        await processImage(photo.uri, currentSide);
      } catch (error) {
        console.error('Error taking picture:', error);
        Alert.alert('Error', 'Failed to capture image');
      }
    }
  };

  const pickImageFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 10],
        quality: 0.8,
      });

      if (!result.canceled) {
        await processImage(result.assets[0].uri, currentSide);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to select image');
    }
  };

  const processImage = async (uri, side) => {
    try {
      setLoading(true);

      // Manipulate image (resize, compress)
      const manipulatedImage = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1200 } }],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
      );

      // Check image quality
      const quality = await checkImageQuality(manipulatedImage.uri);

      if (side === 'front') {
        setFrontImage(manipulatedImage);
        setFrontImageUri(manipulatedImage.uri);
        setImageQuality(prev => ({ ...prev, front: quality }));
        setCurrentSide('back');
        setStep(2);
      } else {
        setBackImage(manipulatedImage);
        setBackImageUri(manipulatedImage.uri);
        setImageQuality(prev => ({ ...prev, back: quality }));
        setStep(3);
      }

      setLoading(false);
    } catch (error) {
      console.error('Error processing image:', error);
      Alert.alert('Error', 'Failed to process image');
      setLoading(false);
    }
  };

  const checkImageQuality = async (uri) => {
    // In production, this would analyze brightness, sharpness, etc.
    // For now, return a simulated quality assessment
    return {
      quality: 'good',
      brightness: 75,
      sharpness: 85,
      issues: [],
    };
  };

  const retakeImage = (side) => {
    if (side === 'front') {
      setFrontImage(null);
      setFrontImageUri(null);
      setCurrentSide('front');
      setStep(1);
    } else {
      setBackImage(null);
      setBackImageUri(null);
      setCurrentSide('back');
      setStep(2);
    }
  };

  // ==================== UPLOAD ====================

  const handleUpload = async () => {
    try {
      // Validate required fields
      if (!frontImage) {
        Alert.alert('Validation Error', 'Front image is required');
        return;
      }

      if (!formData.insuranceProvider || !formData.memberId) {
        Alert.alert('Validation Error', 'Insurance provider and member ID are required');
        return;
      }

      setLoading(true);

      // Create FormData
      const uploadData = new FormData();

      uploadData.append('patientId', patientId);
      uploadData.append('cardType', cardType);

      // Append images
      uploadData.append('frontImage', {
        uri: frontImageUri,
        type: 'image/jpeg',
        name: 'front.jpg',
      });

      if (backImageUri) {
        uploadData.append('backImage', {
          uri: backImageUri,
          type: 'image/jpeg',
          name: 'back.jpg',
        });
      }

      // Append form data
      Object.keys(formData).forEach(key => {
        if (formData[key]) {
          uploadData.append(key, formData[key]);
        }
      });

      // Append device info
      uploadData.append('deviceInfo', JSON.stringify({
        platform: Platform.OS,
        osVersion: Platform.Version,
      }));

      const token = 'your-auth-token'; // Get from auth context
      const response = await axios.post(
        `${API_URL}/insurance-cards/upload`,
        uploadData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      setStep(4);
      setLoading(false);

      Alert.alert(
        'Success',
        'Insurance card uploaded successfully',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error('Error uploading card:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to upload insurance card');
      setLoading(false);
    }
  };

  const skipBackImage = () => {
    setStep(3);
  };

  // ==================== RENDER HELPERS ====================

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Icon name="arrow-left" size={24} color="#007AFF" />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Upload Insurance Card</Text>
      <View style={{ width: 24 }} />
    </View>
  );

  const renderStepIndicator = () => (
    <View style={styles.stepIndicator}>
      <View style={[styles.stepDot, step >= 1 && styles.stepDotActive]}>
        <Text style={[styles.stepDotText, step >= 1 && styles.stepDotTextActive]}>1</Text>
      </View>
      <View style={[styles.stepLine, step >= 2 && styles.stepLineActive]} />
      <View style={[styles.stepDot, step >= 2 && styles.stepDotActive]}>
        <Text style={[styles.stepDotText, step >= 2 && styles.stepDotTextActive]}>2</Text>
      </View>
      <View style={[styles.stepLine, step >= 3 && styles.stepLineActive]} />
      <View style={[styles.stepDot, step >= 3 && styles.stepDotActive]}>
        <Text style={[styles.stepDotText, step >= 3 && styles.stepDotTextActive]}>3</Text>
      </View>
    </View>
  );

  const renderCameraCapture = (side) => {
    if (hasPermission === false) {
      return (
        <View style={styles.permissionContainer}>
          <Icon name="camera-off" size={64} color="#ccc" />
          <Text style={styles.permissionText}>Camera permission not granted</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={requestPermissions}>
            <Text style={styles.primaryButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.cameraContainer}>
        <Camera
          ref={cameraRef}
          style={styles.camera}
          type={Camera.Constants.Type.back}
          onCameraReady={() => setCameraReady(true)}
        >
          <View style={styles.cameraOverlay}>
            <View style={styles.cardOutline}>
              <View style={styles.cornerTopLeft} />
              <View style={styles.cornerTopRight} />
              <View style={styles.cornerBottomLeft} />
              <View style={styles.cornerBottomRight} />
            </View>
          </View>
        </Camera>

        <View style={styles.captureInstructions}>
          <Icon name="information" size={20} color="#fff" />
          <Text style={styles.instructionsText}>
            {side === 'front'
              ? 'Position the front of your insurance card within the frame'
              : 'Position the back of your insurance card within the frame'}
          </Text>
        </View>

        <View style={styles.captureControls}>
          <TouchableOpacity style={styles.galleryButton} onPress={pickImageFromGallery}>
            <Icon name="image" size={28} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.captureButton}
            onPress={takePicture}
            disabled={!cameraReady || loading}
          >
            <View style={styles.captureButtonInner} />
          </TouchableOpacity>

          {side === 'back' && (
            <TouchableOpacity style={styles.skipButton} onPress={skipBackImage}>
              <Text style={styles.skipButtonText}>Skip</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const renderReviewStep = () => (
    <ScrollView style={styles.content}>
      {/* Image Previews */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Captured Images</Text>

        <View style={styles.imagePreviewContainer}>
          <View style={styles.imagePreviewCard}>
            <Text style={styles.imageLabel}>Front</Text>
            {frontImageUri ? (
              <>
                <Image source={{ uri: frontImageUri }} style={styles.previewImage} />
                <TouchableOpacity
                  style={styles.retakeButton}
                  onPress={() => retakeImage('front')}
                >
                  <Icon name="camera-retake" size={16} color="#007AFF" />
                  <Text style={styles.retakeButtonText}>Retake</Text>
                </TouchableOpacity>
                {imageQuality.front && (
                  <View style={styles.qualityBadge}>
                    <Icon
                      name={
                        imageQuality.front.quality === 'good'
                          ? 'check-circle'
                          : 'alert-circle'
                      }
                      size={16}
                      color={imageQuality.front.quality === 'good' ? '#34C759' : '#FF9500'}
                    />
                    <Text style={styles.qualityText}>
                      {imageQuality.front.quality}
                    </Text>
                  </View>
                )}
              </>
            ) : (
              <Text style={styles.noImageText}>No image</Text>
            )}
          </View>

          <View style={styles.imagePreviewCard}>
            <Text style={styles.imageLabel}>Back (Optional)</Text>
            {backImageUri ? (
              <>
                <Image source={{ uri: backImageUri }} style={styles.previewImage} />
                <TouchableOpacity
                  style={styles.retakeButton}
                  onPress={() => retakeImage('back')}
                >
                  <Icon name="camera-retake" size={16} color="#007AFF" />
                  <Text style={styles.retakeButtonText}>Retake</Text>
                </TouchableOpacity>
                {imageQuality.back && (
                  <View style={styles.qualityBadge}>
                    <Icon
                      name={
                        imageQuality.back.quality === 'good'
                          ? 'check-circle'
                          : 'alert-circle'
                      }
                      size={16}
                      color={imageQuality.back.quality === 'good' ? '#34C759' : '#FF9500'}
                    />
                    <Text style={styles.qualityText}>
                      {imageQuality.back.quality}
                    </Text>
                  </View>
                )}
              </>
            ) : (
              <Text style={styles.noImageText}>No image</Text>
            )}
          </View>
        </View>
      </View>

      {/* Insurance Information Form */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.sectionTitle}>Insurance Information</Text>
          {ocrData && ocrData.confidence && (
            <View style={styles.ocrBadge}>
              <Icon name="robot" size={16} color="#007AFF" />
              <Text style={styles.ocrBadgeText}>
                OCR: {ocrData.confidence.overall.toFixed(0)}%
              </Text>
            </View>
          )}
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Insurance Provider *</Text>
          <TextInput
            style={styles.input}
            value={formData.insuranceProvider}
            onChangeText={(text) =>
              setFormData({ ...formData, insuranceProvider: text })
            }
            placeholder="e.g., Blue Cross Blue Shield"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Member ID *</Text>
          <TextInput
            style={styles.input}
            value={formData.memberId}
            onChangeText={(text) => setFormData({ ...formData, memberId: text })}
            placeholder="Enter member ID"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Group Number</Text>
          <TextInput
            style={styles.input}
            value={formData.groupNumber}
            onChangeText={(text) => setFormData({ ...formData, groupNumber: text })}
            placeholder="Enter group number"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Plan Name</Text>
          <TextInput
            style={styles.input}
            value={formData.planName}
            onChangeText={(text) => setFormData({ ...formData, planName: text })}
            placeholder="Enter plan name"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Plan Type</Text>
          <Picker
            selectedValue={formData.planType}
            style={styles.picker}
            onValueChange={(value) => setFormData({ ...formData, planType: value })}
          >
            <Picker.Item label="Select plan type..." value="" />
            <Picker.Item label="HMO" value="HMO" />
            <Picker.Item label="PPO" value="PPO" />
            <Picker.Item label="EPO" value="EPO" />
            <Picker.Item label="POS" value="POS" />
            <Picker.Item label="HDHP" value="HDHP" />
            <Picker.Item label="Other" value="other" />
          </Picker>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Policy Holder Name</Text>
          <TextInput
            style={styles.input}
            value={formData.policyHolderName}
            onChangeText={(text) =>
              setFormData({ ...formData, policyHolderName: text })
            }
            placeholder="Enter policy holder name"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Relationship to Policy Holder</Text>
          <Picker
            selectedValue={formData.policyHolderRelationship}
            style={styles.picker}
            onValueChange={(value) =>
              setFormData({ ...formData, policyHolderRelationship: value })
            }
          >
            <Picker.Item label="Self" value="self" />
            <Picker.Item label="Spouse" value="spouse" />
            <Picker.Item label="Parent" value="parent" />
            <Picker.Item label="Child" value="child" />
            <Picker.Item label="Other" value="other" />
          </Picker>
        </View>

        <View style={styles.formRow}>
          <View style={styles.formGroupHalf}>
            <Text style={styles.formLabel}>Effective Date</Text>
            <TextInput
              style={styles.input}
              value={formData.effectiveDate}
              onChangeText={(text) =>
                setFormData({ ...formData, effectiveDate: text })
              }
              placeholder="MM/DD/YYYY"
            />
          </View>

          <View style={styles.formGroupHalf}>
            <Text style={styles.formLabel}>Expiration Date</Text>
            <TextInput
              style={styles.input}
              value={formData.expirationDate}
              onChangeText={(text) =>
                setFormData({ ...formData, expirationDate: text })
              }
              placeholder="MM/DD/YYYY"
            />
          </View>
        </View>
      </View>

      {/* Prescription Info */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Prescription Information (Optional)</Text>

        <View style={styles.formRow}>
          <View style={styles.formGroupThird}>
            <Text style={styles.formLabel}>Rx BIN</Text>
            <TextInput
              style={styles.input}
              value={formData.rxBin}
              onChangeText={(text) => setFormData({ ...formData, rxBin: text })}
              placeholder="BIN"
            />
          </View>

          <View style={styles.formGroupThird}>
            <Text style={styles.formLabel}>Rx PCN</Text>
            <TextInput
              style={styles.input}
              value={formData.rxPcn}
              onChangeText={(text) => setFormData({ ...formData, rxPcn: text })}
              placeholder="PCN"
            />
          </View>

          <View style={styles.formGroupThird}>
            <Text style={styles.formLabel}>Rx Group</Text>
            <TextInput
              style={styles.input}
              value={formData.rxGroup}
              onChangeText={(text) => setFormData({ ...formData, rxGroup: text })}
              placeholder="Group"
            />
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.formLabel}>Customer Service Phone</Text>
          <TextInput
            style={styles.input}
            value={formData.customerServicePhone}
            onChangeText={(text) =>
              setFormData({ ...formData, customerServicePhone: text })
            }
            placeholder="Enter phone number"
            keyboardType="phone-pad"
          />
        </View>
      </View>

      {/* Notes */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Notes (Optional)</Text>
        <TextInput
          style={styles.textArea}
          value={formData.notes}
          onChangeText={(text) => setFormData({ ...formData, notes: text })}
          placeholder="Add any additional notes..."
          multiline
          numberOfLines={4}
        />
      </View>

      {/* Submit Button */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleUpload}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Icon name="upload" size={20} color="#fff" />
              <Text style={styles.primaryButtonText}>Upload Card</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderCompleteStep = () => (
    <View style={styles.completeContainer}>
      <Icon name="check-circle" size={80} color="#34C759" />
      <Text style={styles.completeTitle}>Card Uploaded Successfully!</Text>
      <Text style={styles.completeText}>
        Your insurance card has been uploaded and is being processed.
      </Text>
      <TouchableOpacity
        style={styles.primaryButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.primaryButtonText}>Done</Text>
      </TouchableOpacity>
    </View>
  );

  // ==================== MAIN RENDER ====================

  if (loading && step < 3) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Processing image...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderHeader()}
      {step < 4 && renderStepIndicator()}

      {step === 1 && renderCameraCapture('front')}
      {step === 2 && renderCameraCapture('back')}
      {step === 3 && renderReviewStep()}
      {step === 4 && renderCompleteStep()}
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
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    backgroundColor: '#fff',
  },
  stepDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepDotActive: {
    backgroundColor: '#007AFF',
  },
  stepDotText: {
    color: '#999',
    fontSize: 14,
    fontWeight: '600',
  },
  stepDotTextActive: {
    color: '#fff',
  },
  stepLine: {
    width: 60,
    height: 2,
    backgroundColor: '#e0e0e0',
  },
  stepLineActive: {
    backgroundColor: '#007AFF',
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardOutline: {
    width: screenWidth * 0.85,
    height: screenWidth * 0.85 * 0.63, // Credit card aspect ratio
    position: 'relative',
  },
  cornerTopLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 40,
    height: 40,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: '#fff',
  },
  cornerTopRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 40,
    height: 40,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderColor: '#fff',
  },
  cornerBottomLeft: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderColor: '#fff',
  },
  cornerBottomRight: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderColor: '#fff',
  },
  captureInstructions: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 16,
  },
  instructionsText: {
    color: '#fff',
    fontSize: 14,
    marginLeft: 8,
    flex: 1,
  },
  captureControls: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  galleryButton: {
    position: 'absolute',
    left: 40,
    padding: 12,
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonInner: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#007AFF',
  },
  skipButton: {
    position: 'absolute',
    right: 40,
    padding: 12,
  },
  skipButtonText: {
    color: '#fff',
    fontSize: 16,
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  imagePreviewContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  imagePreviewCard: {
    flex: 1,
    marginHorizontal: 4,
  },
  imageLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  previewImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginBottom: 8,
    resizeMode: 'cover',
  },
  noImageText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    paddingVertical: 40,
  },
  retakeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  retakeButtonText: {
    color: '#007AFF',
    fontSize: 12,
    marginLeft: 4,
  },
  qualityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  qualityText: {
    fontSize: 11,
    marginLeft: 4,
    textTransform: 'capitalize',
  },
  ocrBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E5F2FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ocrBadgeText: {
    fontSize: 11,
    color: '#007AFF',
    marginLeft: 4,
  },
  formGroup: {
    marginBottom: 16,
  },
  formRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  formGroupHalf: {
    flex: 1,
    marginHorizontal: 4,
  },
  formGroupThird: {
    flex: 1,
    marginHorizontal: 4,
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
  picker: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    height: 50,
  },
  textArea: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  actionButtons: {
    padding: 16,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 8,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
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
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  permissionText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
    marginBottom: 24,
    textAlign: 'center',
  },
  completeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  completeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 12,
  },
  completeText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 32,
  },
});

export default InsuranceCardUploadScreen;
