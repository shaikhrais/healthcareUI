import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BaseView from '../../views/BaseView';
import CoreLibrary from '../../../core/registry';

class ProviderAvailabilityScreen extends BaseView {
  constructor(props) {
    super(props);
    this.state = {
      ...this.state,
      providers: [],
      selectedDate: new Date(),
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
          specialty: 'Cardiology',
          availability: [
            { time: '09:00', available: true },
            { time: '10:00', available: false },
            { time: '11:00', available: true },
            { time: '14:00', available: true },
            { time: '15:00', available: false },
          ]
        },
        {
          id: 2,
          name: 'Dr. Michael Chen',
          specialty: 'Dermatology',
          availability: [
            { time: '08:00', available: true },
            { time: '09:00', available: true },
            { time: '10:00', available: true },
            { time: '13:00', available: false },
            { time: '16:00', available: true },
          ]
        },
        {
          id: 3,
          name: 'Dr. Emily Davis',
          specialty: 'Pediatrics',
          availability: [
            { time: '09:00', available: false },
            { time: '10:00', available: true },
            { time: '11:00', available: true },
            { time: '15:00', available: true },
            { time: '16:00', available: false },
          ]
        },
      ];
      this.setState({ providers: mockProviders });
    } catch (error) {
      this.setError('providers', 'Failed to load providers');
    } finally {
      this.setState({ loading: false });
    }
  };

  renderProviderCard = (provider) => {
    const availableSlots = provider.availability.filter(slot => slot.available).length;
    const totalSlots = provider.availability.length;

    return (
      <View key={provider.id} style={styles.providerCard} testID={`provider-card-${provider.id}`}>
        <View style={styles.providerHeader}>
          <Text style={styles.providerName}>{provider.name}</Text>
          <Text style={styles.providerSpecialty}>{provider.specialty}</Text>
        </View>

        <View style={styles.availabilitySummary}>
          <Text style={styles.availabilityText}>
            {availableSlots} of {totalSlots} slots available
          </Text>
        </View>

        <View style={styles.timeSlots}>
          {provider.availability.map((slot, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.timeSlot,
                slot.available ? styles.availableSlot : styles.unavailableSlot
              ]}
              disabled={!slot.available}
              testID={`time-slot-${provider.id}-${index}`}
            >
              <Text style={[
                styles.timeSlotText,
                slot.available ? styles.availableText : styles.unavailableText
              ]}>
                {slot.time}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  render() {
    const { providers, loading } = this.state;

    return this.renderWithWrapper(
      <ScrollView style={styles.container} testID="provider-availability-scroll-view">
        <Text style={styles.title}>Provider Availability</Text>

        {loading ? (
          <Text style={styles.loadingText}>Loading providers...</Text>
        ) : (
          <View style={styles.providersContainer}>
            {providers.map(this.renderProviderCard)}
          </View>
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
  providersContainer: {
    marginHorizontal: 16,
  },
  providerCard: {
    backgroundColor: '#ffffff',
    marginBottom: 16,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  providerHeader: {
    marginBottom: 12,
  },
  providerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 4,
  },
  providerSpecialty: {
    fontSize: 14,
    color: '#6c757d',
  },
  availabilitySummary: {
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  availabilityText: {
    fontSize: 14,
    color: '#495057',
    fontWeight: '500',
  },
  timeSlots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  timeSlot: {
    width: '18%',
    paddingVertical: 8,
    paddingHorizontal: 4,
    marginBottom: 8,
    borderRadius: 4,
    alignItems: 'center',
  },
  availableSlot: {
    backgroundColor: '#d4edda',
    borderWidth: 1,
    borderColor: '#c3e6cb',
  },
  unavailableSlot: {
    backgroundColor: '#f8d7da',
    borderWidth: 1,
    borderColor: '#f5c6cb',
  },
  timeSlotText: {
    fontSize: 12,
    fontWeight: '500',
  },
  availableText: {
    color: '#155724',
  },
  unavailableText: {
    color: '#721c24',
  },
  loadingText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#6c757d',
    marginTop: 40,
  },
});

export default ProviderAvailabilityScreen;