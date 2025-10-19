/**
 * Appointment Reschedule Screen
 * Reschedule existing appointments with provider availability
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Platform,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import CoreLibrary from '../../core/registry';
import { ErrorManager } from '../../shared/ErrorManager';

const { width } = Dimensions.get('window');

const AppointmentRescheduleScreen = ({ navigation, route }) => {
  const { appointmentId } = route.params || {};

  const [appointment, setAppointment] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [reschedulingInProgress, setReschedulingInProgress] = useState(false);

  const scrollViewRef = useRef(null);

  useEffect(() => {
    if (appointmentId) {
      loadAppointmentDetails();
    }
  }, [appointmentId]);

  useEffect(() => {
    if (appointment && selectedDate) {
      loadAvailableSlots();
    }
  }, [appointment, selectedDate]);

  const loadAppointmentDetails = async () => {
    setIsLoading(true);
    try {
      const appointmentData = await CoreLibrary.getAppointmentDetails(appointmentId);
      setAppointment(appointmentData);

      // Set initial date to current appointment date
      const appointmentDate = new Date(appointmentData.dateTime);
      setSelectedDate(appointmentDate);
    } catch (error) {
      ErrorManager.logError({
        component: 'AppointmentRescheduleScreen',
        error: 'Failed to load appointment details',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to load appointment details. Please try again.');
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  };

  const loadAvailableSlots = async () => {
    if (!appointment || !selectedDate) return;

    setIsLoading(true);
    try {
      const slots = await CoreLibrary.getAvailableSlots({
        providerId: appointment.providerId,
        date: selectedDate.toISOString().split('T')[0],
        serviceType: appointment.serviceType,
        excludeAppointmentId: appointmentId, // Don't show current appointment slot
      });

      setAvailableSlots(slots);
      setSelectedSlot(null); // Reset selection when slots change
    } catch (error) {
      ErrorManager.logError({
        component: 'AppointmentRescheduleScreen',
        error: 'Failed to load available slots',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to load available time slots. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDateChange = (direction) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + direction);
    setSelectedDate(newDate);
  };

  const handleSlotSelection = (slot) => {
    setSelectedSlot(slot);
  };

  const handleRescheduleAppointment = async () => {
    if (!selectedSlot) {
      Alert.alert('Selection Required', 'Please select a new time slot.');
      return;
    }

    // Check if selected slot is the same as current appointment
    const currentDateTime = new Date(appointment.dateTime).toISOString();
    const selectedDateTime = new Date(selectedSlot.dateTime).toISOString();

    if (currentDateTime === selectedDateTime) {
      Alert.alert('No Change', 'Please select a different time slot.');
      return;
    }

    setReschedulingInProgress(true);

    try {
      const rescheduleData = {
        appointmentId,
        newDateTime: selectedSlot.dateTime,
        reason: 'Patient requested reschedule',
      };

      const result = await CoreLibrary.rescheduleAppointment(rescheduleData);

      CoreLibrary.logError({
        component: 'AppointmentRescheduleScreen',
        error: 'Appointment rescheduled successfully',
        libraryAttributes: { appointmentId, newDateTime: selectedSlot.dateTime }
      });

      Alert.alert(
        'Success',
        'Appointment rescheduled successfully!',
        [
          {
            text: 'View Appointment',
            onPress: () => navigation.navigate('AppointmentDetails', { appointmentId })
          },
          {
            text: 'OK',
            onPress: () => navigation.goBack()
          }
        ]
      );
    } catch (error) {
      ErrorManager.logError({
        component: 'AppointmentRescheduleScreen',
        error: 'Appointment reschedule failed',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to reschedule appointment. Please try again.');
    } finally {
      setReschedulingInProgress(false);
    }
  };

  const renderAppointmentDetails = () => {
    if (!appointment) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Current Appointment</Text>

        <View style={styles.appointmentCard}>
          <View style={styles.appointmentHeader}>
            <View style={styles.providerInfo}>
              <View style={styles.providerAvatar}>
                <Text style={styles.providerInitials}>
                  {appointment.providerName.split(' ').map(n => n[0]).join('')}
                </Text>
              </View>
              <View>
                <Text style={styles.providerName}>{appointment.providerName}</Text>
                <Text style={styles.providerSpecialty}>{appointment.providerSpecialty}</Text>
              </View>
            </View>
            <View style={styles.appointmentStatus}>
              <Text style={styles.statusText}>{appointment.status}</Text>
            </View>
          </View>

          <View style={styles.appointmentDetails}>
            <View style={styles.detailRow}>
              <MaterialIcons name="event" size={20} color="#666" />
              <Text style={styles.detailText}>
                {new Date(appointment.dateTime).toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <MaterialIcons name="schedule" size={20} color="#666" />
              <Text style={styles.detailText}>
                {new Date(appointment.dateTime).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                })}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <MaterialIcons name="location-on" size={20} color="#666" />
              <Text style={styles.detailText}>{appointment.location}</Text>
            </View>

            <View style={styles.detailRow}>
              <MaterialIcons name="medical-services" size={20} color="#666" />
              <Text style={styles.detailText}>{appointment.serviceType}</Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderDateSelector = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Select New Date</Text>

      <View style={styles.dateHeader}>
        <TouchableOpacity
          onPress={() => handleDateChange(-1)}
          style={styles.dateArrow}
        >
          <MaterialIcons name="chevron-left" size={24} color="#007AFF" />
        </TouchableOpacity>

        <View style={styles.dateDisplay}>
          <Text style={styles.dateText}>
            {selectedDate.toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </Text>
          <Text style={styles.dayText}>
            {selectedDate.toLocaleDateString('en-US', { weekday: 'short' })}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => handleDateChange(1)}
          style={styles.dateArrow}
        >
          <MaterialIcons name="chevron-right" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderTimeSlots = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Available Times</Text>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading available times...</Text>
        </View>
      ) : availableSlots.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialIcons name="event-busy" size={48} color="#CCC" />
          <Text style={styles.emptyText}>No available slots for this date</Text>
          <Text style={styles.emptySubtext}>Try selecting a different date</Text>
        </View>
      ) : (
        <View style={styles.slotsGrid}>
          {availableSlots.map((slot) => (
            <TouchableOpacity
              key={slot.id}
              style={[
                styles.timeSlot,
                selectedSlot?.id === slot.id && styles.timeSlotSelected
              ]}
              onPress={() => handleSlotSelection(slot)}
            >
              <Text style={[
                styles.timeSlotText,
                selectedSlot?.id === slot.id && styles.timeSlotTextSelected
              ]}>
                {new Date(slot.dateTime).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                })}
              </Text>
              <Text style={styles.durationText}>{slot.duration} min</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );

  const renderRescheduleSummary = () => {
    if (!selectedSlot || !appointment) return null;

    const currentDateTime = new Date(appointment.dateTime);
    const newDateTime = new Date(selectedSlot.dateTime);

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Reschedule Summary</Text>

        <View style={styles.summaryContainer}>
          <View style={styles.summarySection}>
            <Text style={styles.summarySectionTitle}>Current Appointment</Text>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryDate}>
                {currentDateTime.toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric'
                })}
              </Text>
              <Text style={styles.summaryTime}>
                {currentDateTime.toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                })}
              </Text>
            </View>
          </View>

          <View style={styles.arrowContainer}>
            <MaterialIcons name="arrow-forward" size={24} color="#007AFF" />
          </View>

          <View style={styles.summarySection}>
            <Text style={styles.summarySectionTitle}>New Appointment</Text>
            <View style={[styles.summaryCard, styles.summaryCardNew]}>
              <Text style={styles.summaryDate}>
                {newDateTime.toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric'
                })}
              </Text>
              <Text style={styles.summaryTime}>
                {newDateTime.toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                })}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.rescheduleNote}>
          <MaterialIcons name="info" size={20} color="#856404" />
          <Text style={styles.rescheduleNoteText}>
            Rescheduling will send notifications to you and your provider.
            Original appointment will be cancelled and replaced with the new time.
          </Text>
        </View>
      </View>
    );
  };

  if (isLoading && !appointment) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingScreenText}>Loading appointment details...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reschedule Appointment</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Content */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
      >
        {renderAppointmentDetails()}
        {renderDateSelector()}
        {renderTimeSlots()}
        {renderRescheduleSummary()}
      </ScrollView>

      {/* Reschedule Button */}
      {selectedSlot && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.rescheduleButton, reschedulingInProgress && styles.rescheduleButtonDisabled]}
            onPress={handleRescheduleAppointment}
            disabled={reschedulingInProgress}
          >
            {reschedulingInProgress ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <>
                <Text style={styles.rescheduleButtonText}>Confirm Reschedule</Text>
                <MaterialIcons name="event-available" size={20} color="#FFF" />
              </>
            )}
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingScreenText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  section: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  appointmentCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  providerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  providerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  providerInitials: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  providerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  providerSpecialty: {
    fontSize: 14,
    color: '#666',
  },
  appointmentStatus: {
    backgroundColor: '#28A745',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '500',
  },
  appointmentDetails: {
    borderTopWidth: 1,
    borderTopColor: '#DEE2E6',
    paddingTop: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
    flex: 1,
  },
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateArrow: {
    padding: 8,
  },
  dateDisplay: {
    alignItems: 'center',
    flex: 1,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  dayText: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  timeSlot: {
    width: (width - 60) / 3,
    padding: 12,
    marginBottom: 12,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DEE2E6',
    alignItems: 'center',
  },
  timeSlotSelected: {
    backgroundColor: '#E3F2FD',
    borderColor: '#007AFF',
  },
  timeSlotText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  timeSlotTextSelected: {
    color: '#007AFF',
  },
  durationText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  summaryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  summarySection: {
    flex: 1,
    alignItems: 'center',
  },
  summarySectionTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginBottom: 8,
  },
  summaryCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DEE2E6',
  },
  summaryCardNew: {
    backgroundColor: '#E8F5E8',
    borderColor: '#28A745',
  },
  summaryDate: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  summaryTime: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 4,
  },
  arrowContainer: {
    paddingHorizontal: 16,
  },
  rescheduleNote: {
    flexDirection: 'row',
    backgroundColor: '#FFF3CD',
    borderRadius: 8,
    padding: 12,
    alignItems: 'flex-start',
  },
  rescheduleNoteText: {
    fontSize: 14,
    color: '#856404',
    marginLeft: 8,
    flex: 1,
    lineHeight: 20,
  },
  footer: {
    padding: 20,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  rescheduleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#28A745',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  rescheduleButtonDisabled: {
    backgroundColor: '#6C757D',
  },
  rescheduleButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
});

export default AppointmentRescheduleScreen;