/**
 * Telehealth Waiting Room
 * Waiting area before joining a telehealth session
 */
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Text, Button, Surface, Avatar, ActivityIndicator } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BaseView from '../../views/BaseView';
import TelehealthController from '../../controllers/telehealth/TelehealthController';
import TelehealthModel from '../../models/telehealth/TelehealthModel';
import PlatformUtils from '../../shared/utils/PlatformUtils';
import { errorHandler } from '../../shared/utilities/errorHandler';

class TelehealthWaitingRoom extends BaseView {
  constructor(props) {
    super(props);
    this.state = {
      ...this.state,
      appointment: null,
      waitingStatus: 'connecting', // connecting, waiting, ready, error
      estimatedWaitTime: null,
      positionInQueue: null,
      providerStatus: 'offline', // offline, available, busy
      deviceCheckComplete: false,
      deviceSupported: false,
      deviceCapabilities: null,
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.loadAppointmentDetails();
    this.checkDeviceSupport();
  }

  setupController() {
    this.model = new TelehealthModel();
    this.controller = new TelehealthController(this.model, this);
  }

  async loadAppointmentDetails() {
    try {
      const { appointmentId } = this.props.route?.params || {};

      if (!appointmentId) {
        Alert.alert('Error', 'No appointment information provided');
        this.navigate('Appointments');
        return;
      }

      const appointment = await this.controller.getAppointmentDetails(appointmentId);
      this.setState({ appointment });

      // Join waiting room
      await this.joinWaitingRoom(appointment);
    } catch (error) {
      errorHandler.logError(error, { operation: 'load appointment details', screen: 'TelehealthWaitingRoom', appointmentId });
      this.setState({ waitingStatus: 'error' });
    }
  }

  async checkDeviceSupport() {
    try {
      const support = await this.controller.checkDeviceSupport();
      this.setState({
        deviceCheckComplete: true,
        deviceSupported: support.supported,
        deviceCapabilities: support.capabilities,
      });

      if (!support.supported) {
        Alert.alert(
          'Device Not Supported',
          'Your device does not support telehealth video calls. Please ensure you have a camera and microphone.',
          [{ text: 'OK', onPress: () => this.navigate('Appointments') }]
        );
      }
    } catch (error) {
      errorHandler.logError(error, { operation: 'check device support', screen: 'TelehealthWaitingRoom' });
      this.setState({
        deviceCheckComplete: true,
        deviceSupported: false,
      });
    }
  }

  async joinWaitingRoom(appointment) {
    try {
      this.setState({ waitingStatus: 'connecting' });

      const patientInfo = {
        name: appointment.patientName,
        id: appointment.patientId,
        appointmentId: appointment.id,
      };

      await this.controller.joinWaitingRoom(appointment.id, patientInfo);
      this.setState({ waitingStatus: 'waiting' });

      // Simulate queue position and wait time
      this.updateQueueStatus();
    } catch (error) {
      errorHandler.logError(error, { operation: 'join waiting room', screen: 'TelehealthWaitingRoom', appointmentId: appointment.id });
      this.setState({ waitingStatus: 'error' });
    }
  }

  updateQueueStatus() {
    // Simulate queue updates (in real app, this would come from server)
    const updateQueue = () => {
      const position = Math.max(1, Math.floor(Math.random() * 5));
      const waitTime = position * 2; // 2 minutes per person

      this.setState({
        positionInQueue: position,
        estimatedWaitTime: waitTime,
        providerStatus: Math.random() > 0.7 ? 'available' : 'busy',
      });

      // Check if provider is ready every 10 seconds
      if (Math.random() > 0.8) {
        this.setState({ waitingStatus: 'ready' });
        return; // Stop updating
      }

      // Continue updating
      setTimeout(updateQueue, 10000);
    };

    updateQueue();
  }

  handleStartCall = () => {
    if (!this.state.deviceSupported) {
      Alert.alert('Device Error', 'Your device is not ready for video calls.');
      return;
    }

    const { appointment } = this.state;
    this.controller.navigateToSession(appointment.id, {
      name: appointment.patientName,
      id: appointment.patientId,
    });
  };

  handleCancelWaiting = () => {
    Alert.alert(
      'Cancel Waiting',
      'Are you sure you want to leave the waiting room?',
      [
        { text: 'Stay', style: 'cancel' },
        {
          text: 'Leave',
          onPress: async () => {
            await this.controller.leaveWaitingRoom();
            this.navigate('Appointments');
          }
        }
      ]
    );
  };

  handleDeviceSetup = () => {
    // Navigate to device setup screen or show instructions
    Alert.alert(
      'Device Setup',
      'Please ensure your camera and microphone are enabled in device settings.',
      [{ text: 'OK' }]
    );
  };

  render() {
    const {
      appointment,
      waitingStatus,
      estimatedWaitTime,
      positionInQueue,
      providerStatus,
      deviceCheckComplete,
      deviceSupported,
      deviceCapabilities,
    } = this.state;

    const content = (
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <MaterialCommunityIcons
            name="video"
            size={48}
            color="#667eea"
            style={styles.headerIcon}
          />
          <Text style={styles.title}>Telehealth Waiting Room</Text>
          <Text style={styles.subtitle}>Please wait while we connect you to your provider</Text>
        </View>

        {/* Appointment Info */}
        {appointment && (
          <Card style={styles.appointmentCard}>
            <Card.Content>
              <View style={styles.appointmentHeader}>
                <Avatar.Text
                  size={48}
                  label={appointment.providerName?.charAt(0) || 'D'}
                  style={styles.providerAvatar}
                />
                <View style={styles.appointmentDetails}>
                  <Text style={styles.providerName}>{appointment.providerName || 'Healthcare Provider'}</Text>
                  <Text style={styles.appointmentType}>{appointment.type || 'Telehealth Consultation'}</Text>
                  <Text style={styles.appointmentTime}>
                    {appointment.date} at {appointment.time}
                  </Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Device Check */}
        <Card style={styles.deviceCard}>
          <Card.Content>
            <View style={styles.deviceHeader}>
              <MaterialCommunityIcons
                name="cellphone-check"
                size={24}
                color="#28a745"
              />
              <Text style={styles.deviceTitle}>Device Check</Text>
            </View>

            {!deviceCheckComplete ? (
              <View style={styles.deviceChecking}>
                <ActivityIndicator size="small" color="#667eea" />
                <Text style={styles.deviceCheckingText}>Checking device capabilities...</Text>
              </View>
            ) : deviceSupported ? (
              <View style={styles.deviceSupported}>
                <MaterialCommunityIcons
                  name="check-circle"
                  size={20}
                  color="#28a745"
                />
                <Text style={styles.deviceSupportedText}>Device is ready for video calls</Text>
              </View>
            ) : (
              <View style={styles.deviceNotSupported}>
                <MaterialCommunityIcons
                  name="alert-circle"
                  size={20}
                  color="#dc3545"
                />
                <Text style={styles.deviceNotSupportedText}>Device not supported</Text>
                <Button
                  mode="text"
                  onPress={this.handleDeviceSetup}
                  labelStyle={styles.deviceSetupButton}
                >
                  Setup Instructions
                </Button>
              </View>
            )}
          </Card.Content>
        </Card>

        {/* Waiting Status */}
        <Card style={styles.statusCard}>
          <Card.Content>
            {waitingStatus === 'connecting' && (
              <View style={styles.statusContent}>
                <ActivityIndicator size="large" color="#667eea" />
                <Text style={styles.statusTitle}>Connecting...</Text>
                <Text style={styles.statusSubtitle}>Joining the waiting room</Text>
              </View>
            )}

            {waitingStatus === 'waiting' && (
              <View style={styles.statusContent}>
                <MaterialCommunityIcons
                  name="clock-outline"
                  size={48}
                  color="#ffc107"
                />
                <Text style={styles.statusTitle}>Waiting for Provider</Text>
                <Text style={styles.statusSubtitle}>
                  You're #{positionInQueue} in line
                </Text>
                {estimatedWaitTime && (
                  <Text style={styles.waitTimeText}>
                    Estimated wait: {estimatedWaitTime} minutes
                  </Text>
                )}
                <View style={styles.providerStatus}>
                  <View style={[styles.statusIndicator, styles[`status${providerStatus}`]]} />
                  <Text style={styles.providerStatusText}>
                    Provider is {providerStatus}
                  </Text>
                </View>
              </View>
            )}

            {waitingStatus === 'ready' && (
              <View style={styles.statusContent}>
                <MaterialCommunityIcons
                  name="check-circle"
                  size={48}
                  color="#28a745"
                />
                <Text style={styles.statusTitle}>Provider is Ready!</Text>
                <Text style={styles.statusSubtitle}>
                  Your video consultation is about to begin
                </Text>
                <Button
                  mode="contained"
                  onPress={this.handleStartCall}
                  style={styles.startCallButton}
                  contentStyle={styles.startCallButtonContent}
                  disabled={!deviceSupported}
                >
                  Start Video Call
                </Button>
              </View>
            )}

            {waitingStatus === 'error' && (
              <View style={styles.statusContent}>
                <MaterialCommunityIcons
                  name="alert-circle"
                  size={48}
                  color="#dc3545"
                />
                <Text style={styles.statusTitle}>Connection Error</Text>
                <Text style={styles.statusSubtitle}>
                  Unable to connect to the waiting room
                </Text>
                <Button
                  mode="outlined"
                  onPress={() => this.loadAppointmentDetails()}
                  style={styles.retryButton}
                >
                  Try Again
                </Button>
              </View>
            )}
          </Card.Content>
        </Card>

        {/* Instructions */}
        <Card style={styles.instructionsCard}>
          <Card.Content>
            <Text style={styles.instructionsTitle}>Before Your Call:</Text>
            <View style={styles.instructionList}>
              <View style={styles.instructionItem}>
                <MaterialCommunityIcons name="check" size={16} color="#28a745" />
                <Text style={styles.instructionText}>Find a quiet, private space</Text>
              </View>
              <View style={styles.instructionItem}>
                <MaterialCommunityIcons name="check" size={16} color="#28a745" />
                <Text style={styles.instructionText}>Ensure good lighting</Text>
              </View>
              <View style={styles.instructionItem}>
                <MaterialCommunityIcons name="check" size={16} color="#28a745" />
                <Text style={styles.instructionText}>Test your camera and microphone</Text>
              </View>
              <View style={styles.instructionItem}>
                <MaterialCommunityIcons name="check" size={16} color="#28a745" />
                <Text style={styles.instructionText}>Close other applications</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Cancel Button */}
        <Button
          mode="text"
          onPress={this.handleCancelWaiting}
          style={styles.cancelButton}
          labelStyle={styles.cancelButtonText}
        >
          Cancel & Return to Appointments
        </Button>
      </ScrollView>
    );

    return this.renderWithWrapper(content);
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    padding: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 20,
  },
  headerIcon: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212529',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
  },
  appointmentCard: {
    marginBottom: 16,
    elevation: 2,
  },
  appointmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  providerAvatar: {
    backgroundColor: '#667eea',
  },
  appointmentDetails: {
    flex: 1,
    marginLeft: 16,
  },
  providerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 4,
  },
  appointmentType: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 2,
  },
  appointmentTime: {
    fontSize: 14,
    color: '#6c757d',
  },
  deviceCard: {
    marginBottom: 16,
    elevation: 2,
  },
  deviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  deviceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginLeft: 8,
  },
  deviceChecking: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deviceCheckingText: {
    fontSize: 14,
    color: '#6c757d',
    marginLeft: 12,
  },
  deviceSupported: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deviceSupportedText: {
    fontSize: 14,
    color: '#28a745',
    marginLeft: 8,
  },
  deviceNotSupported: {
    alignItems: 'flex-start',
  },
  deviceNotSupportedText: {
    fontSize: 14,
    color: '#dc3545',
    marginLeft: 8,
    marginBottom: 8,
  },
  deviceSetupButton: {
    color: '#667eea',
    fontSize: 14,
  },
  statusCard: {
    marginBottom: 16,
    elevation: 2,
  },
  statusContent: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#212529',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  statusSubtitle: {
    fontSize: 14,
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: 8,
  },
  waitTimeText: {
    fontSize: 16,
    color: '#667eea',
    fontWeight: '500',
    marginBottom: 16,
  },
  providerStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusavailable: {
    backgroundColor: '#28a745',
  },
  statusbusy: {
    backgroundColor: '#ffc107',
  },
  statusoffline: {
    backgroundColor: '#dc3545',
  },
  providerStatusText: {
    fontSize: 14,
    color: '#6c757d',
  },
  startCallButton: {
    marginTop: 20,
    backgroundColor: '#28a745',
  },
  startCallButtonContent: {
    paddingVertical: 8,
  },
  retryButton: {
    marginTop: 16,
  },
  instructionsCard: {
    marginBottom: 24,
    elevation: 2,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 12,
  },
  instructionList: {
    marginTop: 8,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  instructionText: {
    fontSize: 14,
    color: '#6c757d',
    marginLeft: 12,
  },
  cancelButton: {
    alignSelf: 'center',
    marginBottom: 20,
  },
  cancelButtonText: {
    color: '#dc3545',
    fontSize: 16,
  },
});

export default TelehealthWaitingRoom;