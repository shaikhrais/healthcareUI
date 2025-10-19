import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert, ActivityIndicator } from 'react-native';
import MasterLayout from '../layouts/MasterLayout';
import { AuthContext } from '../context/AuthContext';
import PermissionGate from '../components/PermissionGate';
import { getPatients, createPatient, updatePatient } from '../services/api';

const JANE_CYAN = '#00C1CA';

export default function PatientsPage() {
  const { user } = useContext(AuthContext);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTab, setActiveTab] = useState('Profile');

  // New patient form
  const [newPatient, setNewPatient] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    address: '',
  });

  useEffect(() => {
    loadPatients();
  }, []);

  useEffect(() => {
    // Filter patients based on search query
    if (searchQuery.trim() === '') {
      setFilteredPatients(patients);
    } else {
      const query = searchQuery.toLowerCase();
      setFilteredPatients(
        patients.filter(p =>
          p.firstName.toLowerCase().includes(query) ||
          p.lastName.toLowerCase().includes(query) ||
          p.email.toLowerCase().includes(query) ||
          p.phone.toLowerCase().includes(query)
        )
      );
    }
  }, [searchQuery, patients]);

  const loadPatients = async () => {
    try {
      setLoading(true);
      const data = await getPatients();
      setPatients(data);
      setFilteredPatients(data);
    } catch (error) {
      console.error('Error loading patients:', error);
      Alert.alert('Error', 'Failed to load patients');
    } finally {
      setLoading(false);
    }
  };

  const handleAddPatient = async () => {
    if (!newPatient.firstName || !newPatient.lastName || !newPatient.email) {
      Alert.alert('Error', 'Please fill in all required fields (First Name, Last Name, Email)');
      return;
    }

    try {
      await createPatient(newPatient);
      Alert.alert('Success', 'Patient added successfully');
      setShowAddModal(false);
      setNewPatient({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        dateOfBirth: '',
        address: '',
      });
      loadPatients();
    } catch (error) {
      console.error('Error creating patient:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to create patient');
    }
  };

  const handleBookAppointment = () => {
    Alert.alert(
      'Book Appointment',
      `Book appointment for ${selectedPatient.firstName} ${selectedPatient.lastName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Go to Schedule', onPress: () => {
          // Navigate to Schedule page with patient pre-selected
          console.log('Navigate to Schedule with patient:', selectedPatient._id);
        }}
      ]
    );
  };

  const leftSidebar = (
    <View style={styles.sidebar}>
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Patient Search..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.resultsCount}>
        <Text style={styles.resultsText}>
          {filteredPatients.length} of {patients.length} patients
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={JANE_CYAN} />
        </View>
      ) : (
        <ScrollView>
          {filteredPatients.map(patient => (
            <TouchableOpacity
              key={patient._id}
              style={[styles.patientItem, selectedPatient?._id === patient._id && styles.patientItemActive]}
              onPress={() => setSelectedPatient(patient)}
            >
              <View style={styles.patientAvatar}>
                <Text style={styles.avatarText}>{patient.firstName[0]}{patient.lastName[0]}</Text>
              </View>
              <View style={styles.patientInfo}>
                <Text style={styles.patientName}>{patient.firstName} {patient.lastName}</Text>
                <Text style={styles.patientEmail}>{patient.email}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      <PermissionGate permission="canCreatePatient">
        <TouchableOpacity style={styles.addButton} onPress={() => setShowAddModal(true)}>
          <Text style={styles.addButtonText}>+ Add Patient</Text>
        </TouchableOpacity>
      </PermissionGate>
    </View>
  );

  return (
    <MasterLayout currentPage="Patients" showLeftSidebar={true} leftSidebar={leftSidebar}>
      {selectedPatient ? (
        <ScrollView style={styles.patientDetails}>
          <View style={styles.detailsHeader}>
            <View style={styles.detailsAvatar}>
              <Text style={styles.detailsAvatarText}>{selectedPatient.firstName[0]}{selectedPatient.lastName[0]}</Text>
            </View>
            <View>
              <Text style={styles.detailsName}>{selectedPatient.firstName} {selectedPatient.lastName}</Text>
              <Text style={styles.detailsSubtext}>
                {selectedPatient.dateOfBirth
                  ? `DOB: ${new Date(selectedPatient.dateOfBirth).toLocaleDateString()}`
                  : 'No DOB on file'}
              </Text>
            </View>
            <PermissionGate permission="canCreateAppointment">
              <TouchableOpacity style={styles.bookButton} onPress={handleBookAppointment}>
                <Text style={styles.bookButtonText}>Book Appointment</Text>
              </TouchableOpacity>
            </PermissionGate>
          </View>

          <View style={styles.tabs}>
            {['Profile', 'Appointments', 'Charts', 'Files', 'Billing'].filter(tab => {
              // Filter tabs based on permissions
              if (tab === 'Billing') return user?.permissions?.accessBilling || user?.role === 'full_access' || user?.role === 'admin_billing';
              if (tab === 'Charts') return user?.permissions?.viewChartsShared || ['full_access', 'practitioner_frontdesk'].includes(user?.role);
              return true; // Profile, Appointments, Files visible to all
            }).map(tab => (
              <TouchableOpacity
                key={tab}
                style={[styles.tab, tab === activeTab && styles.tabActive]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabText, tab === activeTab && styles.tabTextActive]}>{tab}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {activeTab === 'Profile' && (
            <View style={styles.profileCard}>
              <Text style={styles.sectionTitle}>Contact Information</Text>
              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>Email</Text>
                <Text style={styles.profileValue}>{selectedPatient.email}</Text>
              </View>
              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>Phone</Text>
                <Text style={styles.profileValue}>{selectedPatient.phone || 'Not provided'}</Text>
              </View>
              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>Address</Text>
                <Text style={styles.profileValue}>{selectedPatient.address || 'Not provided'}</Text>
              </View>
              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>Date of Birth</Text>
                <Text style={styles.profileValue}>
                  {selectedPatient.dateOfBirth
                    ? new Date(selectedPatient.dateOfBirth).toLocaleDateString()
                    : 'Not provided'}
                </Text>
              </View>
            </View>
          )}

          {activeTab === 'Appointments' && (
            <View style={styles.tabContent}>
              <Text style={styles.emptyTabMessage}>Appointment history will appear here</Text>
            </View>
          )}

          {activeTab === 'Charts' && (
            <View style={styles.tabContent}>
              <Text style={styles.emptyTabMessage}>Medical charts will appear here</Text>
            </View>
          )}

          {activeTab === 'Files' && (
            <View style={styles.tabContent}>
              <Text style={styles.emptyTabMessage}>Patient files will appear here</Text>
            </View>
          )}

          {activeTab === 'Billing' && (
            <View style={styles.tabContent}>
              <Text style={styles.emptyTabMessage}>Billing information will appear here</Text>
            </View>
          )}
        </ScrollView>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>👥</Text>
          <Text style={styles.emptyMessage}>Select a patient to view details</Text>
          <Text style={styles.emptySubtext}>or add a new patient to get started</Text>
        </View>
      )}

      {/* Add Patient Modal */}
      <Modal
        visible={showAddModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Patient</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              <Text style={styles.inputLabel}>First Name *</Text>
              <TextInput
                style={styles.input}
                value={newPatient.firstName}
                onChangeText={(text) => setNewPatient({...newPatient, firstName: text})}
                placeholder="Enter first name"
              />

              <Text style={styles.inputLabel}>Last Name *</Text>
              <TextInput
                style={styles.input}
                value={newPatient.lastName}
                onChangeText={(text) => setNewPatient({...newPatient, lastName: text})}
                placeholder="Enter last name"
              />

              <Text style={styles.inputLabel}>Email *</Text>
              <TextInput
                style={styles.input}
                value={newPatient.email}
                onChangeText={(text) => setNewPatient({...newPatient, email: text})}
                placeholder="Enter email"
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Text style={styles.inputLabel}>Phone</Text>
              <TextInput
                style={styles.input}
                value={newPatient.phone}
                onChangeText={(text) => setNewPatient({...newPatient, phone: text})}
                placeholder="Enter phone number"
                keyboardType="phone-pad"
              />

              <Text style={styles.inputLabel}>Date of Birth</Text>
              <TextInput
                style={styles.input}
                value={newPatient.dateOfBirth}
                onChangeText={(text) => setNewPatient({...newPatient, dateOfBirth: text})}
                placeholder="YYYY-MM-DD"
              />

              <Text style={styles.inputLabel}>Address</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={newPatient.address}
                onChangeText={(text) => setNewPatient({...newPatient, address: text})}
                placeholder="Enter address"
                multiline
                numberOfLines={3}
              />
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setShowAddModal(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={handleAddPatient}
              >
                <Text style={[styles.modalButtonText, styles.modalButtonTextPrimary]}>Add Patient</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </MasterLayout>
  );
}

const styles = StyleSheet.create({
  sidebar: { flex: 1, backgroundColor: 'white' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: '#333' },
  resultsCount: { padding: 8, backgroundColor: '#f5f5f5', borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  resultsText: { fontSize: 12, color: '#666', textAlign: 'center' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  patientItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  patientItemActive: { backgroundColor: '#e8f8f9' },
  patientAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: JANE_CYAN, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  avatarText: { color: 'white', fontSize: 14, fontWeight: 'bold' },
  patientInfo: { flex: 1 },
  patientName: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 2 },
  patientEmail: { fontSize: 12, color: '#666' },
  addButton: { margin: 12, padding: 12, backgroundColor: JANE_CYAN, borderRadius: 4, alignItems: 'center' },
  addButtonText: { color: 'white', fontSize: 14, fontWeight: '600' },
  patientDetails: { flex: 1, backgroundColor: 'white' },
  detailsHeader: { flexDirection: 'row', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#e0e0e0', gap: 16 },
  detailsAvatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: JANE_CYAN, justifyContent: 'center', alignItems: 'center' },
  detailsAvatarText: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  detailsName: { fontSize: 24, fontWeight: '600', color: '#333' },
  detailsSubtext: { fontSize: 14, color: '#666', marginTop: 4 },
  bookButton: { marginLeft: 'auto', paddingHorizontal: 16, paddingVertical: 10, backgroundColor: JANE_CYAN, borderRadius: 4 },
  bookButtonText: { color: 'white', fontSize: 13, fontWeight: '600' },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  tab: { paddingHorizontal: 16, paddingVertical: 12 },
  tabActive: { borderBottomWidth: 2, borderBottomColor: JANE_CYAN },
  tabText: { fontSize: 13, color: '#666' },
  tabTextActive: { color: JANE_CYAN, fontWeight: '500' },
  profileCard: { padding: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 16 },
  profileRow: { flexDirection: 'row', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  profileLabel: { width: 120, fontSize: 14, color: '#666', fontWeight: '600' },
  profileValue: { flex: 1, fontSize: 14, color: '#333' },
  tabContent: { padding: 40 },
  emptyTabMessage: { textAlign: 'center', fontSize: 16, color: '#999', fontStyle: 'italic' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyMessage: { fontSize: 18, color: '#666', marginBottom: 8 },
  emptySubtext: { fontSize: 14, color: '#999' },

  // Modal styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: 'white', borderRadius: 8, width: '90%', maxWidth: 500, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  modalTitle: { fontSize: 20, fontWeight: '600', color: '#333' },
  modalClose: { fontSize: 24, color: '#666' },
  modalForm: { padding: 20 },
  inputLabel: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8, marginTop: 12 },
  input: { borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 4, padding: 12, fontSize: 14, color: '#333' },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, padding: 20, borderTopWidth: 1, borderTopColor: '#e0e0e0' },
  modalButton: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 4, borderWidth: 1, borderColor: '#e0e0e0' },
  modalButtonCancel: { backgroundColor: 'white' },
  modalButtonPrimary: { backgroundColor: JANE_CYAN, borderColor: JANE_CYAN },
  modalButtonText: { fontSize: 14, color: '#333' },
  modalButtonTextPrimary: { color: 'white', fontWeight: '600' },
});
