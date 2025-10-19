import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  ScrollView,
  TextInput,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
// Note: For production, you'll need to install react-native-signature-canvas
// npm install react-native-signature-canvas
// For now, we'll create a mock signature component

const SignatureCapture = ({ 
  onSignature, 
  width = 300, 
  height = 200,
  penColor = '#000',
  backgroundColor = '#FFF'
}) => {
  // Mock signature component - replace with actual react-native-signature-canvas
  const [hasSignature, setHasSignature] = useState(false);

  const handleClear = () => {
    setHasSignature(false);
    onSignature?.(null);
  };

  const handleSave = () => {
    // Mock signature data - in real implementation, this would be base64 image
    const mockSignature = {
      base64: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
      timestamp: new Date().toISOString(),
    };
    setHasSignature(true);
    onSignature?.(mockSignature);
  };

  return (
    <View style={[styles.signatureContainer, { width, height }]}>
      <View style={[styles.signaturePad, { backgroundColor }]}>
        {!hasSignature ? (
          <View style={styles.signaturePlaceholder}>
            <Ionicons name="create-outline" size={48} color="#CCC" />
            <Text style={styles.signaturePlaceholderText}>
              Sign here with your finger
            </Text>
          </View>
        ) : (
          <View style={styles.signatureComplete}>
            <Ionicons name="checkmark-circle" size={48} color="#4CAF50" />
            <Text style={styles.signatureCompleteText}>Signature captured</Text>
          </View>
        )}
      </View>
      
      <View style={styles.signatureActions}>
        <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
          <Text style={styles.clearButtonText}>Clear</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.mockSignButton} 
          onPress={handleSave}
        >
          <Text style={styles.mockSignButtonText}>
            {Platform.OS === 'web' ? 'Mock Sign' : 'Capture'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const ConsentFormManager = ({
  patientId,
  visible = false,
  onClose,
  onConsentSigned,
}) => {
  const [consentForms, setConsentForms] = useState([]);
  const [selectedForm, setSelectedForm] = useState(null);
  const [showSignature, setShowSignature] = useState(false);
  const [loading, setLoading] = useState(false);
  const [signature, setSignature] = useState(null);
  const [witnessName, setWitnessName] = useState('');
  const [notes, setNotes] = useState('');

  const defaultConsentForms = [
    {
      id: 'treatment-consent',
      title: 'Treatment Consent Form',
      category: 'medical',
      required: true,
      content: `I, the undersigned, acknowledge that I have been informed of the nature of my condition and the recommended treatment. I understand the potential risks, benefits, and alternatives to the proposed treatment.

I voluntarily consent to the treatment as explained to me by my healthcare provider. I understand that no guarantee has been made regarding the outcome of this treatment.

I have had the opportunity to ask questions, and all my questions have been answered to my satisfaction.`,
      expiresIn: 365, // days
    },
    {
      id: 'privacy-consent',
      title: 'Privacy & Information Sharing Consent',
      category: 'privacy',
      required: true,
      content: `I understand and acknowledge that my personal health information may be collected, used, and disclosed as described in the Privacy Notice provided to me.

I consent to the collection, use, and disclosure of my personal health information for the purposes of:
• Providing healthcare services
• Processing insurance claims
• Quality assurance and improvement
• Legal and regulatory compliance

I understand I may withdraw this consent at any time by providing written notice.`,
      expiresIn: 730, // 2 years
    },
    {
      id: 'photography-consent',
      title: 'Photography & Recording Consent',
      category: 'media',
      required: false,
      content: `I consent to photography, video recording, or other imaging of my treatment for the purposes of:
• Documentation of treatment progress
• Educational purposes (with identity protection)
• Marketing materials (with explicit additional consent)

I understand that I may refuse photography/recording at any time without affecting my care.`,
      expiresIn: 365,
    },
    {
      id: 'telehealth-consent',
      title: 'Telehealth Services Consent',
      category: 'telehealth',
      required: false,
      content: `I acknowledge that I understand the risks and benefits of telehealth services, including:
• Potential technology failures or interruptions
• Privacy considerations with electronic communications
• Limitations of remote examination and diagnosis

I consent to receive healthcare services via telehealth platforms and understand that the same standards of care apply as in-person visits.`,
      expiresIn: 365,
    },
  ];

  useEffect(() => {
    if (visible && patientId) {
      loadConsentForms();
    }
  }, [visible, patientId]);

  const loadConsentForms = async () => {
    setLoading(true);
    try {
      // In real implementation, fetch from API
      // const response = await fetch(`/api/consent-forms/patient/${patientId}`);
      // const result = await response.json();
      
      // For now, use default forms with mock status
      const formsWithStatus = defaultConsentForms.map(form => ({
        ...form,
        signed: Math.random() > 0.5, // Mock signed status
        signedDate: Math.random() > 0.5 ? new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000) : null,
        expiryDate: new Date(Date.now() + form.expiresIn * 24 * 60 * 60 * 1000),
      }));
      
      setConsentForms(formsWithStatus);
    } catch (error) {
      Alert.alert('Error', 'Failed to load consent forms');
    } finally {
      setLoading(false);
    }
  };

  const handleSignForm = (form) => {
    setSelectedForm(form);
    setSignature(null);
    setWitnessName('');
    setNotes('');
    setShowSignature(true);
  };

  const handleSignatureComplete = (signatureData) => {
    setSignature(signatureData);
  };

  const saveSignedConsent = async () => {
    if (!signature) {
      Alert.alert('Error', 'Please provide your signature');
      return;
    }

    if (!witnessName.trim()) {
      Alert.alert('Error', 'Witness name is required');
      return;
    }

    setLoading(true);
    try {
      // In real implementation, save to API
      const consentData = {
        formId: selectedForm.id,
        patientId,
        signature: signature.base64,
        witnessName: witnessName.trim(),
        notes: notes.trim(),
        signedDate: new Date(),
        expiryDate: new Date(Date.now() + selectedForm.expiresIn * 24 * 60 * 60 * 1000),
      };

      // Mock API call
      // await fetch('/api/consent-forms/sign', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(consentData),
      // });

      // Update local state
      setConsentForms(prevForms =>
        prevForms.map(form =>
          form.id === selectedForm.id
            ? { ...form, signed: true, signedDate: new Date(), ...consentData }
            : form
        )
      );

      setShowSignature(false);
      onConsentSigned?.(selectedForm, consentData);
      Alert.alert('Success', 'Consent form signed successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to save signed consent');
    } finally {
      setLoading(false);
    }
  };

  const getFormStatusColor = (form) => {
    if (!form.signed) return form.required ? '#F44336' : '#FF9800';
    
    const daysUntilExpiry = Math.floor((new Date(form.expiryDate) - new Date()) / (24 * 60 * 60 * 1000));
    if (daysUntilExpiry < 30) return '#FF9800'; // Expiring soon
    return '#4CAF50'; // Valid
  };

  const getFormStatusText = (form) => {
    if (!form.signed) return form.required ? 'Required - Not Signed' : 'Optional - Not Signed';
    
    const daysUntilExpiry = Math.floor((new Date(form.expiryDate) - new Date()) / (24 * 60 * 60 * 1000));
    if (daysUntilExpiry < 0) return 'Expired';
    if (daysUntilExpiry < 30) return `Expires in ${daysUntilExpiry} days`;
    return 'Valid';
  };

  const renderConsentForm = (form) => (
    <View key={form.id} style={[styles.formCard, { borderLeftColor: getFormStatusColor(form) }]}>
      <View style={styles.formHeader}>
        <View style={styles.formTitleSection}>
          <Text style={styles.formTitle}>{form.title}</Text>
          <View style={styles.formMeta}>
            <Text style={[styles.formStatus, { color: getFormStatusColor(form) }]}>
              {getFormStatusText(form)}
            </Text>
            {form.signed && (
              <Text style={styles.formSignedDate}>
                Signed: {new Date(form.signedDate).toLocaleDateString()}
              </Text>
            )}
          </View>
        </View>
        
        <View style={styles.formActions}>
          {form.signed ? (
            <View style={styles.signedBadge}>
              <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
              <Text style={styles.signedBadgeText}>Signed</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.signButton, form.required && styles.signButtonRequired]}
              onPress={() => handleSignForm(form)}
            >
              <Text style={[styles.signButtonText, form.required && styles.signButtonTextRequired]}>
                {form.required ? 'Sign Required' : 'Sign'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <Text style={styles.formPreview} numberOfLines={3}>
        {form.content}
      </Text>
    </View>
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
            <Text style={styles.title}>Patient Consent Forms</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2196F3" />
                <Text style={styles.loadingText}>Loading consent forms...</Text>
              </View>
            ) : (
              <>
                {/* Summary */}
                <View style={styles.summary}>
                  <View style={styles.summaryItem}>
                    <Text style={styles.summaryNumber}>
                      {consentForms.filter(f => f.signed).length}
                    </Text>
                    <Text style={styles.summaryLabel}>Signed</Text>
                  </View>
                  <View style={styles.summaryItem}>
                    <Text style={[styles.summaryNumber, { color: '#F44336' }]}>
                      {consentForms.filter(f => f.required && !f.signed).length}
                    </Text>
                    <Text style={styles.summaryLabel}>Required</Text>
                  </View>
                  <View style={styles.summaryItem}>
                    <Text style={[styles.summaryNumber, { color: '#FF9800' }]}>
                      {consentForms.filter(f => {
                        if (!f.signed) return false;
                        const daysUntilExpiry = Math.floor((new Date(f.expiryDate) - new Date()) / (24 * 60 * 60 * 1000));
                        return daysUntilExpiry < 30;
                      }).length}
                    </Text>
                    <Text style={styles.summaryLabel}>Expiring</Text>
                  </View>
                </View>

                {/* Forms List */}
                <View style={styles.formsList}>
                  {consentForms.map(renderConsentForm)}
                </View>
              </>
            )}
          </ScrollView>
        </View>
      </View>

      {/* Signature Modal */}
      {showSignature && selectedForm && (
        <Modal
          visible={showSignature}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowSignature(false)}
        >
          <View style={styles.overlay}>
            <View style={styles.signatureModal}>
              <View style={styles.header}>
                <Text style={styles.title}>Sign Consent Form</Text>
                <TouchableOpacity 
                  onPress={() => setShowSignature(false)} 
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.signatureContent}>
                <Text style={styles.consentTitle}>{selectedForm.title}</Text>
                
                <View style={styles.consentContentBox}>
                  <ScrollView style={styles.consentScrollView}>
                    <Text style={styles.consentText}>{selectedForm.content}</Text>
                  </ScrollView>
                </View>

                <View style={styles.signatureSection}>
                  <Text style={styles.sectionLabel}>Patient Signature *</Text>
                  <SignatureCapture
                    onSignature={handleSignatureComplete}
                    width={280}
                    height={120}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Witness Name *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="Enter witness name..."
                    value={witnessName}
                    onChangeText={setWitnessName}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Additional Notes</Text>
                  <TextInput
                    style={[styles.formInput, { height: 80 }]}
                    placeholder="Any additional notes..."
                    value={notes}
                    onChangeText={setNotes}
                    multiline
                  />
                </View>
              </ScrollView>

              <View style={styles.signatureActions}>
                <TouchableOpacity 
                  style={styles.cancelButton}
                  onPress={() => setShowSignature(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.saveSignatureButton}
                  onPress={saveSignedConsent}
                  disabled={loading || !signature}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <Text style={styles.saveSignatureButtonText}>
                      Complete Signature
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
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
    height: '85%',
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
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: '#F8F9FA',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  formsList: {
    padding: 16,
  },
  formCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    borderLeftWidth: 4,
    marginBottom: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  formTitleSection: {
    flex: 1,
    marginRight: 16,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  formMeta: {
    flexDirection: 'column',
  },
  formStatus: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  formSignedDate: {
    fontSize: 12,
    color: '#666',
  },
  formActions: {
    alignItems: 'flex-end',
  },
  signedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#E8F5E8',
    borderRadius: 12,
  },
  signedBadgeText: {
    fontSize: 12,
    color: '#4CAF50',
    marginLeft: 4,
    fontWeight: '600',
  },
  signButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#2196F3',
    borderRadius: 8,
  },
  signButtonRequired: {
    backgroundColor: '#F44336',
  },
  signButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  signButtonTextRequired: {
    color: 'white',
  },
  formPreview: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },

  // Signature Modal Styles
  signatureModal: {
    width: '95%',
    height: '90%',
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
  },
  signatureContent: {
    flex: 1,
    padding: 20,
  },
  consentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  consentContentBox: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
    maxHeight: 200,
  },
  consentScrollView: {
    flex: 1,
  },
  consentText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#333',
  },
  signatureSection: {
    marginBottom: 20,
    alignItems: 'center',
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  formInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
  },
  signatureActions: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  cancelButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#666',
    borderRadius: 8,
    marginRight: 12,
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
  },
  saveSignatureButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    alignItems: 'center',
  },
  saveSignatureButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },

  // Signature Capture Styles
  signatureContainer: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  signaturePad: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  signaturePlaceholder: {
    alignItems: 'center',
  },
  signaturePlaceholderText: {
    fontSize: 16,
    color: '#999',
    marginTop: 8,
  },
  signatureComplete: {
    alignItems: 'center',
  },
  signatureCompleteText: {
    fontSize: 16,
    color: '#4CAF50',
    marginTop: 8,
    fontWeight: '600',
  },
  signatureActions: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    padding: 8,
  },
  clearButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#FF9800',
    marginRight: 8,
  },
  clearButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  mockSignButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#4CAF50',
  },
  mockSignButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default ConsentFormManager;