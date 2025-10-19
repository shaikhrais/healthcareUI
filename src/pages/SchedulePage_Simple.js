import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert, ActivityIndicator } from 'react-native';
import { format, addDays, subDays, startOfWeek, endOfWeek } from 'date-fns';
import MasterLayout from '../layouts/MasterLayout';
import { getAppointments, getPatients, getTreatments, getStaff, createAppointment } from '../services/api';

const JANE_CYAN = '#00C1CA';

export default function SchedulePageSimple() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [viewMode, setViewMode] = useState('day'); // day or week

  // New appointment form
  const [newAppointment, setNewAppointment] = useState({
    patient: '',
    practitioner: '',
    treatment: '',
    appointmentType: 'consultation',
    startTime: '',
    endTime: '',
    duration: 60,
    notes: '',
  });

  useEffect(() => {
    loadData();
  }, [selectedDate, viewMode]);

  const loadData = async () => {
    try {
      setLoading(true);
      const startDate = viewMode === 'week' ? startOfWeek(selectedDate) : selectedDate;
      const endDate = viewMode === 'week' ? endOfWeek(selectedDate) : selectedDate;

      const [appointmentsData, patientsData, treatmentsData, staffData] = await Promise.all([
        getAppointments({
          startDate: format(startDate, 'yyyy-MM-dd'),
          endDate: format(endDate, 'yyyy-MM-dd'),
          populate: 'patient,practitioner,treatment'
        }),
        getPatients(),
        getTreatments(),
        getStaff()
      ]);

      setAppointments(appointmentsData);
      setPatients(patientsData);
      setTreatments(treatmentsData);
      setStaff(staffData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAppointment = async () => {
    if (!newAppointment.patient || !newAppointment.practitioner || !newAppointment.startTime) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      const startTime = new Date(newAppointment.startTime);
      const endTime = new Date(startTime.getTime() + newAppointment.duration * 60000);

      await createAppointment({
        ...newAppointment,
        endTime: endTime.toISOString(),
        status: 'scheduled'
      });

      Alert.alert('Success', 'Appointment created successfully');
      setShowCreateModal(false);
      setNewAppointment({
        patient: '',
        practitioner: '',
        treatment: '',
        appointmentType: 'consultation',
        startTime: '',
        endTime: '',
        duration: 60,
        notes: '',
      });
      loadData();
    } catch (error) {
      console.error('Error creating appointment:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to create appointment');
    }
  };

  const goToPreviousDay = () => setSelectedDate(subDays(selectedDate, 1));
  const goToToday = () => setSelectedDate(new Date());
  const goToNextDay = () => setSelectedDate(addDays(selectedDate, 1));

  const leftSidebar = (
    <View style={styles.sidebar}>
      <View style={styles.sidebarHeader}>
        <Text style={styles.sidebarTitle}>Quick Actions</Text>
      </View>

      <TouchableOpacity style={styles.createButton} onPress={() => setShowCreateModal(true)}>
        <Text style={styles.createButtonText}>+ New Appointment</Text>
      </TouchableOpacity>

      <View style={styles.divider} />

      <Text style={styles.sectionTitle}>Filters</Text>
      <View style={styles.filterSection}>
        <TouchableOpacity
          style={[styles.filterButton, viewMode === 'day' && styles.filterButtonActive]}
          onPress={() => setViewMode('day')}
        >
          <Text style={[styles.filterButtonText, viewMode === 'day' && styles.filterButtonTextActive]}>
            Day View
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, viewMode === 'week' && styles.filterButtonActive]}
          onPress={() => setViewMode('week')}
        >
          <Text style={[styles.filterButtonText, viewMode === 'week' && styles.filterButtonTextActive]}>
            Week View
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.divider} />

      <Text style={styles.sectionTitle}>Stats</Text>
      <View style={styles.statsCard}>
        <Text style={styles.statsLabel}>Total Appointments</Text>
        <Text style={styles.statsValue}>{appointments.length}</Text>
      </View>
      <View style={styles.statsCard}>
        <Text style={styles.statsLabel}>Patients</Text>
        <Text style={styles.statsValue}>{patients.length}</Text>
      </View>
      <View style={styles.statsCard}>
        <Text style={styles.statsLabel}>Staff</Text>
        <Text style={styles.statsValue}>{staff.length}</Text>
      </View>
    </View>
  );

  return (
    <MasterLayout currentPage="Schedule" showLeftSidebar={true} leftSidebar={leftSidebar}>
      <View style={styles.mainContent}>
        {/* Header with Navigation */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.navButton} onPress={goToPreviousDay}>
              <Text style={styles.navButtonText}>‹</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.todayButton} onPress={goToToday}>
              <Text style={styles.todayButtonText}>Today</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navButton} onPress={goToNextDay}>
              <Text style={styles.navButtonText}>›</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.headerTitle}>
            {format(selectedDate, 'EEEE, MMMM d, yyyy')}
          </Text>
          <TouchableOpacity style={styles.refreshButton} onPress={loadData}>
            <Text style={styles.refreshButtonText}>🔄 Refresh</Text>
          </TouchableOpacity>
        </View>

        {/* Appointments List */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={JANE_CYAN} />
            <Text style={styles.loadingText}>Loading schedule...</Text>
          </View>
        ) : appointments.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📅</Text>
            <Text style={styles.emptyMessage}>No appointments scheduled</Text>
            <TouchableOpacity
              style={styles.emptyCreateButton}
              onPress={() => setShowCreateModal(true)}
            >
              <Text style={styles.emptyCreateButtonText}>Create First Appointment</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView style={styles.appointmentsList}>
            {appointments.map((apt) => (
              <View key={apt._id} style={styles.appointmentCard}>
                <View style={styles.appointmentTime}>
                  <Text style={styles.timeText}>
                    {format(new Date(apt.startTime), 'h:mm a')}
                  </Text>
                  <Text style={styles.durationText}>{apt.duration} min</Text>
                </View>
                <View style={styles.appointmentContent}>
                  <Text style={styles.patientName}>
                    {apt.patient?.firstName} {apt.patient?.lastName}
                  </Text>
                  <Text style={styles.appointmentType}>{apt.appointmentType}</Text>
                  {apt.treatment && (
                    <Text style={styles.treatmentName}>{apt.treatment.name}</Text>
                  )}
                  <Text style={styles.practitionerName}>
                    with {apt.practitioner?.firstName} {apt.practitioner?.lastName}
                  </Text>
                </View>
                <View style={[
                  styles.statusBadge,
                  apt.status === 'scheduled' && styles.statusScheduled,
                  apt.status === 'confirmed' && styles.statusConfirmed,
                  apt.status === 'cancelled' && styles.statusCancelled,
                ]}>
                  <Text style={styles.statusText}>{apt.status}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        )}

        {/* Create Appointment Modal */}
        <Modal
          visible={showCreateModal}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowCreateModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>New Appointment</Text>
                <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                  <Text style={styles.modalClose}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalForm}>
                <Text style={styles.inputLabel}>Patient *</Text>
                <View style={styles.picker}>
                  {patients.map(p => (
                    <TouchableOpacity
                      key={p._id}
                      style={[
                        styles.pickerOption,
                        newAppointment.patient === p._id && styles.pickerOptionSelected
                      ]}
                      onPress={() => setNewAppointment({...newAppointment, patient: p._id})}
                    >
                      <Text style={styles.pickerOptionText}>
                        {p.firstName} {p.lastName}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.inputLabel}>Practitioner *</Text>
                <View style={styles.picker}>
                  {staff.map(s => (
                    <TouchableOpacity
                      key={s._id}
                      style={[
                        styles.pickerOption,
                        newAppointment.practitioner === s._id && styles.pickerOptionSelected
                      ]}
                      onPress={() => setNewAppointment({...newAppointment, practitioner: s._id})}
                    >
                      <Text style={styles.pickerOptionText}>
                        {s.firstName} {s.lastName}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.inputLabel}>Treatment</Text>
                <View style={styles.picker}>
                  {treatments.map(t => (
                    <TouchableOpacity
                      key={t._id}
                      style={[
                        styles.pickerOption,
                        newAppointment.treatment === t._id && styles.pickerOptionSelected
                      ]}
                      onPress={() => setNewAppointment({...newAppointment, treatment: t._id})}
                    >
                      <Text style={styles.pickerOptionText}>{t.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.inputLabel}>Start Time *</Text>
                <TextInput
                  style={styles.input}
                  value={newAppointment.startTime}
                  onChangeText={(text) => setNewAppointment({...newAppointment, startTime: text})}
                  placeholder="2025-10-07T10:00:00Z"
                />

                <Text style={styles.inputLabel}>Duration (minutes)</Text>
                <TextInput
                  style={styles.input}
                  value={String(newAppointment.duration)}
                  onChangeText={(text) => setNewAppointment({...newAppointment, duration: parseInt(text) || 60})}
                  keyboardType="number-pad"
                />

                <Text style={styles.inputLabel}>Notes</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={newAppointment.notes}
                  onChangeText={(text) => setNewAppointment({...newAppointment, notes: text})}
                  placeholder="Add notes..."
                  multiline
                  numberOfLines={3}
                />
              </ScrollView>

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonCancel]}
                  onPress={() => setShowCreateModal(false)}
                >
                  <Text style={styles.modalButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonPrimary]}
                  onPress={handleCreateAppointment}
                >
                  <Text style={[styles.modalButtonText, styles.modalButtonTextPrimary]}>
                    Create Appointment
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </MasterLayout>
  );
}

const styles = StyleSheet.create({
  sidebar: { flex: 1, backgroundColor: 'white' },
  sidebarHeader: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  sidebarTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
  createButton: { margin: 12, padding: 12, backgroundColor: JANE_CYAN, borderRadius: 4, alignItems: 'center' },
  createButtonText: { color: 'white', fontSize: 14, fontWeight: '600' },
  divider: { height: 1, backgroundColor: '#e0e0e0', marginVertical: 8 },
  sectionTitle: { fontSize: 12, fontWeight: '600', color: '#666', textTransform: 'uppercase', padding: 12 },
  filterSection: { paddingHorizontal: 12 },
  filterButton: { padding: 10, borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 4, marginBottom: 8 },
  filterButtonActive: { backgroundColor: JANE_CYAN, borderColor: JANE_CYAN },
  filterButtonText: { fontSize: 13, color: '#666', textAlign: 'center' },
  filterButtonTextActive: { color: 'white', fontWeight: '500' },
  statsCard: { marginHorizontal: 12, marginBottom: 8, padding: 12, backgroundColor: '#f5f5f5', borderRadius: 4 },
  statsLabel: { fontSize: 12, color: '#666', marginBottom: 4 },
  statsValue: { fontSize: 20, fontWeight: 'bold', color: JANE_CYAN },

  mainContent: { flex: 1, backgroundColor: '#f9f9f9' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  headerLeft: { flexDirection: 'row', gap: 8 },
  navButton: { width: 32, height: 32, borderRadius: 4, borderWidth: 1, borderColor: '#e0e0e0', justifyContent: 'center', alignItems: 'center' },
  navButtonText: { fontSize: 20, color: '#666' },
  todayButton: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 4, backgroundColor: JANE_CYAN },
  todayButtonText: { color: 'white', fontSize: 13, fontWeight: '600' },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
  refreshButton: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 4, borderWidth: 1, borderColor: '#e0e0e0' },
  refreshButtonText: { fontSize: 13, color: '#666' },

  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  loadingText: { marginTop: 16, fontSize: 16, color: '#666' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyMessage: { fontSize: 18, color: '#666', marginBottom: 24 },
  emptyCreateButton: { paddingHorizontal: 24, paddingVertical: 12, backgroundColor: JANE_CYAN, borderRadius: 4 },
  emptyCreateButtonText: { color: 'white', fontSize: 14, fontWeight: '600' },

  appointmentsList: { flex: 1, padding: 16 },
  appointmentCard: { flexDirection: 'row', backgroundColor: 'white', borderRadius: 8, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
  appointmentTime: { width: 80, paddingRight: 16, borderRightWidth: 1, borderRightColor: '#e0e0e0' },
  timeText: { fontSize: 16, fontWeight: '600', color: JANE_CYAN, marginBottom: 4 },
  durationText: { fontSize: 12, color: '#999' },
  appointmentContent: { flex: 1, paddingHorizontal: 16 },
  patientName: { fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 4 },
  appointmentType: { fontSize: 14, color: '#666', marginBottom: 2, textTransform: 'capitalize' },
  treatmentName: { fontSize: 13, color: '#999', marginBottom: 2 },
  practitionerName: { fontSize: 12, color: '#999' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 4, alignSelf: 'flex-start' },
  statusScheduled: { backgroundColor: '#E8F5E9' },
  statusConfirmed: { backgroundColor: '#E3F2FD' },
  statusCancelled: { backgroundColor: '#FFEBEE' },
  statusText: { fontSize: 12, fontWeight: '600', color: '#333', textTransform: 'capitalize' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: 'white', borderRadius: 8, width: '90%', maxWidth: 600, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  modalTitle: { fontSize: 20, fontWeight: '600', color: '#333' },
  modalClose: { fontSize: 24, color: '#666' },
  modalForm: { padding: 20 },
  inputLabel: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8, marginTop: 12 },
  input: { borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 4, padding: 12, fontSize: 14, color: '#333' },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  picker: { maxHeight: 150, borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 4, overflow: 'scroll' },
  pickerOption: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  pickerOptionSelected: { backgroundColor: '#e8f8f9' },
  pickerOptionText: { fontSize: 14, color: '#333' },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, padding: 20, borderTopWidth: 1, borderTopColor: '#e0e0e0' },
  modalButton: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 4, borderWidth: 1, borderColor: '#e0e0e0' },
  modalButtonCancel: { backgroundColor: 'white' },
  modalButtonPrimary: { backgroundColor: JANE_CYAN, borderColor: JANE_CYAN },
  modalButtonText: { fontSize: 14, color: '#333' },
  modalButtonTextPrimary: { color: 'white', fontWeight: '600' },
});
