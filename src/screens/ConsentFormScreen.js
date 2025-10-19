/**
 * Consent Form Screen
 * HIPAA-compliant consent forms with electronic signatures
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Platform,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import CoreLibrary from '../../core/registry';
import { ErrorManager } from '../../shared/ErrorManager';

const ConsentFormScreen = ({ navigation, route }) => {
  const { consentType, patientId, appointmentId } = route.params || {};

  const [consentForms, setConsentForms] = useState([]);
  const [selectedForm, setSelectedForm] = useState(null);
  const [formData, setFormData] = useState({
    consentGiven: false,
    signature: null,
    signatureDate: new Date(),
    witnessSignature: null,
    witnessName: '',
    consentDetails: {},
  });
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  const scrollViewRef = useRef(null);

  useEffect(() => {
    loadConsentForms();
  }, [consentType]);

  const loadConsentForms = async () => {
    try {
      // Load available consent forms based on type
      const forms = await CoreLibrary.getConsentForms(consentType);
      setConsentForms(forms);

      // Auto-select the first form if only one is available
      if (forms.length === 1) {
        setSelectedForm(forms[0]);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'ConsentFormScreen',
        error: 'Failed to load consent forms',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to load consent forms. Please try again.');
    }
  };

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear validation error when field is updated
    if (validationErrors[field]) {
      setValidationErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!selectedForm) {
      errors.selectedForm = 'Please select a consent form';
    }

    if (!formData.consentGiven) {
      errors.consentGiven = 'You must provide consent to continue';
    }

    if (!formData.signature) {
      errors.signature = 'Electronic signature is required';
    }

    if (selectedForm?.requiresWitness && !formData.witnessSignature) {
      errors.witnessSignature = 'Witness signature is required for this form';
    }

    if (selectedForm?.requiresWitness && !formData.witnessName.trim()) {
      errors.witnessName = 'Witness name is required';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSignature = (signatureData, isWitness = false) => {
    if (isWitness) {
      updateFormData('witnessSignature', signatureData);
    } else {
      updateFormData('signature', signatureData);
      updateFormData('signatureDate', new Date());
    }
    setShowSignatureModal(false);
  };

  const submitConsent = async () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please complete all required fields');
      return;
    }

    setIsSubmitting(true);

    try {
      const consentData = {
        formId: selectedForm.id,
        formType: selectedForm.type,
        patientId,
        appointmentId,
        consentGiven: formData.consentGiven,
        signature: formData.signature,
        signatureDate: formData.signatureDate,
        witnessSignature: formData.witnessSignature,
        witnessName: formData.witnessName,
        consentDetails: formData.consentDetails,
        submittedAt: new Date(),
        ipAddress: 'client_ip', // Would be captured from actual request
        userAgent: Platform.OS,
      };

      const result = await CoreLibrary.submitConsentForm(consentData);

      CoreLibrary.logError({
        component: 'ConsentFormScreen',
        error: 'Consent form submitted successfully',
        libraryAttributes: { consentId: result.id, formType: selectedForm.type }
      });

      Alert.alert(
        'Success',
        'Consent form submitted successfully!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack()
          }
        ]
      );
    } catch (error) {
      ErrorManager.logError({
        component: 'ConsentFormScreen',
        error: 'Consent form submission failed',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to submit consent form. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderFormSelector = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Select Consent Form</Text>

      {consentForms.map((form) => (
        <TouchableOpacity
          key={form.id}
          style={[
            styles.formOption,
            selectedForm?.id === form.id && styles.formOptionSelected
          ]}
          onPress={() => setSelectedForm(form)}
        >
          <View style={styles.formOptionContent}>
            <Text style={styles.formTitle}>{form.title}</Text>
            <Text style={styles.formDescription}>{form.description}</Text>
            <View style={styles.formMeta}>
              <Text style={styles.formVersion}>Version {form.version}</Text>
              <Text style={styles.formDate}>
                Effective: {new Date(form.effectiveDate).toLocaleDateString()}
              </Text>
            </View>
          </View>
          {selectedForm?.id === form.id && (
            <MaterialIcons name="check-circle" size={24} color="#28A745" />
          )}
        </TouchableOpacity>
      ))}

      {validationErrors.selectedForm && (
        <Text style={styles.errorText}>{validationErrors.selectedForm}</Text>
      )}
    </View>
  );

  const renderFormContent = () => {
    if (!selectedForm) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Form Content</Text>

        <ScrollView style={styles.formContent}>
          <Text style={styles.formText}>{selectedForm.content}</Text>

          {/* Dynamic form fields based on form type */}
          {selectedForm.fields && selectedForm.fields.map((field, index) => (
            <View key={index} style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>
                {field.label} {field.required && '*'}
              </Text>
              {renderFormField(field)}
            </View>
          ))}
        </ScrollView>
      </View>
    );
  };

  const renderFormField = (field) => {
    switch (field.type) {
      case 'checkbox':
        return (
          <TouchableOpacity
            style={styles.checkbox}
            onPress={() => {
              const currentValue = formData.consentDetails[field.name] || false;
              updateFormData('consentDetails', {
                ...formData.consentDetails,
                [field.name]: !currentValue
              });
            }}
          >
            {(formData.consentDetails[field.name] || false) && (
              <MaterialIcons name="check" size={16} color="#007AFF" />
            )}
          </TouchableOpacity>
        );

      case 'text':
        return (
          <Text style={styles.fieldValue}>
            {formData.consentDetails[field.name] || field.placeholder || 'Not specified'}
          </Text>
        );

      default:
        return null;
    }
  };

  const renderConsentSection = () => {
    if (!selectedForm) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Consent</Text>

        <View style={styles.consentItem}>
          <TouchableOpacity
            style={styles.checkbox}
            onPress={() => updateFormData('consentGiven', !formData.consentGiven)}
          >
            {formData.consentGiven && (
              <MaterialIcons name="check" size={16} color="#007AFF" />
            )}
          </TouchableOpacity>
          <View style={styles.consentText}>
            <Text style={styles.consentTitle}>
              I have read and understand the {selectedForm.title} *
            </Text>
            <Text style={styles.consentDescription}>
              By checking this box, I acknowledge that I have read, understood, and agree to the terms outlined in this consent form.
            </Text>
          </View>
        </View>
        {validationErrors.consentGiven && (
          <Text style={styles.errorText}>{validationErrors.consentGiven}</Text>
        )}
      </View>
    );
  };

  const renderSignatureSection = () => {
    if (!selectedForm) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Electronic Signatures</Text>

        {/* Patient Signature */}
        <View style={styles.signatureItem}>
          <Text style={styles.signatureLabel}>Patient Signature *</Text>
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
            <Text style={styles.signatureDate}>
              Signed on {formData.signatureDate.toLocaleDateString()} at {formData.signatureDate.toLocaleTimeString()}
            </Text>
          )}
        </View>

        {/* Witness Signature (if required) */}
        {selectedForm.requiresWitness && (
          <View style={styles.signatureItem}>
            <Text style={styles.signatureLabel}>Witness Signature *</Text>
            <Text style={styles.witnessNote}>
              This form requires a witness signature for legal validity.
            </Text>

            <View style={styles.witnessInput}>
              <Text style={styles.witnessInputLabel}>Witness Name *</Text>
              <Text style={styles.witnessName}>
                {formData.witnessName || 'Not specified'}
              </Text>
              {validationErrors.witnessName && (
                <Text style={styles.errorText}>{validationErrors.witnessName}</Text>
              )}
            </View>

            <TouchableOpacity
              style={[styles.signatureButton, formData.witnessSignature && styles.signatureButtonSigned]}
              onPress={() => setShowSignatureModal(true)}
            >
              <MaterialIcons
                name={formData.witnessSignature ? "check-circle" : "edit"}
                size={24}
                color={formData.witnessSignature ? "#28A745" : "#007AFF"}
              />
              <Text style={[styles.signatureButtonText, formData.witnessSignature && styles.signatureButtonTextSigned]}>
                {formData.witnessSignature ? 'Witness Signature Captured' : 'Witness: Tap to Sign'}
              </Text>
            </TouchableOpacity>
            {validationErrors.witnessSignature && (
              <Text style={styles.errorText}>{validationErrors.witnessSignature}</Text>
            )}
          </View>
        )}
      </View>
    );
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
        <Text style={styles.headerTitle}>Consent Form</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Content */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
      >
        {renderFormSelector()}
        {renderFormContent()}
        {renderConsentSection()}
        {renderSignatureSection()}
      </ScrollView>

      {/* Submit Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
          onPress={submitConsent}
          disabled={isSubmitting || !selectedForm}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#FFF" size="small" />
          ) : (
            <>
              <Text style={styles.submitButtonText}>Submit Consent</Text>
              <MaterialIcons name="send" size={20} color="#FFF" />
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Signature Modal */}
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
              By signing below, you acknowledge that you have reviewed and agree to the terms.
            </Text>

            <TouchableOpacity
              style={styles.signatureCaptureButton}
              onPress={() => {
                // In a real app, this would open a signature capture component
                // For now, we'll simulate signatures
                const isWitnessSigning = selectedForm?.requiresWitness && !formData.signature;
                handleSignature({
                  signature: `${isWitnessSigning ? 'Witness' : 'Patient'} signature captured at ${new Date().toISOString()}`,
                  timestamp: new Date()
                }, isWitnessSigning);

                if (isWitnessSigning && !formData.witnessName) {
                  // Prompt for witness name
                  setTimeout(() => {
                    Alert.prompt(
                      'Witness Name',
                      'Please enter the witness name:',
                      (name) => {
                        if (name) {
                          updateFormData('witnessName', name);
                        }
                      }
                    );
                  }, 500);
                }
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
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  section: {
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  formOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderColor: '#DEE2E6',
    borderRadius: 8,
    marginBottom: 12,
    backgroundColor: '#FFF',
  },
  formOptionSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#F0F8FF',
  },
  formOptionContent: {
    flex: 1,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  formDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  formMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  formVersion: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  formDate: {
    fontSize: 12,
    color: '#666',
  },
  errorText: {
    color: '#DC3545',
    fontSize: 14,
    marginTop: 4,
  },
  formContent: {
    maxHeight: 300,
    borderWidth: 1,
    borderColor: '#DEE2E6',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#F8F9FA',
  },
  formText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  fieldContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#DEE2E6',
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#007AFF',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldValue: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  consentItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  consentText: {
    flex: 1,
    marginLeft: 12,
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
  signatureItem: {
    marginBottom: 24,
  },
  signatureLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 12,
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
  signatureDate: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 8,
  },
  witnessNote: {
    fontSize: 14,
    color: '#856404',
    backgroundColor: '#FFF3CD',
    padding: 8,
    borderRadius: 4,
    marginBottom: 12,
  },
  witnessInput: {
    marginBottom: 12,
  },
  witnessInputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  witnessName: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  footer: {
    padding: 20,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#28A745',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 8,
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

export default ConsentFormScreen;