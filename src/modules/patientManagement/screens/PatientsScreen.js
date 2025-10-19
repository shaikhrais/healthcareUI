import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Platform,
  TouchableOpacity
} from 'react-native';
import { Text, Card, Searchbar, ActivityIndicator, Avatar, Button, Chip } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { getPatients } from '../services/api';
import { format } from 'date-fns';
import { spacing } from '../theme';
import WaitlistManager from '../components/WaitlistManager';
import NavigationHeader from '../components/NavigationHeader';
import MedicalHistoryTimeline from '../components/MedicalHistoryTimeline';
import EmptyState from '../components/ui/EmptyState';

export default function PatientsScreen() {
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [showWaitlist, setShowWaitlist] = useState(false);
  const [activeTab, setActiveTab] = useState('patients');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showMedicalHistory, setShowMedicalHistory] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const isTV = Platform.isTV;

  useEffect(() => {
    loadPatients();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const filtered = patients.filter(patient =>
        `${patient.firstName} ${patient.lastName} ${patient.email}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      );
      setFilteredPatients(filtered);
    } else {
      setFilteredPatients(patients);
    }
  }, [searchQuery, patients]);

  const loadPatients = async () => {
    try {
      const data = await getPatients();
      setPatients(data);
      setFilteredPatients(data);
    } catch (error) {
      console.error('Error loading patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'waitlist') {
      setShowWaitlist(true);
    }
  };

  const filterPatients = (status) => {
    setFilterStatus(status);
    // Additional filtering logic can be added here
  };

  const handleViewHistory = (patientId) => {
    setSelectedPatientId(patientId);
    setShowMedicalHistory(true);
  };

  const renderPatient = ({ item }) => (
    <Card style={[styles.patientCard, isTV && styles.patientCardTV]}>
      <Card.Content>
        <View style={styles.patientHeader}>
          <Avatar.Text
            size={isTV ? 72 : 48}
            label={`${item.firstName[0]}${item.lastName[0]}`}
            style={styles.avatar}
          />

          <View style={styles.patientInfo}>
            <Text style={[styles.patientName, isTV && styles.patientNameTV]}>
              {item.firstName} {item.lastName}
            </Text>

            <Text style={[styles.patientEmail, isTV && styles.patientEmailTV]}>
              {item.email}
            </Text>

            <Text style={[styles.patientPhone, isTV && styles.patientPhoneTV]}>
              {item.phone}
            </Text>

            {item.dateOfBirth && (
              <Text style={[styles.patientDob, isTV && styles.patientDobTV]}>
                DOB: {format(new Date(item.dateOfBirth), 'MMM d, yyyy')}
              </Text>
            )}
          </View>

          <View style={styles.patientActions}>
            <TouchableOpacity
              style={styles.historyButton}
              onPress={() => handleViewHistory(item._id)}
            >
              <Ionicons name="time" size={20} color="#667eea" />
              <Text style={styles.historyButtonText}>History</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Card.Content>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#667eea" />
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
        userName="Staff User"
        userInitials="SU"
        onHelpPress={() => console.log('Help pressed')}
        onProfilePress={() => console.log('Profile pressed')}
        onLogout={() => console.log('Logout pressed')}
      />

      <View style={[styles.header, isTV && styles.headerTV]}>
        <View style={styles.headerTop}>
          <Text style={[styles.headerTitle, isTV && styles.headerTitleTV]}>Patients</Text>
          
          {/* Waitlist Button */}
          <TouchableOpacity
            style={styles.waitlistButton}
            onPress={() => setShowWaitlist(true)}
          >
            <Ionicons name="list" size={20} color="#667eea" />
            <Text style={styles.waitlistButtonText}>Waitlist</Text>
          </TouchableOpacity>
        </View>

        {/* Filter Chips */}
        <View style={styles.filterRow}>
          {['all', 'active', 'inactive', 'new'].map((status) => (
            <Chip
              key={status}
              selected={filterStatus === status}
              onPress={() => filterPatients(status)}
              style={styles.filterChip}
              mode={filterStatus === status ? 'flat' : 'outlined'}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Chip>
          ))}
        </View>

        <Searchbar
          placeholder="Search patients..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={[styles.searchBar, isTV && styles.searchBarTV]}
        />
      </View>

      <FlatList
        data={filteredPatients}
        renderItem={renderPatient}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={() => (
          <EmptyState
            icon="👥"
            title="No Patients Found"
            message={searchQuery ? `No patients match "${searchQuery}"` : "No patients in the system"}
            actionLabel="Add Patient"
            onAction={() => console.log('Add patient pressed')}
            style={styles.emptyStateContainer}
          />
        )}
      />

      {/* Waitlist Manager Modal */}
      <WaitlistManager
        visible={showWaitlist}
        onClose={() => setShowWaitlist(false)}
      />

      {/* Medical History Timeline Modal */}
      <MedicalHistoryTimeline
        visible={showMedicalHistory}
        patientId={selectedPatientId}
        onClose={() => setShowMedicalHistory(false)}
      />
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
  header: {
    backgroundColor: 'white',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTV: {
    padding: spacing.xl,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerTitleTV: {
    fontSize: 36,
  },
  waitlistButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#667eea',
  },
  waitlistButtonText: {
    marginLeft: spacing.xs,
    color: '#667eea',
    fontWeight: '600',
  },
  filterRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  filterChip: {
    marginRight: spacing.xs,
  },
  searchBar: {
    elevation: 0,
  },
  searchBarTV: {
    height: 64,
  },
  list: {
    padding: spacing.lg,
  },
  patientCard: {
    marginBottom: spacing.md,
  },
  patientCardTV: {
    marginBottom: spacing.lg,
    padding: spacing.lg,
  },
  patientHeader: {
    flexDirection: 'row',
  },
  avatar: {
    backgroundColor: '#667eea',
  },
  patientInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  patientActions: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  historyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: '#f0f8ff',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#667eea',
  },
  historyButtonText: {
    marginLeft: spacing.xs,
    color: '#667eea',
    fontSize: 12,
    fontWeight: '600',
  },
  patientName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: spacing.xs,
  },
  patientNameTV: {
    fontSize: 28,
  },
  patientEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: spacing.xs,
  },
  patientEmailTV: {
    fontSize: 20,
  },
  patientPhone: {
    fontSize: 14,
    color: '#666',
    marginBottom: spacing.xs,
  },
  patientPhoneTV: {
    fontSize: 20,
  },
  patientDob: {
    fontSize: 12,
    color: '#999',
  },
  patientDobTV: {
    fontSize: 18,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 16,
    marginTop: spacing.xl,
  },
  emptyTextTV: {
    fontSize: 24,
  },
  emptyStateContainer: {
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
});
