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
  Switch,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { spacing, colors } from '../../theme/janeTheme';
import NavigationHeader from '../../components/NavigationHeader';
import DatePickerCard from '../../components/DatePickerCard';

export default function ClinicalNoteEditorScreen({ navigation, route }) {
  const { patientId, appointmentId, noteId, noteType = 'progress' } = route.params || {};
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('patients');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  
  // Note data
  const [noteData, setNoteData] = useState({
    type: noteType,
    date: new Date(),
    time: new Date(),
    patientId: patientId || '',
    appointmentId: appointmentId || '',
    providerId: '',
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
    physicalExam: {
      vitalSigns: {
        temperature: '',
        bloodPressure: '',
        heartRate: '',
        respiratoryRate: '',
        oxygenSaturation: '',
        height: '',
        weight: '',
        bmi: '',
      },
      generalAppearance: '',
      head: '',
      eyes: '',
      ears: '',
      nose: '',
      throat: '',
      neck: '',
      cardiovascular: '',
      respiratory: '',
      abdomen: '',
      extremities: '',
      neurological: '',
      skin: '',
    },
    assessment: '',
    plan: '',
    medications: [],
    allergies: [],
    diagnosis: [],
    procedures: [],
    followUp: '',
    instructions: '',
    status: 'draft',
    requiresSignature: true,
  });

  const [patient, setPatient] = useState(null);
  const [providers, setProviders] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [menuVisible, setMenuVisible] = useState({});

  useEffect(() => {
    loadPatientData();
    loadProviders();
    loadTemplates();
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
        firstName: 'John',
        lastName: 'Smith',
        dateOfBirth: '1985-03-15',
        medicalRecordNumber: 'MRN-001234',
        phone: '(555) 123-4567',
        allergies: ['Penicillin', 'Shellfish'],
        currentMedications: [
          { name: 'Lisinopril 10mg', dosage: 'Once daily' },
          { name: 'Metformin 500mg', dosage: 'Twice daily' },
        ],
      };
      
      setPatient(mockPatient);
      setNoteData(prev => ({
        ...prev,
        patientId: mockPatient._id,
        allergies: mockPatient.allergies,
        medications: mockPatient.currentMedications,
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
        { id: '1', name: 'Dr. Sarah Johnson', specialty: 'Internal Medicine' },
        { id: '2', name: 'Dr. Michael Brown', specialty: 'Family Medicine' },
        { id: '3', name: 'Dr. Emily Davis', specialty: 'Cardiology' },
      ];
      
      setProviders(mockProviders);
    } catch (error) {
      console.error('Error loading providers:', error);
    }
  };

  const loadTemplates = async () => {
    try {
      // Mock templates data - replace with actual API call
      const mockTemplates = [
        { id: '1', name: 'Annual Physical', type: 'progress' },
        { id: '2', name: 'Follow-up Visit', type: 'progress' },
        { id: '3', name: 'Consultation', type: 'consultation' },
        { id: '4', name: 'Procedure Note', type: 'procedure' },
      ];
      
      setTemplates(mockTemplates);
    } catch (error) {
      console.error('Error loading templates:', error);
    }
  };

  const loadExistingNote = async () => {
    try {
      setLoading(true);
      // Mock note loading - replace with actual API call
      console.log('Loading note:', noteId);
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('Error loading note:', error);
      Alert.alert('Error', 'Failed to load note');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const updateNoteData = (field, value) => {
    setNoteData(prev => ({ ...prev, [field]: value }));
  };

  const updateNestedData = (section, field, value) => {
    setNoteData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const calculateBMI = () => {
    const weight = parseFloat(noteData.physicalExam.vitalSigns.weight);
    const height = parseFloat(noteData.physicalExam.vitalSigns.height);
    
    if (weight && height) {
      const heightInMeters = height * 0.0254; // Convert inches to meters
      const bmi = weight / (heightInMeters * heightInMeters);
      updateNestedData('physicalExam', 'vitalSigns', {
        ...noteData.physicalExam.vitalSigns,
        bmi: bmi.toFixed(1),
      });
    }
  };

  const toggleMenu = (menuName) => {
    setMenuVisible(prev => ({
      ...prev,
      [menuName]: !prev[menuName],
    }));
  };

  const handleApplyTemplate = (template) => {
    Alert.alert(
      'Apply Template',
      `Apply "${template.name}" template? This will overwrite current content.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Apply',
          onPress: () => {
            // Mock template application - replace with actual template data
            const templateData = {
              chiefComplaint: 'Annual wellness visit',
              historyOfPresentIllness: 'Patient presents for routine annual physical examination.',
              assessment: 'Healthy adult for age',
              plan: '1. Continue current medications\n2. Routine lab work\n3. Follow up in 1 year',
            };
            
            setNoteData(prev => ({ ...prev, ...templateData }));
            Alert.alert('Success', 'Template applied successfully');
          },
        },
      ]
    );
  };

  const handleSaveDraft = async () => {
    try {
      setSaving(true);
      
      // Validate required fields
      if (!noteData.patientId) {
        Alert.alert('Error', 'Patient is required');
        return;
      }
      
      if (!noteData.providerId) {
        Alert.alert('Error', 'Provider is required');
        return;
      }

      // Mock API call to save draft
      const noteRecord = {
        ...noteData,
        id: noteId || `NOTE-${Date.now()}`,
        status: 'draft',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      console.log('Saving draft:', noteRecord);
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      Alert.alert('Success', 'Note saved as draft');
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
      
      // Validate required content
      if (!noteData.chiefComplaint.trim()) {
        Alert.alert('Error', 'Chief complaint is required for signing');
        return;
      }
      
      if (!noteData.assessment.trim()) {
        Alert.alert('Error', 'Assessment is required for signing');
        return;
      }

      if (!noteData.plan.trim()) {
        Alert.alert('Error', 'Plan is required for signing');
        return;
      }

      // Mock API call to sign note
      const signedNote = {
        ...noteData,
        status: 'signed',
        signedAt: new Date().toISOString(),
        signedBy: 'current-user-id',
      };

      console.log('Signing note:', signedNote);
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      Alert.alert(
        'Success',
        'Note signed successfully!',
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
        <Text style={styles.loadingText}>Loading note...</Text>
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
          <Text style={styles.title}>Clinical Note Editor</Text>
          <Text style={styles.subtitle}>
            {noteId ? 'Edit existing note' : 'Create new clinical note'}
          </Text>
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
                <Text style={styles.formLabel}>Note Type</Text>
                <Menu
                  visible={menuVisible.noteType}
                  onDismiss={() => toggleMenu('noteType')}
                  anchor={
                    <TouchableOpacity
                      style={styles.selectButton}
                      onPress={() => toggleMenu('noteType')}
                    >
                      <Text style={styles.selectButtonText}>{noteData.type}</Text>
                      <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
                    </TouchableOpacity>
                  }
                >
                  {['progress', 'consultation', 'procedure', 'discharge'].map(type => (
                    <Menu.Item
                      key={type}
                      onPress={() => {
                        updateNoteData('type', type);
                        toggleMenu('noteType');
                      }}
                      title={type}
                    />
                  ))}
                </Menu>
              </View>
              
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
                        {noteData.providerId ? providers.find(p => p.id === noteData.providerId)?.name : 'Select Provider'}
                      </Text>
                      <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
                    </TouchableOpacity>
                  }
                >
                  {providers.map(provider => (
                    <Menu.Item
                      key={provider.id}
                      onPress={() => {
                        updateNoteData('providerId', provider.id);
                        toggleMenu('provider');
                      }}
                      title={`${provider.name} - ${provider.specialty}`}
                    />
                  ))}
                </Menu>
              </View>
            </View>

            <View style={styles.formRow}>
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Date *</Text>
                <TouchableOpacity
                  style={styles.dateButton}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={styles.dateButtonText}>
                    {format(noteData.date, 'MMM d, yyyy')}
                  </Text>
                  <Ionicons name="calendar" size={20} color={colors.primary} />
                </TouchableOpacity>
              </View>
              
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Template</Text>
                <Menu
                  visible={menuVisible.template}
                  onDismiss={() => toggleMenu('template')}
                  anchor={
                    <TouchableOpacity
                      style={styles.selectButton}
                      onPress={() => toggleMenu('template')}
                    >
                      <Text style={styles.selectButtonText}>Apply Template</Text>
                      <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
                    </TouchableOpacity>
                  }
                >
                  {templates.map(template => (
                    <Menu.Item
                      key={template.id}
                      onPress={() => {
                        handleApplyTemplate(template);
                        toggleMenu('template');
                      }}
                      title={template.name}
                    />
                  ))}
                </Menu>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Chief Complaint */}
        <Card style={styles.noteCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Chief Complaint *</Text>
            <TextInput
              mode="outlined"
              placeholder="Patient's primary concern or reason for visit..."
              value={noteData.chiefComplaint}
              onChangeText={(value) => updateNoteData('chiefComplaint', value)}
              multiline
              numberOfLines={3}
              style={styles.input}
            />
          </Card.Content>
        </Card>

        {/* History of Present Illness */}
        <Card style={styles.noteCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>History of Present Illness</Text>
            <TextInput
              mode="outlined"
              placeholder="Detailed description of the present illness..."
              value={noteData.historyOfPresentIllness}
              onChangeText={(value) => updateNoteData('historyOfPresentIllness', value)}
              multiline
              numberOfLines={5}
              style={styles.input}
            />
          </Card.Content>
        </Card>

        {/* Vital Signs */}
        <Card style={styles.noteCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Vital Signs</Text>
            
            <View style={styles.vitalsGrid}>
              <View style={styles.vitalItem}>
                <Text style={styles.vitalLabel}>Temp (°F)</Text>
                <TextInput
                  mode="outlined"
                  placeholder="98.6"
                  value={noteData.physicalExam.vitalSigns.temperature}
                  onChangeText={(value) => updateNestedData('physicalExam', 'vitalSigns', {
                    ...noteData.physicalExam.vitalSigns,
                    temperature: value,
                  })}
                  keyboardType="numeric"
                  style={styles.vitalInput}
                />
              </View>
              
              <View style={styles.vitalItem}>
                <Text style={styles.vitalLabel}>BP (mmHg)</Text>
                <TextInput
                  mode="outlined"
                  placeholder="120/80"
                  value={noteData.physicalExam.vitalSigns.bloodPressure}
                  onChangeText={(value) => updateNestedData('physicalExam', 'vitalSigns', {
                    ...noteData.physicalExam.vitalSigns,
                    bloodPressure: value,
                  })}
                  style={styles.vitalInput}
                />
              </View>
              
              <View style={styles.vitalItem}>
                <Text style={styles.vitalLabel}>HR (bpm)</Text>
                <TextInput
                  mode="outlined"
                  placeholder="72"
                  value={noteData.physicalExam.vitalSigns.heartRate}
                  onChangeText={(value) => updateNestedData('physicalExam', 'vitalSigns', {
                    ...noteData.physicalExam.vitalSigns,
                    heartRate: value,
                  })}
                  keyboardType="numeric"
                  style={styles.vitalInput}
                />
              </View>
              
              <View style={styles.vitalItem}>
                <Text style={styles.vitalLabel}>RR (/min)</Text>
                <TextInput
                  mode="outlined"
                  placeholder="16"
                  value={noteData.physicalExam.vitalSigns.respiratoryRate}
                  onChangeText={(value) => updateNestedData('physicalExam', 'vitalSigns', {
                    ...noteData.physicalExam.vitalSigns,
                    respiratoryRate: value,
                  })}
                  keyboardType="numeric"
                  style={styles.vitalInput}
                />
              </View>
              
              <View style={styles.vitalItem}>
                <Text style={styles.vitalLabel}>O2 Sat (%)</Text>
                <TextInput
                  mode="outlined"
                  placeholder="98"
                  value={noteData.physicalExam.vitalSigns.oxygenSaturation}
                  onChangeText={(value) => updateNestedData('physicalExam', 'vitalSigns', {
                    ...noteData.physicalExam.vitalSigns,
                    oxygenSaturation: value,
                  })}
                  keyboardType="numeric"
                  style={styles.vitalInput}
                />
              </View>
              
              <View style={styles.vitalItem}>
                <Text style={styles.vitalLabel}>Height (in)</Text>
                <TextInput
                  mode="outlined"
                  placeholder="70"
                  value={noteData.physicalExam.vitalSigns.height}
                  onChangeText={(value) => {
                    updateNestedData('physicalExam', 'vitalSigns', {
                      ...noteData.physicalExam.vitalSigns,
                      height: value,
                    });
                    setTimeout(calculateBMI, 100);
                  }}
                  keyboardType="numeric"
                  style={styles.vitalInput}
                />
              </View>
              
              <View style={styles.vitalItem}>
                <Text style={styles.vitalLabel}>Weight (lbs)</Text>
                <TextInput
                  mode="outlined"
                  placeholder="180"
                  value={noteData.physicalExam.vitalSigns.weight}
                  onChangeText={(value) => {
                    updateNestedData('physicalExam', 'vitalSigns', {
                      ...noteData.physicalExam.vitalSigns,
                      weight: value,
                    });
                    setTimeout(calculateBMI, 100);
                  }}
                  keyboardType="numeric"
                  style={styles.vitalInput}
                />
              </View>
              
              <View style={styles.vitalItem}>
                <Text style={styles.vitalLabel}>BMI</Text>
                <TextInput
                  mode="outlined"
                  placeholder="25.7"
                  value={noteData.physicalExam.vitalSigns.bmi}
                  editable={false}
                  style={[styles.vitalInput, styles.calculatedField]}
                />
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Physical Examination */}
        <Card style={styles.noteCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Physical Examination</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>General Appearance</Text>
              <TextInput
                mode="outlined"
                placeholder="Well-developed, well-nourished, in no acute distress..."
                value={noteData.physicalExam.generalAppearance}
                onChangeText={(value) => updateNestedData('physicalExam', 'generalAppearance', value)}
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
                  placeholder="Normocephalic, atraumatic..."
                  value={noteData.physicalExam.head}
                  onChangeText={(value) => updateNestedData('physicalExam', 'head', value)}
                  multiline
                  numberOfLines={2}
                  style={styles.input}
                />
              </View>
              
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Cardiovascular</Text>
                <TextInput
                  mode="outlined"
                  placeholder="Regular rate and rhythm..."
                  value={noteData.physicalExam.cardiovascular}
                  onChangeText={(value) => updateNestedData('physicalExam', 'cardiovascular', value)}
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
                  placeholder="Clear to auscultation bilaterally..."
                  value={noteData.physicalExam.respiratory}
                  onChangeText={(value) => updateNestedData('physicalExam', 'respiratory', value)}
                  multiline
                  numberOfLines={2}
                  style={styles.input}
                />
              </View>
              
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Abdomen</Text>
                <TextInput
                  mode="outlined"
                  placeholder="Soft, non-tender, non-distended..."
                  value={noteData.physicalExam.abdomen}
                  onChangeText={(value) => updateNestedData('physicalExam', 'abdomen', value)}
                  multiline
                  numberOfLines={2}
                  style={styles.input}
                />
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Assessment */}
        <Card style={styles.noteCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Assessment *</Text>
            <TextInput
              mode="outlined"
              placeholder="Clinical assessment and impressions..."
              value={noteData.assessment}
              onChangeText={(value) => updateNoteData('assessment', value)}
              multiline
              numberOfLines={4}
              style={styles.input}
            />
          </Card.Content>
        </Card>

        {/* Plan */}
        <Card style={styles.noteCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Plan *</Text>
            <TextInput
              mode="outlined"
              placeholder="Treatment plan and follow-up instructions..."
              value={noteData.plan}
              onChangeText={(value) => updateNoteData('plan', value)}
              multiline
              numberOfLines={5}
              style={styles.input}
            />
          </Card.Content>
        </Card>

        {/* Follow-up Instructions */}
        <Card style={styles.noteCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Patient Instructions</Text>
            <TextInput
              mode="outlined"
              placeholder="Instructions for the patient..."
              value={noteData.instructions}
              onChangeText={(value) => updateNoteData('instructions', value)}
              multiline
              numberOfLines={3}
              style={styles.input}
            />

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Requires Provider Signature</Text>
              <Switch
                value={noteData.requiresSignature}
                onValueChange={(value) => updateNoteData('requiresSignature', value)}
                color={colors.primary}
              />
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
            loading={saving && noteData.status === 'draft'}
            disabled={saving}
            icon="content-save"
          >
            Save Draft
          </Button>
          
          <Button
            mode="contained"
            onPress={handleSignNote}
            style={styles.signButton}
            loading={saving && noteData.status === 'signed'}
            disabled={saving || !noteData.requiresSignature}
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
          selectedDate={noteData.date}
          onDateChange={(date) => {
            updateNoteData('date', date);
            setShowDatePicker(false);
          }}
          onClose={() => setShowDatePicker(false)}
          title="Select Note Date"
          subtitle="Choose the note date"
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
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
    textTransform: 'capitalize',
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
  calculatedField: {
    backgroundColor: '#f8f9fa',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  switchLabel: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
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