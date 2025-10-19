/**
 * Telehealth Model
 * Manages telehealth session data and API interactions
 */
import BaseModel from '../BaseModel';
import TelehealthManager from '../../shared/utils/TelehealthManager';
import { errorHandler } from '../../shared/utilities/errorHandler';

class TelehealthModel extends BaseModel {
  constructor() {
    super();
    this.sessionId = null;
    this.appointmentId = null;
    this.participants = [];
    this.sessionStatus = 'idle';
    this.callHistory = [];
    this.setupTelehealthListeners();
  }

  setupTelehealthListeners() {
    TelehealthManager.on('initialized', this.handleInitialized);
    TelehealthManager.on('initializationError', this.handleInitializationError);
    TelehealthManager.on('joinedWaitingRoom', this.handleJoinedWaitingRoom);
    TelehealthManager.on('waitingRoomError', this.handleWaitingRoomError);
    TelehealthManager.on('sessionStarted', this.handleSessionStarted);
    TelehealthManager.on('sessionStartError', this.handleSessionStartError);
    TelehealthManager.on('sessionEnded', this.handleSessionEnded);
    TelehealthManager.on('sessionEndError', this.handleSessionEndError);
    TelehealthManager.on('cameraToggled', this.handleCameraToggled);
    TelehealthManager.on('microphoneToggled', this.handleMicrophoneToggled);
    TelehealthManager.on('connectionStateChange', this.handleConnectionStateChange);
  }

  handleInitialized = (capabilities) => {
    this.set('deviceCapabilities', capabilities);
    this.emit('telehealthInitialized', capabilities);
  };

  handleInitializationError = (error) => {
    this.set('initializationError', error);
    this.emit('telehealthInitializationError', error);
  };

  handleJoinedWaitingRoom = (data) => {
    this.sessionId = data.sessionId;
    this.sessionStatus = 'waiting';
    this.set('waitingRoomData', data);
    this.emit('joinedWaitingRoom', data);
  };

  handleWaitingRoomError = (error) => {
    this.set('waitingRoomError', error);
    this.emit('waitingRoomError', error);
  };

  handleSessionStarted = (data) => {
    this.sessionStatus = 'active';
    this.set('sessionData', data);
    this.emit('sessionStarted', data);
  };

  handleSessionStartError = (error) => {
    this.sessionStatus = 'error';
    this.set('sessionError', error);
    this.emit('sessionStartError', error);
  };

  handleSessionEnded = (data) => {
    this.sessionStatus = 'ended';
    this.callHistory.push({
      sessionId: this.sessionId,
      appointmentId: this.appointmentId,
      ...data,
      endedAt: new Date(),
    });
    this.set('sessionEndData', data);
    this.emit('sessionEnded', data);
  };

  handleSessionEndError = (error) => {
    this.set('sessionEndError', error);
    this.emit('sessionEndError', error);
  };

  handleCameraToggled = (enabled) => {
    this.set('cameraEnabled', enabled);
    this.emit('cameraToggled', enabled);
  };

  handleMicrophoneToggled = (enabled) => {
    this.set('microphoneEnabled', enabled);
    this.emit('microphoneToggled', enabled);
  };

  handleConnectionStateChange = (state) => {
    this.set('connectionState', state);
    this.emit('connectionStateChanged', state);
  };

  /**
   * Initialize telehealth capabilities
   */
  async initializeCapabilities() {
    try {
      const capabilities = await TelehealthManager.initialize();
      return capabilities;
    } catch (error) {
      errorHandler.logError(error, { operation: 'initialize telehealth capabilities', model: 'TelehealthModel' });
      throw error;
    }
  }

  /**
   * Join waiting room for appointment
   */
  async joinWaitingRoom(appointmentId, patientInfo) {
    try {
      this.appointmentId = appointmentId;
      const result = await TelehealthManager.joinWaitingRoom(appointmentId, patientInfo);
      return result;
    } catch (error) {
      errorHandler.logError(error, { operation: 'join waiting room', model: 'TelehealthModel', appointmentId });
      throw error;
    }
  }

  /**
   * Leave waiting room
   */
  async leaveWaitingRoom() {
    try {
      await TelehealthManager.leaveWaitingRoom();
      this.sessionId = null;
      this.appointmentId = null;
      this.sessionStatus = 'idle';
    } catch (error) {
      errorHandler.logError(error, { operation: 'leave waiting room', model: 'TelehealthModel' });
      throw error;
    }
  }

  /**
   * Start telehealth session
   */
  async startSession(config = {}) {
    try {
      const result = await TelehealthManager.startSession(config);
      return result;
    } catch (error) {
      errorHandler.logError(error, { operation: 'start telehealth session', model: 'TelehealthModel' });
      throw error;
    }
  }

  /**
   * End telehealth session
   */
  async endSession() {
    try {
      const result = await TelehealthManager.endSession();
      return result;
    } catch (error) {
      errorHandler.logError(error, { operation: 'end telehealth session', model: 'TelehealthModel' });
      throw error;
    }
  }

  /**
   * Toggle camera
   */
  async toggleCamera() {
    try {
      const enabled = await TelehealthManager.toggleCamera();
      return enabled;
    } catch (error) {
      errorHandler.logError(error, { operation: 'toggle camera', model: 'TelehealthModel' });
      return false;
    }
  }

  /**
   * Toggle microphone
   */
  async toggleMicrophone() {
    try {
      const enabled = await TelehealthManager.toggleMicrophone();
      return enabled;
    } catch (error) {
      errorHandler.logError(error, { operation: 'toggle microphone', model: 'TelehealthModel' });
      return false;
    }
  }

  /**
   * Switch camera (front/back)
   */
  async switchCamera() {
    try {
      await TelehealthManager.switchCamera();
      return true;
    } catch (error) {
      errorHandler.logError(error, { operation: 'switch camera', model: 'TelehealthModel' });
      return false;
    }
  }

  /**
   * Share screen
   */
  async shareScreen() {
    try {
      const enabled = await TelehealthManager.shareScreen();
      return enabled;
    } catch (error) {
      errorHandler.logError(error, { operation: 'share screen', model: 'TelehealthModel' });
      return false;
    }
  }

  /**
   * Get session status
   */
  getSessionStatus() {
    return TelehealthManager.getSessionStatus();
  }

  /**
   * Get call history
   */
  getCallHistory() {
    return this.callHistory;
  }

  /**
   * Get upcoming appointments with telehealth capability
   */
  async getUpcomingTelehealthAppointments() {
    try {
      const response = await this.apiRequest('/appointments/upcoming?telehealth=true');
      return response.appointments || [];
    } catch (error) {
      errorHandler.logError(error, { operation: 'get telehealth appointments', model: 'TelehealthModel' });
      return [];
    }
  }

  /**
   * Get appointment details
   */
  async getAppointmentDetails(appointmentId) {
    try {
      const response = await this.apiRequest(`/appointments/${appointmentId}`);
      return response.appointment;
    } catch (error) {
      errorHandler.logError(error, { operation: 'get appointment details', model: 'TelehealthModel', appointmentId });
      throw error;
    }
  }

  /**
   * Send feedback after telehealth session
   */
  async sendSessionFeedback(sessionId, feedback) {
    try {
      const response = await this.apiRequest('/telehealth/feedback', {
        method: 'POST',
        body: JSON.stringify({
          sessionId,
          ...feedback,
        }),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      return response;
    } catch (error) {
      errorHandler.logError(error, { operation: 'send session feedback', model: 'TelehealthModel', sessionId });
      throw error;
    }
  }

  /**
   * Check if device supports telehealth
   */
  async checkDeviceSupport() {
    try {
      const capabilities = await TelehealthManager.checkDeviceCapabilities();
      return {
        supported: capabilities.hasCamera && capabilities.hasMicrophone,
        capabilities,
      };
    } catch (error) {
      errorHandler.logError(error, { operation: 'check device support', model: 'TelehealthModel' });
      return {
        supported: false,
        capabilities: null,
        error: error.message,
      };
    }
  }

  dispose() {
    TelehealthManager.dispose();
    super.dispose();
  }
}

export default TelehealthModel;