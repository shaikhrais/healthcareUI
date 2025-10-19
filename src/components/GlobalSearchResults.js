import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { getPatients, getAppointments, getStaff, getTreatments } from '../services/api';

const JANE_CYAN = '#00C1CA';

export default function GlobalSearchResults({ query, onClose, onNavigate }) {
  const [results, setResults] = useState({
    patients: [],
    appointments: [],
    staff: [],
    treatments: [],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query.length >= 2) {
      performSearch(query);
    } else {
      setResults({ patients: [], appointments: [], staff: [], treatments: [] });
    }
  }, [query]);

  const performSearch = async (searchTerm) => {
    setLoading(true);
    try {
      const [patients, appointments, staff, treatments] = await Promise.all([
        getPatients({ search: searchTerm }).catch(() => []),
        getAppointments({ search: searchTerm, populate: 'patient,practitioner' }).catch(() => []),
        getStaff({ search: searchTerm }).catch(() => []),
        getTreatments({ search: searchTerm }).catch(() => []),
      ]);

      // Filter results locally as well
      const filterByQuery = (items, fields) => {
        return items.filter(item =>
          fields.some(field => {
            const value = field.split('.').reduce((obj, key) => obj?.[key], item);
            return value?.toLowerCase().includes(searchTerm.toLowerCase());
          })
        ).slice(0, 5); // Limit to 5 results per category
      };

      setResults({
        patients: filterByQuery(patients, ['firstName', 'lastName', 'email', 'phone']),
        appointments: filterByQuery(appointments, ['patient.firstName', 'patient.lastName', 'appointmentType']),
        staff: filterByQuery(staff, ['firstName', 'lastName', 'email', 'role']),
        treatments: filterByQuery(treatments, ['name', 'description']),
      });
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalResults =
    results.patients.length +
    results.appointments.length +
    results.staff.length +
    results.treatments.length;

  if (query.length < 2) {
    return null;
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={JANE_CYAN} />
            <Text style={styles.loadingText}>Searching...</Text>
          </View>
        ) : totalResults === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyText}>No results found for "{query}"</Text>
            <Text style={styles.emptyHint}>Try searching for patient names, appointments, or staff</Text>
          </View>
        ) : (
          <>
            {/* Patients */}
            {results.patients.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>👥 Patients ({results.patients.length})</Text>
                {results.patients.map((patient) => (
                  <TouchableOpacity
                    key={patient._id}
                    style={styles.resultItem}
                    onPress={() => {
                      onNavigate('Patients', { patientId: patient._id });
                      onClose();
                    }}
                  >
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {patient.firstName[0]}{patient.lastName[0]}
                      </Text>
                    </View>
                    <View style={styles.resultContent}>
                      <Text style={styles.resultTitle}>
                        {patient.firstName} {patient.lastName}
                      </Text>
                      <Text style={styles.resultSubtitle}>{patient.email}</Text>
                      {patient.phone && (
                        <Text style={styles.resultMeta}>{patient.phone}</Text>
                      )}
                    </View>
                    <Text style={styles.resultType}>Patient</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Appointments */}
            {results.appointments.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>📅 Appointments ({results.appointments.length})</Text>
                {results.appointments.map((appointment) => (
                  <TouchableOpacity
                    key={appointment._id}
                    style={styles.resultItem}
                    onPress={() => {
                      onNavigate('Schedule', { appointmentId: appointment._id });
                      onClose();
                    }}
                  >
                    <View style={styles.iconBox}>
                      <Text style={styles.iconBoxText}>📅</Text>
                    </View>
                    <View style={styles.resultContent}>
                      <Text style={styles.resultTitle}>
                        {appointment.patient?.firstName} {appointment.patient?.lastName}
                      </Text>
                      <Text style={styles.resultSubtitle}>
                        {appointment.appointmentType} - {new Date(appointment.startTime).toLocaleDateString()}
                      </Text>
                      <Text style={styles.resultMeta}>
                        {new Date(appointment.startTime).toLocaleTimeString()} ({appointment.duration} min)
                      </Text>
                    </View>
                    <View style={[styles.statusBadge, styles[`status${appointment.status}`]]}>
                      <Text style={styles.statusText}>{appointment.status}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Staff */}
            {results.staff.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>👨‍⚕️ Staff ({results.staff.length})</Text>
                {results.staff.map((staffMember) => (
                  <TouchableOpacity
                    key={staffMember._id}
                    style={styles.resultItem}
                    onPress={() => {
                      onNavigate('Staff', { staffId: staffMember._id });
                      onClose();
                    }}
                  >
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {staffMember.firstName[0]}{staffMember.lastName[0]}
                      </Text>
                    </View>
                    <View style={styles.resultContent}>
                      <Text style={styles.resultTitle}>
                        {staffMember.firstName} {staffMember.lastName}
                      </Text>
                      <Text style={styles.resultSubtitle}>{staffMember.email}</Text>
                      <Text style={styles.resultMeta}>{staffMember.role}</Text>
                    </View>
                    <Text style={styles.resultType}>Staff</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Treatments */}
            {results.treatments.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>💊 Treatments ({results.treatments.length})</Text>
                {results.treatments.map((treatment) => (
                  <TouchableOpacity
                    key={treatment._id}
                    style={styles.resultItem}
                    onPress={() => {
                      onClose();
                    }}
                  >
                    <View style={styles.iconBox}>
                      <Text style={styles.iconBoxText}>💊</Text>
                    </View>
                    <View style={styles.resultContent}>
                      <Text style={styles.resultTitle}>{treatment.name}</Text>
                      {treatment.description && (
                        <Text style={styles.resultSubtitle} numberOfLines={1}>
                          {treatment.description}
                        </Text>
                      )}
                      <Text style={styles.resultMeta}>
                        {treatment.duration} min • ${treatment.price}
                      </Text>
                    </View>
                    <Text style={styles.resultType}>Treatment</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>
                Showing {totalResults} results for "{query}"
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 65,
    left: '50%',
    marginLeft: -250,
    width: 500,
    maxHeight: 600,
    backgroundColor: 'white',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 1000,
  },
  scrollView: {
    maxHeight: 600,
  },
  loadingContainer: {
    padding: 60,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  emptyState: {
    padding: 60,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
  },
  emptyHint: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  section: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    padding: 12,
    backgroundColor: '#f9f9f9',
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: JANE_CYAN,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconBoxText: {
    fontSize: 20,
  },
  resultContent: {
    flex: 1,
  },
  resultTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  resultSubtitle: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  resultMeta: {
    fontSize: 12,
    color: '#999',
  },
  resultType: {
    fontSize: 11,
    color: '#999',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusscheduled: {
    backgroundColor: '#E8F5E9',
  },
  statusconfirmed: {
    backgroundColor: '#E3F2FD',
  },
  statuscancelled: {
    backgroundColor: '#FFEBEE',
  },
  statuscompleted: {
    backgroundColor: '#F3E5F5',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#333',
    textTransform: 'capitalize',
  },
  footer: {
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  footerText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});
