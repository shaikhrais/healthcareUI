/**
 * Telehealth Controller
 * Manages telehealth session logic and user interactions
 */
import BaseController from '../BaseController';
import TelehealthModel from '../../models/telehealth/TelehealthModel';

class TelehealthController extends BaseController {
  constructor(model, view) {
    super(model, view);
    this.setupTelehealthListeners();
  }

  setupTelehealthListeners() {
    this.model.on('telehealthInitialized', this.handleTelehealthInitialized);
    this.model.on('telehealthInitializationError', this.handleTelehealthInitializationError);
    this.model.on('joinedWaitingRoom', this.handleJoinedWaitingRoom);
    this.model.on('waitingRoomError', this.handleWaitingRoomError);
    this.model.on('sessionStarted', this.handleSessionStarted);
    this.model.on('sessionStartError', this.handleSessionStartError);
    this.model.on('sessionEnded', this.handleSessionEnded);
    this.model.on('cameraToggled', this.handleCameraToggled);
    this.model.on('microphoneToggled', this.handleMicrophoneToggled);
    this.model.on('connectionStateChanged', this.handleConnectionStateChanged);
  }

  handleTelehealthInitialized = (capabilities) => {
    this.emit('telehealthInitialized', capabilities);
  };

  handleTelehealthInitializationError = (error) => {
    this.setError('telehealth', 'Failed to initialize telehealth capabilities');
    this.emit('telehealthInitializationError', error);
  };

  handleJoinedWaitingRoom = (data) => {
    this.showToast('Joined waiting room. Connecting to provider...', 'info');
    this.emit('joinedWaitingRoom', data);
  };

  handleWaitingRoomError = (error) => {
    this.setError('waitingRoom', 'Failed to join waiting room');
    this.emit('waitingRoomError', error);
  };

  handleSessionStarted = (data) => {
    this.showToast('Video call started', 'success');
    this.emit('sessionStarted', data);
  };

  handleSessionStartError = (error) => {
    this.setError('session', 'Failed to start video session');
    this.emit('sessionStartError', error);
  };

  handleSessionEnded = (data) => {
    const duration = Math.floor(data.duration / 1000); // Convert to seconds
    const minutes = Math.floor(duration / 60);
    const seconds = duration % 60;
    this.showToast(`Call ended (${minutes}:${seconds.toString().padStart(2, '0')})`, 'info');
    this.emit('sessionEnded', data);
  };

  handleCameraToggled = (enabled) => {
    this.showToast(`Camera ${enabled ? 'enabled' : 'disabled'}`, 'info');
    this.emit('cameraToggled', enabled);
  };

  handleMicrophoneToggled = (enabled) => {
    this.showToast(`Microphone ${enabled ? 'enabled' : 'disabled'}`, 'info');
    this.emit('microphoneToggled', enabled);
  };

  handleConnectionStateChanged = (state) => {
    switch (state) {
      case 'connected':
        this.showToast('Connected to video call', 'success');
        break;
      case 'connecting':
        this.showToast('Connecting...', 'info');
        break;
      case 'disconnected':
        this.setError('connection', 'Connection lost');
        break;
      case 'failed':
        this.setError('connection', 'Connection failed');
        break;
    }
    this.emit('connectionStateChanged', state);
  };

  /**
   * Initialize telehealth session
   */
  async initializeSession() {
    return await this.handleAsyncAction(
      async () => {
        const capabilities = await this.model.initializeCapabilities();
        return capabilities;
      },
      'Failed to initialize telehealth session'
    );
  }

  /**
   * Join waiting room for appointment
   */
  async joinWaitingRoom(appointmentId, patientInfo) {
    return await this.handleAsyncAction(
      async () => {
        const result = await this.model.joinWaitingRoom(appointmentId, patientInfo);
        return result;
      },
      'Failed to join waiting room',
      { queueOffline: false } // Don't queue this operation
    );
  }

  /**
   * Leave waiting room
   */
  async leaveWaitingRoom() {
    return await this.handleAsyncAction(
      async () => {
        await this.model.leaveWaitingRoom();
        return true;
      },
      'Failed to leave waiting room'
    );
  }

  /**
   * Start telehealth session
   */
  async startSession(config = {}) {
    return await this.handleAsyncAction(
      async () => {
        const result = await this.model.startSession(config);
        return result;
      },
      'Failed to start video session',
      { queueOffline: false }
    );
  }

  /**
   * End telehealth session
   */
  async endSession() {
    return await this.handleAsyncAction(
      async () => {
        const result = await this.model.endSession();
        return result;
      },
      'Failed to end session'
    );
  }

  /**
   * Toggle camera
   */
  async toggleCamera() {
    try {
      const enabled = await this.model.toggleCamera();
      return enabled;
    } catch (error) {
      this.setError('camera', 'Failed to toggle camera');
      return false;
    }
  }

  /**
   * Toggle microphone
   */
  async toggleMicrophone() {
    try {
      const enabled = await this.model.toggleMicrophone();
      return enabled;
    } catch (error) {
      this.setError('microphone', 'Failed to toggle microphone');
      return false;
    }
  }

  /**
   * Switch camera
   */
  async switchCamera() {
    try {
      await this.model.switchCamera();
      this.showToast('Camera switched', 'info');
      return true;
    } catch (error) {
      this.setError('camera', 'Failed to switch camera');
      return false;
    }
  }

  /**
   * Share screen
   */
  async shareScreen() {
    try {
      const enabled = await this.model.shareScreen();
      this.showToast(`Screen sharing ${enabled ? 'started' : 'stopped'}`, 'info');
      return enabled;
    } catch (error) {
      this.setError('screenShare', error.message);
      return false;
    }
  }

  /**
   * Get upcoming telehealth appointments
   */
  async getUpcomingTelehealthAppointments() {
    return await this.handleAsyncAction(
      async () => {
        const appointments = await this.model.getUpcomingTelehealthAppointments();
        return appointments;
      },
      'Failed to load telehealth appointments'
    );
  }

  /**
   * Get appointment details
   */
  async getAppointmentDetails(appointmentId) {
    return await this.handleAsyncAction(
      async () => {
        const appointment = await this.model.getAppointmentDetails(appointmentId);
        return appointment;
      },
      'Failed to load appointment details'
    );
  }

  /**
   * Send session feedback
   */
  async sendSessionFeedback(sessionId, feedback) {
    return await this.handleAsyncAction(
      async () => {
        const result = await this.model.sendSessionFeedback(sessionId, feedback);
        this.showToast('Feedback sent successfully', 'success');
        return result;
      },
      'Failed to send feedback'
    );
  }

  /**
   * Check device support for telehealth
   */
  async checkDeviceSupport() {
    return await this.handleAsyncAction(
      async () => {
        const support = await this.model.checkDeviceSupport();
        return support;
      },
      'Failed to check device support'
    );
  }

  /**
   * Get session status
   */
  getSessionStatus() {
    return this.model.getSessionStatus();
  }

  /**
   * Get call history
   */
  getCallHistory() {
    return this.model.getCallHistory();
  }

  /**
   * Navigate to telehealth session
   */
  navigateToSession(appointmentId, patientInfo) {
    this.navigate('TelehealthSession', {
      appointmentId,
      patientInfo,
    });
  }

  /**
   * Navigate to waiting room
   */
  navigateToWaitingRoom(appointmentId, patientInfo) {
    this.navigate('TelehealthWaiting', {
      appointmentId,
      patientInfo,
    });
  }
}

export default TelehealthController;