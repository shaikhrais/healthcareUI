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
  ActivityIndicator,
  Chip,
  Switch,
  Divider,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { spacing, colors } from '../../theme/janeTheme';
import NavigationHeader from '../../components/NavigationHeader';
import DatePickerCard from '../../components/DatePickerCard';

export default function InsuranceVerificationScreen({ navigation, route }) {
  const { policyId } = route.params || {};
  
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [activeTab, setActiveTab] = useState('patients');
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  // Verification data
  const [verificationData, setVerificationData] = useState({
    policyId: policyId || '',
    verificationDate: new Date(),
    eligibilityStatus: '',
    coverageEffectiveDate: '',
    coverageEndDate: '',
    deductible: {
      individual: '',
      family: '',
      individualMet: '',
      familyMet: '',
    },
    outOfPocketMax: {
      individual: '',
      family: '',
      individualMet: '',
      familyMet: '',
    },
    copays: {
      primaryCare: '',
      specialist: '',
      urgentCare: '',
      emergency: '',
    },
    coinsurance: {
      inNetwork: '',
      outOfNetwork: '',
    },
    benefits: {
      preventiveCare: false,
      mentalHealth: false,
      prescriptions: false,
      dme: false,
      vision: false,
      dental: false,
    },
    priorAuthRequired: {
      imaging: false,
      procedures: false,
      referrals: false,
      dme: false,
    },
    notes: '',
  });

  const [policy, setPolicy] = useState(null);
  const [patient, setPatient] = useState(null);
  const [verificationHistory, setVerificationHistory] = useState([]);

  useEffect(() => {
    if (policyId) {
      loadPolicyDetails();
      loadVerificationHistory();
    }
  }, [policyId]);

  const loadPolicyDetails = async () => {
    try {
      setLoading(true);
      // Mock policy data - replace with actual API call
      const mockPolicy = {
        _id: policyId,
        policyNumber: 'POL-2023-001',
        insuranceProvider: 'Blue Cross Blue Shield',
        patientName: 'John Smith',
        patientId: 'PAT-001',
        policyType: 'PPO',
        status: 'active',
        memberNumber: 'MEM-67890',
        groupNumber: 'GRP-12345',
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
      setVerificationData(prev => ({
        ...prev,
        policyId: mockPolicy._id,
      }));
    } catch (error) {
      console.error('Error loading policy details:', error);
      Alert.alert('Error', 'Failed to load policy details');
    } finally {
      setLoading(false);
    }
  };

  const loadVerificationHistory = async () => {
    try {
      // Mock verification history - replace with actual API call
      const mockHistory = [
        {
          _id: '1',
          verificationDate: '2023-09-15',
          verifiedBy: 'Staff User',
          eligibilityStatus: 'Active',
          notes: 'All benefits verified successfully',
          deductibleMet: '25%',
        },
        {
          _id: '2',
          verificationDate: '2023-07-20',
          verifiedBy: 'Another Staff',
          eligibilityStatus: 'Active',
          notes: 'Benefits changed - updated copays',
          deductibleMet: '10%',
        },
      ];
      
      setVerificationHistory(mockHistory);
    } catch (error) {
      console.error('Error loading verification history:', error);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleDateChange = (date) => {
    setVerificationData(prev => ({
      ...prev,
      verificationDate: date,
    }));
    setShowDatePicker(false);
  };

  const handleRealTimeVerification = async () => {
    setVerifying(true);
    try {
      // Mock real-time verification API call
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Mock verification response
      const mockVerification = {
        eligibilityStatus: 'Active',
        coverageEffectiveDate: '2023-01-01',
        coverageEndDate: '2024-12-31',
        deductible: {
          individual: '1500',
          family: '3000',
          individualMet: '375',
          familyMet: '750',
        },
        outOfPocketMax: {
          individual: '7000',
          family: '14000',
          individualMet: '875',
          familyMet: '1750',
        },
        copays: {
          primaryCare: '25',
          specialist: '50',
          urgentCare: '75',
          emergency: '200',
        },
        coinsurance: {
          inNetwork: '20',
          outOfNetwork: '40',
        },
        benefits: {
          preventiveCare: true,
          mentalHealth: true,
          prescriptions: true,
          dme: true,
          vision: false,
          dental: false,
        },
        priorAuthRequired: {
          imaging: true,
          procedures: true,
          referrals: false,
          dme: true,
        },
      };

      setVerificationData(prev => ({
        ...prev,
        ...mockVerification,
      }));

      Alert.alert('Success', 'Insurance verification completed successfully!');
    } catch (error) {
      console.error('Error during verification:', error);
      Alert.alert('Error', 'Failed to verify insurance. Please try again.');
    } finally {
      setVerifying(false);
    }
  };

  const handleSaveVerification = async () => {
    try {
      setVerifying(true);
      
      // Validate required fields
      if (!verificationData.eligibilityStatus) {
        Alert.alert('Error', 'Eligibility status is required');
        return;
      }

      // Mock API call to save verification
      const verificationRecord = {
        ...verificationData,
        verificationId: `VER-${Date.now()}`,
        verifiedBy: 'current-user-id',
        verifiedAt: new Date().toISOString(),
      };

      console.log('Saving verification:', verificationRecord);
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      Alert.alert(
        'Success',
        'Insurance verification saved successfully!',
        [
          {
            text: 'View History',
            onPress: () => loadVerificationHistory(),
          },
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error('Error saving verification:', error);
      Alert.alert('Error', 'Failed to save verification. Please try again.');
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading policy details...</Text>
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
        userName="Insurance Verifier"
        userInitials="IV"
        onHelpPress={() => console.log('Help pressed')}
        onProfilePress={() => console.log('Profile pressed')}
        onLogout={() => console.log('Logout pressed')}
      />

      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Insurance Verification</Text>
          <Text style={styles.subtitle}>Verify coverage and benefits</Text>
        </View>

        {/* Policy Information */}
        {patient && policy && (
          <Card style={styles.infoCard}>
            <Card.Content>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Policy Information</Text>
                <Button
                  mode="contained"
                  onPress={handleRealTimeVerification}
                  loading={verifying}
                  disabled={verifying}
                  style={styles.verifyButton}
                  labelStyle={styles.verifyButtonLabel}
                >
                  Real-Time Verify
                </Button>
              </View>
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
                  <Text style={styles.infoLabel}>Member ID:</Text>
                  <Text style={styles.infoValue}>{policy.memberNumber}</Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Verification Details */}
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Verification Details</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Verification Date *</Text>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={styles.dateButtonText}>
                  {format(verificationData.verificationDate, 'MMM d, yyyy')}
                </Text>
                <Ionicons name="calendar" size={20} color={colors.primary} />
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Eligibility Status *</Text>
              <View style={styles.statusOptions}>
                {['Active', 'Inactive', 'Suspended', 'Terminated'].map((status) => (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.statusOption,
                      verificationData.eligibilityStatus === status && styles.statusOptionSelected,
                    ]}
                    onPress={() => setVerificationData(prev => ({ 
                      ...prev, 
                      eligibilityStatus: status 
                    }))}
                  >
                    <Text style={[
                      styles.statusOptionText,
                      verificationData.eligibilityStatus === status && styles.statusOptionTextSelected,
                    ]}>
                      {status}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.formRow}>
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Coverage Start</Text>
                <TextInput
                  mode="outlined"
                  placeholder="YYYY-MM-DD"
                  value={verificationData.coverageEffectiveDate}
                  onChangeText={(value) => setVerificationData(prev => ({ 
                    ...prev, 
                    coverageEffectiveDate: value 
                  }))}
                  style={styles.input}
                />
              </View>
              
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Coverage End</Text>
                <TextInput
                  mode="outlined"
                  placeholder="YYYY-MM-DD"
                  value={verificationData.coverageEndDate}
                  onChangeText={(value) => setVerificationData(prev => ({ 
                    ...prev, 
                    coverageEndDate: value 
                  }))}
                  style={styles.input}
                />
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Deductible Information */}
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Deductible Information</Text>
            
            <View style={styles.formRow}>
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Individual Deductible</Text>
                <TextInput
                  mode="outlined"
                  placeholder="0.00"
                  value={verificationData.deductible.individual}
                  onChangeText={(value) => setVerificationData(prev => ({ 
                    ...prev, 
                    deductible: { ...prev.deductible, individual: value }
                  }))}
                  keyboardType="numeric"
                  style={styles.input}
                  left={<TextInput.Affix text="$" />}
                />
              </View>
              
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Individual Met</Text>
                <TextInput
                  mode="outlined"
                  placeholder="0.00"
                  value={verificationData.deductible.individualMet}
                  onChangeText={(value) => setVerificationData(prev => ({ 
                    ...prev, 
                    deductible: { ...prev.deductible, individualMet: value }
                  }))}
                  keyboardType="numeric"
                  style={styles.input}
                  left={<TextInput.Affix text="$" />}
                />
              </View>
            </View>

            <View style={styles.formRow}>
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Family Deductible</Text>
                <TextInput
                  mode="outlined"
                  placeholder="0.00"
                  value={verificationData.deductible.family}
                  onChangeText={(value) => setVerificationData(prev => ({ 
                    ...prev, 
                    deductible: { ...prev.deductible, family: value }
                  }))}
                  keyboardType="numeric"
                  style={styles.input}
                  left={<TextInput.Affix text="$" />}
                />
              </View>
              
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Family Met</Text>
                <TextInput
                  mode="outlined"
                  placeholder="0.00"
                  value={verificationData.deductible.familyMet}
                  onChangeText={(value) => setVerificationData(prev => ({ 
                    ...prev, 
                    deductible: { ...prev.deductible, familyMet: value }
                  }))}
                  keyboardType="numeric"
                  style={styles.input}
                  left={<TextInput.Affix text="$" />}
                />
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Copay Information */}
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Copay Information</Text>
            
            <View style={styles.formRow}>
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Primary Care</Text>
                <TextInput
                  mode="outlined"
                  placeholder="0.00"
                  value={verificationData.copays.primaryCare}
                  onChangeText={(value) => setVerificationData(prev => ({ 
                    ...prev, 
                    copays: { ...prev.copays, primaryCare: value }
                  }))}
                  keyboardType="numeric"
                  style={styles.input}
                  left={<TextInput.Affix text="$" />}
                />
              </View>
              
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Specialist</Text>
                <TextInput
                  mode="outlined"
                  placeholder="0.00"
                  value={verificationData.copays.specialist}
                  onChangeText={(value) => setVerificationData(prev => ({ 
                    ...prev, 
                    copays: { ...prev.copays, specialist: value }
                  }))}
                  keyboardType="numeric"
                  style={styles.input}
                  left={<TextInput.Affix text="$" />}
                />
              </View>
            </View>

            <View style={styles.formRow}>
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Urgent Care</Text>
                <TextInput
                  mode="outlined"
                  placeholder="0.00"
                  value={verificationData.copays.urgentCare}
                  onChangeText={(value) => setVerificationData(prev => ({ 
                    ...prev, 
                    copays: { ...prev.copays, urgentCare: value }
                  }))}
                  keyboardType="numeric"
                  style={styles.input}
                  left={<TextInput.Affix text="$" />}
                />
              </View>
              
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Emergency</Text>
                <TextInput
                  mode="outlined"
                  placeholder="0.00"
                  value={verificationData.copays.emergency}
                  onChangeText={(value) => setVerificationData(prev => ({ 
                    ...prev, 
                    copays: { ...prev.copays, emergency: value }
                  }))}
                  keyboardType="numeric"
                  style={styles.input}
                  left={<TextInput.Affix text="$" />}
                />
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Benefits Coverage */}
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Benefits Coverage</Text>
            
            {Object.entries(verificationData.benefits).map(([key, value]) => (
              <View key={key} style={styles.switchRow}>
                <Text style={styles.switchLabel}>
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                </Text>
                <Switch
                  value={value}
                  onValueChange={(newValue) => setVerificationData(prev => ({ 
                    ...prev, 
                    benefits: { ...prev.benefits, [key]: newValue }
                  }))}
                  color={colors.primary}
                />
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Prior Authorization Requirements */}
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Prior Authorization Required</Text>
            
            {Object.entries(verificationData.priorAuthRequired).map(([key, value]) => (
              <View key={key} style={styles.switchRow}>
                <Text style={styles.switchLabel}>
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                </Text>
                <Switch
                  value={value}
                  onValueChange={(newValue) => setVerificationData(prev => ({ 
                    ...prev, 
                    priorAuthRequired: { ...prev.priorAuthRequired, [key]: newValue }
                  }))}
                  color={colors.primary}
                />
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Notes */}
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Verification Notes</Text>
            <TextInput
              mode="outlined"
              placeholder="Add any verification notes or special instructions..."
              value={verificationData.notes}
              onChangeText={(value) => setVerificationData(prev => ({ ...prev, notes: value }))}
              multiline
              numberOfLines={4}
              style={styles.input}
            />
          </Card.Content>
        </Card>

        {/* Verification History */}
        {verificationHistory.length > 0 && (
          <Card style={styles.historyCard}>
            <Card.Content>
              <Text style={styles.sectionTitle}>Verification History</Text>
              {verificationHistory.map((verification) => (
                <View key={verification._id} style={styles.historyItem}>
                  <View style={styles.historyHeader}>
                    <Text style={styles.historyDate}>
                      {format(new Date(verification.verificationDate), 'MMM d, yyyy')}
                    </Text>
                    <Chip
                      mode="flat"
                      style={styles.historyStatusChip}
                      textStyle={styles.historyStatusText}
                    >
                      {verification.eligibilityStatus}
                    </Chip>
                  </View>
                  <Text style={styles.historyVerifier}>
                    Verified by: {verification.verifiedBy}
                  </Text>
                  {verification.deductibleMet && (
                    <Text style={styles.historyDeductible}>
                      Deductible met: {verification.deductibleMet}
                    </Text>
                  )}
                  <Text style={styles.historyNotes}>{verification.notes}</Text>
                </View>
              ))}
            </Card.Content>
          </Card>
        )}

        {/* Submit Buttons */}
        <View style={styles.submitSection}>
          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            style={styles.cancelButton}
            disabled={verifying}
          >
            Cancel
          </Button>
          
          <Button
            mode="contained"
            onPress={handleSaveVerification}
            style={styles.submitButton}
            loading={verifying}
            disabled={verifying}
          >
            Save Verification
          </Button>
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>

      {/* Date Picker Modal */}
      {showDatePicker && (
        <DatePickerCard
          selectedDate={verificationData.verificationDate}
          onDateChange={handleDateChange}
          onClose={() => setShowDatePicker(false)}
          title="Select Verification Date"
          subtitle="Choose the verification date"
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  verifyButton: {
    backgroundColor: colors.primary,
  },
  verifyButtonLabel: {
    fontSize: 12,
    color: 'white',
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
  statusOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statusOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: 'white',
  },
  statusOptionSelected: {
    backgroundColor: colors.primary + '20',
    borderColor: colors.primary,
  },
  statusOptionText: {
    fontSize: 14,
    color: '#666',
  },
  statusOptionTextSelected: {
    color: colors.primary,
    fontWeight: '600',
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
  historyCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
  },
  historyItem: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  historyDate: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  historyStatusChip: {
    height: 24,
    backgroundColor: '#e8f5e8',
  },
  historyStatusText: {
    fontSize: 10,
    color: '#4CAF50',
    fontWeight: '600',
  },
  historyVerifier: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  historyDeductible: {
    fontSize: 12,
    color: colors.text,
    fontWeight: '500',
    marginBottom: spacing.xs,
  },
  historyNotes: {
    fontSize: 12,
    color: colors.text,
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