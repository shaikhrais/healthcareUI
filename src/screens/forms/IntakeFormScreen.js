/**
 * Digital Intake Form Screen
 * Comprehensive patient intake form with e-signatures and document upload
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Platform,
  Image,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import CoreLibrary from '../../core/registry';
import { ErrorManager } from '../../shared/ErrorManager';

const IntakeFormScreen = ({ navigation, route }) => {
  const { appointmentId, patientId } = route.params || {};

  // Form state
  const [formData, setFormData] = useState({
    // Personal Information
    firstName: '',
    lastName: '',
    dateOfBirth: new Date(),
    gender: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    emergencyContact: '',
    emergencyPhone: '',

    // Medical History
    currentMedications: '',
    allergies: '',
    medicalConditions: '',
    surgeries: '',
    familyHistory: '',

    // Insurance Information
    insuranceProvider: '',
    policyNumber: '',
    groupNumber: '',
    insurancePhone: '',

    // Consent and Signatures
    hipaaConsent: false,
    treatmentConsent: false,
    signature: null,
    signatureDate: new Date(),

    // Documents
    uploadedDocuments: [],
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [validationErrors, setValidationErrors] = useState({});

  const scrollViewRef = useRef(null);

  const steps = [
    'Personal Information',
    'Medical History',
    'Insurance Information',
    'Documents & Signatures'
  ];

  useEffect(() => {
    // Request permissions for document and image access
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    try {
      const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
      const { status: mediaStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (cameraStatus !== 'granted' || mediaStatus !== 'granted') {
        Alert.alert(
          'Permissions Required',
          'Camera and media library permissions are needed to upload documents and photos.'
        );
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'IntakeFormScreen',
        error: 'Permission request failed',
        stack: error.stack
      });
    }
  };

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear validation error when field is updated
    if (validationErrors[field]) {
      setValidationErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validateCurrentStep = () => {
    const errors = {};

    switch (currentStep) {
      case 0: // Personal Information
        if (!formData.firstName.trim()) errors.firstName = 'First name is required';
        if (!formData.lastName.trim()) errors.lastName = 'Last name is required';
        if (!formData.phone.trim()) errors.phone = 'Phone number is required';
        if (!formData.email.trim()) errors.email = 'Email is required';
        if (!formData.address.trim()) errors.address = 'Address is required';
        break;

      case 1: // Medical History
        // Medical history is optional but good to have
        break;

      case 2: // Insurance Information
        if (!formData.insuranceProvider.trim()) errors.insuranceProvider = 'Insurance provider is required';
        if (!formData.policyNumber.trim()) errors.policyNumber = 'Policy number is required';
        break;

      case 3: // Documents & Signatures
        if (!formData.hipaaConsent) errors.hipaaConsent = 'HIPAA consent is required';
        if (!formData.treatmentConsent) errors.treatmentConsent = 'Treatment consent is required';
        if (!formData.signature) errors.signature = 'Signature is required';
        break;
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleDocumentUpload = async (type) => {
    try {
      let result;

      if (type === 'camera') {
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.8,
          allowsEditing: true,
        });
      } else if (type === 'gallery') {
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.All,
          quality: 0.8,
          allowsEditing: true,
        });
      } else {
        result = await DocumentPicker.getDocumentAsync({
          type: ['application/pdf', 'image/*'],
          copyToCacheDirectory: true,
        });
      }

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const document = {
          id: Date.now().toString(),
          name: asset.name || `Document_${Date.now()}`,
          uri: asset.uri,
          type: asset.mimeType || 'application/octet-stream',
          size: asset.size || 0,
          uploadedAt: new Date(),
        };

        setFormData(prev => ({
          ...prev,
          uploadedDocuments: [...prev.uploadedDocuments, document]
        }));

        Alert.alert('Success', 'Document uploaded successfully');
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'IntakeFormScreen',
        error: 'Document upload failed',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to upload document. Please try again.');
    }
  };

  const removeDocument = (documentId) => {
    setFormData(prev => ({
      ...prev,
      uploadedDocuments: prev.uploadedDocuments.filter(doc => doc.id !== documentId)
    }));
  };

  const handleSignature = (signatureData) => {
    setFormData(prev => ({
      ...prev,
      signature: signatureData,
      signatureDate: new Date()
    }));
    setShowSignatureModal(false);
  };

  const submitForm = async () => {
    if (!validateCurrentStep()) {
      Alert.alert('Validation Error', 'Please correct the errors before submitting');
      return;
    }

    setIsSubmitting(true);

    try {
      // Submit form data
      const result = await CoreLibrary.submitIntakeForm({
        ...formData,
        appointmentId,
        patientId,
        submittedAt: new Date(),
      });

      CoreLibrary.logError({
        component: 'IntakeFormScreen',
        error: 'Intake form submitted successfully',
        libraryAttributes: { formId: result.id }
      });

      Alert.alert(
        'Success',
        'Intake form submitted successfully!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack()
          }
        ]
      );
    } catch (error) {
      ErrorManager.logError({
        component: 'IntakeFormScreen',
        error: 'Form submission failed',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to submit form. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderPersonalInformation = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Personal Information</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>First Name *</Text>
        <TextInput
          style={[styles.input, validationErrors.firstName && styles.inputError]}
          value={formData.firstName}
          onChangeText={(value) => updateFormData('firstName', value)}
          placeholder="Enter first name"
        />
        {validationErrors.firstName && (
          <Text style={styles.errorText}>{validationErrors.firstName}</Text>
        )}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Last Name *</Text>
        <TextInput
          style={[styles.input, validationErrors.lastName && styles.inputError]}
          value={formData.lastName}
          onChangeText={(value) => updateFormData('lastName', value)}
          placeholder="Enter last name"
        />
        {validationErrors.lastName && (
          <Text style={styles.errorText}>{validationErrors.lastName}</Text>
        )}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Date of Birth *</Text>
        <TouchableOpacity
          style={styles.dateInput}
          onPress={() => setShowDatePicker(true)}
        >
          <Text style={styles.dateText}>
            {formData.dateOfBirth.toLocaleDateString()}
          </Text>
          <MaterialIcons name="calendar-today" size={24} color="#666" />
        </TouchableOpacity>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Gender</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={formData.gender}
            onValueChange={(value) => updateFormData('gender', value)}
            style={styles.picker}
          >
            <Picker.Item label="Select Gender" value="" />
            <Picker.Item label="Male" value="male" />
            <Picker.Item label="Female" value="female" />
            <Picker.Item label="Other" value="other" />
            <Picker.Item label="Prefer not to say" value="not_specified" />
          </Picker>
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Phone Number *</Text>
        <TextInput
          style={[styles.input, validationErrors.phone && styles.inputError]}
          value={formData.phone}
          onChangeText={(value) => updateFormData('phone', value)}
          placeholder="(555) 123-4567"
          keyboardType="phone-pad"
        />
        {validationErrors.phone && (
          <Text style={styles.errorText}>{validationErrors.phone}</Text>
        )}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Email Address *</Text>
        <TextInput
          style={[styles.input, validationErrors.email && styles.inputError]}
          value={formData.email}
          onChangeText={(value) => updateFormData('email', value)}
          placeholder="email@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        {validationErrors.email && (
          <Text style={styles.errorText}>{validationErrors.email}</Text>
        )}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Address *</Text>
        <TextInput
          style={[styles.input, validationErrors.address && styles.inputError]}
          value={formData.address}
          onChangeText={(value) => updateFormData('address', value)}
          placeholder="Street address"
        />
        {validationErrors.address && (
          <Text style={styles.errorText}>{validationErrors.address}</Text>
        )}
      </View>

      <View style={styles.row}>
        <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
          <Text style={styles.label}>City</Text>
          <TextInput
            style={styles.input}
            value={formData.city}
            onChangeText={(value) => updateFormData('city', value)}
            placeholder="City"
          />
        </View>
        <View style={[styles.inputGroup, { flex: 1 }]}>
          <Text style={styles.label}>State</Text>
          <TextInput
            style={styles.input}
            value={formData.state}
            onChangeText={(value) => updateFormData('state', value)}
            placeholder="State"
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>ZIP Code</Text>
        <TextInput
          style={styles.input}
          value={formData.zipCode}
          onChangeText={(value) => updateFormData('zipCode', value)}
          placeholder="12345"
          keyboardType="numeric"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Emergency Contact</Text>
        <TextInput
          style={styles.input}
          value={formData.emergencyContact}
          onChangeText={(value) => updateFormData('emergencyContact', value)}
          placeholder="Emergency contact name"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Emergency Contact Phone</Text>
        <TextInput
          style={styles.input}
          value={formData.emergencyPhone}
          onChangeText={(value) => updateFormData('emergencyPhone', value)}
          placeholder="(555) 123-4567"
          keyboardType="phone-pad"
        />
      </View>
    </View>
  );

  const renderMedicalHistory = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Medical History</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Current Medications</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={formData.currentMedications}
          onChangeText={(value) => updateFormData('currentMedications', value)}
          placeholder="List any current medications, dosages, and frequencies"
          multiline
          numberOfLines={4}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Allergies</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={formData.allergies}
          onChangeText={(value) => updateFormData('allergies', value)}
          placeholder="List any known allergies (medications, foods, environmental)"
          multiline
          numberOfLines={3}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Medical Conditions</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={formData.medicalConditions}
          onChangeText={(value) => updateFormData('medicalConditions', value)}
          placeholder="List any current or past medical conditions"
          multiline
          numberOfLines={3}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Past Surgeries</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={formData.surgeries}
          onChangeText={(value) => updateFormData('surgeries', value)}
          placeholder="List any past surgeries with dates"
          multiline
          numberOfLines={3}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Family Medical History</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={formData.familyHistory}
          onChangeText={(value) => updateFormData('familyHistory', value)}
          placeholder="List relevant family medical history"
          multiline
          numberOfLines={3}
        />
      </View>
    </View>
  );

  const renderInsuranceInformation = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Insurance Information</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Insurance Provider *</Text>
        <TextInput
          style={[styles.input, validationErrors.insuranceProvider && styles.inputError]}
          value={formData.insuranceProvider}
          onChangeText={(value) => updateFormData('insuranceProvider', value)}
          placeholder="Enter insurance provider name"
        />
        {validationErrors.insuranceProvider && (
          <Text style={styles.errorText}>{validationErrors.insuranceProvider}</Text>
        )}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Policy Number *</Text>
        <TextInput
          style={[styles.input, validationErrors.policyNumber && styles.inputError]}
          value={formData.policyNumber}
          onChangeText={(value) => updateFormData('policyNumber', value)}
          placeholder="Enter policy number"
        />
        {validationErrors.policyNumber && (
          <Text style={styles.errorText}>{validationErrors.policyNumber}</Text>
        )}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Group Number</Text>
        <TextInput
          style={styles.input}
          value={formData.groupNumber}
          onChangeText={(value) => updateFormData('groupNumber', value)}
          placeholder="Enter group number (if applicable)"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Insurance Phone Number</Text>
        <TextInput
          style={styles.input}
          value={formData.insurancePhone}
          onChangeText={(value) => updateFormData('insurancePhone', value)}
          placeholder="(555) 123-4567"
          keyboardType="phone-pad"
        />
      </View>
    </View>
  );

  const renderDocumentsAndSignatures = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Documents & Signatures</Text>

      {/* Document Upload Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Upload Documents</Text>
        <Text style={styles.sectionSubtitle}>
          Upload insurance card, ID, or other relevant documents
        </Text>

        <View style={styles.uploadButtons}>
          <TouchableOpacity
            style={styles.uploadButton}
            onPress={() => handleDocumentUpload('camera')}
          >
            <Ionicons name="camera" size={24} color="#007AFF" />
            <Text style={styles.uploadButtonText}>Take Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.uploadButton}
            onPress={() => handleDocumentUpload('gallery')}
          >
            <Ionicons name="images" size={24} color="#007AFF" />
            <Text style={styles.uploadButtonText}>From Gallery</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.uploadButton}
            onPress={() => handleDocumentUpload('document')}
          >
            <Ionicons name="document" size={24} color="#007AFF" />
            <Text style={styles.uploadButtonText}>Document</Text>
          </TouchableOpacity>
        </View>

        {/* Uploaded Documents List */}
        {formData.uploadedDocuments.map((doc) => (
          <View key={doc.id} style={styles.documentItem}>
            <View style={styles.documentInfo}>
              <Text style={styles.documentName}>{doc.name}</Text>
              <Text style={styles.documentSize}>
                {(doc.size / 1024).toFixed(1)} KB
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => removeDocument(doc.id)}
              style={styles.removeButton}
            >
              <MaterialIcons name="delete" size={20} color="#FF3B30" />
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* Consent Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Consents & Agreements</Text>

        <View style={styles.consentItem}>
          <TouchableOpacity
            style={styles.checkbox}
            onPress={() => updateFormData('hipaaConsent', !formData.hipaaConsent)}
          >
            {formData.hipaaConsent && (
              <MaterialIcons name="check" size={16} color="#007AFF" />
            )}
          </TouchableOpacity>
          <View style={styles.consentText}>
            <Text style={styles.consentTitle}>HIPAA Privacy Notice *</Text>
            <Text style={styles.consentDescription}>
              I acknowledge that I have received and reviewed the HIPAA Privacy Notice.
            </Text>
          </View>
        </View>
        {validationErrors.hipaaConsent && (
          <Text style={styles.errorText}>{validationErrors.hipaaConsent}</Text>
        )}

        <View style={styles.consentItem}>
          <TouchableOpacity
            style={styles.checkbox}
            onPress={() => updateFormData('treatmentConsent', !formData.treatmentConsent)}
          >
            {formData.treatmentConsent && (
              <MaterialIcons name="check" size={16} color="#007AFF" />
            )}
          </TouchableOpacity>
          <View style={styles.consentText}>
            <Text style={styles.consentTitle}>Treatment Consent *</Text>
            <Text style={styles.consentDescription}>
              I consent to receive medical treatment and authorize the sharing of my health information for treatment purposes.
            </Text>
          </View>
        </View>
        {validationErrors.treatmentConsent && (
          <Text style={styles.errorText}>{validationErrors.treatmentConsent}</Text>
        )}
      </View>

      {/* Signature Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Electronic Signature</Text>

        <TouchableOpacity
          style={[styles.signatureButton, formData.signature && styles.signatureButtonSigned]}
          onPress={() => setShowSignatureModal(true)}
        >
          <MaterialIcons
            name={formData.signature ? "check-circle" : "edit"}
            size={24}
            color={formData.signature ? "#28A745" : "#007AFF"}
          />
          <Text style={[styles.signatureButtonText, formData.signature && styles.signatureButtonTextSigned]}>
            {formData.signature ? 'Signature Captured' : 'Tap to Sign'}
          </Text>
        </TouchableOpacity>
        {validationErrors.signature && (
          <Text style={styles.errorText}>{validationErrors.signature}</Text>
        )}

        {formData.signature && (
          <View style={styles.signatureInfo}>
            <Text style={styles.signatureDate}>
              Signed on {formData.signatureDate.toLocaleDateString()} at {formData.signatureDate.toLocaleTimeString()}
            </Text>
          </View>
        )}
      </View>
    </View>
  );

  const renderStepContent = () => {
    switch (currentStep) {
      case 0: return renderPersonalInformation();
      case 1: return renderMedicalHistory();
      case 2: return renderInsuranceInformation();
      case 3: return renderDocumentsAndSignatures();
      default: return null;
    }
  };

  const nextStep = () => {
    if (validateCurrentStep()) {
      if (currentStep < steps.length - 1) {
        setCurrentStep(currentStep + 1);
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    }
  };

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
        <Text style={styles.headerTitle}>Patient Intake Form</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Progress Indicator */}
      <View style={styles.progressContainer}>
        {steps.map((step, index) => (
          <View key={index} style={styles.progressItem}>
            <View style={[
              styles.progressCircle,
              index <= currentStep && styles.progressCircleActive
            ]}>
              <Text style={[
                styles.progressNumber,
                index <= currentStep && styles.progressNumberActive
              ]}>
                {index + 1}
              </Text>
            </View>
            <Text style={[
              styles.progressLabel,
              index <= currentStep && styles.progressLabelActive
            ]}>
              {step}
            </Text>
            {index < steps.length - 1 && (
              <View style={[
                styles.progressLine,
                index < currentStep && styles.progressLineActive
              ]} />
            )}
          </View>
        ))}
      </View>

      {/* Form Content */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
      >
        {renderStepContent()}
      </ScrollView>

      {/* Navigation Buttons */}
      <View style={styles.navigationContainer}>
        {currentStep > 0 && (
          <TouchableOpacity
            style={[styles.navButton, styles.prevButton]}
            onPress={prevStep}
          >
            <MaterialIcons name="arrow-back" size={20} color="#007AFF" />
            <Text style={styles.prevButtonText}>Previous</Text>
          </TouchableOpacity>
        )}

        <View style={styles.spacer} />

        {currentStep < steps.length - 1 ? (
          <TouchableOpacity
            style={[styles.navButton, styles.nextButton]}
            onPress={nextStep}
          >
            <Text style={styles.nextButtonText}>Next</Text>
            <MaterialIcons name="arrow-forward" size={20} color="#FFF" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.navButton, styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
            onPress={submitForm}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <>
                <Text style={styles.submitButtonText}>Submit Form</Text>
                <MaterialIcons name="send" size={20} color="#FFF" />
              </>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Date Picker Modal */}
      {showDatePicker && (
        <DateTimePicker
          value={formData.dateOfBirth}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) {
              updateFormData('dateOfBirth', selectedDate);
            }
          }}
          maximumDate={new Date()}
        />
      )}

      {/* Signature Modal would go here - simplified for now */}
      <Modal
        visible={showSignatureModal}
        animationType="slide"
        onRequestClose={() => setShowSignatureModal(false)}
      >
        <View style={styles.signatureModal}>
          <View style={styles.signatureModalHeader}>
            <Text style={styles.signatureModalTitle}>Electronic Signature</Text>
            <TouchableOpacity
              onPress={() => setShowSignatureModal(false)}
              style={styles.closeButton}
            >
              <MaterialIcons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>

          <View style={styles.signatureArea}>
            <Text style={styles.signatureInstructions}>
              By signing below, you acknowledge that you have reviewed and agree to the terms above.
            </Text>

            <TouchableOpacity
              style={styles.signatureCaptureButton}
              onPress={() => {
                // In a real app, this would open a signature capture component
                // For now, we'll simulate a signature
                handleSignature({
                  signature: `Signature captured at ${new Date().toISOString()}`,
                  timestamp: new Date()
                });
              }}
            >
              <MaterialIcons name="edit" size={48} color="#007AFF" />
              <Text style={styles.signatureCaptureText}>Tap to Sign</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  progressContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  progressItem: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },
  progressCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E9ECEF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  progressCircleActive: {
    backgroundColor: '#007AFF',
  },
  progressNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  progressNumberActive: {
    color: '#FFF',
  },
  progressLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  progressLabelActive: {
    color: '#007AFF',
    fontWeight: '500',
  },
  progressLine: {
    position: 'absolute',
    top: 20,
    left: '50%',
    right: '-50%',
    height: 2,
    backgroundColor: '#E9ECEF',
    zIndex: -1,
  },
  progressLineActive: {
    backgroundColor: '#007AFF',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  stepContainer: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DEE2E6',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#FFF',
  },
  inputError: {
    borderColor: '#DC3545',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  errorText: {
    color: '#DC3545',
    fontSize: 14,
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#DEE2E6',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
  },
  dateText: {
    fontSize: 16,
    color: '#333',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#DEE2E6',
    borderRadius: 8,
    backgroundColor: '#FFF',
  },
  picker: {
    height: 50,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  uploadButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  uploadButton: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    marginHorizontal: 4,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DEE2E6',
  },
  uploadButtonText: {
    fontSize: 12,
    color: '#007AFF',
    marginTop: 8,
    fontWeight: '500',
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    marginBottom: 8,
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  documentSize: {
    fontSize: 12,
    color: '#666',
  },
  removeButton: {
    padding: 4,
  },
  consentItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#007AFF',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  consentText: {
    flex: 1,
  },
  consentTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  consentDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  signatureButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#DEE2E6',
    borderStyle: 'dashed',
  },
  signatureButtonSigned: {
    backgroundColor: '#E8F5E8',
    borderColor: '#28A745',
  },
  signatureButtonText: {
    fontSize: 16,
    color: '#007AFF',
    marginLeft: 8,
    fontWeight: '500',
  },
  signatureButtonTextSigned: {
    color: '#28A745',
  },
  signatureInfo: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
  },
  signatureDate: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  navigationContainer: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  prevButton: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  prevButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  nextButton: {
    backgroundColor: '#007AFF',
  },
  nextButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '500',
    marginRight: 8,
  },
  submitButton: {
    backgroundColor: '#28A745',
    flex: 1,
  },
  submitButtonDisabled: {
    backgroundColor: '#6C757D',
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  spacer: {
    flex: 1,
  },
  signatureModal: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  signatureModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  signatureModalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    padding: 8,
  },
  signatureArea: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signatureInstructions: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 24,
  },
  signatureCaptureButton: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#DEE2E6',
    borderStyle: 'dashed',
  },
  signatureCaptureText: {
    fontSize: 16,
    color: '#007AFF',
    marginTop: 16,
    fontWeight: '500',
  },
});

export default IntakeFormScreen;