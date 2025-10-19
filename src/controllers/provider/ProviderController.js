import BaseController from '../BaseController';
import ProviderModel from '../../models/provider/ProviderModel';
import PlatformUtils from '../../shared/utils/PlatformUtils';
import CrossPlatformFixes from '../../shared/utils/CrossPlatformFixes';

class ProviderController extends BaseController {
  constructor() {
    super();
    this.model = new ProviderModel();
    this.currentPatient = null;
    this.currentAppointment = null;
    this.offlineMode = false;
  }

  // Initialization
  async initializeProvider() {
    try {
      this.setLoading(true);

      // Check network status
      this.offlineMode = !await this.checkNetworkStatus();

      // Load provider profile
      const profileResult = await this.model.loadProviderProfile();
      if (!profileResult.success) {
        throw new Error(profileResult.error);
      }

      // Load initial data
      await Promise.all([
        this.loadPatients(),
        this.loadSchedule(),
        this.loadMessages(),
        this.loadNotifications()
      ]);

      this.emit('providerInitialized', {
        profile: profileResult.data,
        offline: this.offlineMode
      });

      return { success: true };
    } catch (error) {
      this.handleError('Failed to initialize provider app', error);
      return { success: false, error: error.message };
    } finally {
      this.setLoading(false);
    }
  }

  // Authentication
  async authenticateProvider(credentials) {
    try {
      this.setLoading(true);

      const result = await this.model.authenticateProvider(credentials);
      if (result.success) {
        await this.initializeProvider();
        this.emit('providerAuthenticated', result.data);
        return { success: true, data: result.data };
      }

      return result;
    } catch (error) {
      this.handleError('Authentication failed', error);
      return { success: false, error: error.message };
    } finally {
      this.setLoading(false);
    }
  }

  async logoutProvider() {
    try {
      await this.model.clearAuthToken();
      await this.model.clearStorage();
      this.emit('providerLoggedOut');
      return { success: true };
    } catch (error) {
      this.handleError('Logout failed', error);
      return { success: false, error: error.message };
    }
  }

  // Patient Management
  async loadPatients(filters = {}) {
    try {
      this.setLoading(true);

      const result = await this.model.loadPatients(filters);
      if (result.success) {
        this.emit('patientsLoaded', result.data);
        return result;
      }

      return result;
    } catch (error) {
      this.handleError('Failed to load patients', error);
      return { success: false, error: error.message };
    } finally {
      this.setLoading(false);
    }
  }

  async loadPatientDetails(patientId) {
    try {
      this.setLoading(true);

      const result = await this.model.loadPatientDetails(patientId);
      if (result.success) {
        this.currentPatient = result.data;
        this.emit('patientDetailsLoaded', result.data);
        return result;
      }

      return result;
    } catch (error) {
      this.handleError('Failed to load patient details', error);
      return { success: false, error: error.message };
    } finally {
      this.setLoading(false);
    }
  }

  async searchPatients(query) {
    try {
      if (!query || query.length < 2) {
        return { success: true, data: [] };
      }

      const result = await this.model.searchPatients(query);
      if (result.success) {
        this.emit('patientsSearched', result.data);
        return result;
      }

      return result;
    } catch (error) {
      this.handleError('Patient search failed', error);
      return { success: false, error: error.message };
    }
  }

  async updatePatientInfo(patientId, updates) {
    try {
      this.setLoading(true);

      // Validate updates
      const validation = this.validatePatientUpdates(updates);
      if (!validation.valid) {
        return { success: false, error: validation.errors.join(', ') };
      }

      const result = await this.model.updatePatientInfo(patientId, updates);
      if (result.success) {
        this.emit('patientUpdated', { patientId, updates });
        return result;
      }

      return result;
    } catch (error) {
      this.handleError('Failed to update patient', error);
      return { success: false, error: error.message };
    } finally {
      this.setLoading(false);
    }
  }

  validatePatientUpdates(updates) {
    const errors = [];

    if (updates.email && !this.validateEmail(updates.email)) {
      errors.push('Invalid email format');
    }

    if (updates.phone && !this.validatePhone(updates.phone)) {
      errors.push('Invalid phone number');
    }

    if (updates.dateOfBirth) {
      const age = this.calculateAge(updates.dateOfBirth);
      if (age < 0 || age > 150) {
        errors.push('Invalid date of birth');
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  // Schedule Management
  async loadSchedule(date = new Date()) {
    try {
      this.setLoading(true);

      const result = await this.model.loadSchedule(date);
      if (result.success) {
        const formattedSchedule = this.model.formatProviderSchedule(result.data);
        this.emit('scheduleLoaded', formattedSchedule);
        return { success: true, data: formattedSchedule };
      }

      return result;
    } catch (error) {
      this.handleError('Failed to load schedule', error);
      return { success: false, error: error.message };
    } finally {
      this.setLoading(false);
    }
  }

  async updateAppointmentStatus(appointmentId, status, notes = '') {
    try {
      this.setLoading(true);

      const result = await this.model.updateAppointmentStatus(appointmentId, status, notes);
      if (result.success) {
        this.emit('appointmentStatusUpdated', { appointmentId, status, notes });
        return result;
      }

      return result;
    } catch (error) {
      this.handleError('Failed to update appointment status', error);
      return { success: false, error: error.message };
    } finally {
      this.setLoading(false);
    }
  }

  async addAppointmentNote(appointmentId, note) {
    try {
      if (!note || note.trim().length === 0) {
        return { success: false, error: 'Note cannot be empty' };
      }

      const result = await this.model.addAppointmentNote(appointmentId, note);
      if (result.success) {
        this.emit('appointmentNoteAdded', { appointmentId, note });
        return result;
      }

      return result;
    } catch (error) {
      this.handleError('Failed to add appointment note', error);
      return { success: false, error: error.message };
    }
  }

  async createAppointment(appointmentData) {
    try {
      this.setLoading(true);

      // Validate appointment data
      const validation = this.validateAppointmentData(appointmentData);
      if (!validation.valid) {
        return { success: false, error: validation.errors.join(', ') };
      }

      const result = await this.model.createAppointment(appointmentData);
      if (result.success) {
        this.emit('appointmentCreated', result.data);
        return result;
      }

      return result;
    } catch (error) {
      this.handleError('Failed to create appointment', error);
      return { success: false, error: error.message };
    } finally {
      this.setLoading(false);
    }
  }

  validateAppointmentData(data) {
    const errors = [];

    if (!data.patientId) errors.push('Patient is required');
    if (!data.date) errors.push('Date is required');
    if (!data.startTime) errors.push('Start time is required');
    if (!data.endTime) errors.push('End time is required');
    if (!data.type) errors.push('Appointment type is required');

    if (data.date && data.startTime && data.endTime) {
      const startDateTime = new Date(`${data.date}T${data.startTime}`);
      const endDateTime = new Date(`${data.date}T${data.endTime}`);

      if (startDateTime >= endDateTime) {
        errors.push('End time must be after start time');
      }

      if (startDateTime < new Date()) {
        errors.push('Appointment cannot be in the past');
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  // Charting & Documentation
  async loadPatientChart(patientId) {
    try {
      this.setLoading(true);

      const result = await this.model.loadPatientChart(patientId);
      if (result.success) {
        this.emit('patientChartLoaded', result.data);
        return result;
      }

      return result;
    } catch (error) {
      this.handleError('Failed to load patient chart', error);
      return { success: false, error: error.message };
    } finally {
      this.setLoading(false);
    }
  }

  async saveChartEntry(patientId, entry) {
    try {
      // Validate chart entry
      const validation = this.validateChartEntry(entry);
      if (!validation.valid) {
        return { success: false, error: validation.errors.join(', ') };
      }

      const result = await this.model.saveChartEntry(patientId, entry);
      if (result.success) {
        this.emit('chartEntrySaved', { patientId, entry });
        return result;
      }

      return result;
    } catch (error) {
      this.handleError('Failed to save chart entry', error);
      return { success: false, error: error.message };
    }
  }

  validateChartEntry(entry) {
    const errors = [];

    if (!entry.type) errors.push('Entry type is required');
    if (!entry.content || entry.content.trim().length === 0) {
      errors.push('Entry content cannot be empty');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  async prescribeMedication(patientId, prescription) {
    try {
      // Validate prescription
      const validation = this.validatePrescription(prescription);
      if (!validation.valid) {
        return { success: false, error: validation.errors.join(', ') };
      }

      const result = await this.model.prescribeMedication(patientId, prescription);
      if (result.success) {
        this.emit('medicationPrescribed', { patientId, prescription });
        return result;
      }

      return result;
    } catch (error) {
      this.handleError('Failed to prescribe medication', error);
      return { success: false, error: error.message };
    }
  }

  validatePrescription(prescription) {
    const errors = [];

    if (!prescription.medication) errors.push('Medication name is required');
    if (!prescription.dosage) errors.push('Dosage is required');
    if (!prescription.frequency) errors.push('Frequency is required');
    if (!prescription.duration) errors.push('Duration is required');

    return {
      valid: errors.length === 0,
      errors
    };
  }

  async orderLabTest(patientId, labOrder) {
    try {
      // Validate lab order
      const validation = this.validateLabOrder(labOrder);
      if (!validation.valid) {
        return { success: false, error: validation.errors.join(', ') };
      }

      const result = await this.model.orderLabTest(patientId, labOrder);
      if (result.success) {
        this.emit('labTestOrdered', { patientId, labOrder });
        return result;
      }

      return result;
    } catch (error) {
      this.handleError('Failed to order lab test', error);
      return { success: false, error: error.message };
    }
  }

  validateLabOrder(order) {
    const errors = [];

    if (!order.testName) errors.push('Test name is required');
    if (!order.priority) errors.push('Priority is required');

    return {
      valid: errors.length === 0,
      errors
    };
  }

  // Messaging
  async loadMessages() {
    try {
      const result = await this.model.loadProviderMessages();
      if (result.success) {
        this.emit('messagesLoaded', result.data);
        return result;
      }
      return result;
    } catch (error) {
      this.handleError('Failed to load messages', error);
      return { success: false, error: error.message };
    }
  }

  async sendMessage(patientId, message) {
    try {
      if (!message || message.trim().length === 0) {
        return { success: false, error: 'Message cannot be empty' };
      }

      const result = await this.model.sendMessage(patientId, message);
      if (result.success) {
        this.emit('messageSent', { patientId, message });
        return result;
      }

      return result;
    } catch (error) {
      this.handleError('Failed to send message', error);
      return { success: false, error: error.message };
    }
  }

  // Notifications
  async loadNotifications() {
    try {
      const result = await this.model.loadNotifications();
      if (result.success) {
        this.emit('notificationsLoaded', result.data);
        return result;
      }
      return result;
    } catch (error) {
      this.handleError('Failed to load notifications', error);
      return { success: false, error: error.message };
    }
  }

  async markNotificationRead(notificationId) {
    try {
      await this.model.markNotificationRead(notificationId);
      this.emit('notificationMarkedRead', notificationId);
    } catch (error) {
      this.handleError('Failed to mark notification as read', error);
    }
  }

  // Offline Sync
  async syncOfflineData() {
    try {
      this.setLoading(true);
      this.emit('syncStarted');

      const result = await this.model.syncOfflineData();
      if (result.success) {
        this.emit('syncComplete', result.synced);
        return result;
      }

      this.emit('syncFailed', result.error);
      return result;
    } catch (error) {
      this.handleError('Sync failed', error);
      this.emit('syncFailed', error.message);
      return { success: false, error: error.message };
    } finally {
      this.setLoading(false);
    }
  }

  // Utility Methods
  async checkNetworkStatus() {
    try {
      const response = await fetch('/api/ping', { method: 'HEAD' });
      return response.ok;
    } catch (error) {
      return false;
    }
  }

  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  validatePhone(phone) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
  }

  calculateAge(birthDate) {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }

    return age;
  }

  getCurrentPatient() {
    return this.currentPatient;
  }

  getCurrentAppointment() {
    return this.currentAppointment;
  }

  setCurrentPatient(patient) {
    this.currentPatient = patient;
    this.emit('currentPatientChanged', patient);
  }

  setCurrentAppointment(appointment) {
    this.currentAppointment = appointment;
    this.emit('currentAppointmentChanged', appointment);
  }

  isOfflineMode() {
    return this.offlineMode;
  }
}

export default ProviderController;