import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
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
  Menu,
  Divider,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { spacing, colors } from '../../theme/janeTheme';
import NavigationHeader from '../../components/NavigationHeader';
import DatePickerCard from '../../components/DatePickerCard';

export default function SOAPNoteScreen({ navigation, route }) {
  const { patientId, appointmentId, noteId } = route.params || {};
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('patients');
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  // SOAP Note Structure
  const [soapNote, setSoapNote] = useState({
    patientId: patientId || '',
    appointmentId: appointmentId || '',
    providerId: '',
    date: new Date(),
    // Subjective
    subjective: {
      chiefComplaint: '',
      historyOfPresentIllness: '',
      reviewOfSystems: {
        constitutional: '',
        cardiovascular: '',
        respiratory: '',
        gastrointestinal: '',
        genitourinary: '',
        musculoskeletal: '',
        integumentary: '',
        neurological: '',
        psychiatric: '',
        endocrine: '',
        hematologic: '',
        allergic: '',
      },
      socialHistory: '',
      familyHistory: '',
      medications: '',
      allergies: '',
    },
    // Objective
    objective: {
      vitalSigns: {
        temperature: '',
        bloodPressure: '',
        heartRate: '',
        respiratoryRate: '',
        oxygenSaturation: '',
        height: '',
        weight: '',
        bmi: '',
        painScale: '',
      },
      physicalExam: {
        generalAppearance: '',
        heent: '',
        neck: '',
        cardiovascular: '',
        respiratory: '',
        abdomen: '',
        extremities: '',
        neurological: '',
        skin: '',
        psychiatric: '',
      },
      labResults: '',
      imaging: '',
      diagnosticTests: '',
    },
    // Assessment
    assessment: {
      primaryDiagnosis: '',
      secondaryDiagnosis: [],
      differentialDiagnosis: [],
      clinicalImpression: '',
      riskFactors: '',
      prognosis: '',
    },
    // Plan
    plan: {
      medications: [],
      procedures: [],
      followUp: '',
      patientEducation: '',
      lifestyle: '',
      monitoring: '',
      referrals: '',
      nextAppointment: '',
    },
    status: 'draft',
    requiresSignature: true,
  });

  const [patient, setPatient] = useState(null);
  const [providers, setProviders] = useState([]);
  const [diagnoses, setDiagnoses] = useState([]);
  const [menuVisible, setMenuVisible] = useState({});

  useEffect(() => {
    loadPatientData();
    loadProviders();
    loadDiagnosisCodes();
    if (noteId) {
      loadExistingNote();
    }
  }, [patientId, noteId]);

  const loadPatientData = async () => {
    if (!patientId) return;
    
    try {
      setLoading(true);
      // Mock patient data - replace with actual API call
      const mockPatient = {
        _id: patientId,
        firstName: 'Sarah',
        lastName: 'Johnson',
        dateOfBirth: '1978-09-22',
        medicalRecordNumber: 'MRN-002456',
        phone: '(555) 987-6543',
        allergies: ['NKDA'],
        currentMedications: [
          { name: 'Atorvastatin 20mg', dosage: 'Once daily at bedtime' },
          { name: 'Amlodipine 5mg', dosage: 'Once daily' },
        ],
      };
      
      setPatient(mockPatient);
      setSoapNote(prev => ({
        ...prev,
        patientId: mockPatient._id,
        subjective: {
          ...prev.subjective,
          allergies: mockPatient.allergies.join(', '),
          medications: mockPatient.currentMedications.map(med => 
            `${med.name} - ${med.dosage}`
          ).join('\n'),
        },
      }));
    } catch (error) {
      console.error('Error loading patient data:', error);
      Alert.alert('Error', 'Failed to load patient data');
    } finally {
      setLoading(false);
    }
  };

  const loadProviders = async () => {
    try {
      // Mock providers data - replace with actual API call
      const mockProviders = [
        { id: '1', name: 'Dr. Michael Chen', specialty: 'Internal Medicine' },
        { id: '2', name: 'Dr. Lisa Rodriguez', specialty: 'Family Medicine' },
        { id: '3', name: 'Dr. James Wilson', specialty: 'Cardiology' },
      ];
      
      setProviders(mockProviders);
    } catch (error) {
      console.error('Error loading providers:', error);
    }
  };

  const loadDiagnosisCodes = async () => {
    try {
      // Mock diagnosis codes - replace with actual API call
      const mockDiagnoses = [
        { code: 'I10', description: 'Essential hypertension' },
        { code: 'E78.5', description: 'Hyperlipidemia' },
        { code: 'Z00.00', description: 'Encounter for general adult medical examination' },
        { code: 'M79.3', description: 'Panniculitis, unspecified' },
        { code: 'K59.00', description: 'Constipation, unspecified' },
      ];
      
      setDiagnoses(mockDiagnoses);
    } catch (error) {
      console.error('Error loading diagnosis codes:', error);
    }
  };

  const loadExistingNote = async () => {
    try {
      setLoading(true);
      // Mock note loading - replace with actual API call
      console.log('Loading SOAP note:', noteId);
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('Error loading note:', error);
      Alert.alert('Error', 'Failed to load SOAP note');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const updateSoapSection = (section, field, value) => {
    setSoapNote(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const updateNestedField = (section, subsection, field, value) => {
    setSoapNote(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [subsection]: {
          ...prev[section][subsection],
          [field]: value,
        },
      },
    }));
  };

  const calculateBMI = () => {
    const weight = parseFloat(soapNote.objective.vitalSigns.weight);
    const height = parseFloat(soapNote.objective.vitalSigns.height);
    
    if (weight && height) {
      const heightInMeters = height * 0.0254; // Convert inches to meters
      const bmi = weight / (heightInMeters * heightInMeters);
      updateNestedField('objective', 'vitalSigns', 'bmi', bmi.toFixed(1));
    }
  };

  const addDiagnosis = (type, diagnosis) => {
    setSoapNote(prev => ({
      ...prev,
      assessment: {
        ...prev.assessment,
        [type]: [...prev.assessment[type], diagnosis],
      },
    }));
  };

  const removeDiagnosis = (type, index) => {
    setSoapNote(prev => ({
      ...prev,
      assessment: {
        ...prev.assessment,
        [type]: prev.assessment[type].filter((_, i) => i !== index),
      },
    }));
  };

  const toggleMenu = (menuName) => {
    setMenuVisible(prev => ({
      ...prev,
      [menuName]: !prev[menuName],
    }));
  };

  const handleSaveDraft = async () => {
    try {
      setSaving(true);
      
      // Validate required fields
      if (!soapNote.patientId) {
        Alert.alert('Error', 'Patient is required');
        return;
      }
      
      if (!soapNote.providerId) {
        Alert.alert('Error', 'Provider is required');
        return;
      }

      // Mock API call to save draft
      const noteRecord = {
        ...soapNote,
        id: noteId || `SOAP-${Date.now()}`,
        status: 'draft',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      console.log('Saving SOAP draft:', noteRecord);
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      Alert.alert('Success', 'SOAP note saved as draft');
    } catch (error) {
      console.error('Error saving draft:', error);
      Alert.alert('Error', 'Failed to save note. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignNote = async () => {
    try {
      setSaving(true);
      
      // Validate required SOAP content
      if (!soapNote.subjective.chiefComplaint.trim()) {
        Alert.alert('Error', 'Chief complaint (Subjective) is required for signing');
        return;
      }
      
      if (!soapNote.objective.vitalSigns.temperature && !soapNote.objective.physicalExam.generalAppearance.trim()) {
        Alert.alert('Error', 'Objective findings (vitals or physical exam) are required for signing');
        return;
      }
      
      if (!soapNote.assessment.primaryDiagnosis.trim()) {
        Alert.alert('Error', 'Primary diagnosis (Assessment) is required for signing');
        return;
      }

      if (!soapNote.plan.followUp.trim()) {
        Alert.alert('Error', 'Plan is required for signing');
        return;
      }

      // Mock API call to sign note
      const signedNote = {
        ...soapNote,
        status: 'signed',
        signedAt: new Date().toISOString(),
        signedBy: 'current-user-id',
      };

      console.log('Signing SOAP note:', signedNote);
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      Alert.alert(
        'Success',
        'SOAP note signed successfully!',
        [
          {
            text: 'View Notes',
            onPress: () => navigation.navigate('UnsignedNotesScreen'),
          },
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error('Error signing note:', error);
      Alert.alert('Error', 'Failed to sign note. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading SOAP note...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Navigation Header */}
      <NavigationHeader
        activeTab={activeTab}
        onTabChange={handleTabChange}
        clinicName="ExpoJane Clinic"
        userName="Provider"
        userInitials="PR"
        onHelpPress={() => console.log('Help pressed')}
        onProfilePress={() => console.log('Profile pressed')}
        onLogout={() => console.log('Logout pressed')}
      />

      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>SOAP Note</Text>
          <Text style={styles.subtitle}>Structured medical documentation</Text>
        </View>

        {/* Patient Information */}
        {patient && (
          <Card style={styles.patientCard}>
            <Card.Content>
              <View style={styles.patientHeader}>
                <View>
                  <Text style={styles.patientName}>
                    {patient.firstName} {patient.lastName}
                  </Text>
                  <Text style={styles.patientMRN}>MRN: {patient.medicalRecordNumber}</Text>
                </View>
                <Text style={styles.patientDOB}>
                  DOB: {format(new Date(patient.dateOfBirth), 'MM/dd/yyyy')}
                </Text>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Note Details */}
        <Card style={styles.noteCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Note Details</Text>
            
            <View style={styles.formRow}>
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Provider *</Text>
                <Menu
                  visible={menuVisible.provider}
                  onDismiss={() => toggleMenu('provider')}
                  anchor={
                    <TouchableOpacity
                      style={styles.selectButton}
                      onPress={() => toggleMenu('provider')}
                    >
                      <Text style={styles.selectButtonText}>
                        {soapNote.providerId ? providers.find(p => p.id === soapNote.providerId)?.name : 'Select Provider'}
                      </Text>
                      <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
                    </TouchableOpacity>
                  }
                >
                  {providers.map(provider => (
                    <Menu.Item
                      key={provider.id}
                      onPress={() => {
                        setSoapNote(prev => ({ ...prev, providerId: provider.id }));
                        toggleMenu('provider');
                      }}
                      title={`${provider.name} - ${provider.specialty}`}
                    />
                  ))}
                </Menu>
              </View>
              
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Date *</Text>
                <TouchableOpacity
                  style={styles.dateButton}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={styles.dateButtonText}>
                    {format(soapNote.date, 'MMM d, yyyy')}
                  </Text>
                  <Ionicons name="calendar" size={20} color={colors.primary} />
                </TouchableOpacity>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* SUBJECTIVE */}
        <Card style={styles.soapCard}>
          <Card.Content>
            <Text style={styles.soapTitle}>S - SUBJECTIVE</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Chief Complaint *</Text>
              <TextInput
                mode="outlined"
                placeholder="Patient's primary concern in their own words..."
                value={soapNote.subjective.chiefComplaint}
                onChangeText={(value) => updateSoapSection('subjective', 'chiefComplaint', value)}
                multiline
                numberOfLines={2}
                style={styles.input}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>History of Present Illness</Text>
              <TextInput
                mode="outlined"
                placeholder="Onset, Location, Duration, Character, Aggravating factors, Relieving factors, Timing, Severity..."
                value={soapNote.subjective.historyOfPresentIllness}
                onChangeText={(value) => updateSoapSection('subjective', 'historyOfPresentIllness', value)}
                multiline
                numberOfLines={5}
                style={styles.input}
              />
            </View>

            <View style={styles.formRow}>
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Social History</Text>
                <TextInput
                  mode="outlined"
                  placeholder="Smoking, alcohol, drugs, occupation, living situation..."
                  value={soapNote.subjective.socialHistory}
                  onChangeText={(value) => updateSoapSection('subjective', 'socialHistory', value)}
                  multiline
                  numberOfLines={3}
                  style={styles.input}
                />
              </View>
              
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Family History</Text>
                <TextInput
                  mode="outlined"
                  placeholder="Significant family medical history..."
                  value={soapNote.subjective.familyHistory}
                  onChangeText={(value) => updateSoapSection('subjective', 'familyHistory', value)}
                  multiline
                  numberOfLines={3}
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.formRow}>
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Current Medications</Text>
                <TextInput
                  mode="outlined"
                  placeholder="List current medications and dosages..."
                  value={soapNote.subjective.medications}
                  onChangeText={(value) => updateSoapSection('subjective', 'medications', value)}
                  multiline
                  numberOfLines={3}
                  style={styles.input}
                />
              </View>
              
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Allergies</Text>
                <TextInput
                  mode="outlined"
                  placeholder="Known allergies or NKDA..."
                  value={soapNote.subjective.allergies}
                  onChangeText={(value) => updateSoapSection('subjective', 'allergies', value)}
                  multiline
                  numberOfLines={3}
                  style={styles.input}
                />
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* OBJECTIVE */}
        <Card style={styles.soapCard}>
          <Card.Content>
            <Text style={styles.soapTitle}>O - OBJECTIVE</Text>
            
            {/* Vital Signs */}
            <Text style={styles.subsectionTitle}>Vital Signs</Text>
            <View style={styles.vitalsGrid}>
              <View style={styles.vitalItem}>
                <Text style={styles.vitalLabel}>Temp (°F)</Text>
                <TextInput
                  mode="outlined"
                  placeholder="98.6"
                  value={soapNote.objective.vitalSigns.temperature}
                  onChangeText={(value) => updateNestedField('objective', 'vitalSigns', 'temperature', value)}
                  keyboardType="numeric"
                  style={styles.vitalInput}
                />
              </View>
              
              <View style={styles.vitalItem}>
                <Text style={styles.vitalLabel}>BP (mmHg)</Text>
                <TextInput
                  mode="outlined"
                  placeholder="120/80"
                  value={soapNote.objective.vitalSigns.bloodPressure}
                  onChangeText={(value) => updateNestedField('objective', 'vitalSigns', 'bloodPressure', value)}
                  style={styles.vitalInput}
                />
              </View>
              
              <View style={styles.vitalItem}>
                <Text style={styles.vitalLabel}>HR (bpm)</Text>
                <TextInput
                  mode="outlined"
                  placeholder="72"
                  value={soapNote.objective.vitalSigns.heartRate}
                  onChangeText={(value) => updateNestedField('objective', 'vitalSigns', 'heartRate', value)}
                  keyboardType="numeric"
                  style={styles.vitalInput}
                />
              </View>
              
              <View style={styles.vitalItem}>
                <Text style={styles.vitalLabel}>RR (/min)</Text>
                <TextInput
                  mode="outlined"
                  placeholder="16"
                  value={soapNote.objective.vitalSigns.respiratoryRate}
                  onChangeText={(value) => updateNestedField('objective', 'vitalSigns', 'respiratoryRate', value)}
                  keyboardType="numeric"
                  style={styles.vitalInput}
                />
              </View>
              
              <View style={styles.vitalItem}>
                <Text style={styles.vitalLabel}>O2 Sat (%)</Text>
                <TextInput
                  mode="outlined"
                  placeholder="98"
                  value={soapNote.objective.vitalSigns.oxygenSaturation}
                  onChangeText={(value) => updateNestedField('objective', 'vitalSigns', 'oxygenSaturation', value)}
                  keyboardType="numeric"
                  style={styles.vitalInput}
                />
              </View>
              
              <View style={styles.vitalItem}>
                <Text style={styles.vitalLabel}>Weight (lbs)</Text>
                <TextInput
                  mode="outlined"
                  placeholder="180"
                  value={soapNote.objective.vitalSigns.weight}
                  onChangeText={(value) => {
                    updateNestedField('objective', 'vitalSigns', 'weight', value);
                    setTimeout(calculateBMI, 100);
                  }}
                  keyboardType="numeric"
                  style={styles.vitalInput}
                />
              </View>
              
              <View style={styles.vitalItem}>
                <Text style={styles.vitalLabel}>Height (in)</Text>
                <TextInput
                  mode="outlined"
                  placeholder="70"
                  value={soapNote.objective.vitalSigns.height}
                  onChangeText={(value) => {
                    updateNestedField('objective', 'vitalSigns', 'height', value);
                    setTimeout(calculateBMI, 100);
                  }}
                  keyboardType="numeric"
                  style={styles.vitalInput}
                />
              </View>
              
              <View style={styles.vitalItem}>
                <Text style={styles.vitalLabel}>Pain (0-10)</Text>
                <TextInput
                  mode="outlined"
                  placeholder="0"
                  value={soapNote.objective.vitalSigns.painScale}
                  onChangeText={(value) => updateNestedField('objective', 'vitalSigns', 'painScale', value)}
                  keyboardType="numeric"
                  style={styles.vitalInput}
                />
              </View>
            </View>

            {soapNote.objective.vitalSigns.bmi && (
              <View style={styles.bmiDisplay}>
                <Text style={styles.bmiLabel}>BMI: {soapNote.objective.vitalSigns.bmi}</Text>
              </View>
            )}

            {/* Physical Examination */}
            <Text style={styles.subsectionTitle}>Physical Examination</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>General Appearance</Text>
              <TextInput
                mode="outlined"
                placeholder="Well-appearing, alert and oriented, in no acute distress..."
                value={soapNote.objective.physicalExam.generalAppearance}
                onChangeText={(value) => updateNestedField('objective', 'physicalExam', 'generalAppearance', value)}
                multiline
                numberOfLines={2}
                style={styles.input}
              />
            </View>

            <View style={styles.formRow}>
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>HEENT</Text>
                <TextInput
                  mode="outlined"
                  placeholder="Normocephalic, atraumatic, PERRL, EOMI..."
                  value={soapNote.objective.physicalExam.heent}
                  onChangeText={(value) => updateNestedField('objective', 'physicalExam', 'heent', value)}
                  multiline
                  numberOfLines={2}
                  style={styles.input}
                />
              </View>
              
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Cardiovascular</Text>
                <TextInput
                  mode="outlined"
                  placeholder="RRR, no murmurs, rubs, or gallops..."
                  value={soapNote.objective.physicalExam.cardiovascular}
                  onChangeText={(value) => updateNestedField('objective', 'physicalExam', 'cardiovascular', value)}
                  multiline
                  numberOfLines={2}
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.formRow}>
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Respiratory</Text>
                <TextInput
                  mode="outlined"
                  placeholder="CTAB, no wheezes, rales, or rhonchi..."
                  value={soapNote.objective.physicalExam.respiratory}
                  onChangeText={(value) => updateNestedField('objective', 'physicalExam', 'respiratory', value)}
                  multiline
                  numberOfLines={2}
                  style={styles.input}
                />
              </View>
              
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Abdomen</Text>
                <TextInput
                  mode="outlined"
                  placeholder="Soft, non-tender, non-distended, +BS..."
                  value={soapNote.objective.physicalExam.abdomen}
                  onChangeText={(value) => updateNestedField('objective', 'physicalExam', 'abdomen', value)}
                  multiline
                  numberOfLines={2}
                  style={styles.input}
                />
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* ASSESSMENT */}
        <Card style={styles.soapCard}>
          <Card.Content>
            <Text style={styles.soapTitle}>A - ASSESSMENT</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Primary Diagnosis *</Text>
              <TextInput
                mode="outlined"
                placeholder="Primary diagnosis with ICD-10 code if applicable..."
                value={soapNote.assessment.primaryDiagnosis}
                onChangeText={(value) => updateSoapSection('assessment', 'primaryDiagnosis', value)}
                style={styles.input}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Clinical Impression</Text>
              <TextInput
                mode="outlined"
                placeholder="Overall clinical assessment and reasoning..."
                value={soapNote.assessment.clinicalImpression}
                onChangeText={(value) => updateSoapSection('assessment', 'clinicalImpression', value)}
                multiline
                numberOfLines={3}
                style={styles.input}
              />
            </View>

            <View style={styles.formRow}>
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Risk Factors</Text>
                <TextInput
                  mode="outlined"
                  placeholder="Identified risk factors..."
                  value={soapNote.assessment.riskFactors}
                  onChangeText={(value) => updateSoapSection('assessment', 'riskFactors', value)}
                  multiline
                  numberOfLines={2}
                  style={styles.input}
                />
              </View>
              
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Prognosis</Text>
                <TextInput
                  mode="outlined"
                  placeholder="Expected outcome..."
                  value={soapNote.assessment.prognosis}
                  onChangeText={(value) => updateSoapSection('assessment', 'prognosis', value)}
                  multiline
                  numberOfLines={2}
                  style={styles.input}
                />
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* PLAN */}
        <Card style={styles.soapCard}>
          <Card.Content>
            <Text style={styles.soapTitle}>P - PLAN</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Follow-up *</Text>
              <TextInput
                mode="outlined"
                placeholder="Follow-up instructions and timeline..."
                value={soapNote.plan.followUp}
                onChangeText={(value) => updateSoapSection('plan', 'followUp', value)}
                multiline
                numberOfLines={3}
                style={styles.input}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Patient Education</Text>
              <TextInput
                mode="outlined"
                placeholder="Education provided to patient..."
                value={soapNote.plan.patientEducation}
                onChangeText={(value) => updateSoapSection('plan', 'patientEducation', value)}
                multiline
                numberOfLines={3}
                style={styles.input}
              />
            </View>

            <View style={styles.formRow}>
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Lifestyle Recommendations</Text>
                <TextInput
                  mode="outlined"
                  placeholder="Diet, exercise, lifestyle modifications..."
                  value={soapNote.plan.lifestyle}
                  onChangeText={(value) => updateSoapSection('plan', 'lifestyle', value)}
                  multiline
                  numberOfLines={2}
                  style={styles.input}
                />
              </View>
              
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Monitoring</Text>
                <TextInput
                  mode="outlined"
                  placeholder="Laboratory tests, imaging, monitoring..."
                  value={soapNote.plan.monitoring}
                  onChangeText={(value) => updateSoapSection('plan', 'monitoring', value)}
                  multiline
                  numberOfLines={2}
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.formRow}>
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Referrals</Text>
                <TextInput
                  mode="outlined"
                  placeholder="Specialist referrals if needed..."
                  value={soapNote.plan.referrals}
                  onChangeText={(value) => updateSoapSection('plan', 'referrals', value)}
                  multiline
                  numberOfLines={2}
                  style={styles.input}
                />
              </View>
              
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Next Appointment</Text>
                <TextInput
                  mode="outlined"
                  placeholder="When to return..."
                  value={soapNote.plan.nextAppointment}
                  onChangeText={(value) => updateSoapSection('plan', 'nextAppointment', value)}
                  multiline
                  numberOfLines={2}
                  style={styles.input}
                />
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Action Buttons */}
        <View style={styles.actionSection}>
          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            style={styles.cancelButton}
            disabled={saving}
          >
            Cancel
          </Button>
          
          <Button
            mode="outlined"
            onPress={handleSaveDraft}
            style={styles.draftButton}
            loading={saving && soapNote.status === 'draft'}
            disabled={saving}
            icon="content-save"
          >
            Save Draft
          </Button>
          
          <Button
            mode="contained"
            onPress={handleSignNote}
            style={styles.signButton}
            loading={saving && soapNote.status === 'signed'}
            disabled={saving || !soapNote.requiresSignature}
            icon="draw"
          >
            Sign Note
          </Button>
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>

      {/* Date Picker Modal */}
      {showDatePicker && (
        <DatePickerCard
          selectedDate={soapNote.date}
          onDateChange={(date) => {
            setSoapNote(prev => ({ ...prev, date }));
            setShowDatePicker(false);
          }}
          onClose={() => setShowDatePicker(false)}
          title="Select Note Date"
          subtitle="Choose the SOAP note date"
        />
      )}
    </KeyboardAvoidingView>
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
  patientCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: '#e8f5e8',
  },
  patientHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  patientName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  patientMRN: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  patientDOB: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  noteCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
  },
  soapCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: '#fafafa',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  soapTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: spacing.md,
    letterSpacing: 1,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginTop: spacing.md,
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
  formRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  formColumn: {
    flex: 1,
  },
  input: {
    backgroundColor: 'white',
    marginBottom: spacing.sm,
  },
  selectButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 4,
    padding: spacing.md,
    minHeight: 56,
  },
  selectButtonText: {
    fontSize: 16,
    color: colors.text,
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
  vitalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  vitalItem: {
    width: '48%',
    marginBottom: spacing.sm,
  },
  vitalLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  vitalInput: {
    backgroundColor: 'white',
    height: 48,
  },
  bmiDisplay: {
    backgroundColor: colors.primary + '20',
    padding: spacing.sm,
    borderRadius: 8,
    marginTop: spacing.sm,
    alignItems: 'center',
  },
  bmiLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
  },
  actionSection: {
    flexDirection: 'row',
    padding: spacing.lg,
    gap: spacing.md,
  },
  cancelButton: {
    flex: 1,
    borderColor: '#666',
  },
  draftButton: {
    flex: 1,
    borderColor: colors.primary,
  },
  signButton: {
    flex: 1,
    backgroundColor: colors.primary,
  },
});