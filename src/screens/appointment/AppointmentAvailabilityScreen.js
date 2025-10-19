/**
 * Appointment Availability Screen
 * View provider schedules and book appointments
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

const AppointmentAvailabilityScreen = ({ navigation, route }) => {
  const { providerId, serviceType, date } = route.params || {};

  const [selectedProvider, setSelectedProvider] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState(date ? new Date(date) : new Date());
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [providers, setProviders] = useState([]);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [bookingInProgress, setBookingInProgress] = useState(false);

  const scrollViewRef = useRef(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedProvider && selectedDate) {
      loadAvailableSlots();
    }
  }, [selectedProvider, selectedDate]);

  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      // Load providers and service types
      const [providersData, servicesData] = await Promise.all([
        CoreLibrary.getProviders(),
        CoreLibrary.getServiceTypes()
      ]);

      setProviders(providersData);
      setServiceTypes(servicesData);

      // Auto-select provider if provided
      if (providerId) {
        const provider = providersData.find(p => p.id === providerId);
        if (provider) {
          setSelectedProvider(provider);
        }
      }

      // Auto-select service type if provided
      if (serviceType) {
        const service = servicesData.find(s => s.id === serviceType);
        if (service) {
          // Handle service selection if needed
        }
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'AppointmentAvailabilityScreen',
        error: 'Failed to load initial data',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to load appointment data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadAvailableSlots = async () => {
    if (!selectedProvider || !selectedDate) return;

    setIsLoading(true);
    try {
      const slots = await CoreLibrary.getAvailableSlots({
        providerId: selectedProvider.id,
        date: selectedDate.toISOString().split('T')[0],
        serviceType: serviceType
      });

      setAvailableSlots(slots);
      setSelectedSlot(null); // Reset selection when slots change
    } catch (error) {
      ErrorManager.logError({
        component: 'AppointmentAvailabilityScreen',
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

  const handleBookAppointment = async () => {
    if (!selectedSlot || !selectedProvider) {
      Alert.alert('Selection Required', 'Please select a time slot and provider.');
      return;
    }

    setBookingInProgress(true);

    try {
      const appointmentData = {
        providerId: selectedProvider.id,
        patientId: 'current_patient_id', // Would come from auth context
        serviceType: serviceType,
        dateTime: selectedSlot.dateTime,
        duration: selectedSlot.duration,
        location: selectedProvider.location,
        notes: '',
      };

      const result = await CoreLibrary.bookAppointment(appointmentData);

      CoreLibrary.logError({
        component: 'AppointmentAvailabilityScreen',
        error: 'Appointment booked successfully',
        libraryAttributes: { appointmentId: result.id, providerId: selectedProvider.id }
      });

      Alert.alert(
        'Success',
        'Appointment booked successfully!',
        [
          {
            text: 'View Appointment',
            onPress: () => navigation.navigate('AppointmentDetails', { appointmentId: result.id })
          },
          {
            text: 'OK',
            onPress: () => navigation.goBack()
          }
        ]
      );
    } catch (error) {
      ErrorManager.logError({
        component: 'AppointmentAvailabilityScreen',
        error: 'Appointment booking failed',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to book appointment. Please try again.');
    } finally {
      setBookingInProgress(false);
    }
  };

  const renderProviderSelector = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Select Provider</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.providerList}>
        {providers.map((provider) => (
          <TouchableOpacity
            key={provider.id}
            style={[
              styles.providerCard,
              selectedProvider?.id === provider.id && styles.providerCardSelected
            ]}
            onPress={() => setSelectedProvider(provider)}
          >
            <View style={styles.providerAvatar}>
              <Text style={styles.providerInitials}>
                {provider.name.split(' ').map(n => n[0]).join('')}
              </Text>
            </View>
            <Text style={styles.providerName}>{provider.name}</Text>
            <Text style={styles.providerSpecialty}>{provider.specialty}</Text>
            <View style={styles.providerRating}>
              <MaterialIcons name="star" size={14} color="#FFD700" />
              <Text style={styles.ratingText}>{provider.rating || '4.8'}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderDateSelector = () => (
    <View style={styles.section}>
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
          <Text style={styles.emptySubtext}>Try selecting a different date or provider</Text>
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

  const renderAppointmentSummary = () => {
    if (!selectedSlot || !selectedProvider) return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Appointment Summary</Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <MaterialIcons name="person" size={20} color="#666" />
            <Text style={styles.summaryLabel}>Provider:</Text>
            <Text style={styles.summaryValue}>{selectedProvider.name}</Text>
          </View>

          <View style={styles.summaryRow}>
            <MaterialIcons name="event" size={20} color="#666" />
            <Text style={styles.summaryLabel}>Date:</Text>
            <Text style={styles.summaryValue}>
              {selectedDate.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric'
              })}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <MaterialIcons name="schedule" size={20} color="#666" />
            <Text style={styles.summaryLabel}>Time:</Text>
            <Text style={styles.summaryValue}>
              {new Date(selectedSlot.dateTime).toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
              })}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <MaterialIcons name="location-on" size={20} color="#666" />
            <Text style={styles.summaryLabel}>Location:</Text>
            <Text style={styles.summaryValue}>{selectedProvider.location}</Text>
          </View>

          <View style={styles.summaryRow}>
            <MaterialIcons name="attach-money" size={20} color="#666" />
            <Text style={styles.summaryLabel}>Estimated Cost:</Text>
            <Text style={styles.summaryValue}>${selectedSlot.cost || 'TBD'}</Text>
          </View>
        </View>
      </View>
    );
  };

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
        <Text style={styles.headerTitle}>Book Appointment</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Content */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
      >
        {renderProviderSelector()}
        {renderDateSelector()}
        {renderTimeSlots()}
        {renderAppointmentSummary()}
      </ScrollView>

      {/* Book Button */}
      {selectedSlot && selectedProvider && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.bookButton, bookingInProgress && styles.bookButtonDisabled]}
            onPress={handleBookAppointment}
            disabled={bookingInProgress}
          >
            {bookingInProgress ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <>
                <Text style={styles.bookButtonText}>Book Appointment</Text>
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
  providerList: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  providerCard: {
    alignItems: 'center',
    padding: 16,
    marginRight: 12,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#DEE2E6',
    minWidth: 100,
  },
  providerCardSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#F0F8FF',
  },
  providerAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  providerInitials: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
  },
  providerName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  providerSpecialty: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginBottom: 4,
  },
  providerRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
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
  summaryCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    flex: 2,
  },
  footer: {
    padding: 20,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  bookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#28A745',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  bookButtonDisabled: {
    backgroundColor: '#6C757D',
  },
  bookButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
});

export default AppointmentAvailabilityScreen;