import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const WalkInPatientScreen = ({ navigation }) => {
  const [step, setStep] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isNewPatient, setIsNewPatient] = useState(false);

  const [newPatientData, setNewPatientData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    healthCard: '',
  });

  const [appointmentData, setAppointmentData] = useState({
    practitionerId: '',
    treatmentType: '',
    reason: '',
    urgency: 'normal',
  });

  const [practitioners, setPractitioners] = useState([]);

  React.useEffect(() => {
    fetchPractitioners();
  }, []);

  const fetchPractitioners = async () => {
    try {
      const response = await axios.get('/api/staff', {
        params: { role: 'practitioner' },
      });
      setPractitioners(response.data);
    } catch (error) {
      console.error('Error fetching practitioners:', error);
    }
  };

  const searchPatients = async (query) => {
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      const response = await axios.get('/api/patients', {
        params: { search: query },
      });
      setSearchResults(response.data);
    } catch (error) {
      console.error('Error searching patients:', error);
    }
  };

  const handleSearchChange = (text) => {
    setSearchQuery(text);
    searchPatients(text);
  };

  const handleSelectPatient = (patient) => {
    setSelectedPatient(patient);
    setSearchResults([]);
    setSearchQuery(`${patient.firstName} ${patient.lastName}`);
    setIsNewPatient(false);
    setStep(2);
  };

  const handleCreateNewPatient = () => {
    setIsNewPatient(true);
    setSearchResults([]);
    setStep(2);
  };

  const handleSaveNewPatient = async () => {
    try {
      // Validate required fields
      if (!newPatientData.firstName || !newPatientData.lastName || !newPatientData.phone) {
        Alert.alert('Missing Information', 'Please enter First Name, Last Name, and Phone');
        return;
      }

      const response = await axios.post('/api/patients', newPatientData);
      setSelectedPatient(response.data);
      setIsNewPatient(false);
      setStep(3);
    } catch (error) {
      console.error('Error creating patient:', error);
      Alert.alert('Error', 'Failed to create patient. Please try again.');
    }
  };

  const handleCreateWalkInAppointment = async () => {
    try {
      // Validate required fields
      if (!appointmentData.practitionerId || !appointmentData.treatmentType) {
        Alert.alert('Missing Information', 'Please select Practitioner and Treatment Type');
        return;
      }

      // Create appointment for walk-in (immediate)
      const appointmentPayload = {
        patientId: selectedPatient._id,
        practitionerId: appointmentData.practitionerId,
        treatmentType: appointmentData.treatmentType,
        startTime: new Date().toISOString(),
        duration: 30,
        status: 'confirmed',
        isWalkIn: true,
        notes: appointmentData.reason,
      };

      const appointmentResponse = await axios.post('/api/appointments', appointmentPayload);

      // Auto check-in
      const checkInPayload = {
        appointmentId: appointmentResponse.data._id,
        status: 'waiting',
        arrivalTime: new Date().toISOString(),
        isWalkIn: true,
        urgency: appointmentData.urgency,
      };

      await axios.post('/api/checkin', checkInPayload);

      Alert.alert(
        'Success',
        `Walk-in patient ${selectedPatient.firstName} ${selectedPatient.lastName} has been checked in!`,
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('PatientCheckIn'),
          },
        ]
      );
    } catch (error) {
      console.error('Error creating walk-in appointment:', error);
      Alert.alert('Error', 'Failed to create walk-in appointment. Please try again.');
    }
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Search for Patient</Text>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color="#666" />
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={handleSearchChange}
          placeholder="Search by name, phone, or health card..."
          autoFocus
        />
      </View>

      {searchResults.length > 0 && (
        <View style={styles.resultsContainer}>
          {searchResults.map((patient) => (
            <TouchableOpacity
              key={patient._id}
              style={styles.resultItem}
              onPress={() => handleSelectPatient(patient)}
            >
              <Ionicons name="person-circle" size={40} color="#00C1CA" />
              <View style={styles.resultInfo}>
                <Text style={styles.resultName}>
                  {patient.firstName} {patient.lastName}
                </Text>
                <Text style={styles.resultDetail}>DOB: {patient.dateOfBirth}</Text>
                <Text style={styles.resultDetail}>Phone: {patient.phone}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#666" />
            </TouchableOpacity>
          ))}
        </View>
      )}

      <TouchableOpacity style={styles.newPatientButton} onPress={handleCreateNewPatient}>
        <Ionicons name="person-add" size={20} color="#00C1CA" />
        <Text style={styles.newPatientButtonText}>Create New Patient</Text>
      </TouchableOpacity>
    </View>
  );

  const renderStep2NewPatient = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>New Patient Information</Text>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>First Name *</Text>
          <TextInput
            style={styles.input}
            value={newPatientData.firstName}
            onChangeText={(text) => setNewPatientData({ ...newPatientData, firstName: text })}
            placeholder="Enter first name"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Last Name *</Text>
          <TextInput
            style={styles.input}
            value={newPatientData.lastName}
            onChangeText={(text) => setNewPatientData({ ...newPatientData, lastName: text })}
            placeholder="Enter last name"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Phone *</Text>
          <TextInput
            style={styles.input}
            value={newPatientData.phone}
            onChangeText={(text) => setNewPatientData({ ...newPatientData, phone: text })}
            placeholder="(555) 123-4567"
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={newPatientData.email}
            onChangeText={(text) => setNewPatientData({ ...newPatientData, email: text })}
            placeholder="email@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Date of Birth</Text>
          <TextInput
            style={styles.input}
            value={newPatientData.dateOfBirth}
            onChangeText={(text) => setNewPatientData({ ...newPatientData, dateOfBirth: text })}
            placeholder="YYYY-MM-DD"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Health Card Number</Text>
          <TextInput
            style={styles.input}
            value={newPatientData.healthCard}
            onChangeText={(text) => setNewPatientData({ ...newPatientData, healthCard: text })}
            placeholder="1234-567-890"
          />
        </View>
      </View>

      <TouchableOpacity style={styles.primaryButton} onPress={handleSaveNewPatient}>
        <Text style={styles.primaryButtonText}>Save & Continue</Text>
      </TouchableOpacity>
    </View>
  );

  const renderStep3Appointment = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Walk-In Appointment Details</Text>

      {selectedPatient && (
        <View style={styles.patientCard}>
          <Ionicons name="person-circle" size={40} color="#00C1CA" />
          <View style={styles.patientInfo}>
            <Text style={styles.patientName}>
              {selectedPatient.firstName} {selectedPatient.lastName}
            </Text>
            <Text style={styles.patientDetail}>Phone: {selectedPatient.phone}</Text>
          </View>
        </View>
      )}

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Select Practitioner *</Text>
          <View style={styles.pickerContainer}>
            {practitioners.map((practitioner) => (
              <TouchableOpacity
                key={practitioner._id}
                style={[
                  styles.pickerOption,
                  appointmentData.practitionerId === practitioner._id && styles.pickerOptionSelected,
                ]}
                onPress={() =>
                  setAppointmentData({ ...appointmentData, practitionerId: practitioner._id })
                }
              >
                <Text
                  style={[
                    styles.pickerOptionText,
                    appointmentData.practitionerId === practitioner._id &&
                      styles.pickerOptionTextSelected,
                  ]}
                >
                  {practitioner.firstName} {practitioner.lastName}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Treatment Type *</Text>
          <TextInput
            style={styles.input}
            value={appointmentData.treatmentType}
            onChangeText={(text) => setAppointmentData({ ...appointmentData, treatmentType: text })}
            placeholder="e.g., Consultation, Physical Therapy"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Reason for Visit</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={appointmentData.reason}
            onChangeText={(text) => setAppointmentData({ ...appointmentData, reason: text })}
            placeholder="Brief description of symptoms or reason"
            multiline
            numberOfLines={3}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Urgency Level</Text>
          <View style={styles.urgencyContainer}>
            {['normal', 'urgent', 'emergency'].map((level) => (
              <TouchableOpacity
                key={level}
                style={[
                  styles.urgencyButton,
                  appointmentData.urgency === level && styles.urgencyButtonSelected,
                  level === 'urgent' && styles.urgencyButtonUrgent,
                  level === 'emergency' && styles.urgencyButtonEmergency,
                ]}
                onPress={() => setAppointmentData({ ...appointmentData, urgency: level })}
              >
                <Text
                  style={[
                    styles.urgencyButtonText,
                    appointmentData.urgency === level && styles.urgencyButtonTextSelected,
                  ]}
                >
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.primaryButton} onPress={handleCreateWalkInAppointment}>
        <Text style={styles.primaryButtonText}>Check In Patient</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Walk-In Patient</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Progress Indicator */}
      <View style={styles.progressContainer}>
        {[1, 2, 3].map((s) => (
          <View key={s} style={styles.progressStepContainer}>
            <View style={[styles.progressDot, step >= s && styles.progressDotActive]}>
              <Text style={[styles.progressNumber, step >= s && styles.progressNumberActive]}>
                {s}
              </Text>
            </View>
            {s < 3 && <View style={[styles.progressLine, step > s && styles.progressLineActive]} />}
          </View>
        ))}
      </View>

      <ScrollView style={styles.content}>
        {step === 1 && renderStep1()}
        {step === 2 && isNewPatient && renderStep2NewPatient()}
        {(step === 2 && !isNewPatient) || step === 3 ? renderStep3Appointment() : null}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingVertical: 16,
    paddingHorizontal: 40,
  },
  progressStepContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressDotActive: {
    backgroundColor: '#00C1CA',
  },
  progressNumber: {
    color: '#666',
    fontWeight: 'bold',
  },
  progressNumberActive: {
    color: '#FFF',
  },
  progressLine: {
    width: 40,
    height: 2,
    backgroundColor: '#E0E0E0',
  },
  progressLineActive: {
    backgroundColor: '#00C1CA',
  },
  content: {
    flex: 1,
  },
  stepContainer: {
    padding: 16,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  resultsContainer: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    marginBottom: 16,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  resultInfo: {
    flex: 1,
    marginLeft: 12,
  },
  resultName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultDetail: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  newPatientButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#00C1CA',
    borderStyle: 'dashed',
  },
  newPatientButtonText: {
    color: '#00C1CA',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  form: {
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  patientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F8F9',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  patientInfo: {
    marginLeft: 12,
  },
  patientName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  patientDetail: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  pickerContainer: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    overflow: 'hidden',
  },
  pickerOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  pickerOptionSelected: {
    backgroundColor: '#E8F8F9',
  },
  pickerOptionText: {
    fontSize: 16,
    color: '#333',
  },
  pickerOptionTextSelected: {
    color: '#00C1CA',
    fontWeight: 'bold',
  },
  urgencyContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  urgencyButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DDD',
    backgroundColor: '#FFF',
    alignItems: 'center',
  },
  urgencyButtonSelected: {
    backgroundColor: '#00C1CA',
    borderColor: '#00C1CA',
  },
  urgencyButtonUrgent: {
    borderColor: '#F57C00',
  },
  urgencyButtonEmergency: {
    borderColor: '#D32F2F',
  },
  urgencyButtonText: {
    fontSize: 14,
    color: '#666',
  },
  urgencyButtonTextSelected: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  primaryButton: {
    backgroundColor: '#00C1CA',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default WalkInPatientScreen;
