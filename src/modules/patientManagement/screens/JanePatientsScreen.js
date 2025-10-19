import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import JaneLayout from '../components/JaneLayout';
import api from '../services/api';

const JANE_CYAN = '#00C1CA';

export default function JanePatientsScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await api.get('/patients');
      setPatients(response.data || []);
    } catch (error) {
      console.log('Error fetching patients:', error);
      // Mock data for demo
      setPatients([
        {
          id: 1,
          firstName: 'John',
          lastName: 'Smith',
          email: 'john.smith@email.com',
          phone: '(416) 555-0123',
          dateOfBirth: '1985-03-15',
          lastVisit: '2025-09-28'
        },
        {
          id: 2,
          firstName: 'Sarah',
          lastName: 'Johnson',
          email: 'sarah.j@email.com',
          phone: '(416) 555-0456',
          dateOfBirth: '1990-07-22',
          lastVisit: '2025-10-01'
        },
        {
          id: 3,
          firstName: 'Michael',
          lastName: 'Brown',
          email: 'mbrown@email.com',
          phone: '(416) 555-0789',
          dateOfBirth: '1978-11-30',
          lastVisit: '2025-09-15'
        },
      ]);
    }
  };

  const filteredPatients = patients.filter(patient => {
    const fullName = `${patient.firstName} ${patient.lastName}`.toLowerCase();
    return fullName.includes(searchQuery.toLowerCase()) ||
           patient.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
           patient.phone?.includes(searchQuery);
  });

  // Left Sidebar Content (Patient Search & List)
  const renderLeftSidebar = () => {
    return (
      <View style={styles.sidebar}>
        {/* Patient Search */}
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

        {/* Filter Options */}
        <TouchableOpacity style={styles.filterButton}>
          <Text style={styles.filterButtonText}>All Patients</Text>
          <Text style={styles.dropdownArrow}>▼</Text>
        </TouchableOpacity>

        {/* Patient List */}
        <ScrollView style={styles.patientList}>
          {filteredPatients.length > 0 ? (
            filteredPatients.map(patient => (
              <TouchableOpacity
                key={patient.id}
                style={[
                  styles.patientItem,
                  selectedPatient?.id === patient.id && styles.patientItemActive
                ]}
                onPress={() => setSelectedPatient(patient)}
              >
                <View style={styles.patientInitials}>
                  <Text style={styles.initialsText}>
                    {patient.firstName.charAt(0)}{patient.lastName.charAt(0)}
                  </Text>
                </View>
                <View style={styles.patientInfo}>
                  <Text style={styles.patientName}>
                    {patient.firstName} {patient.lastName}
                  </Text>
                  <Text style={styles.patientEmail}>{patient.email}</Text>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.noResults}>
              <Text style={styles.noResultsText}>No patients found</Text>
            </View>
          )}
        </ScrollView>

        {/* Add Patient Button */}
        <View style={styles.sidebarFooter}>
          <TouchableOpacity style={styles.addPatientButton}>
            <Text style={styles.addPatientButtonText}>+ Add Patient</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <JaneLayout
      currentPage="Patients"
      showLeftSidebar={true}
      leftSidebarContent={renderLeftSidebar()}
    >
      <View style={styles.mainContainer}>
        {selectedPatient ? (
          <View style={styles.patientDetails}>
            {/* Patient Header */}
            <View style={styles.patientHeader}>
              <View style={styles.patientHeaderLeft}>
                <View style={styles.patientAvatar}>
                  <Text style={styles.avatarText}>
                    {selectedPatient.firstName.charAt(0)}{selectedPatient.lastName.charAt(0)}
                  </Text>
                </View>
                <View>
                  <Text style={styles.patientHeaderName}>
                    {selectedPatient.firstName} {selectedPatient.lastName}
                  </Text>
                  <Text style={styles.patientHeaderSubtext}>
                    Last visit: {selectedPatient.lastVisit}
                  </Text>
                </View>
              </View>
              <View style={styles.patientHeaderActions}>
                <TouchableOpacity style={styles.headerButton}>
                  <Text style={styles.headerButtonText}>Book Appointment</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.headerButtonOutline}>
                  <Text style={styles.headerButtonOutlineText}>Edit</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Patient Tabs */}
            <ScrollView
              horizontal
              style={styles.tabsContainer}
              showsHorizontalScrollIndicator={false}
            >
              {['Profile', 'Appointments', 'Charts', 'Files', 'Billing', 'Communications'].map(tab => (
                <TouchableOpacity
                  key={tab}
                  style={[styles.tab, tab === 'Profile' && styles.tabActive]}
                >
                  <Text style={[styles.tabText, tab === 'Profile' && styles.tabTextActive]}>
                    {tab}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Patient Profile Content */}
            <ScrollView style={styles.profileContent}>
              <View style={styles.profileCard}>
                <View style={styles.profileSection}>
                  <Text style={styles.sectionTitle}>Contact Information</Text>

                  <View style={styles.profileRow}>
                    <Text style={styles.profileLabel}>Email</Text>
                    <Text style={[styles.profileValue, styles.profileEmail]}>
                      {selectedPatient.email}
                    </Text>
                  </View>

                  <View style={styles.profileRow}>
                    <Text style={styles.profileLabel}>Phone</Text>
                    <Text style={styles.profileValue}>📱 {selectedPatient.phone}</Text>
                  </View>

                  <View style={styles.profileRow}>
                    <Text style={styles.profileLabel}>Date of Birth</Text>
                    <Text style={styles.profileValue}>{selectedPatient.dateOfBirth}</Text>
                  </View>
                </View>

                <View style={styles.profileSection}>
                  <Text style={styles.sectionTitle}>Medical Information</Text>

                  <View style={styles.profileRow}>
                    <Text style={styles.profileLabel}>Health Card</Text>
                    <Text style={styles.profileValue}>Not on file</Text>
                  </View>

                  <View style={styles.profileRow}>
                    <Text style={styles.profileLabel}>Allergies</Text>
                    <Text style={styles.profileValue}>None reported</Text>
                  </View>
                </View>

                <View style={styles.profileSection}>
                  <Text style={styles.sectionTitle}>Appointment History</Text>
                  <Text style={styles.profileValue}>No recent appointments</Text>
                </View>
              </View>
            </ScrollView>
          </View>
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIllustration}>
              <Text style={styles.emptyIcon}>👥</Text>
            </View>
            <Text style={styles.emptyMessage}>Select a patient to view details</Text>
            <Text style={styles.emptySubtext}>
              Search for a patient using the sidebar or add a new patient
            </Text>
          </View>
        )}
      </View>
    </JaneLayout>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    flex: 1,
    backgroundColor: 'white',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchIcon: {
    marginRight: 8,
    fontSize: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  filterButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#333',
  },
  dropdownArrow: {
    fontSize: 12,
    color: '#666',
  },
  patientList: {
    flex: 1,
  },
  patientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  patientItemActive: {
    backgroundColor: '#e8f8f9',
  },
  patientInitials: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: JANE_CYAN,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  initialsText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'white',
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  patientEmail: {
    fontSize: 12,
    color: '#666',
  },
  noResults: {
    padding: 20,
    alignItems: 'center',
  },
  noResultsText: {
    fontSize: 14,
    color: '#999',
  },
  sidebarFooter: {
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  addPatientButton: {
    backgroundColor: JANE_CYAN,
    padding: 12,
    borderRadius: 4,
    alignItems: 'center',
  },
  addPatientButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  mainContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  patientDetails: {
    flex: 1,
    backgroundColor: 'white',
  },
  patientHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  patientHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  patientAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: JANE_CYAN,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  patientHeaderName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  patientHeaderSubtext: {
    fontSize: 14,
    color: '#666',
  },
  patientHeaderActions: {
    flexDirection: 'row',
    gap: 10,
  },
  headerButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: JANE_CYAN,
    borderRadius: 4,
  },
  headerButtonText: {
    fontSize: 13,
    color: 'white',
    fontWeight: '600',
  },
  headerButtonOutline: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: 'white',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  headerButtonOutlineText: {
    fontSize: 13,
    color: '#333',
  },
  tabsContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: JANE_CYAN,
  },
  tabText: {
    fontSize: 13,
    color: '#666',
  },
  tabTextActive: {
    color: JANE_CYAN,
    fontWeight: '500',
  },
  profileContent: {
    flex: 1,
    padding: 20,
  },
  profileCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 20,
    gap: 30,
  },
  profileSection: {
    gap: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  profileRow: {
    flexDirection: 'row',
    gap: 40,
  },
  profileLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
    width: 140,
  },
  profileValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  profileEmail: {
    color: JANE_CYAN,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIllustration: {
    marginBottom: 20,
  },
  emptyIcon: {
    fontSize: 64,
  },
  emptyMessage: {
    fontSize: 18,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});
