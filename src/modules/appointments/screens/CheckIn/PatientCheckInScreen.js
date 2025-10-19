import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import ConsentFormManager from '../../components/ConsentFormManager';

const PatientCheckInScreen = () => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [expectedArrivals, setExpectedArrivals] = useState([]);
  const [filteredArrivals, setFilteredArrivals] = useState([]);
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState(null);

  useEffect(() => {
    fetchExpectedArrivals();
  }, []);

  useEffect(() => {
    filterArrivals();
  }, [searchQuery, expectedArrivals]);

  const fetchExpectedArrivals = async () => {
    try {
      const response = await axios.get('/api/appointments/today');
      const upcoming = response.data.filter(
        (apt) => apt.status === 'scheduled' || apt.status === 'confirmed'
      );
      setExpectedArrivals(upcoming);
      setFilteredArrivals(upcoming);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterArrivals = () => {
    if (!searchQuery.trim()) {
      setFilteredArrivals(expectedArrivals);
      return;
    }

    const filtered = expectedArrivals.filter((apt) => {
      const patientName = `${apt.patientId?.firstName} ${apt.patientId?.lastName}`.toLowerCase();
      return patientName.includes(searchQuery.toLowerCase());
    });
    setFilteredArrivals(filtered);
  };

  const handleCheckIn = (appointment) => {
    navigation.navigate('CheckInForm', { appointment });
  };

  const handleWalkIn = () => {
    navigation.navigate('WalkInPatient');
  };

  const handleViewConsent = (appointment) => {
    setSelectedPatientId(appointment.patientId?._id);
    setShowConsentModal(true);
  };

  const handleConsentSigned = (form, consentData) => {
    console.log('Consent signed:', form, consentData);
    // Refresh patient data or update UI as needed
  };

  const getStatusColor = (time) => {
    const now = new Date();
    const aptTime = new Date(time);
    const diffMinutes = (aptTime - now) / (1000 * 60);

    if (diffMinutes < -15) return '#FF6B6B'; // Late
    if (diffMinutes < 0) return '#FFA500'; // Arrived
    if (diffMinutes < 30) return '#4CAF50'; // Soon
    return '#2196F3'; // Future
  };

  const renderAppointment = ({ item }) => {
    const patientName = `${item.patientId?.firstName} ${item.patientId?.lastName}`;
    const practitionerName = `Dr. ${item.practitionerId?.lastName}`;

    return (
      <TouchableOpacity
        style={styles.appointmentCard}
        onPress={() => handleCheckIn(item)}
      >
        <View style={styles.timeIndicator}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: getStatusColor(item.time) },
            ]}
          />
          <Text style={styles.timeText}>{item.time}</Text>
        </View>

        <View style={styles.appointmentInfo}>
          <Text style={styles.patientName}>{patientName}</Text>
          <Text style={styles.practitionerText}>{practitionerName}</Text>
          <Text style={styles.typeText}>{item.type || 'Appointment'}</Text>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.consentButton}
            onPress={() => handleViewConsent(item)}
          >
            <Ionicons name="document-text" size={16} color="#2196F3" />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.checkInButton}
            onPress={() => handleCheckIn(item)}
          >
            <Text style={styles.checkInButtonText}>Check In</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Patient Check-In</Text>
        <Text style={styles.subtitle}>
          {filteredArrivals.length} patients expected
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or appointment..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <Text style={styles.sectionTitle}>Expected Arrivals</Text>

      <FlatList
        data={filteredArrivals}
        renderItem={renderAppointment}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No expected arrivals</Text>
          </View>
        }
      />

      <View style={styles.bottomActions}>
        <TouchableOpacity
          style={styles.walkInButton}
          onPress={handleWalkIn}
        >
          <Text style={styles.walkInButtonText}>Walk-in Patient</Text>
        </TouchableOpacity>
      </View>

      {/* Consent Form Manager */}
      <ConsentFormManager
        visible={showConsentModal}
        patientId={selectedPatientId}
        onClose={() => setShowConsentModal(false)}
        onConsentSigned={handleConsentSigned}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#E3F2FD',
  },
  searchContainer: {
    padding: 15,
    backgroundColor: '#FFFFFF',
  },
  searchInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  listContainer: {
    padding: 15,
    paddingBottom: 100,
  },
  appointmentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  timeIndicator: {
    alignItems: 'center',
    marginRight: 15,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginBottom: 5,
  },
  timeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  appointmentInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  practitionerText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  typeText: {
    fontSize: 12,
    color: '#999',
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  consentButton: {
    backgroundColor: '#E3F2FD',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkInButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  checkInButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
  bottomActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 15,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  walkInButton: {
    backgroundColor: '#FF9800',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  walkInButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default PatientCheckInScreen;
