import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform
} from 'react-native';
import {
  Modal,
  Portal,
  Text,
  Button,
  TextInput,
  Chip,
  ActivityIndicator,
  Divider
} from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import api from '../services/api';
import DatePickerCard from './DatePickerCard';

const AppointmentModal = ({ visible, onDismiss, onSave, appointment, defaultDate, defaultPractitioner }) => {
  const [loading, setLoading] = useState(false);
  const [treatments, setTreatments] = useState([]);
  const [practitioners, setPractitioners] = useState([]);
  const [patients, setPatients] = useState([]);
  const [patientSearch, setPatientSearch] = useState('');
  const [showPatientList, setShowPatientList] = useState(false);

  // Form fields
  const [selectedTreatment, setSelectedTreatment] = useState(null);
  const [selectedPractitioner, setSelectedPractitioner] = useState(defaultPractitioner || null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [appointmentDate, setAppointmentDate] = useState(defaultDate ? new Date(defaultDate) : new Date());
  const [appointmentTime, setAppointmentTime] = useState(defaultDate ? new Date(defaultDate) : new Date());
  const [duration, setDuration] = useState(60);
  const [notes, setNotes] = useState('');

  // Date/Time picker visibility
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showDatePickerCard, setShowDatePickerCard] = useState(false);

  useEffect(() => {
    if (visible) {
      loadTreatments();
      loadPractitioners();

      // Reset form or load appointment data
      if (appointment) {
        setSelectedTreatment(appointment.treatment);
        setSelectedPractitioner(appointment.practitioner);
        setSelectedPatient(appointment.patient);
        setPatientSearch(appointment.patient ? `${appointment.patient.firstName} ${appointment.patient.lastName}` : '');
        setAppointmentDate(new Date(appointment.startTime));
        setAppointmentTime(new Date(appointment.startTime));
        setDuration(appointment.duration);
        setNotes(appointment.notes || '');
      } else {
        // Reset for new appointment
        setSelectedTreatment(null);
        setSelectedPractitioner(defaultPractitioner || null);
        setSelectedPatient(null);
        setPatientSearch('');
        setAppointmentDate(defaultDate ? new Date(defaultDate) : new Date());
        setAppointmentTime(defaultDate ? new Date(defaultDate) : new Date());
        setDuration(60);
        setNotes('');
      }
    }
  }, [visible, appointment, defaultDate, defaultPractitioner]);

  // Search patients when user types
  useEffect(() => {
    const searchPatients = async () => {
      if (patientSearch.length >= 2) {
        try {
          const response = await api.get(`/patients/search?q=${patientSearch}`);
          setPatients(response.data);
          setShowPatientList(true);
        } catch (error) {
          console.error('Error searching patients:', error);
        }
      } else {
        setPatients([]);
        setShowPatientList(false);
      }
    };

    const debounce = setTimeout(searchPatients, 300);
    return () => clearTimeout(debounce);
  }, [patientSearch]);

  const loadTreatments = async () => {
    try {
      const response = await api.get('/treatments?bookingEnabled=true');
      setTreatments(response.data);
    } catch (error) {
      console.error('Error loading treatments:', error);
    }
  };

  const loadPractitioners = async () => {
    try {
      const response = await api.get('/staff');
      setPractitioners(response.data);
    } catch (error) {
      console.error('Error loading practitioners:', error);
    }
  };

  const handleTreatmentSelect = (treatment) => {
    setSelectedTreatment(treatment);
    setDuration(treatment.duration);
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setAppointmentDate(selectedDate);
    }
  };

  const handleDatePickerCardChange = (selectedDate) => {
    setAppointmentDate(selectedDate);
    setShowDatePickerCard(false);
  };

  const handleTimeChange = (event, selectedTime) => {
    setShowTimePicker(false);
    if (selectedTime) {
      setAppointmentTime(selectedTime);
    }
  };

  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
    setPatientSearch(`${patient.firstName} ${patient.lastName}`);
    setShowPatientList(false);
  };

  const handleSave = async () => {
    if (!selectedPatient) {
      alert('Please select a patient');
      return;
    }

    if (!selectedTreatment || !selectedPractitioner) {
      alert('Please select a treatment and practitioner');
      return;
    }

    setLoading(true);
    try {
      // Combine date and time
      const startTime = new Date(appointmentDate);
      startTime.setHours(appointmentTime.getHours());
      startTime.setMinutes(appointmentTime.getMinutes());

      const endTime = new Date(startTime);
      endTime.setMinutes(endTime.getMinutes() + duration);

      const appointmentData = {
        treatment: selectedTreatment._id,
        practitioner: selectedPractitioner._id,
        patient: selectedPatient._id,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        duration,
        notes,
        status: 'scheduled',
        appointmentType: selectedTreatment.category || 'General',
      };

      if (appointment) {
        // Update existing
        await api.put(`/appointments/${appointment._id}`, appointmentData);
      } else {
        // Create new
        await api.post('/appointments', appointmentData);
      }

      if (onSave) onSave();
      onDismiss();
    } catch (error) {
      console.error('Error saving appointment:', error);
      alert('Error saving appointment: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={styles.modal}
      >
        <ScrollView>
          <Text style={styles.title}>
            {appointment ? 'Edit Appointment' : 'New Appointment'}
          </Text>

          {/* Patient Selection */}
          <View style={styles.section}>
            <Text style={styles.label}>Patient *</Text>
            <TextInput
              mode="outlined"
              value={patientSearch}
              onChangeText={setPatientSearch}
              placeholder="Search patient by name or phone"
              style={styles.input}
            />
            {selectedPatient && (
              <View style={styles.selectedPatient}>
                <Text style={styles.selectedPatientText}>
                  ✓ {selectedPatient.firstName} {selectedPatient.lastName} ({selectedPatient.phone})
                </Text>
              </View>
            )}
            {showPatientList && patients.length > 0 && (
              <View style={styles.patientList}>
                {patients.map((patient) => (
                  <TouchableOpacity
                    key={patient._id}
                    style={styles.patientItem}
                    onPress={() => handlePatientSelect(patient)}
                  >
                    <Text style={styles.patientItemName}>
                      {patient.firstName} {patient.lastName}
                    </Text>
                    <Text style={styles.patientItemDetails}>
                      {patient.phone} • {new Date(patient.dateOfBirth).toLocaleDateString()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Treatment Selection */}
          <View style={styles.section}>
            <Text style={styles.label}>Treatment</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {treatments.map((treatment) => (
                <Chip
                  key={treatment._id}
                  selected={selectedTreatment?._id === treatment._id}
                  onPress={() => handleTreatmentSelect(treatment)}
                  style={styles.chip}
                  mode={selectedTreatment?._id === treatment._id ? 'flat' : 'outlined'}
                >
                  {treatment.name} (${treatment.price})
                </Chip>
              ))}
            </ScrollView>
          </View>

          {/* Practitioner Selection */}
          <View style={styles.section}>
            <Text style={styles.label}>Practitioner</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {practitioners.map((pract) => (
                <Chip
                  key={pract._id}
                  selected={selectedPractitioner?._id === pract._id}
                  onPress={() => setSelectedPractitioner(pract)}
                  style={styles.chip}
                  mode={selectedPractitioner?._id === pract._id ? 'flat' : 'outlined'}
                >
                  {pract.firstName} {pract.lastName}
                </Chip>
              ))}
            </ScrollView>
          </View>

          <Divider style={styles.divider} />

          {/* Date Selection */}
          <View style={styles.section}>
            <Text style={styles.label}>Date</Text>
            <TouchableOpacity onPress={() => setShowDatePickerCard(true)}>
              <View style={styles.dateTimeButton}>
                <Text style={styles.dateTimeText}>{formatDate(appointmentDate)}</Text>
              </View>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={appointmentDate}
                mode="date"
                display="default"
                onChange={handleDateChange}
              />
            )}
          </View>

          {/* Enhanced Date Picker Card */}
          {showDatePickerCard && (
            <DatePickerCard
              selectedDate={appointmentDate}
              onDateChange={handleDatePickerCardChange}
              onClose={() => setShowDatePickerCard(false)}
              title="Select Appointment Date"
              subtitle="Choose the date for this appointment"
              showAvailability={true}
              practitioner={selectedPractitioner}
            />
          )}

          {/* Time Selection */}
          <View style={styles.section}>
            <Text style={styles.label}>Time</Text>
            <TouchableOpacity onPress={() => setShowTimePicker(true)}>
              <View style={styles.dateTimeButton}>
                <Text style={styles.dateTimeText}>{formatTime(appointmentTime)}</Text>
              </View>
            </TouchableOpacity>
            {showTimePicker && (
              <DateTimePicker
                value={appointmentTime}
                mode="time"
                display="default"
                onChange={handleTimeChange}
              />
            )}
          </View>

          {/* Duration */}
          <View style={styles.section}>
            <Text style={styles.label}>Duration (minutes)</Text>
            <TextInput
              mode="outlined"
              value={duration.toString()}
              onChangeText={(text) => setDuration(parseInt(text) || 0)}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>

          {/* Notes */}
          <View style={styles.section}>
            <Text style={styles.label}>Notes (Optional)</Text>
            <TextInput
              mode="outlined"
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              placeholder="Add appointment notes"
              style={styles.input}
            />
          </View>

          {/* Action Buttons */}
          <View style={styles.actions}>
            <Button
              mode="outlined"
              onPress={onDismiss}
              style={styles.button}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleSave}
              style={styles.button}
              loading={loading}
              disabled={loading || !selectedTreatment || !selectedPractitioner}
            >
              {appointment ? 'Update' : 'Create'}
            </Button>
          </View>
        </ScrollView>
      </Modal>
    </Portal>
  );
};

const styles = StyleSheet.create({
  modal: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 8,
    maxHeight: '90%',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  section: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    backgroundColor: 'white',
  },
  hint: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    fontStyle: 'italic',
  },
  chip: {
    marginRight: 8,
    marginBottom: 8,
  },
  divider: {
    marginVertical: 16,
  },
  dateTimeButton: {
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 4,
    padding: 12,
    backgroundColor: '#f5f5f5',
  },
  dateTimeText: {
    fontSize: 16,
    color: '#333',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  button: {
    flex: 1,
    marginHorizontal: 4,
  },
  selectedPatient: {
    backgroundColor: '#e7f3ff',
    padding: 8,
    borderRadius: 4,
    marginTop: 8,
  },
  selectedPatientText: {
    color: '#667eea',
    fontWeight: '600',
  },
  patientList: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    marginTop: 8,
    maxHeight: 200,
    backgroundColor: 'white',
  },
  patientItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  patientItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  patientItemDetails: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
});

export default AppointmentModal;
