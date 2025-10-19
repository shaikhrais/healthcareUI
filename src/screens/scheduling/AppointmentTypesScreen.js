import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BaseView from '../../views/BaseView';
import CoreLibrary from '../../../core/registry';

class AppointmentTypesScreen extends BaseView {
  constructor(props) {
    super(props);
    this.state = {
      ...this.state,
      appointmentTypes: [],
      selectedType: null,
      loading: false,
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.loadAppointmentTypes();
  }

  loadAppointmentTypes = async () => {
    this.setState({ loading: true });
    try {
      // Simulate loading appointment types
      const mockAppointmentTypes = [
        {
          id: 1,
          name: 'General Consultation',
          description: 'Standard medical consultation for general health concerns',
          duration: 30,
          price: 150,
          category: 'Primary Care',
          requiresPreparation: false,
          color: '#007bff'
        },
        {
          id: 2,
          name: 'Follow-up Visit',
          description: 'Follow-up appointment to review treatment progress',
          duration: 15,
          price: 75,
          category: 'Primary Care',
          requiresPreparation: false,
          color: '#28a745'
        },
        {
          id: 3,
          name: 'Specialist Consultation',
          description: 'Consultation with a medical specialist',
          duration: 45,
          price: 250,
          category: 'Specialty Care',
          requiresPreparation: true,
          color: '#dc3545'
        },
        {
          id: 4,
          name: 'Preventive Check-up',
          description: 'Annual preventive health examination',
          duration: 60,
          price: 200,
          category: 'Preventive Care',
          requiresPreparation: true,
          color: '#ffc107'
        },
        {
          id: 5,
          name: 'Emergency Visit',
          description: 'Urgent medical care for acute conditions',
          duration: 20,
          price: 300,
          category: 'Emergency',
          requiresPreparation: false,
          color: '#fd7e14'
        },
        {
          id: 6,
          name: 'Telemedicine Consultation',
          description: 'Virtual consultation via video call',
          duration: 25,
          price: 120,
          category: 'Telemedicine',
          requiresPreparation: false,
          color: '#6f42c1'
        },
      ];
      this.setState({ appointmentTypes: mockAppointmentTypes });
    } catch (error) {
      this.setError('appointmentTypes', 'Failed to load appointment types');
    } finally {
      this.setState({ loading: false });
    }
  };

  handleTypeSelect = (type) => {
    this.setState({ selectedType: type });
  };

  handleBookAppointment = (type) => {
    Alert.alert(
      'Book Appointment',
      `Would you like to book a ${type.name}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Book',
          onPress: () => {
            // Navigate to booking screen with selected type
            Alert.alert('Success', `${type.name} appointment booked successfully!`);
          },
        },
      ]
    );
  };

  renderAppointmentTypeCard = (type) => {
    const isSelected = this.state.selectedType?.id === type.id;

    return (
      <TouchableOpacity
        key={type.id}
        style={[styles.typeCard, isSelected && styles.selectedTypeCard]}
        onPress={() => this.handleTypeSelect(type)}
        testID={`appointment-type-${type.id}`}
      >
        <View style={styles.typeHeader}>
          <View style={[styles.colorIndicator, { backgroundColor: type.color }]} />
          <View style={styles.typeInfo}>
            <Text style={styles.typeName}>{type.name}</Text>
            <Text style={styles.typeCategory}>{type.category}</Text>
          </View>
        </View>

        <Text style={styles.typeDescription}>{type.description}</Text>

        <View style={styles.typeDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Duration:</Text>
            <Text style={styles.detailValue}>{type.duration} min</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Price:</Text>
            <Text style={styles.detailValue}>${type.price}</Text>
          </View>
        </View>

        {type.requiresPreparation && (
          <View style={styles.preparationNotice}>
            <Text style={styles.preparationText}>Preparation required</Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.bookButton, { backgroundColor: type.color }]}
          onPress={() => this.handleBookAppointment(type)}
          testID={`book-${type.id}`}
        >
          <Text style={styles.bookButtonText}>Book Now</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  renderCategorySection = (category, types) => {
    return (
      <View key={category} style={styles.categorySection}>
        <Text style={styles.categoryTitle}>{category}</Text>
        {types.map(this.renderAppointmentTypeCard)}
      </View>
    );
  };

  render() {
    const { appointmentTypes, loading } = this.state;

    // Group appointment types by category
    const groupedTypes = appointmentTypes.reduce((groups, type) => {
      if (!groups[type.category]) {
        groups[type.category] = [];
      }
      groups[type.category].push(type);
      return groups;
    }, {});

    return this.renderWithWrapper(
      <ScrollView style={styles.container} testID="appointment-types-scroll-view">
        <Text style={styles.title}>Appointment Types</Text>

        {loading ? (
          <Text style={styles.loadingText}>Loading appointment types...</Text>
        ) : (
          <>
            {Object.entries(groupedTypes).map(([category, types]) =>
              this.renderCategorySection(category, types)
            )}

            {appointmentTypes.length === 0 && (
              <Text style={styles.noTypesText}>No appointment types available</Text>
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
  categorySection: {
    marginBottom: 24,
  },
  categoryTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#212529',
    marginHorizontal: 16,
    marginBottom: 12,
  },
  typeCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedTypeCard: {
    borderColor: '#007bff',
    borderWidth: 2,
  },
  typeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  colorIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  typeInfo: {
    flex: 1,
  },
  typeName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 2,
  },
  typeCategory: {
    fontSize: 14,
    color: '#6c757d',
  },
  typeDescription: {
    fontSize: 14,
    color: '#495057',
    lineHeight: 20,
    marginBottom: 12,
  },
  typeDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: '#6c757d',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212529',
  },
  preparationNotice: {
    backgroundColor: '#fff3cd',
    padding: 8,
    borderRadius: 4,
    marginBottom: 12,
  },
  preparationText: {
    fontSize: 12,
    color: '#856404',
    textAlign: 'center',
  },
  bookButton: {
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  bookButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  noTypesText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#6c757d',
    marginTop: 40,
  },
  loadingText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#6c757d',
    marginTop: 40,
  },
});

export default AppointmentTypesScreen;