import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';

const CheckInFormScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { appointment } = route.params;

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Step 1: Verify Information
    personalInfoVerified: false,
    insuranceNeedsVerify: false,

    // Step 2: Reason for Visit
    reason: appointment.type || '',
    symptoms: '',
    painLevel: 5,

    // Step 3: Vitals
    bloodPressureSystolic: '',
    bloodPressureDiastolic: '',
    heartRate: '',
    temperature: '',
    temperatureType: 'oral',
    weight: '',

    // Step 4: Room Assignment
    room: 'waiting_room',
    notes: '',
  });

  const updateFormData = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else {
      handleCompleteCheckIn();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      navigation.goBack();
    }
  };

  const handleCompleteCheckIn = async () => {
    try {
      const checkInData = {
        appointmentId: appointment._id,
        patientId: appointment.patientId._id,
        checkInMethod: 'front_desk',
        vitals: {
          bloodPressure: `${formData.bloodPressureSystolic}/${formData.bloodPressureDiastolic}`,
          heartRate: parseInt(formData.heartRate),
          temperature: parseFloat(formData.temperature),
          weight: parseFloat(formData.weight),
        },
        symptoms: formData.symptoms.split(',').map(s => s.trim()),
        notes: formData.notes,
        roomNumber: formData.room === 'waiting_room' ? null : formData.room,
      };

      const response = await axios.post('/api/checkin', checkInData);

      Alert.alert(
        'Check-In Complete',
        `${appointment.patientId.firstName} ${appointment.patientId.lastName} has been checked in successfully.`,
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('CheckInSuccess', { checkIn: response.data }),
          },
        ]
      );
    } catch (error) {
      console.error('Check-in error:', error);
      Alert.alert('Error', 'Failed to complete check-in. Please try again.');
    }
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Step 1/4: Verify Information</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Personal Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Name:</Text>
          <Text style={styles.value}>
            {appointment.patientId?.firstName} {appointment.patientId?.lastName}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>DOB:</Text>
          <Text style={styles.value}>
            {new Date(appointment.patientId?.dateOfBirth).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Phone:</Text>
          <Text style={styles.value}>{appointment.patientId?.phoneNumber}</Text>
        </View>

        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => updateFormData('personalInfoVerified', !formData.personalInfoVerified)}
        >
          <View style={[styles.checkbox, formData.personalInfoVerified && styles.checkboxChecked]}>
            {formData.personalInfoVerified && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.checkboxLabel}>Information is correct</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Insurance</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Provider:</Text>
          <Text style={styles.value}>BlueCross</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Status:</Text>
          <Text style={[styles.value, styles.activeStatus]}>✓ Active</Text>
        </View>

        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => updateFormData('insuranceNeedsVerify', !formData.insuranceNeedsVerify)}
        >
          <View style={[styles.checkbox, formData.insuranceNeedsVerify && styles.checkboxChecked]}>
            {formData.insuranceNeedsVerify && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.checkboxLabel}>Verify insurance now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Step 2/4: Reason for Visit</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Appointment Details</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Type:</Text>
          <Text style={styles.value}>{appointment.type || 'General'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Provider:</Text>
          <Text style={styles.value}>
            Dr. {appointment.practitionerId?.lastName}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Current Symptoms</Text>
        <TextInput
          style={styles.textArea}
          placeholder="Describe symptoms (comma separated)..."
          value={formData.symptoms}
          onChangeText={(value) => updateFormData('symptoms', value)}
          multiline
          numberOfLines={4}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Pain Level (1-10)</Text>
        <View style={styles.painSlider}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.painLevel,
                formData.painLevel === level && styles.painLevelActive,
              ]}
              onPress={() => updateFormData('painLevel', level)}
            >
              <Text
                style={[
                  styles.painLevelText,
                  formData.painLevel === level && styles.painLevelTextActive,
                ]}
              >
                {level}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Step 3/4: Vital Signs</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Blood Pressure</Text>
        <View style={styles.bpContainer}>
          <TextInput
            style={[styles.input, styles.bpInput]}
            placeholder="Systolic"
            keyboardType="numeric"
            value={formData.bloodPressureSystolic}
            onChangeText={(value) => updateFormData('bloodPressureSystolic', value)}
          />
          <Text style={styles.bpSlash}>/</Text>
          <TextInput
            style={[styles.input, styles.bpInput]}
            placeholder="Diastolic"
            keyboardType="numeric"
            value={formData.bloodPressureDiastolic}
            onChangeText={(value) => updateFormData('bloodPressureDiastolic', value)}
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Heart Rate</Text>
        <TextInput
          style={styles.input}
          placeholder="Heart rate (bpm)"
          keyboardType="numeric"
          value={formData.heartRate}
          onChangeText={(value) => updateFormData('heartRate', value)}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Temperature</Text>
        <TextInput
          style={styles.input}
          placeholder="Temperature (°F)"
          keyboardType="numeric"
          value={formData.temperature}
          onChangeText={(value) => updateFormData('temperature', value)}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Weight (optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="Weight (lbs)"
          keyboardType="numeric"
          value={formData.weight}
          onChangeText={(value) => updateFormData('weight', value)}
        />
      </View>
    </View>
  );

  const renderStep4 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Step 4/4: Confirm Check-In</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Summary</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Patient:</Text>
          <Text style={styles.summaryValue}>
            {appointment.patientId?.firstName} {appointment.patientId?.lastName}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Vitals:</Text>
          <Text style={styles.summaryValue}>
            BP: {formData.bloodPressureSystolic}/{formData.bloodPressureDiastolic},
            HR: {formData.heartRate}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Pain Level:</Text>
          <Text style={styles.summaryValue}>{formData.painLevel}/10</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Room Assignment</Text>
        <View style={styles.roomOptions}>
          {['waiting_room', 'exam_1', 'exam_2', 'treatment_a'].map((room) => (
            <TouchableOpacity
              key={room}
              style={[
                styles.roomOption,
                formData.room === room && styles.roomOptionActive,
              ]}
              onPress={() => updateFormData('room', room)}
            >
              <Text
                style={[
                  styles.roomOptionText,
                  formData.room === room && styles.roomOptionTextActive,
                ]}
              >
                {room.replace('_', ' ').toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Notes (optional)</Text>
        <TextInput
          style={styles.textArea}
          placeholder="Additional notes..."
          value={formData.notes}
          onChangeText={(value) => updateFormData('notes', value)}
          multiline
          numberOfLines={3}
        />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          Check In: {appointment.patientId?.firstName} {appointment.patientId?.lastName}
        </Text>
        <View style={styles.progressBar}>
          {[1, 2, 3, 4].map((step) => (
            <View
              key={step}
              style={[
                styles.progressStep,
                step <= currentStep && styles.progressStepActive,
              ]}
            />
          ))}
        </View>
      </View>

      <ScrollView style={styles.scrollView}>
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
        {currentStep === 4 && renderStep4()}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backButtonText}>
            {currentStep === 1 ? 'Cancel' : 'Previous'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          <Text style={styles.nextButtonText}>
            {currentStep === 4 ? 'Complete Check-In' : 'Next'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 20,
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  progressBar: {
    flexDirection: 'row',
    gap: 8,
  },
  progressStep: {
    flex: 1,
    height: 4,
    backgroundColor: '#90CAF9',
    borderRadius: 2,
  },
  progressStepActive: {
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  stepContainer: {
    padding: 15,
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  label: {
    fontSize: 14,
    color: '#666',
  },
  value: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  activeStatus: {
    color: '#4CAF50',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#DDD',
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#333',
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  painSlider: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  painLevel: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  painLevelActive: {
    backgroundColor: '#FF6B6B',
  },
  painLevelText: {
    fontSize: 12,
    color: '#666',
  },
  painLevelTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
  },
  bpContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bpInput: {
    flex: 1,
  },
  bpSlash: {
    fontSize: 20,
    fontWeight: 'bold',
    marginHorizontal: 10,
    color: '#666',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  roomOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  roomOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DDD',
    backgroundColor: '#F9F9F9',
  },
  roomOptionActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  roomOptionText: {
    fontSize: 12,
    color: '#666',
  },
  roomOptionTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    gap: 10,
  },
  backButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2196F3',
    alignItems: 'center',
  },
  backButtonText: {
    color: '#2196F3',
    fontSize: 16,
    fontWeight: '600',
  },
  nextButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default CheckInFormScreen;
