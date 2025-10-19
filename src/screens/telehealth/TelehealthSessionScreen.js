/**
 * Telehealth Session Screen
 * Video calling interface for telehealth appointments
 */
import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Alert, Platform } from 'react-native';
import { Card, Button, Text, IconButton, Surface, Avatar } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BaseView from '../../views/BaseView';
import TelehealthController from '../../controllers/telehealth/TelehealthController';
import TelehealthModel from '../../models/telehealth/TelehealthModel';
import PlatformUtils from '../../shared/utils/PlatformUtils';
import { errorHandler } from '../../shared/utilities/errorHandler';

const { width, height } = Dimensions.get('window');

class TelehealthSessionScreen extends BaseView {
  constructor(props) {
    super(props);
    this.localVideoRef = useRef(null);
    this.remoteVideoRef = useRef(null);
    this.state = {
      ...this.state,
      sessionStatus: 'connecting',
      isVideoEnabled: true,
      isAudioEnabled: true,
      isScreenSharing: false,
      participants: [],
      callDuration: 0,
      connectionQuality: 'good',
      showControls: true,
      controlsTimeout: null,
    };
    this.durationInterval = null;
  }

  componentDidMount() {
    super.componentDidMount();
    this.startCall();
    this.startDurationTimer();
  }

  componentWillUnmount() {
    super.componentWillUnmount();
    this.endCall();
    this.clearDurationTimer();
    if (this.state.controlsTimeout) {
      clearTimeout(this.state.controlsTimeout);
    }
  }

  setupController() {
    this.model = new TelehealthModel();
    this.controller = new TelehealthController(this.model, this);
  }

  startCall = async () => {
    try {
      const { appointmentId, patientInfo } = this.props.route?.params || {};

      if (!appointmentId) {
        Alert.alert('Error', 'No appointment information provided');
        this.navigate('Appointments');
        return;
      }

      this.setState({ sessionStatus: 'connecting' });

      // Initialize telehealth session
      await this.controller.initializeSession();

      // Join waiting room
      await this.controller.joinWaitingRoom(appointmentId, patientInfo);

      // Start the actual session
      await this.controller.startSession();

      this.setState({ sessionStatus: 'connected' });
    } catch (error) {
      errorHandler.logError(error, { operation: 'start telehealth call', screen: 'TelehealthSessionScreen', appointmentId });
      Alert.alert('Connection Error', error.message || 'Failed to start video call');
      this.setState({ sessionStatus: 'error' });
    }
  };

  endCall = async () => {
    try {
      await this.controller.endSession();
      this.navigate('Appointments');
    } catch (error) {
      errorHandler.logError(error, { operation: 'end telehealth call', screen: 'TelehealthSessionScreen' });
      this.navigate('Appointments');
    }
  };

  startDurationTimer = () => {
    this.durationInterval = setInterval(() => {
      this.setState(prevState => ({
        callDuration: prevState.callDuration + 1,
      }));
    }, 1000);
  };

  clearDurationTimer = () => {
    if (this.durationInterval) {
      clearInterval(this.durationInterval);
      this.durationInterval = null;
    }
  };

  formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  toggleVideo = async () => {
    const newState = await this.controller.toggleCamera();
    this.setState({ isVideoEnabled: newState });
  };

  toggleAudio = async () => {
    const newState = await this.controller.toggleMicrophone();
    this.setState({ isAudioEnabled: newState });
  };

  toggleScreenShare = async () => {
    try {
      const newState = await this.controller.shareScreen();
      this.setState({ isScreenSharing: newState });
    } catch (error) {
      Alert.alert('Screen Share', error.message);
    }
  };

  switchCamera = async () => {
    await this.controller.switchCamera();
  };

  showControls = () => {
    this.setState({ showControls: true });

    if (this.state.controlsTimeout) {
      clearTimeout(this.state.controlsTimeout);
    }

    const timeout = setTimeout(() => {
      this.setState({ showControls: false });
    }, 3000);

    this.setState({ controlsTimeout: timeout });
  };

  hideControls = () => {
    if (this.state.controlsTimeout) {
      clearTimeout(this.state.controlsTimeout);
    }
    this.setState({ showControls: false, controlsTimeout: null });
  };

  render() {
    const {
      sessionStatus,
      isVideoEnabled,
      isAudioEnabled,
      isScreenSharing,
      participants,
      callDuration,
      connectionQuality,
      showControls,
    } = this.state;

    const content = (
      <View style={styles.container}>
        {/* Video Area */}
        <View style={styles.videoContainer} onTouchStart={this.showControls}>
          {sessionStatus === 'connecting' && (
            <View style={styles.connectingOverlay}>
              <Surface style={styles.connectingCard} elevation={4}>
                <Text style={styles.connectingTitle}>Connecting...</Text>
                <Text style={styles.connectingSubtitle}>
                  Please wait while we connect you to your provider
                </Text>
              </Surface>
            </View>
          )}

          {sessionStatus === 'connected' && (
            <>
              {/* Remote Video (Main) */}
              <View style={styles.remoteVideoContainer}>
                <View style={styles.remoteVideo}>
                  {/* Remote video stream would go here */}
                  <View style={styles.placeholderContent}>
                    <Avatar.Text
                      size={80}
                      label="Dr. Smith"
                      style={styles.doctorAvatar}
                    />
                    <Text style={styles.doctorName}>Dr. Sarah Smith</Text>
                    <Text style={styles.doctorTitle}>Cardiologist</Text>
                  </View>
                </View>
              </View>

              {/* Local Video (Picture-in-Picture) */}
              <View style={styles.localVideoContainer}>
                <View style={[styles.localVideo, !isVideoEnabled && styles.videoDisabled]}>
                  {isVideoEnabled ? (
                    <View style={styles.localVideoPlaceholder}>
                      <MaterialCommunityIcons
                        name="account-circle"
                        size={40}
                        color="#ffffff"
                      />
                    </View>
                  ) : (
                    <View style={styles.videoDisabledOverlay}>
                      <MaterialCommunityIcons
                        name="video-off"
                        size={24}
                        color="#ffffff"
                      />
                    </View>
                  )}
                </View>
              </View>

              {/* Call Status Bar */}
              <View style={styles.statusBar}>
                <View style={styles.statusLeft}>
                  <View style={[styles.connectionIndicator, styles[`connection${connectionQuality}`]]} />
                  <Text style={styles.statusText}>
                    {connectionQuality === 'good' ? 'Connected' :
                     connectionQuality === 'poor' ? 'Poor Connection' : 'Reconnecting...'}
                  </Text>
                </View>
                <View style={styles.statusRight}>
                  <Text style={styles.durationText}>{this.formatDuration(callDuration)}</Text>
                </View>
              </View>
            </>
          )}

          {sessionStatus === 'error' && (
            <View style={styles.errorOverlay}>
              <Surface style={styles.errorCard} elevation={4}>
                <MaterialCommunityIcons
                  name="alert-circle"
                  size={48}
                  color="#dc3545"
                  style={styles.errorIcon}
                />
                <Text style={styles.errorTitle}>Connection Failed</Text>
                <Text style={styles.errorSubtitle}>
                  Unable to establish video connection. Please try again.
                </Text>
                <Button
                  mode="contained"
                  onPress={this.startCall}
                  style={styles.retryButton}
                >
                  Retry Connection
                </Button>
              </Surface>
            </View>
          )}
        </View>

        {/* Controls */}
        {showControls && sessionStatus === 'connected' && (
          <View style={styles.controlsContainer}>
            <Surface style={styles.controlsBar} elevation={8}>
              {/* Left Controls */}
              <View style={styles.controlsGroup}>
                <IconButton
                  icon={isAudioEnabled ? "microphone" : "microphone-off"}
                  size={24}
                  onPress={this.toggleAudio}
                  style={[styles.controlButton, !isAudioEnabled && styles.controlButtonDisabled]}
                />
                <IconButton
                  icon={isVideoEnabled ? "video" : "video-off"}
                  size={24}
                  onPress={this.toggleVideo}
                  style={[styles.controlButton, !isVideoEnabled && styles.controlButtonDisabled]}
                />
              </View>

              {/* Center - End Call */}
              <IconButton
                icon="phone-hangup"
                size={32}
                onPress={this.endCall}
                style={styles.endCallButton}
                iconColor="#ffffff"
              />

              {/* Right Controls */}
              <View style={styles.controlsGroup}>
                <IconButton
                  icon="camera-switch"
                  size={24}
                  onPress={this.switchCamera}
                  style={styles.controlButton}
                />
                {Platform.OS === 'web' && (
                  <IconButton
                    icon={isScreenSharing ? "monitor-share" : "monitor"}
                    size={24}
                    onPress={this.toggleScreenShare}
                    style={[styles.controlButton, isScreenSharing && styles.controlButtonActive]}
                  />
                )}
              </View>
            </Surface>
          </View>
        )}

        {/* Participants List (if multiple participants) */}
        {participants.length > 1 && (
          <View style={styles.participantsContainer}>
            <Text style={styles.participantsTitle}>Participants ({participants.length})</Text>
            <View style={styles.participantsList}>
              {participants.map((participant, index) => (
                <View key={index} style={styles.participantItem}>
                  <Avatar.Text size={32} label={participant.name.charAt(0)} />
                  <Text style={styles.participantName}>{participant.name}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
    );

    return this.renderWithWrapper(content);
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  videoContainer: {
    flex: 1,
    position: 'relative',
  },
  connectingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  connectingCard: {
    padding: 32,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    maxWidth: 300,
  },
  connectingTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 8,
  },
  connectingSubtitle: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    lineHeight: 22,
  },
  remoteVideoContainer: {
    flex: 1,
  },
  remoteVideo: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderContent: {
    alignItems: 'center',
  },
  doctorAvatar: {
    marginBottom: 16,
  },
  doctorName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 4,
  },
  doctorTitle: {
    fontSize: 16,
    color: '#cccccc',
  },
  localVideoContainer: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 120,
    height: 160,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  localVideo: {
    flex: 1,
    backgroundColor: '#333333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  localVideoPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoDisabled: {
    backgroundColor: '#666666',
  },
  videoDisabledOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  statusBar: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  connectionIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  connectiongood: {
    backgroundColor: '#28a745',
  },
  connectionpoor: {
    backgroundColor: '#ffc107',
  },
  connectionreconnecting: {
    backgroundColor: '#dc3545',
  },
  statusText: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '500',
  },
  statusRight: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  durationText: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  errorOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  errorCard: {
    padding: 32,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    maxWidth: 300,
  },
  errorIcon: {
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 8,
  },
  errorSubtitle: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#667eea',
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
  },
  controlsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  controlsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  controlButton: {
    marginHorizontal: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  controlButtonDisabled: {
    backgroundColor: 'rgba(220, 53, 69, 0.3)',
  },
  controlButtonActive: {
    backgroundColor: 'rgba(40, 167, 69, 0.3)',
  },
  endCallButton: {
    backgroundColor: '#dc3545',
    marginHorizontal: 20,
  },
  participantsContainer: {
    position: 'absolute',
    top: 80,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 12,
    padding: 12,
    maxWidth: 200,
  },
  participantsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 8,
  },
  participantsList: {
    maxHeight: 120,
  },
  participantItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  participantName: {
    fontSize: 12,
    color: '#ffffff',
    marginLeft: 8,
  },
});

export default TelehealthSessionScreen;