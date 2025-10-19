import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BaseView from '../../views/BaseView';
import CoreLibrary from '../../../core/registry';

class AppointmentBookingScreen extends BaseView {
  constructor(props) {
    super(props);
    this.state = {
      ...this.state,
      selectedProvider: null,
      selectedDate: null,
      selectedTime: null,
      patientName: '',
      appointmentType: '',
      notes: '',
      providers: [],
      availableSlots: [],
      loading: false,
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.loadProviders();
  }

  loadProviders = async () => {
    this.setState({ loading: true });
    try {
      // Simulate loading provider data
      const mockProviders = [
        {
          id: 1,
          name: 'Dr. Sarah Johnson',
          specialty: 'Family Medicine',
          rating: 4.8,
          availability: ['09:00', '10:00', '11:00', '14:00', '15:00']
        },
        {
          id: 2,
          name: 'Dr. Michael Chen',
          specialty: 'Cardiology',
          rating: 4.9,
          availability: ['08:00', '09:30', '13:00', '14:30', '16:00']
        },
        {
          id: 3,
          name: 'Dr. Emily Davis',
          specialty: 'Pediatrics',
          rating: 4.7,
          availability: ['10:00', '11:00', '12:00', '15:00', '16:00']
        },
      ];
      this.setState({ providers: mockProviders });
    } catch (error) {
      this.setError('providers', 'Failed to load providers');
    } finally {
      this.setState({ loading: false });
    }
  };

  handleProviderSelect = (provider) => {
    this.setState({
      selectedProvider: provider,
      selectedTime: null,
      availableSlots: provider.availability
    });
  };

  handleTimeSelect = (time) => {
    this.setState({ selectedTime: time });
  };

  handleDateSelect = (date) => {
    this.setState({ selectedDate: date });
  };

  handleBookAppointment = async () => {
    const { selectedProvider, selectedDate, selectedTime, patientName, appointmentType } = this.state;

    if (!selectedProvider || !selectedDate || !selectedTime || !patientName || !appointmentType) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    this.setState({ loading: true });
    try {
      // Simulate booking appointment
      await new Promise(resolve => setTimeout(resolve, 1000));

      Alert.alert(
        'Success',
        'Appointment booked successfully!',
        [
          {
            text: 'OK',
            onPress: () => {
              // Reset form
              this.setState({
                selectedProvider: null,
                selectedDate: null,
                selectedTime: null,
                patientName: '',
                appointmentType: '',
                notes: '',
                availableSlots: [],
              });
            }
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to book appointment. Please try again.');
    } finally {
      this.setState({ loading: false });
    }
  };

  renderProviderCard = (provider) => {
    const isSelected = this.state.selectedProvider?.id === provider.id;

    return (
      <TouchableOpacity
        key={provider.id}
        style={[styles.providerCard, isSelected && styles.selectedProviderCard]}
        onPress={() => this.handleProviderSelect(provider)}
        testID={`provider-${provider.id}`}
      >
        <View style={styles.providerInfo}>
          <Text style={styles.providerName}>{provider.name}</Text>
          <Text style={styles.providerSpecialty}>{provider.specialty}</Text>
          <View style={styles.ratingContainer}>
            <Text style={styles.ratingText}>★ {provider.rating}</Text>
          </View>
        </View>
        {isSelected && (
          <View style={styles.selectedIndicator}>
            <Text style={styles.selectedText}>Selected</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  renderTimeSlot = (time) => {
    const isSelected = this.state.selectedTime === time;

    return (
      <TouchableOpacity
        key={time}
        style={[styles.timeSlot, isSelected && styles.selectedTimeSlot]}
        onPress={() => this.handleTimeSelect(time)}
        testID={`time-slot-${time}`}
      >
        <Text style={[styles.timeSlotText, isSelected && styles.selectedTimeSlotText]}>
          {time}
        </Text>
      </TouchableOpacity>
    );
  };

  renderDateOption = (dateString) => {
    const isSelected = this.state.selectedDate === dateString;
    const date = new Date(dateString);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    const dayNumber = date.getDate();
    const monthName = date.toLocaleDateString('en-US', { month: 'short' });

    return (
      <TouchableOpacity
        key={dateString}
        style={[styles.dateOption, isSelected && styles.selectedDateOption]}
        onPress={() => this.handleDateSelect(dateString)}
        testID={`date-option-${dateString}`}
      >
        <Text style={styles.dayName}>{dayName}</Text>
        <Text style={styles.dayNumber}>{dayNumber}</Text>
        <Text style={styles.monthName}>{monthName}</Text>
      </TouchableOpacity>
    );
  };

  render() {
    const {
      providers,
      selectedProvider,
      selectedDate,
      selectedTime,
      patientName,
      appointmentType,
      notes,
      availableSlots,
      loading
    } = this.state;

    // Generate next 7 days for date selection
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }

    return this.renderWithWrapper(
      <ScrollView style={styles.container} testID="booking-scroll-view">
        <Text style={styles.title}>Book Appointment</Text>

        {loading ? (
          <Text style={styles.loadingText}>Processing...</Text>
        ) : (
          <>
            {/* Provider Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Select Provider</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.providersScroll}>
                {providers.map(this.renderProviderCard)}
              </ScrollView>
            </View>

            {/* Date Selection */}
            {selectedProvider && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Select Date</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.datesScroll}>
                  {dates.map(this.renderDateOption)}
                </ScrollView>
              </View>
            )}

            {/* Time Selection */}
            {selectedProvider && selectedDate && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Select Time</Text>
                <View style={styles.timeSlotsContainer}>
                  {availableSlots.map(this.renderTimeSlot)}
                </View>
              </View>
            )}

            {/* Patient Information */}
            {selectedProvider && selectedDate && selectedTime && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Patient Information</Text>

                <TextInput
                  style={styles.input}
                  placeholder="Patient Name *"
                  value={patientName}
                  onChangeText={(text) => this.setState({ patientName: text })}
                  testID="patient-name-input"
                />

                <TextInput
                  style={styles.input}
                  placeholder="Appointment Type *"
                  value={appointmentType}
                  onChangeText={(text) => this.setState({ appointmentType: text })}
                  testID="appointment-type-input"
                />

                <TextInput
                  style={[styles.input, styles.notesInput]}
                  placeholder="Notes (optional)"
                  value={notes}
                  onChangeText={(text) => this.setState({ notes: text })}
                  multiline
                  numberOfLines={3}
                  testID="notes-input"
                />

                <TouchableOpacity
                  style={styles.bookButton}
                  onPress={this.handleBookAppointment}
                  testID="book-appointment-button"
                >
                  <Text style={styles.bookButtonText}>Book Appointment</Text>
                </TouchableOpacity>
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
  section: {
    marginBottom: 24,
    marginHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 12,
  },
  providersScroll: {
    marginBottom: 8,
  },
  providerCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    marginRight: 12,
    borderRadius: 8,
    minWidth: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedProviderCard: {
    borderColor: '#007bff',
    borderWidth: 2,
  },
  providerInfo: {
    flex: 1,
  },
  providerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 4,
  },
  providerSpecialty: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    color: '#ffc107',
    fontWeight: '600',
  },
  selectedIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#007bff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  selectedText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  datesScroll: {
    marginBottom: 8,
  },
  dateOption: {
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    marginRight: 8,
    minWidth: 60,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  selectedDateOption: {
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
  monthName: {
    fontSize: 12,
    color: '#495057',
    marginTop: 2,
  },
  timeSlotsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  timeSlot: {
    backgroundColor: '#ffffff',
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
    minWidth: '30%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  selectedTimeSlot: {
    backgroundColor: '#007bff',
  },
  timeSlotText: {
    fontSize: 14,
    color: '#212529',
    fontWeight: '500',
  },
  selectedTimeSlotText: {
    color: '#ffffff',
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#ced4da',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  notesInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  bookButton: {
    backgroundColor: '#28a745',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  bookButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#6c757d',
    marginTop: 40,
  },
});

export default AppointmentBookingScreen;