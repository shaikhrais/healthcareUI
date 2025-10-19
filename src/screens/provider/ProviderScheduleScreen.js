/**
 * Provider Schedule Screen
 * Provider schedule management with calendar sync
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  Alert,
  ActivityIndicator,
  FlatList,
  Modal,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { Calendar } from 'react-native-calendars';
import CoreLibrary from '../../core/registry';
import { ErrorManager } from '../../shared/ErrorManager';

const ProviderScheduleScreen = ({ navigation, route }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [appointments, setAppointments] = useState([]);
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showProviderModal, setShowProviderModal] = useState(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [markedDates, setMarkedDates] = useState({});
  const [calendarView, setCalendarView] = useState(true);

  useEffect(() => {
    loadProviders();
  }, []);

  useEffect(() => {
    if (selectedProvider) {
      loadAppointments();
      loadMarkedDates();
    }
  }, [selectedProvider, selectedDate]);

  const loadProviders = async () => {
    try {
      setIsLoading(true);
      const providerData = await CoreLibrary.getProviders();
      setProviders(providerData);
      // Set first provider as default if available
      if (providerData.length > 0 && !selectedProvider) {
        setSelectedProvider(providerData[0]);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'ProviderScheduleScreen',
        error: 'Failed to load providers',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to load providers. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadAppointments = async () => {
    try {
      const appointmentData = await CoreLibrary.getProviderAppointments(
        selectedProvider.id,
        selectedDate
      );
      setAppointments(appointmentData);
    } catch (error) {
      ErrorManager.logError({
        component: 'ProviderScheduleScreen',
        error: 'Failed to load appointments',
        stack: error.stack
      });
    }
  };

  const loadMarkedDates = async () => {
    try {
      const availability = await CoreLibrary.getProviderAvailability(selectedProvider.id);
      const marked = {};

      availability.forEach(date => {
        const dateStr = date.date;
        const hasAppointments = date.appointments > 0;
        const isAvailable = date.available;

        marked[dateStr] = {
          marked: hasAppointments,
          selected: dateStr === selectedDate,
          selectedColor: hasAppointments ? '#007AFF' : '#28A745',
          dotColor: hasAppointments ? '#DC3545' : '#28A745',
        };
      });

      setMarkedDates(marked);
    } catch (error) {
      ErrorManager.logError({
        component: 'ProviderScheduleScreen',
        error: 'Failed to load availability',
        stack: error.stack
      });
    }
  };

  const bookAppointment = async (timeSlot) => {
    try {
      const appointmentData = {
        providerId: selectedProvider.id,
        date: selectedDate,
        time: timeSlot,
        type: 'consultation',
      };

      const result = await CoreLibrary.bookAppointment(appointmentData);

      if (result.success) {
        Alert.alert(
          'Appointment Booked',
          `Your appointment with ${selectedProvider.name} has been scheduled for ${formatDateTime(selectedDate, timeSlot)}.`,
          [
            {
              text: 'View Details',
              onPress: () => navigation.navigate('AppointmentDetails', { appointmentId: result.appointmentId }),
            },
            {
              text: 'OK',
              style: 'default',
            },
          ]
        );

        // Reload appointments
        loadAppointments();
        loadMarkedDates();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'ProviderScheduleScreen',
        error: 'Failed to book appointment',
        stack: error.stack
      });
      Alert.alert('Booking Failed', 'Unable to book appointment. Please try again.');
    }
  };

  const cancelAppointment = async (appointmentId) => {
    Alert.alert(
      'Cancel Appointment',
      'Are you sure you want to cancel this appointment?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await CoreLibrary.cancelAppointment(appointmentId);

              if (result.success) {
                Alert.alert('Success', 'Appointment cancelled successfully.');
                loadAppointments();
                loadMarkedDates();
              } else {
                throw new Error(result.error);
              }
            } catch (error) {
              ErrorManager.logError({
                component: 'ProviderScheduleScreen',
                error: 'Failed to cancel appointment',
                stack: error.stack
              });
              Alert.alert('Error', 'Failed to cancel appointment. Please try again.');
            }
          },
        },
      ]
    );
  };

  const formatDateTime = (date, time) => {
    const dateObj = new Date(date);
    const timeObj = new Date(`2000-01-01T${time}`);
    return `${dateObj.toLocaleDateString()} at ${timeObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  const formatTime = (timeString) => {
    const time = new Date(`2000-01-01T${timeString}`);
    return time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getAppointmentStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return '#28A745';
      case 'pending':
        return '#FFC107';
      case 'cancelled':
        return '#DC3545';
      default:
        return '#6C757D';
    }
  };

  const renderProviderItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.providerItem,
        selectedProvider?.id === item.id && styles.providerSelected
      ]}
      onPress={() => {
        setSelectedProvider(item);
        setShowProviderModal(false);
      }}
    >
      <View style={styles.providerAvatar}>
        <MaterialIcons name="person" size={24} color="#007AFF" />
      </View>

      <View style={styles.providerInfo}>
        <Text style={[
          styles.providerName,
          selectedProvider?.id === item.id && styles.providerNameSelected
        ]}>
          {item.name}
        </Text>
        <Text style={styles.providerSpecialty}>
          {item.specialty}
        </Text>
        <Text style={styles.providerLocation}>
          {item.location}
        </Text>
      </View>

      {selectedProvider?.id === item.id && (
        <MaterialIcons name="check-circle" size={24} color="#007AFF" />
      )}
    </TouchableOpacity>
  );

  const renderAppointmentItem = ({ item }) => (
    <TouchableOpacity
      style={styles.appointmentItem}
      onPress={() => {
        setSelectedAppointment(item);
        setShowAppointmentModal(true);
      }}
    >
      <View style={styles.appointmentTime}>
        <Text style={styles.appointmentTimeText}>
          {formatTime(item.time)}
        </Text>
      </View>

      <View style={styles.appointmentInfo}>
        <Text style={styles.appointmentPatient} numberOfLines={1}>
          {item.patientName}
        </Text>
        <Text style={styles.appointmentType}>
          {item.type}
        </Text>
      </View>

      <View style={[
        styles.appointmentStatus,
        { backgroundColor: getAppointmentStatusColor(item.status) }
      ]}>
        <Text style={styles.appointmentStatusText}>
          {item.status.toUpperCase()}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderTimeSlot = (timeSlot) => {
    const isBooked = appointments.some(apt => apt.time === timeSlot);
    const isPast = new Date(`${selectedDate}T${timeSlot}`) < new Date();

    return (
      <TouchableOpacity
        key={timeSlot}
        style={[
          styles.timeSlot,
          isBooked && styles.timeSlotBooked,
          isPast && styles.timeSlotPast
        ]}
        onPress={() => {
          if (!isBooked && !isPast) {
            bookAppointment(timeSlot);
          }
        }}
        disabled={isBooked || isPast}
      >
        <Text style={[
          styles.timeSlotText,
          (isBooked || isPast) && styles.timeSlotTextDisabled
        ]}>
          {formatTime(timeSlot)}
        </Text>
        {isBooked && (
          <MaterialIcons name="event-busy" size={16} color="#DC3545" />
        )}
      </TouchableOpacity>
    );
  };

  const renderAppointmentModal = () => (
    <Modal
      visible={showAppointmentModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowAppointmentModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {selectedAppointment && (
            <>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Appointment Details</Text>
                <TouchableOpacity
                  onPress={() => setShowAppointmentModal(false)}
                  style={styles.modalCloseButton}
                >
                  <MaterialIcons name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>

              <View style={styles.appointmentDetails}>
                <View style={styles.detailRow}>
                  <MaterialIcons name="person" size={20} color="#666" />
                  <Text style={styles.detailText}>
                    {selectedAppointment.patientName}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <MaterialIcons name="event" size={20} color="#666" />
                  <Text style={styles.detailText}>
                    {formatDateTime(selectedAppointment.date, selectedAppointment.time)}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <MaterialIcons name="local-hospital" size={20} color="#666" />
                  <Text style={styles.detailText}>
                    {selectedAppointment.type}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <MaterialIcons name="info" size={20} color="#666" />
                  <Text style={styles.detailText}>
                    Status: {selectedAppointment.status}
                  </Text>
                </View>

                {selectedAppointment.notes && (
                  <View style={styles.detailRow}>
                    <MaterialIcons name="notes" size={20} color="#666" />
                    <Text style={styles.detailText}>
                      {selectedAppointment.notes}
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelAppointmentButton}
                  onPress={() => cancelAppointment(selectedAppointment.id)}
                >
                  <Text style={styles.cancelAppointmentText}>Cancel Appointment</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.rescheduleButton}
                  onPress={() => {
                    setShowAppointmentModal(false);
                    navigation.navigate('RescheduleAppointment', { appointment: selectedAppointment });
                  }}
                >
                  <Text style={styles.rescheduleButtonText}>Reschedule</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );

  const renderProviderModal = () => (
    <Modal
      visible={showProviderModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowProviderModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Provider</Text>
            <TouchableOpacity
              onPress={() => setShowProviderModal(false)}
              style={styles.modalCloseButton}
            >
              <MaterialIcons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <FlatList
            data={providers}
            renderItem={renderProviderItem}
            keyExtractor={(item) => item.id}
            style={styles.providersList}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>
    </Modal>
  );

  if (isLoading && providers.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading providers...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Provider Schedule</Text>
        <TouchableOpacity
          style={styles.viewToggle}
          onPress={() => setCalendarView(!calendarView)}
        >
          <MaterialIcons
            name={calendarView ? "list" : "calendar-today"}
            size={24}
            color="#007AFF"
          />
        </TouchableOpacity>
      </View>

      {/* Provider Selector */}
      <TouchableOpacity
        style={styles.providerSelector}
        onPress={() => setShowProviderModal(true)}
      >
        <View style={styles.providerSelectorContent}>
          <View style={styles.providerAvatar}>
            <MaterialIcons name="person" size={20} color="#007AFF" />
          </View>
          <View style={styles.providerSelectorInfo}>
            <Text style={styles.providerSelectorName}>
              {selectedProvider?.name || 'Select Provider'}
            </Text>
            <Text style={styles.providerSelectorSpecialty}>
              {selectedProvider?.specialty}
            </Text>
          </View>
        </View>
        <MaterialIcons name="keyboard-arrow-down" size={24} color="#666" />
      </TouchableOpacity>

      {calendarView ? (
        /* Calendar View */
        <View style={styles.calendarContainer}>
          <Calendar
            current={selectedDate}
            onDayPress={(day) => setSelectedDate(day.dateString)}
            markedDates={markedDates}
            theme={{
              selectedDayBackgroundColor: '#007AFF',
              todayTextColor: '#007AFF',
              arrowColor: '#007AFF',
            }}
          />

          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#28A745' }]} />
              <Text style={styles.legendText}>Available</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#007AFF' }]} />
              <Text style={styles.legendText}>Has Appointments</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#DC3545' }]} />
              <Text style={styles.legendText}>Fully Booked</Text>
            </View>
          </View>
        </View>
      ) : (
        /* List View */
        <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={false}>
          <Text style={styles.selectedDateText}>
            {new Date(selectedDate).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </Text>

          <View style={styles.appointmentsList}>
            {appointments.length === 0 ? (
              <View style={styles.emptyContainer}>
                <MaterialIcons name="event-note" size={64} color="#CCC" />
                <Text style={styles.emptyTitle}>No appointments</Text>
                <Text style={styles.emptyText}>
                  No appointments scheduled for this date.
                </Text>
              </View>
            ) : (
              appointments.map((appointment, index) => (
                <View key={appointment.id || index}>
                  {renderAppointmentItem({ item: appointment })}
                </View>
              ))
            )}
          </View>
        </ScrollView>
      )}

      {/* Time Slots for Calendar View */}
      {calendarView && selectedProvider && (
        <View style={styles.timeSlotsContainer}>
          <Text style={styles.timeSlotsTitle}>Available Times</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.timeSlotsScroll}
          >
            {['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'].map(renderTimeSlot)}
          </ScrollView>
        </View>
      )}

      {renderProviderModal()}
      {renderAppointmentModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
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
  viewToggle: {
    padding: 8,
  },
  providerSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF',
    margin: 20,
    marginBottom: 0,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  providerSelectorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  providerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F8FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  providerSelectorInfo: {
    flex: 1,
  },
  providerSelectorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  providerSelectorSpecialty: {
    fontSize: 12,
    color: '#666',
  },
  calendarContainer: {
    flex: 1,
    padding: 20,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
    paddingVertical: 16,
    backgroundColor: '#FFF',
    borderRadius: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
  listContainer: {
    flex: 1,
    padding: 20,
  },
  selectedDateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  appointmentsList: {
    flex: 1,
  },
  appointmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  appointmentTime: {
    width: 80,
  },
  appointmentTimeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  appointmentInfo: {
    flex: 1,
  },
  appointmentPatient: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  appointmentType: {
    fontSize: 12,
    color: '#666',
  },
  appointmentStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  appointmentStatusText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '600',
  },
  timeSlotsContainer: {
    backgroundColor: '#FFF',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  timeSlotsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  timeSlotsScroll: {
    marginBottom: 10,
  },
  timeSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F8FF',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  timeSlotBooked: {
    backgroundColor: '#FFF5F5',
    borderColor: '#DC3545',
  },
  timeSlotPast: {
    backgroundColor: '#F8F9FA',
    borderColor: '#E9ECEF',
  },
  timeSlotText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  timeSlotTextDisabled: {
    color: '#666',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  modalCloseButton: {
    padding: 4,
  },
  providersList: {
    maxHeight: 400,
  },
  providerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
  },
  providerSelected: {
    backgroundColor: '#F0F8FF',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  providerInfo: {
    flex: 1,
  },
  providerName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  providerNameSelected: {
    color: '#007AFF',
  },
  providerSpecialty: {
    fontSize: 12,
    color: '#666',
  },
  providerLocation: {
    fontSize: 12,
    color: '#666',
  },
  appointmentDetails: {
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  detailText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
    flex: 1,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelAppointmentButton: {
    flex: 1,
    backgroundColor: '#DC3545',
    borderRadius: 8,
    paddingVertical: 16,
    marginRight: 8,
    alignItems: 'center',
  },
  cancelAppointmentText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  rescheduleButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 16,
    marginLeft: 8,
    alignItems: 'center',
  },
  rescheduleButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ProviderScheduleScreen;