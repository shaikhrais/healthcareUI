/**
 * Telehealth Screen
 * Video calling interface with screen sharing and recording
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import CoreLibrary from '../../core/registry';
import { ErrorManager } from '../../shared/ErrorManager';

const TelehealthScreen = ({ navigation, route }) => {
  const [isInCall, setIsInCall] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [waitingRoom, setWaitingRoom] = useState([]);
  const [showControls, setShowControls] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [appointment, setAppointment] = useState(null);
  const [showEndCallModal, setShowEndCallModal] = useState(false);

  const callTimerRef = useRef(null);
  const controlsTimerRef = useRef(null);

  useEffect(() => {
    // Get appointment details from route params
    if (route.params?.appointmentId) {
      loadAppointmentDetails(route.params.appointmentId);
    }

    return () => {
      // Cleanup timers
      if (callTimerRef.current) {
        clearInterval(callTimerRef.current);
      }
      if (controlsTimerRef.current) {
        clearTimeout(controlsTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isInCall) {
      startCallTimer();
    } else {
      stopCallTimer();
    }
  }, [isInCall]);

  const loadAppointmentDetails = async (appointmentId) => {
    try {
      const appointmentData = await CoreLibrary.getAppointmentDetails(appointmentId);
      setAppointment(appointmentData);
    } catch (error) {
      ErrorManager.logError({
        component: 'TelehealthScreen',
        error: 'Failed to load appointment details',
        stack: error.stack
      });
    }
  };

  const startCall = async () => {
    try {
      setIsConnecting(true);

      const callData = {
        appointmentId: appointment?.id,
        participantType: 'patient',
      };

      const result = await CoreLibrary.startTelehealthCall(callData);

      if (result.success) {
        setIsInCall(true);
        setIsConnecting(false);
        // Auto-hide controls after 3 seconds
        autoHideControls();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'TelehealthScreen',
        error: 'Failed to start call',
        stack: error.stack
      });
      Alert.alert('Connection Failed', 'Unable to connect to the telehealth session. Please try again.');
      setIsConnecting(false);
    }
  };

  const endCall = () => {
    setShowEndCallModal(true);
  };

  const confirmEndCall = async () => {
    try {
      if (isRecording) {
        await stopRecording();
      }
      if (isScreenSharing) {
        await stopScreenSharing();
      }

      const result = await CoreLibrary.endTelehealthCall({
        appointmentId: appointment?.id,
        duration: callDuration,
      });

      if (result.success) {
        setIsInCall(false);
        setCallDuration(0);
        setIsMuted(false);
        setIsVideoOn(true);
        setIsRecording(false);
        setIsScreenSharing(false);
        setShowEndCallModal(false);

        // Navigate back or to call summary
        navigation.navigate('CallSummary', {
          appointmentId: appointment?.id,
          duration: callDuration,
        });
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'TelehealthScreen',
        error: 'Failed to end call',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to end call properly. Please try again.');
    }
  };

  const toggleMute = async () => {
    try {
      const result = await CoreLibrary.toggleAudio(!isMuted);
      if (result.success) {
        setIsMuted(!isMuted);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'TelehealthScreen',
        error: 'Failed to toggle mute',
        stack: error.stack
      });
    }
  };

  const toggleVideo = async () => {
    try {
      const result = await CoreLibrary.toggleVideo(!isVideoOn);
      if (result.success) {
        setIsVideoOn(!isVideoOn);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'TelehealthScreen',
        error: 'Failed to toggle video',
        stack: error.stack
      });
    }
  };

  const startRecording = async () => {
    try {
      const result = await CoreLibrary.startRecording({
        appointmentId: appointment?.id,
        participantType: 'patient',
      });

      if (result.success) {
        setIsRecording(true);
        Alert.alert('Recording Started', 'This session is now being recorded.');
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'TelehealthScreen',
        error: 'Failed to start recording',
        stack: error.stack
      });
      Alert.alert('Recording Failed', 'Unable to start recording. Please try again.');
    }
  };

  const stopRecording = async () => {
    try {
      const result = await CoreLibrary.stopRecording();

      if (result.success) {
        setIsRecording(false);
        Alert.alert('Recording Stopped', 'Recording has been saved and will be available in your appointment summary.');
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'TelehealthScreen',
        error: 'Failed to stop recording',
        stack: error.stack
      });
    }
  };

  const startScreenSharing = async () => {
    try {
      const result = await CoreLibrary.startScreenShare();

      if (result.success) {
        setIsScreenSharing(true);
        Alert.alert('Screen Sharing', 'You are now sharing your screen.');
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'TelehealthScreen',
        error: 'Failed to start screen sharing',
        stack: error.stack
      });
      Alert.alert('Screen Share Failed', 'Unable to share screen. Please try again.');
    }
  };

  const stopScreenSharing = async () => {
    try {
      const result = await CoreLibrary.stopScreenShare();

      if (result.success) {
        setIsScreenSharing(false);
        Alert.alert('Screen Sharing Stopped', 'Screen sharing has ended.');
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'TelehealthScreen',
        error: 'Failed to stop screen sharing',
        stack: error.stack
      });
    }
  };

  const sendChatMessage = async () => {
    if (!newMessage.trim()) return;

    try {
      const messageData = {
        appointmentId: appointment?.id,
        message: newMessage.trim(),
        type: 'text',
      };

      const result = await CoreLibrary.sendChatMessage(messageData);

      if (result.success) {
        setChatMessages(prev => [...prev, {
          id: result.messageId,
          ...messageData,
          sender: 'patient',
          timestamp: new Date().toISOString(),
        }]);
        setNewMessage('');
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'TelehealthScreen',
        error: 'Failed to send chat message',
        stack: error.stack
      });
      Alert.alert('Message Failed', 'Unable to send message. Please try again.');
    }
  };

  const startCallTimer = () => {
    callTimerRef.current = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
  };

  const stopCallTimer = () => {
    if (callTimerRef.current) {
      clearInterval(callTimerRef.current);
      callTimerRef.current = null;
    }
  };

  const autoHideControls = () => {
    if (controlsTimerRef.current) {
      clearTimeout(controlsTimerRef.current);
    }
    controlsTimerRef.current = setTimeout(() => {
      setShowControls(false);
    }, 3000);
  };

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const renderWaitingRoom = () => (
    <View style={styles.waitingRoom}>
      <View style={styles.waitingRoomHeader}>
        <MaterialIcons name="hourglass-empty" size={24} color="#FFC107" />
        <Text style={styles.waitingRoomTitle}>Waiting Room</Text>
      </View>

      <Text style={styles.waitingRoomText}>
        Please wait while we connect you to your healthcare provider.
      </Text>

      <View style={styles.appointmentInfo}>
        <Text style={styles.appointmentTitle}>
          {appointment?.type || 'Telehealth Consultation'}
        </Text>
        <Text style={styles.appointmentProvider}>
          with {appointment?.providerName || 'Healthcare Provider'}
        </Text>
        <Text style={styles.appointmentTime}>
          {appointment ? new Date(appointment.date + 'T' + appointment.time).toLocaleString() : 'Scheduled time'}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.startCallButton}
        onPress={startCall}
        disabled={isConnecting}
      >
        {isConnecting ? (
          <ActivityIndicator size="small" color="#FFF" />
        ) : (
          <>
            <MaterialIcons name="videocam" size={20} color="#FFF" />
            <Text style={styles.startCallText}>Start Call</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderCallInterface = () => (
    <View style={styles.callInterface}>
      {/* Video Area */}
      <TouchableOpacity
        style={styles.videoArea}
        onPress={() => {
          setShowControls(!showControls);
          if (!showControls) {
            autoHideControls();
          }
        }}
        activeOpacity={1}
      >
        {/* Remote Video (Provider) */}
        <View style={styles.remoteVideo}>
          <View style={styles.remoteVideoPlaceholder}>
            <MaterialIcons name="person" size={64} color="#FFF" />
            <Text style={styles.remoteVideoText}>
              {appointment?.providerName || 'Healthcare Provider'}
            </Text>
          </View>
        </View>

        {/* Local Video (Self) */}
        <View style={styles.localVideo}>
          <View style={styles.localVideoPlaceholder}>
            <MaterialIcons name="person" size={24} color="#FFF" />
          </View>
        </View>

        {/* Call Duration */}
        <View style={styles.callDuration}>
          <Text style={styles.callDurationText}>
            {formatDuration(callDuration)}
          </Text>
        </View>

        {/* Recording Indicator */}
        {isRecording && (
          <View style={styles.recordingIndicator}>
            <MaterialIcons name="videocam" size={16} color="#DC3545" />
            <Text style={styles.recordingText}>REC</Text>
          </View>
        )}

        {/* Screen Sharing Indicator */}
        {isScreenSharing && (
          <View style={styles.screenShareIndicator}>
            <MaterialIcons name="screen-share" size={16} color="#28A745" />
            <Text style={styles.screenShareText}>Sharing</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Call Controls */}
      {showControls && (
        <View style={styles.callControls}>
          <View style={styles.controlsRow}>
            {/* Mute/Unmute */}
            <TouchableOpacity
              style={[styles.controlButton, isMuted && styles.controlButtonActive]}
              onPress={toggleMute}
            >
              <MaterialIcons
                name={isMuted ? "mic-off" : "mic"}
                size={24}
                color="#FFF"
              />
              <Text style={styles.controlButtonText}>
                {isMuted ? 'Unmute' : 'Mute'}
              </Text>
            </TouchableOpacity>

            {/* Video On/Off */}
            <TouchableOpacity
              style={[styles.controlButton, !isVideoOn && styles.controlButtonActive]}
              onPress={toggleVideo}
            >
              <MaterialIcons
                name={isVideoOn ? "videocam" : "videocam-off"}
                size={24}
                color="#FFF"
              />
              <Text style={styles.controlButtonText}>
                {isVideoOn ? 'Video Off' : 'Video On'}
              </Text>
            </TouchableOpacity>

            {/* Screen Share */}
            <TouchableOpacity
              style={[styles.controlButton, isScreenSharing && styles.controlButtonActive]}
              onPress={isScreenSharing ? stopScreenSharing : startScreenSharing}
            >
              <MaterialIcons
                name="screen-share"
                size={24}
                color="#FFF"
              />
              <Text style={styles.controlButtonText}>
                {isScreenSharing ? 'Stop Share' : 'Share Screen'}
              </Text>
            </TouchableOpacity>

            {/* Chat */}
            <TouchableOpacity
              style={[styles.controlButton, showChat && styles.controlButtonActive]}
              onPress={() => setShowChat(!showChat)}
            >
              <MaterialIcons name="chat" size={24} color="#FFF" />
              <Text style={styles.controlButtonText}>Chat</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.controlsRow}>
            {/* Record */}
            <TouchableOpacity
              style={[styles.controlButton, isRecording && styles.controlButtonActive]}
              onPress={isRecording ? stopRecording : startRecording}
            >
              <MaterialIcons
                name={isRecording ? "stop" : "videocam"}
                size={24}
                color="#FFF"
              />
              <Text style={styles.controlButtonText}>
                {isRecording ? 'Stop Rec' : 'Record'}
              </Text>
            </TouchableOpacity>

            {/* End Call */}
            <TouchableOpacity
              style={styles.endCallButton}
              onPress={endCall}
            >
              <MaterialIcons name="call-end" size={24} color="#FFF" />
              <Text style={styles.endCallText}>End Call</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Chat Panel */}
      {showChat && (
        <View style={styles.chatPanel}>
          <View style={styles.chatHeader}>
            <Text style={styles.chatTitle}>Chat</Text>
            <TouchableOpacity onPress={() => setShowChat(false)}>
              <MaterialIcons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>

          <View style={styles.chatMessages}>
            {chatMessages.map((message, index) => (
              <View key={message.id || index} style={styles.chatMessage}>
                <Text style={styles.chatMessageText}>
                  {message.message}
                </Text>
                <Text style={styles.chatMessageTime}>
                  {new Date(message.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.chatInput}>
            <TextInput
              style={styles.chatTextInput}
              placeholder="Type a message..."
              value={newMessage}
              onChangeText={setNewMessage}
              onSubmitEditing={sendChatMessage}
            />
            <TouchableOpacity
              style={styles.chatSendButton}
              onPress={sendChatMessage}
            >
              <MaterialIcons name="send" size={20} color="#007AFF" />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );

  const renderEndCallModal = () => (
    <Modal
      visible={showEndCallModal}
      animationType="fade"
      transparent={true}
      onRequestClose={() => setShowEndCallModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>End Call</Text>
          <Text style={styles.modalText}>
            Are you sure you want to end this telehealth session?
          </Text>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowEndCallModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.confirmButton}
              onPress={confirmEndCall}
            >
              <Text style={styles.confirmButtonText}>End Call</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => {
            if (isInCall) {
              endCall();
            } else {
              navigation.goBack();
            }
          }}
          style={styles.backButton}
        >
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isInCall ? 'Telehealth Session' : 'Telehealth'}
        </Text>
        <View style={styles.headerRight} />
      </View>

      {!isInCall ? renderWaitingRoom() : renderCallInterface()}

      {renderEndCallModal()}

      {/* HIPAA Notice */}
      <View style={styles.hipaaNotice}>
        <MaterialIcons name="security" size={16} color="#666" />
        <Text style={styles.hipaaText}>
          This session is encrypted and HIPAA compliant
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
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
  headerRight: {
    width: 40,
  },
  waitingRoom: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#F8F9FA',
  },
  waitingRoomHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  waitingRoomTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginLeft: 12,
  },
  waitingRoomText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
  },
  appointmentInfo: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 40,
    alignItems: 'center',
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
  appointmentTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  appointmentProvider: {
    fontSize: 16,
    color: '#666',
    marginBottom: 4,
  },
  appointmentTime: {
    fontSize: 14,
    color: '#666',
  },
  startCallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#28A745',
    borderRadius: 25,
    paddingVertical: 16,
    paddingHorizontal: 32,
  },
  startCallText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  callInterface: {
    flex: 1,
    backgroundColor: '#000',
  },
  videoArea: {
    flex: 1,
    position: 'relative',
  },
  remoteVideo: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  remoteVideoPlaceholder: {
    alignItems: 'center',
  },
  remoteVideoText: {
    color: '#FFF',
    fontSize: 18,
    marginTop: 16,
  },
  localVideo: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 120,
    height: 160,
    backgroundColor: '#333',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  localVideoPlaceholder: {
    alignItems: 'center',
  },
  callDuration: {
    position: 'absolute',
    top: 20,
    left: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  callDurationText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  recordingIndicator: {
    position: 'absolute',
    top: 20,
    left: '50%',
    transform: [{ translateX: -30 }],
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(220, 53, 69, 0.9)',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  recordingText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  screenShareIndicator: {
    position: 'absolute',
    bottom: 120,
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(40, 167, 69, 0.9)',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  screenShareText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  callControls: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  controlButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 40,
    padding: 16,
    minWidth: 80,
  },
  controlButtonActive: {
    backgroundColor: 'rgba(220, 53, 69, 0.8)',
  },
  controlButtonText: {
    color: '#FFF',
    fontSize: 12,
    marginTop: 4,
  },
  endCallButton: {
    alignItems: 'center',
    backgroundColor: '#DC3545',
    borderRadius: 40,
    padding: 16,
    minWidth: 80,
  },
  endCallText: {
    color: '#FFF',
    fontSize: 12,
    marginTop: 4,
  },
  chatPanel: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 300,
    height: '100%',
    backgroundColor: '#FFF',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: -2, height: 0 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  chatTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  chatMessages: {
    flex: 1,
    padding: 20,
  },
  chatMessage: {
    marginBottom: 12,
  },
  chatMessageText: {
    fontSize: 14,
    color: '#333',
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
  },
  chatMessageTime: {
    fontSize: 10,
    color: '#666',
    marginTop: 4,
  },
  chatInput: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  chatTextInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 14,
    color: '#333',
    backgroundColor: '#F8F9FA',
  },
  chatSendButton: {
    marginLeft: 12,
    padding: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    margin: 20,
    maxWidth: 400,
    width: '100%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#6C757D',
    borderRadius: 8,
    paddingVertical: 16,
    marginRight: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#DC3545',
    borderRadius: 8,
    paddingVertical: 16,
    marginLeft: 8,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  hipaaNotice: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  hipaaText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
  },
});

export default TelehealthScreen;