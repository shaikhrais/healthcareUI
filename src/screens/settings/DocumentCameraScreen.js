/**
 * Document Camera Screen
 * Capture and process documents using camera with OCR capabilities
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
  ScrollView,
  Image,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { Camera } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import CoreLibrary from '../../core/registry';
import { ErrorManager } from '../../shared/ErrorManager';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const DocumentCameraScreen = ({ navigation, route }) => {
  const [hasPermission, setHasPermission] = useState(null);
  const [cameraType, setCameraType] = useState(Camera.Constants.Type.back);
  const [flashMode, setFlashMode] = useState(Camera.Constants.FlashMode.off);
  const [isProcessing, setIsProcessing] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [processedText, setProcessedText] = useState('');
  const [documentType, setDocumentType] = useState('general'); // general, insurance, prescription, lab_result
  const [autoDetect, setAutoDetect] = useState(true);
  const [confidence, setConfidence] = useState(0);
  const cameraRef = useRef(null);

  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    try {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    } catch (error) {
      ErrorManager.logError({
        component: 'DocumentCameraScreen',
        error: 'Failed to request camera permissions',
        stack: error.stack
      });
      setHasPermission(false);
    }
  };

  const takePicture = async () => {
    if (!cameraRef.current) return;

    try {
      setIsProcessing(true);
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: true,
        exif: false,
      });

      setCapturedImage(photo);
      await processDocument(photo);
    } catch (error) {
      ErrorManager.logError({
        component: 'DocumentCameraScreen',
        error: 'Failed to take picture',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to capture image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const processDocument = async (photo) => {
    try {
      const result = await CoreLibrary.processDocumentWithOCR({
        imageUri: photo.uri,
        base64: photo.base64,
        documentType,
        autoDetect,
      });

      setProcessedText(result.text);
      setConfidence(result.confidence);

      if (autoDetect && result.detectedType) {
        setDocumentType(result.detectedType);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'DocumentCameraScreen',
        error: 'Failed to process document',
        stack: error.stack
      });
      Alert.alert('Processing Error', 'Failed to process the document. Please try again.');
    }
  };

  const pickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled) {
        setIsProcessing(true);
        setCapturedImage(result.assets[0]);
        await processDocument(result.assets[0]);
        setIsProcessing(false);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'DocumentCameraScreen',
        error: 'Failed to pick image from gallery',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to select image. Please try again.');
    }
  };

  const toggleCameraType = () => {
    setCameraType(
      cameraType === Camera.Constants.Type.back
        ? Camera.Constants.Type.front
        : Camera.Constants.Type.back
    );
  };

  const toggleFlash = () => {
    setFlashMode(
      flashMode === Camera.Constants.FlashMode.off
        ? Camera.Constants.FlashMode.on
        : Camera.Constants.FlashMode.off
    );
  };

  const saveDocument = async () => {
    if (!capturedImage || !processedText) {
      Alert.alert('No Document', 'Please capture or select a document first.');
      return;
    }

    try {
      setIsProcessing(true);

      const documentData = {
        imageUri: capturedImage.uri,
        processedText,
        documentType,
        confidence,
        timestamp: new Date().toISOString(),
      };

      await CoreLibrary.saveProcessedDocument(documentData);

      Alert.alert(
        'Success',
        'Document saved successfully!',
        [
          {
            text: 'OK',
            onPress: () => {
              // Reset state and go back
              setCapturedImage(null);
              setProcessedText('');
              setConfidence(0);
              navigation.goBack();
            }
          }
        ]
      );
    } catch (error) {
      ErrorManager.logError({
        component: 'DocumentCameraScreen',
        error: 'Failed to save document',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to save document. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const retakePhoto = () => {
    setCapturedImage(null);
    setProcessedText('');
    setConfidence(0);
  };

  const renderCameraView = () => (
    <View style={styles.cameraContainer}>
      <Camera
        ref={cameraRef}
        style={styles.camera}
        type={cameraType}
        flashMode={flashMode}
        ratio="4:3"
      >
        {/* Camera overlay with document guide */}
        <View style={styles.cameraOverlay}>
          <View style={styles.documentGuide}>
            <View style={styles.guideCorner} />
            <View style={[styles.guideCorner, styles.guideCornerTopRight]} />
            <View style={[styles.guideCorner, styles.guideCornerBottomLeft]} />
            <View style={[styles.guideCorner, styles.guideCornerBottomRight]} />
          </View>

          <Text style={styles.guideText}>
            Position document within the frame
          </Text>
        </View>

        {/* Camera controls */}
        <View style={styles.cameraControls}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={pickFromGallery}
          >
            <Ionicons name="images" size={24} color="#FFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.captureButton}
            onPress={takePicture}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <ActivityIndicator size="large" color="#FFF" />
            ) : (
              <View style={styles.captureButtonInner} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.controlButton}
            onPress={toggleCameraType}
          >
            <Ionicons name="camera-reverse" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Flash toggle */}
        <TouchableOpacity
          style={styles.flashButton}
          onPress={toggleFlash}
        >
          <Ionicons
            name={flashMode === Camera.Constants.FlashMode.on ? "flash" : "flash-off"}
            size={24}
            color="#FFF"
          />
        </TouchableOpacity>
      </Camera>
    </View>
  );

  const renderImagePreview = () => (
    <View style={styles.previewContainer}>
      <Image source={{ uri: capturedImage.uri }} style={styles.previewImage} />

      {/* Processing overlay */}
      {isProcessing && (
        <View style={styles.processingOverlay}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.processingText}>Processing document...</Text>
        </View>
      )}

      {/* Preview controls */}
      <View style={styles.previewControls}>
        <TouchableOpacity
          style={styles.previewButton}
          onPress={retakePhoto}
        >
          <MaterialIcons name="refresh" size={24} color="#FFF" />
          <Text style={styles.previewButtonText}>Retake</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.previewButton, styles.saveButton]}
          onPress={saveDocument}
          disabled={!processedText || isProcessing}
        >
          <MaterialIcons name="save" size={24} color="#FFF" />
          <Text style={styles.previewButtonText}>Save</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderDocumentTypeSelector = () => (
    <View style={styles.typeSelector}>
      <Text style={styles.typeSelectorTitle}>Document Type</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {[
          { key: 'general', label: 'General', icon: 'document' },
          { key: 'insurance', label: 'Insurance Card', icon: 'card' },
          { key: 'prescription', label: 'Prescription', icon: 'medical' },
          { key: 'lab_result', label: 'Lab Result', icon: 'flask' },
          { key: 'id_card', label: 'ID Card', icon: 'person' },
        ].map((type) => (
          <TouchableOpacity
            key={type.key}
            style={[
              styles.typeButton,
              documentType === type.key && styles.typeButtonActive
            ]}
            onPress={() => setDocumentType(type.key)}
          >
            <MaterialIcons
              name={type.icon}
              size={20}
              color={documentType === type.key ? '#007AFF' : '#666'}
            />
            <Text style={[
              styles.typeButtonText,
              documentType === type.key && styles.typeButtonTextActive
            ]}>
              {type.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.autoDetectContainer}>
        <Text style={styles.autoDetectLabel}>Auto-detect type</Text>
        <TouchableOpacity
          style={[
            styles.autoDetectSwitch,
            autoDetect && styles.autoDetectSwitchActive
          ]}
          onPress={() => setAutoDetect(!autoDetect)}
        >
          <View style={[
            styles.autoDetectToggle,
            autoDetect && styles.autoDetectToggleActive
          ]} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderProcessedText = () => (
    <View style={styles.textContainer}>
      <View style={styles.textHeader}>
        <Text style={styles.textTitle}>Extracted Text</Text>
        {confidence > 0 && (
          <View style={styles.confidenceContainer}>
            <Text style={styles.confidenceLabel}>Confidence:</Text>
            <Text style={[
              styles.confidenceValue,
              confidence > 80 ? styles.confidenceHigh :
              confidence > 60 ? styles.confidenceMedium : styles.confidenceLow
            ]}>
              {Math.round(confidence)}%
            </Text>
          </View>
        )}
      </View>

      <ScrollView style={styles.textScrollView}>
        <Text style={styles.extractedText}>
          {processedText || 'No text extracted yet...'}
        </Text>
      </ScrollView>
    </View>
  );

  if (hasPermission === null) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.permissionContainer}>
        <MaterialIcons name="camera-alt" size={64} color="#CCC" />
        <Text style={styles.permissionTitle}>Camera Access Required</Text>
        <Text style={styles.permissionText}>
          This feature requires camera access to capture documents.
          Please enable camera permissions in your device settings.
        </Text>
        <TouchableOpacity
          style={styles.permissionButton}
          onPress={requestPermissions}
        >
          <Text style={styles.permissionButtonText}>Request Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Document Camera</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Document type selector */}
      {!capturedImage && renderDocumentTypeSelector()}

      {/* Main content */}
      <View style={styles.content}>
        {capturedImage ? renderImagePreview() : renderCameraView()}
      </View>

      {/* Processed text display */}
      {capturedImage && processedText && renderProcessedText()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loadingText: {
    color: '#FFF',
    fontSize: 16,
    marginTop: 16,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    padding: 20,
  },
  permissionTitle: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 16,
    textAlign: 'center',
  },
  permissionText: {
    color: '#CCC',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  permissionButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 20,
    backgroundColor: '#000',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
  },
  typeSelector: {
    backgroundColor: '#000',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  typeSelectorTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  typeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#333',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 12,
  },
  typeButtonActive: {
    backgroundColor: '#007AFF',
  },
  typeButtonText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  typeButtonTextActive: {
    color: '#FFF',
  },
  autoDetectContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  autoDetectLabel: {
    color: '#FFF',
    fontSize: 14,
  },
  autoDetectSwitch: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#333',
    padding: 2,
  },
  autoDetectSwitchActive: {
    backgroundColor: '#007AFF',
  },
  autoDetectToggle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFF',
    transform: [{ translateX: 0 }],
  },
  autoDetectToggleActive: {
    transform: [{ translateX: 22 }],
  },
  content: {
    flex: 1,
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  documentGuide: {
    width: screenWidth * 0.8,
    height: (screenWidth * 0.8) * 1.4,
    position: 'relative',
  },
  guideCorner: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderColor: '#FFF',
    borderWidth: 3,
    top: 0,
    left: 0,
    borderBottomWidth: 0,
    borderRightWidth: 0,
  },
  guideCornerTopRight: {
    top: 0,
    right: 0,
    borderBottomWidth: 0,
    borderLeftWidth: 0,
    borderRightWidth: 3,
    borderTopWidth: 3,
  },
  guideCornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderTopWidth: 0,
    borderRightWidth: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
  },
  guideCornerBottomRight: {
    bottom: 0,
    right: 0,
    borderTopWidth: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  guideText: {
    color: '#FFF',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  cameraControls: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#FFF',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFF',
  },
  flashButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewContainer: {
    flex: 1,
    position: 'relative',
  },
  previewImage: {
    flex: 1,
    resizeMode: 'contain',
  },
  processingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingText: {
    color: '#FFF',
    fontSize: 16,
    marginTop: 16,
  },
  previewControls: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  previewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  saveButton: {
    backgroundColor: '#28A745',
  },
  previewButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  textContainer: {
    backgroundColor: '#FFF',
    maxHeight: 200,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  textHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  textTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  confidenceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  confidenceLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 8,
  },
  confidenceValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  confidenceHigh: {
    color: '#28A745',
  },
  confidenceMedium: {
    color: '#FFC107',
  },
  confidenceLow: {
    color: '#DC3545',
  },
  textScrollView: {
    maxHeight: 120,
  },
  extractedText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
});

export default DocumentCameraScreen;