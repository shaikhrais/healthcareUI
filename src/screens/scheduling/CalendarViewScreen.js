import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BaseView from '../../views/BaseView';
import CoreLibrary from '../../../core/registry';

class CalendarViewScreen extends BaseView {
  constructor(props) {
    super(props);
    this.state = {
      ...this.state,
      currentDate: new Date(),
      appointments: [],
      selectedDate: null,
      loading: false,
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.loadAppointments();
  }

  loadAppointments = async () => {
    this.setState({ loading: true });
    try {
      // Simulate loading appointment data
      const mockAppointments = [
        {
          id: 1,
          date: '2025-10-18',
          time: '09:00',
          patientName: 'John Doe',
          provider: 'Dr. Sarah Johnson',
          type: 'Follow-up',
          status: 'confirmed'
        },
        {
          id: 2,
          date: '2025-10-18',
          time: '10:30',
          patientName: 'Jane Smith',
          provider: 'Dr. Michael Chen',
          type: 'Consultation',
          status: 'confirmed'
        },
        {
          id: 3,
          date: '2025-10-18',
          time: '14:00',
          patientName: 'Bob Johnson',
          provider: 'Dr. Emily Davis',
          type: 'Check-up',
          status: 'pending'
        },
        {
          id: 4,
          date: '2025-10-19',
          time: '11:00',
          patientName: 'Alice Brown',
          provider: 'Dr. Sarah Johnson',
          type: 'Consultation',
          status: 'confirmed'
        },
      ];
      this.setState({ appointments: mockAppointments });
    } catch (error) {
      this.setError('appointments', 'Failed to load appointments');
    } finally {
      this.setState({ loading: false });
    }
  };

  getAppointmentsForDate = (dateString) => {
    return this.state.appointments.filter(apt => apt.date === dateString);
  };

  handleDateSelect = (dateString) => {
    this.setState({ selectedDate: dateString });
  };

  renderAppointmentCard = (appointment) => {
    return (
      <View key={appointment.id} style={styles.appointmentCard} testID={`appointment-${appointment.id}`}>
        <View style={styles.appointmentHeader}>
          <Text style={styles.appointmentTime}>{appointment.time}</Text>
          <View style={[styles.statusIndicator, styles[`status${appointment.status}`]]}>
            <Text style={styles.statusText}>{appointment.status}</Text>
          </View>
        </View>
        <View style={styles.appointmentDetails}>
          <Text style={styles.patientName}>{appointment.patientName}</Text>
          <Text style={styles.providerName}>{appointment.provider}</Text>
          <Text style={styles.appointmentType}>{appointment.type}</Text>
        </View>
      </View>
    );
  };

  renderDateCard = (dateString) => {
    const appointments = this.getAppointmentsForDate(dateString);
    const isSelected = this.state.selectedDate === dateString;
    const date = new Date(dateString);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    const dayNumber = date.getDate();

    return (
      <TouchableOpacity
        key={dateString}
        style={[styles.dateCard, isSelected && styles.selectedDateCard]}
        onPress={() => this.handleDateSelect(dateString)}
        testID={`date-card-${dateString}`}
      >
        <Text style={styles.dayName}>{dayName}</Text>
        <Text style={styles.dayNumber}>{dayNumber}</Text>
        {appointments.length > 0 && (
          <View style={styles.appointmentCount}>
            <Text style={styles.appointmentCountText}>{appointments.length}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  render() {
    const { appointments, selectedDate, loading } = this.state;
    const selectedAppointments = selectedDate ? this.getAppointmentsForDate(selectedDate) : [];

    // Generate next 7 days for calendar
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }

    return this.renderWithWrapper(
      <ScrollView style={styles.container} testID="calendar-scroll-view">
        <Text style={styles.title}>Calendar View</Text>

        {loading ? (
          <Text style={styles.loadingText}>Loading calendar...</Text>
        ) : (
          <>
            <View style={styles.calendarStrip}>
              {dates.map(this.renderDateCard)}
            </View>

            {selectedDate && (
              <View style={styles.appointmentsContainer}>
                <Text style={styles.selectedDateText}>
                  {new Date(selectedDate).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </Text>

                {selectedAppointments.length > 0 ? (
                  selectedAppointments.map(this.renderAppointmentCard)
                ) : (
                  <Text style={styles.noAppointmentsText}>No appointments scheduled</Text>
                )}
              </View>
            )}

            {!selectedDate && (
              <View style={styles.instructionsContainer}>
                <Text style={styles.instructionsText}>
                  Select a date to view appointments
                </Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212529',
    textAlign: 'center',
    marginVertical: 20,
  },
  calendarStrip: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: 16,
    marginBottom: 20,
  },
  dateCard: {
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    minWidth: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  selectedDateCard: {
    backgroundColor: '#007bff',
  },
  dayName: {
    fontSize: 12,
    color: '#6c757d',
    marginBottom: 4,
  },
  dayNumber: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
  },
  appointmentCount: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#dc3545',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appointmentCountText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  appointmentsContainer: {
    marginHorizontal: 16,
  },
  selectedDateText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 16,
    textAlign: 'center',
  },
  appointmentCard: {
    backgroundColor: '#ffffff',
    marginBottom: 12,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  appointmentTime: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
  },
  statusIndicator: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusconfirmed: {
    backgroundColor: '#d4edda',
  },
  statuspending: {
    backgroundColor: '#fff3cd',
  },
  statuscancelled: {
    backgroundColor: '#f8d7da',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  appointmentDetails: {
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
    paddingTop: 12,
  },
  patientName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 4,
  },
  providerName: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 2,
  },
  appointmentType: {
    fontSize: 14,
    color: '#495057',
    fontStyle: 'italic',
  },
  noAppointmentsText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#6c757d',
    marginTop: 40,
  },
  instructionsContainer: {
    alignItems: 'center',
    marginTop: 40,
  },
  instructionsText: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
  },
  loadingText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#6c757d',
    marginTop: 40,
  },
});

export default CalendarViewScreen;