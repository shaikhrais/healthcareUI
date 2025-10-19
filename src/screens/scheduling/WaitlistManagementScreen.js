import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BaseView from '../../views/BaseView';
import CoreLibrary from '../../../core/registry';

class WaitlistManagementScreen extends BaseView {
  constructor(props) {
    super(props);
    this.state = {
      ...this.state,
      waitlist: [],
      loading: false,
      selectedPatient: null,
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.loadWaitlist();
  }

  loadWaitlist = async () => {
    this.setState({ loading: true });
    try {
      // Simulate loading waitlist data
      const mockWaitlist = [
        { id: 1, patientName: 'John Doe', priority: 'High', waitTime: '2 hours', reason: 'Follow-up' },
        { id: 2, patientName: 'Jane Smith', priority: 'Medium', waitTime: '45 mins', reason: 'Consultation' },
        { id: 3, patientName: 'Bob Johnson', priority: 'Low', waitTime: '1 hour', reason: 'Check-up' },
      ];
      this.setState({ waitlist: mockWaitlist });
    } catch (error) {
      this.setError('waitlist', 'Failed to load waitlist');
    } finally {
      this.setState({ loading: false });
    }
  };

  handlePatientSelect = (patient) => {
    this.setState({ selectedPatient: patient });
  };

  handleMoveToAppointment = () => {
    if (this.state.selectedPatient) {
      Alert.alert(
        'Confirm',
        `Move ${this.state.selectedPatient.patientName} to appointment?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Confirm',
            onPress: () => {
              // Simulate moving patient to appointment
              this.setState(prevState => ({
                waitlist: prevState.waitlist.filter(p => p.id !== prevState.selectedPatient.id),
                selectedPatient: null,
              }));
              Alert.alert('Success', 'Patient moved to appointment');
            }
          }
        ]
      );
    }
  };

  renderWaitlistItem = (patient) => {
    const isSelected = this.state.selectedPatient?.id === patient.id;
    return (
      <TouchableOpacity
        key={patient.id}
        style={[styles.patientItem, isSelected && styles.selectedItem]}
        onPress={() => this.handlePatientSelect(patient)}
        testID={`waitlist-item-${patient.id}`}
      >
        <View style={styles.patientInfo}>
          <Text style={styles.patientName}>{patient.patientName}</Text>
          <Text style={styles.patientDetails}>
            Priority: {patient.priority} • Wait: {patient.waitTime}
          </Text>
          <Text style={styles.patientReason}>{patient.reason}</Text>
        </View>
        <View style={[styles.priorityIndicator, styles[`priority${patient.priority}`]]} />
      </TouchableOpacity>
    );
  };

  render() {
    const { waitlist, loading, selectedPatient } = this.state;

    return this.renderWithWrapper(
      <ScrollView style={styles.container} testID="waitlist-scroll-view">
        <Text style={styles.title}>Waitlist Management</Text>

        {loading ? (
          <Text style={styles.loadingText}>Loading waitlist...</Text>
        ) : (
          <>
            <View style={styles.statsContainer}>
              <Text style={styles.statsText}>Total in waitlist: {waitlist.length}</Text>
              <Text style={styles.statsText}>
                High priority: {waitlist.filter(p => p.priority === 'High').length}
              </Text>
            </View>

            <View style={styles.waitlistContainer}>
              {waitlist.map(this.renderWaitlistItem)}
            </View>

            {selectedPatient && (
              <View style={styles.actionContainer}>
                <Text style={styles.selectedText}>
                  Selected: {selectedPatient.patientName}
                </Text>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={this.handleMoveToAppointment}
                  testID="move-to-appointment-btn"
                >
                  <Text style={styles.actionButtonText}>Move to Appointment</Text>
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
  statsContainer: {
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
  statsText: {
    fontSize: 16,
    color: '#495057',
    marginBottom: 4,
  },
  waitlistContainer: {
    marginHorizontal: 16,
  },
  patientItem: {
    backgroundColor: '#ffffff',
    marginBottom: 8,
    padding: 16,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  selectedItem: {
    borderColor: '#007bff',
    borderWidth: 2,
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 4,
  },
  patientDetails: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 2,
  },
  patientReason: {
    fontSize: 14,
    color: '#495057',
    fontStyle: 'italic',
  },
  priorityIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginLeft: 12,
  },
  priorityHigh: {
    backgroundColor: '#dc3545',
  },
  priorityMedium: {
    backgroundColor: '#ffc107',
  },
  priorityLow: {
    backgroundColor: '#28a745',
  },
  actionContainer: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 12,
  },
  actionButton: {
    backgroundColor: '#007bff',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 6,
    alignItems: 'center',
  },
  actionButtonText: {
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

export default WaitlistManagementScreen;