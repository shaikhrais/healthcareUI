import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Vibration } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BaseView from '../../views/BaseView';
import CoreLibrary from '../../core/registry';

class EmergencyModeScreen extends BaseView {
  constructor(props) {
    super(props);
    this.state = {
      ...this.state,
      emergencyModeActive: false,
      emergencyContacts: [],
      currentLocation: null,
      emergencyType: null,
      responseTime: null,
      loading: false,
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.loadEmergencyContacts();
    this.getCurrentLocation();
  }

  loadEmergencyContacts = async () => {
    try {
      // Simulate loading emergency contacts
      const mockContacts = [
        {
          id: 1,
          name: 'Emergency Services',
          number: '911',
          type: 'emergency',
          priority: 1
        },
        {
          id: 2,
          name: 'Hospital Emergency',
          number: '555-0123',
          type: 'hospital',
          priority: 2
        },
        {
          id: 3,
          name: 'Dr. Sarah Johnson',
          number: '555-0456',
          type: 'doctor',
          priority: 3
        },
        {
          id: 4,
          name: 'Family Contact',
          number: '555-0789',
          type: 'family',
          priority: 4
        },
      ];
      this.setState({ emergencyContacts: mockContacts });
    } catch (error) {
      this.setError('emergencyContacts', 'Failed to load emergency contacts');
    }
  };

  getCurrentLocation = async () => {
    try {
      // Simulate getting location
      const mockLocation = {
        latitude: 40.7128,
        longitude: -74.0060,
        address: '123 Main St, New York, NY 10001'
      };
      this.setState({ currentLocation: mockLocation });
    } catch (error) {
      this.setError('location', 'Failed to get current location');
    }
  };

  activateEmergencyMode = async (type) => {
    Alert.alert(
      'Activate Emergency Mode',
      `Are you sure you want to activate ${type} emergency mode? This will alert emergency contacts and services.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Activate',
          style: 'destructive',
          onPress: () => this.confirmEmergencyActivation(type),
        },
      ]
    );
  };

  confirmEmergencyActivation = async (type) => {
    this.setState({ loading: true, emergencyType: type });

    try {
      // Simulate emergency activation
      Vibration.vibrate([1000, 500, 1000, 500, 1000]);

      // Simulate response time calculation
      const responseTime = Math.floor(Math.random() * 10) + 5; // 5-15 minutes

      await new Promise(resolve => setTimeout(resolve, 2000));

      this.setState({
        emergencyModeActive: true,
        responseTime,
      });

      Alert.alert(
        'Emergency Mode Activated',
        `Emergency services have been notified. Estimated response time: ${responseTime} minutes.`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to activate emergency mode. Please try again.');
    } finally {
      this.setState({ loading: false });
    }
  };

  deactivateEmergencyMode = () => {
    Alert.alert(
      'Deactivate Emergency Mode',
      'Are you sure you want to deactivate emergency mode?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Deactivate',
          onPress: () => {
            this.setState({
              emergencyModeActive: false,
              emergencyType: null,
              responseTime: null,
            });
            Alert.alert('Success', 'Emergency mode deactivated.');
          },
        },
      ]
    );
  };

  callEmergencyContact = (contact) => {
    Alert.alert(
      'Call Emergency Contact',
      `Call ${contact.name} at ${contact.number}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Call',
          onPress: () => {
            // Simulate call
            Alert.alert('Calling', `Calling ${contact.name}...`);
          },
        },
      ]
    );
  };

  sendEmergencyAlert = () => {
    Alert.alert(
      'Send Emergency Alert',
      'Send emergency alert to all contacts with your current location?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Send Alert',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Alert Sent', 'Emergency alert sent to all contacts.');
          },
        },
      ]
    );
  };

  renderEmergencyButton = (type, title, description, color) => {
    return (
      <TouchableOpacity
        style={[styles.emergencyButton, { backgroundColor: color }]}
        onPress={() => this.activateEmergencyMode(type)}
        disabled={this.state.emergencyModeActive}
        testID={`emergency-${type}-button`}
      >
        <Text style={styles.emergencyButtonTitle}>{title}</Text>
        <Text style={styles.emergencyButtonDescription}>{description}</Text>
      </TouchableOpacity>
    );
  };

  renderEmergencyContact = (contact) => {
    const getContactIcon = (type) => {
      switch (type) {
        case 'emergency': return '🚨';
        case 'hospital': return '🏥';
        case 'doctor': return '👨‍⚕️';
        case 'family': return '👨‍👩‍👧‍👦';
        default: return '📞';
      }
    };

    return (
      <TouchableOpacity
        key={contact.id}
        style={styles.contactCard}
        onPress={() => this.callEmergencyContact(contact)}
        testID={`contact-${contact.id}`}
      >
        <View style={styles.contactIcon}>
          <Text style={styles.contactIconText}>{getContactIcon(contact.type)}</Text>
        </View>
        <View style={styles.contactInfo}>
          <Text style={styles.contactName}>{contact.name}</Text>
          <Text style={styles.contactNumber}>{contact.number}</Text>
        </View>
        <View style={styles.priorityIndicator}>
          <Text style={styles.priorityText}>{contact.priority}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  render() {
    const {
      emergencyModeActive,
      emergencyContacts,
      currentLocation,
      emergencyType,
      responseTime,
      loading
    } = this.state;

    return this.renderWithWrapper(
      <ScrollView style={styles.container} testID="emergency-mode-scroll-view">
        <Text style={styles.title}>Emergency Mode</Text>

        {/* Emergency Status */}
        {emergencyModeActive && (
          <View style={styles.emergencyStatusCard}>
            <Text style={styles.emergencyStatusTitle}>🚨 EMERGENCY MODE ACTIVE</Text>
            <Text style={styles.emergencyStatusText}>
              Type: {emergencyType?.toUpperCase()}
            </Text>
            {responseTime && (
              <Text style={styles.emergencyStatusText}>
                Estimated response: {responseTime} minutes
              </Text>
            )}
            <TouchableOpacity
              style={styles.deactivateButton}
              onPress={this.deactivateEmergencyMode}
              testID="deactivate-emergency-button"
            >
              <Text style={styles.deactivateButtonText}>Deactivate Emergency Mode</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Emergency Buttons */}
        {!emergencyModeActive && (
          <View style={styles.emergencyButtonsContainer}>
            {this.renderEmergencyButton(
              'medical',
              'Medical Emergency',
              'Severe injury or illness requiring immediate attention',
              '#dc3545'
            )}
            {this.renderEmergencyButton(
              'cardiac',
              'Cardiac Emergency',
              'Heart attack or cardiac arrest symptoms',
              '#fd7e14'
            )}
            {this.renderEmergencyButton(
              'accident',
              'Accident/Trauma',
              'Car accident or serious injury',
              '#ffc107'
            )}
            {this.renderEmergencyButton(
              'general',
              'General Emergency',
              'Other urgent medical situations',
              '#6f42c1'
            )}
          </View>
        )}

        {/* Current Location */}
        {currentLocation && (
          <View style={styles.locationCard}>
            <Text style={styles.sectionTitle}>📍 Current Location</Text>
            <Text style={styles.locationText}>{currentLocation.address}</Text>
            <Text style={styles.coordinatesText}>
              {currentLocation.latitude.toFixed(4)}, {currentLocation.longitude.toFixed(4)}
            </Text>
          </View>
        )}

        {/* Emergency Contacts */}
        <View style={styles.contactsCard}>
          <Text style={styles.sectionTitle}>Emergency Contacts</Text>
          {emergencyContacts.map(this.renderEmergencyContact)}

          <TouchableOpacity
            style={styles.alertButton}
            onPress={this.sendEmergencyAlert}
            testID="send-alert-button"
          >
            <Text style={styles.alertButtonText}>📢 Send Emergency Alert</Text>
          </TouchableOpacity>
        </View>

        {/* Emergency Instructions */}
        <View style={styles.instructionsCard}>
          <Text style={styles.sectionTitle}>Emergency Instructions</Text>
          <Text style={styles.instructionText}>
            • Stay calm and assess the situation{'\n'}
            • Call emergency services if life-threatening{'\n'}
            • Provide clear location information{'\n'}
            • Follow dispatcher instructions{'\n'}
            • Emergency mode alerts all contacts automatically
          </Text>
        </View>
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
  emergencyStatusCard: {
    backgroundColor: '#f8d7da',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#dc3545',
  },
  emergencyStatusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#721c24',
    textAlign: 'center',
    marginBottom: 8,
  },
  emergencyStatusText: {
    fontSize: 16,
    color: '#721c24',
    textAlign: 'center',
    marginBottom: 4,
  },
  deactivateButton: {
    backgroundColor: '#dc3545',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 12,
  },
  deactivateButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  emergencyButtonsContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  emergencyButton: {
    padding: 20,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  emergencyButtonTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  emergencyButtonDescription: {
    fontSize: 14,
    color: '#ffffff',
    textAlign: 'center',
    opacity: 0.9,
  },
  locationCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 12,
  },
  locationText: {
    fontSize: 16,
    color: '#495057',
    marginBottom: 4,
  },
  coordinatesText: {
    fontSize: 14,
    color: '#6c757d',
  },
  contactsCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  contactIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e9ecef',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  contactIconText: {
    fontSize: 20,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 2,
  },
  contactNumber: {
    fontSize: 14,
    color: '#6c757d',
  },
  priorityIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#007bff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  alertButton: {
    backgroundColor: '#dc3545',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  alertButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  instructionsCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 24,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  instructionText: {
    fontSize: 14,
    color: '#495057',
    lineHeight: 20,
  },
});

export default EmergencyModeScreen;