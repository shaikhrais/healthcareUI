import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import {
  Text,
  Card,
  TextInput,
  Button,
  Chip,
  ActivityIndicator,
  RadioButton,
  Switch,
  Divider,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { spacing, colors } from '../../theme/janeTheme';
import NavigationHeader from '../../components/NavigationHeader';
import DatePickerCard from '../../components/DatePickerCard';

export default function CreateClaimScreen({ navigation, route }) {
  const { policyId } = route.params || {};
  
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('patients');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerField, setDatePickerField] = useState('');
  
  // Claim form data
  const [claimData, setClaimData] = useState({
    policyId: policyId || '',
    patientId: '',
    providerId: '',
    claimType: 'medical',
    serviceDate: new Date(),
    diagnosisCodes: [''],
    procedureCodes: [''],
    totalAmount: '',
    allowedAmount: '',
    patientResponsibility: '',
    notes: '',
    attachments: [],
    urgencyLevel: 'normal',
    priorAuthRequired: false,
    priorAuthNumber: '',
    referralRequired: false,
    referralNumber: '',
  });

  const [patient, setPatient] = useState(null);
  const [policy, setPolicy] = useState(null);
  const [provider, setProvider] = useState(null);

  const claimTypes = [
    { key: 'medical', label: 'Medical Services', icon: 'medical' },
    { key: 'dental', label: 'Dental Services', icon: 'happy' },
    { key: 'vision', label: 'Vision Services', icon: 'eye' },
    { key: 'pharmacy', label: 'Prescription', icon: 'flask' },
    { key: 'dme', label: 'Durable Medical Equipment', icon: 'hardware-chip' },
  ];

  const urgencyLevels = [
    { key: 'normal', label: 'Normal', color: colors.primary },
    { key: 'urgent', label: 'Urgent', color: '#FF9800' },
    { key: 'emergency', label: 'Emergency', color: '#F44336' },
  ];

  useEffect(() => {
    if (policyId) {
      loadPolicyDetails();
    }
  }, [policyId]);

  const loadPolicyDetails = async () => {
    setLoading(true);
    try {
      // Mock policy data - replace with actual API call
      const mockPolicy = {
        _id: policyId,
        policyNumber: 'POL-2023-001',
        insuranceProvider: 'Blue Cross Blue Shield',
        patientName: 'John Smith',
        patientId: 'PAT-001',
        policyType: 'PPO',
        status: 'active',
        copay: 25,
        deductible: 1500,
        coveragePercentage: 80,
      };
      
      const mockPatient = {
        _id: 'PAT-001',
        firstName: 'John',
        lastName: 'Smith',
        dateOfBirth: '1985-03-15',
        phone: '(555) 123-4567',
        email: 'john.smith@email.com',
      };

      setPolicy(mockPolicy);
      setPatient(mockPatient);
      setClaimData(prev => ({
        ...prev,
        patientId: mockPolicy.patientId,
      }));
    } catch (error) {
      console.error('Error loading policy details:', error);
      Alert.alert('Error', 'Failed to load policy details');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleDateChange = (date) => {
    setClaimData(prev => ({
      ...prev,
      [datePickerField]: date,
    }));
    setShowDatePicker(false);
  };

  const openDatePicker = (field) => {
    setDatePickerField(field);
    setShowDatePicker(true);
  };

  const addDiagnosisCode = () => {
    setClaimData(prev => ({
      ...prev,
      diagnosisCodes: [...prev.diagnosisCodes, ''],
    }));
  };

  const updateDiagnosisCode = (index, value) => {
    setClaimData(prev => ({
      ...prev,
      diagnosisCodes: prev.diagnosisCodes.map((code, i) => 
        i === index ? value : code
      ),
    }));
  };

  const removeDiagnosisCode = (index) => {
    if (claimData.diagnosisCodes.length > 1) {
      setClaimData(prev => ({
        ...prev,
        diagnosisCodes: prev.diagnosisCodes.filter((_, i) => i !== index),
      }));
    }
  };

  const addProcedureCode = () => {
    setClaimData(prev => ({
      ...prev,
      procedureCodes: [...prev.procedureCodes, ''],
    }));
  };

  const updateProcedureCode = (index, value) => {
    setClaimData(prev => ({
      ...prev,
      procedureCodes: prev.procedureCodes.map((code, i) => 
        i === index ? value : code
      ),
    }));
  };

  const removeProcedureCode = (index) => {
    if (claimData.procedureCodes.length > 1) {
      setClaimData(prev => ({
        ...prev,
        procedureCodes: prev.procedureCodes.filter((_, i) => i !== index),
      }));
    }
  };

  const validateClaim = () => {
    const errors = [];
    
    if (!claimData.patientId) errors.push('Patient is required');
    if (!claimData.providerId) errors.push('Provider is required');
    if (!claimData.totalAmount || parseFloat(claimData.totalAmount) <= 0) {
      errors.push('Valid total amount is required');
    }
    if (claimData.diagnosisCodes.some(code => !code.trim())) {
      errors.push('All diagnosis codes must be filled');
    }
    if (claimData.procedureCodes.some(code => !code.trim())) {
      errors.push('All procedure codes must be filled');
    }
    if (claimData.priorAuthRequired && !claimData.priorAuthNumber) {
      errors.push('Prior authorization number is required');
    }
    if (claimData.referralRequired && !claimData.referralNumber) {
      errors.push('Referral number is required');
    }

    return errors;
  };

  const handleSubmitClaim = async () => {
    const validationErrors = validateClaim();
    
    if (validationErrors.length > 0) {
      Alert.alert('Validation Error', validationErrors.join('\n'));
      return;
    }

    setSubmitting(true);
    try {
      // Mock API call - replace with actual submission
      const claimSubmission = {
        ...claimData,
        claimNumber: `CLM-${Date.now()}`,
        submissionDate: new Date().toISOString(),
        status: 'submitted',
        submittedBy: 'current-user-id',
      };

      console.log('Submitting claim:', claimSubmission);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      Alert.alert(
        'Success',
        `Claim ${claimSubmission.claimNumber} submitted successfully!`,
        [
          {
            text: 'View Claims',
            onPress: () => navigation.navigate('ClaimsTracking'),
          },
          {
            text: 'Create Another',
            onPress: () => {
              // Reset form
              setClaimData({
                policyId: policyId || '',
                patientId: '',
                providerId: '',
                claimType: 'medical',
                serviceDate: new Date(),
                diagnosisCodes: [''],
                procedureCodes: [''],
                totalAmount: '',
                allowedAmount: '',
                patientResponsibility: '',
                notes: '',
                attachments: [],
                urgencyLevel: 'normal',
                priorAuthRequired: false,
                priorAuthNumber: '',
                referralRequired: false,
                referralNumber: '',
              });
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error submitting claim:', error);
      Alert.alert('Error', 'Failed to submit claim. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading claim form...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Navigation Header */}
      <NavigationHeader
        activeTab={activeTab}
        onTabChange={handleTabChange}
        clinicName="ExpoJane Clinic"
        userName="Claims Manager"
        userInitials="CM"
        onHelpPress={() => console.log('Help pressed')}
        onProfilePress={() => console.log('Profile pressed')}
        onLogout={() => console.log('Logout pressed')}
      />

      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Create Insurance Claim</Text>
          <Text style={styles.subtitle}>Submit a new claim for processing</Text>
        </View>

        {/* Patient & Policy Information */}
        {patient && policy && (
          <Card style={styles.infoCard}>
            <Card.Content>
              <Text style={styles.sectionTitle}>Patient & Policy Information</Text>
              <View style={styles.infoGrid}>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Patient:</Text>
                  <Text style={styles.infoValue}>{patient.firstName} {patient.lastName}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Policy:</Text>
                  <Text style={styles.infoValue}>{policy.policyNumber}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Provider:</Text>
                  <Text style={styles.infoValue}>{policy.insuranceProvider}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Coverage:</Text>
                  <Text style={styles.infoValue}>{policy.coveragePercentage}%</Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Claim Type */}
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Claim Type</Text>
            <View style={styles.claimTypeGrid}>
              {claimTypes.map((type) => (
                <TouchableOpacity
                  key={type.key}
                  style={[
                    styles.claimTypeOption,
                    claimData.claimType === type.key && styles.claimTypeOptionSelected,
                  ]}
                  onPress={() => setClaimData(prev => ({ ...prev, claimType: type.key }))}
                >
                  <Ionicons 
                    name={type.icon} 
                    size={24} 
                    color={claimData.claimType === type.key ? colors.primary : '#666'} 
                  />
                  <Text style={[
                    styles.claimTypeLabel,
                    claimData.claimType === type.key && styles.claimTypeLabelSelected,
                  ]}>
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Card.Content>
        </Card>

        {/* Service Information */}
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Service Information</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Service Date *</Text>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => openDatePicker('serviceDate')}
              >
                <Text style={styles.dateButtonText}>
                  {format(claimData.serviceDate, 'MMM d, yyyy')}
                </Text>
                <Ionicons name="calendar" size={20} color={colors.primary} />
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Provider *</Text>
              <TextInput
                mode="outlined"
                placeholder="Select or enter provider"
                value={claimData.providerId}
                onChangeText={(value) => setClaimData(prev => ({ ...prev, providerId: value }))}
                style={styles.input}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Urgency Level</Text>
              <RadioButton.Group
                onValueChange={(value) => setClaimData(prev => ({ ...prev, urgencyLevel: value }))}
                value={claimData.urgencyLevel}
              >
                <View style={styles.radioGroup}>
                  {urgencyLevels.map((level) => (
                    <View key={level.key} style={styles.radioItem}>
                      <RadioButton value={level.key} color={level.color} />
                      <Text style={styles.radioLabel}>{level.label}</Text>
                    </View>
                  ))}
                </View>
              </RadioButton.Group>
            </View>
          </Card.Content>
        </Card>

        {/* Diagnosis Codes */}
        <Card style={styles.formCard}>
          <Card.Content>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Diagnosis Codes (ICD-10)</Text>
              <Button
                mode="outlined"
                onPress={addDiagnosisCode}
                style={styles.addButton}
                labelStyle={styles.addButtonLabel}
              >
                Add Code
              </Button>
            </View>
            
            {claimData.diagnosisCodes.map((code, index) => (
              <View key={index} style={styles.codeRow}>
                <TextInput
                  mode="outlined"
                  placeholder="Enter ICD-10 code (e.g., Z00.00)"
                  value={code}
                  onChangeText={(value) => updateDiagnosisCode(index, value)}
                  style={styles.codeInput}
                />
                {claimData.diagnosisCodes.length > 1 && (
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => removeDiagnosisCode(index)}
                  >
                    <Ionicons name="close-circle" size={24} color="#F44336" />
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Procedure Codes */}
        <Card style={styles.formCard}>
          <Card.Content>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Procedure Codes (CPT)</Text>
              <Button
                mode="outlined"
                onPress={addProcedureCode}
                style={styles.addButton}
                labelStyle={styles.addButtonLabel}
              >
                Add Code
              </Button>
            </View>
            
            {claimData.procedureCodes.map((code, index) => (
              <View key={index} style={styles.codeRow}>
                <TextInput
                  mode="outlined"
                  placeholder="Enter CPT code (e.g., 99213)"
                  value={code}
                  onChangeText={(value) => updateProcedureCode(index, value)}
                  style={styles.codeInput}
                />
                {claimData.procedureCodes.length > 1 && (
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => removeProcedureCode(index)}
                  >
                    <Ionicons name="close-circle" size={24} color="#F44336" />
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Financial Information */}
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Financial Information</Text>
            
            <View style={styles.formRow}>
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Total Amount *</Text>
                <TextInput
                  mode="outlined"
                  placeholder="0.00"
                  value={claimData.totalAmount}
                  onChangeText={(value) => setClaimData(prev => ({ ...prev, totalAmount: value }))}
                  keyboardType="numeric"
                  style={styles.input}
                  left={<TextInput.Affix text="$" />}
                />
              </View>
              
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Allowed Amount</Text>
                <TextInput
                  mode="outlined"
                  placeholder="0.00"
                  value={claimData.allowedAmount}
                  onChangeText={(value) => setClaimData(prev => ({ ...prev, allowedAmount: value }))}
                  keyboardType="numeric"
                  style={styles.input}
                  left={<TextInput.Affix text="$" />}
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Patient Responsibility</Text>
              <TextInput
                mode="outlined"
                placeholder="0.00"
                value={claimData.patientResponsibility}
                onChangeText={(value) => setClaimData(prev => ({ ...prev, patientResponsibility: value }))}
                keyboardType="numeric"
                style={styles.input}
                left={<TextInput.Affix text="$" />}
              />
            </View>
          </Card.Content>
        </Card>

        {/* Authorization & Referrals */}
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Authorization & Referrals</Text>
            
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Prior Authorization Required</Text>
              <Switch
                value={claimData.priorAuthRequired}
                onValueChange={(value) => setClaimData(prev => ({ 
                  ...prev, 
                  priorAuthRequired: value,
                  priorAuthNumber: value ? prev.priorAuthNumber : '',
                }))}
                color={colors.primary}
              />
            </View>
            
            {claimData.priorAuthRequired && (
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Prior Authorization Number *</Text>
                <TextInput
                  mode="outlined"
                  placeholder="Enter authorization number"
                  value={claimData.priorAuthNumber}
                  onChangeText={(value) => setClaimData(prev => ({ ...prev, priorAuthNumber: value }))}
                  style={styles.input}
                />
              </View>
            )}

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Referral Required</Text>
              <Switch
                value={claimData.referralRequired}
                onValueChange={(value) => setClaimData(prev => ({ 
                  ...prev, 
                  referralRequired: value,
                  referralNumber: value ? prev.referralNumber : '',
                }))}
                color={colors.primary}
              />
            </View>
            
            {claimData.referralRequired && (
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Referral Number *</Text>
                <TextInput
                  mode="outlined"
                  placeholder="Enter referral number"
                  value={claimData.referralNumber}
                  onChangeText={(value) => setClaimData(prev => ({ ...prev, referralNumber: value }))}
                  style={styles.input}
                />
              </View>
            )}
          </Card.Content>
        </Card>

        {/* Notes */}
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Additional Notes</Text>
            <TextInput
              mode="outlined"
              placeholder="Add any additional notes or comments..."
              value={claimData.notes}
              onChangeText={(value) => setClaimData(prev => ({ ...prev, notes: value }))}
              multiline
              numberOfLines={4}
              style={styles.input}
            />
          </Card.Content>
        </Card>

        {/* Submit Buttons */}
        <View style={styles.submitSection}>
          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            style={styles.cancelButton}
            disabled={submitting}
          >
            Cancel
          </Button>
          
          <Button
            mode="contained"
            onPress={handleSubmitClaim}
            style={styles.submitButton}
            loading={submitting}
            disabled={submitting}
          >
            Submit Claim
          </Button>
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>

      {/* Date Picker Modal */}
      {showDatePicker && (
        <DatePickerCard
          selectedDate={claimData[datePickerField]}
          onDateChange={handleDateChange}
          onClose={() => setShowDatePicker(false)}
          title="Select Date"
          subtitle="Choose the service date"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: 16,
    color: '#666',
  },
  content: {
    flex: 1,
  },
  header: {
    padding: spacing.lg,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  infoCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  infoItem: {
    width: '50%',
    marginBottom: spacing.sm,
  },
  infoLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '600',
  },
  formCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
  },
  claimTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  claimTypeOption: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  claimTypeOptionSelected: {
    backgroundColor: colors.primary + '10',
    borderColor: colors.primary,
  },
  claimTypeLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  claimTypeLabelSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
  formGroup: {
    marginBottom: spacing.md,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: 'white',
  },
  dateButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 4,
    padding: spacing.md,
  },
  dateButtonText: {
    fontSize: 16,
    color: colors.text,
  },
  radioGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.lg,
    marginBottom: spacing.xs,
  },
  radioLabel: {
    fontSize: 14,
    color: colors.text,
    marginLeft: spacing.xs,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  addButton: {
    borderColor: colors.primary,
  },
  addButtonLabel: {
    color: colors.primary,
    fontSize: 12,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  codeInput: {
    flex: 1,
    backgroundColor: 'white',
  },
  removeButton: {
    marginLeft: spacing.sm,
    padding: spacing.xs,
  },
  formRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  formColumn: {
    flex: 1,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    paddingVertical: spacing.xs,
  },
  switchLabel: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  submitSection: {
    flexDirection: 'row',
    padding: spacing.lg,
    gap: spacing.md,
  },
  cancelButton: {
    flex: 1,
    borderColor: '#666',
  },
  submitButton: {
    flex: 2,
    backgroundColor: colors.primary,
  },
});