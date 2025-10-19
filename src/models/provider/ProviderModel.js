import BaseModel from '../BaseModel';
import PlatformUtils from '../../shared/utils/PlatformUtils';
import CrossPlatformFixes from '../../shared/utils/CrossPlatformFixes';
import { errorHandler } from '../../shared/utilities/errorHandler';

class ProviderModel extends BaseModel {
  constructor() {
    super();
    this.providerData = null;
    this.patients = [];
    this.schedule = [];
    this.appointments = [];
    this.messages = [];
    this.notifications = [];
    this.offlineData = {
      pendingUpdates: [],
      localPatients: [],
      localAppointments: [],
      lastSync: null
    };
  }

  // Provider Authentication & Profile
  async authenticateProvider(credentials) {
    try {
      const response = await this.apiRequest('/api/provider/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
      });

      if (response.success) {
        await this.saveAuthToken(response.token);
        await this.loadProviderProfile();
        return { success: true, data: response.provider };
      }

      return { success: false, error: response.message };
    } catch (error) {
      errorHandler.logError(error, { operation: 'provider authentication', model: 'ProviderModel' });
      return { success: false, error: 'Authentication failed' };
    }
  }

  async loadProviderProfile() {
    try {
      const response = await this.apiRequest('/api/provider/profile');
      if (response.success) {
        this.providerData = response.provider;
        await this.saveToStorage('provider_profile', this.providerData);
        this.emit('profileLoaded', this.providerData);
        return { success: true, data: this.providerData };
      }
      return { success: false, error: response.message };
    } catch (error) {
      // Try to load from offline storage
      const offlineData = await this.loadFromStorage('provider_profile');
      if (offlineData) {
        this.providerData = offlineData;
        this.emit('profileLoaded', this.providerData);
        return { success: true, data: this.providerData, offline: true };
      }
      return { success: false, error: error.message };
    }
  }

  async updateProviderProfile(profileData) {
    try {
      const response = await this.apiRequest('/api/provider/profile', {
        method: 'PUT',
        body: JSON.stringify(profileData)
      });

      if (response.success) {
        this.providerData = { ...this.providerData, ...profileData };
        await this.saveToStorage('provider_profile', this.providerData);
        this.emit('profileUpdated', this.providerData);
        return { success: true, data: this.providerData };
      }
      return { success: false, error: response.message };
    } catch (error) {
      // Store for offline sync
      await this.addOfflineUpdate('profile', profileData);
      return { success: true, data: profileData, offline: true };
    }
  }

  // Patient Management
  async loadPatients(filters = {}) {
    try {
      const queryParams = new URLSearchParams(filters).toString();
      const response = await this.apiRequest(`/api/provider/patients?${queryParams}`);

      if (response.success) {
        this.patients = response.patients;
        await this.saveToStorage('provider_patients', this.patients);
        this.emit('patientsLoaded', this.patients);
        return { success: true, data: this.patients };
      }
      return { success: false, error: response.message };
    } catch (error) {
      // Load from offline storage
      const offlinePatients = await this.loadFromStorage('provider_patients');
      if (offlinePatients) {
        this.patients = offlinePatients;
        this.emit('patientsLoaded', this.patients);
        return { success: true, data: this.patients, offline: true };
      }
      return { success: false, error: error.message };
    }
  }

  async loadPatientDetails(patientId) {
    try {
      const response = await this.apiRequest(`/api/provider/patients/${patientId}`);

      if (response.success) {
        // Cache patient details
        await this.saveToStorage(`patient_${patientId}`, response.patient);
        this.emit('patientDetailsLoaded', response.patient);
        return { success: true, data: response.patient };
      }
      return { success: false, error: response.message };
    } catch (error) {
      // Load from offline storage
      const offlinePatient = await this.loadFromStorage(`patient_${patientId}`);
      if (offlinePatient) {
        this.emit('patientDetailsLoaded', offlinePatient);
        return { success: true, data: offlinePatient, offline: true };
      }
      return { success: false, error: error.message };
    }
  }

  async searchPatients(query) {
    try {
      const response = await this.apiRequest('/api/provider/patients/search', {
        method: 'POST',
        body: JSON.stringify({ query })
      });

      if (response.success) {
        this.emit('patientsSearched', response.results);
        return { success: true, data: response.results };
      }
      return { success: false, error: response.message };
    } catch (error) {
      // Search offline data
      const offlineResults = this.patients.filter(patient =>
        patient.name.toLowerCase().includes(query.toLowerCase()) ||
        patient.email.toLowerCase().includes(query.toLowerCase()) ||
        patient.phone.includes(query)
      );
      this.emit('patientsSearched', offlineResults);
      return { success: true, data: offlineResults, offline: true };
    }
  }

  // Schedule Management
  async loadSchedule(date = new Date()) {
    try {
      const dateStr = date.toISOString().split('T')[0];
      const response = await this.apiRequest(`/api/provider/schedule?date=${dateStr}`);

      if (response.success) {
        this.schedule = response.schedule;
        await this.saveToStorage('provider_schedule', this.schedule);
        this.emit('scheduleLoaded', this.schedule);
        return { success: true, data: this.schedule };
      }
      return { success: false, error: response.message };
    } catch (error) {
      // Load from offline storage
      const offlineSchedule = await this.loadFromStorage('provider_schedule');
      if (offlineSchedule) {
        this.schedule = offlineSchedule;
        this.emit('scheduleLoaded', this.schedule);
        return { success: true, data: this.schedule, offline: true };
      }
      return { success: false, error: error.message };
    }
  }

  async updateAppointmentStatus(appointmentId, status, notes = '') {
    try {
      const response = await this.apiRequest(`/api/provider/appointments/${appointmentId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status, notes })
      });

      if (response.success) {
        this.emit('appointmentStatusUpdated', { appointmentId, status, notes });
        return { success: true };
      }
      return { success: false, error: response.message };
    } catch (error) {
      // Store for offline sync
      await this.addOfflineUpdate('appointment_status', { appointmentId, status, notes });
      this.emit('appointmentStatusUpdated', { appointmentId, status, notes, offline: true });
      return { success: true, offline: true };
    }
  }

  async addAppointmentNote(appointmentId, note) {
    try {
      const response = await this.apiRequest(`/api/provider/appointments/${appointmentId}/notes`, {
        method: 'POST',
        body: JSON.stringify({ note })
      });

      if (response.success) {
        this.emit('appointmentNoteAdded', { appointmentId, note });
        return { success: true };
      }
      return { success: false, error: response.message };
    } catch (error) {
      // Store for offline sync
      await this.addOfflineUpdate('appointment_note', { appointmentId, note });
      this.emit('appointmentNoteAdded', { appointmentId, note, offline: true });
      return { success: true, offline: true };
    }
  }

  // Charting & Documentation
  async loadPatientChart(patientId) {
    try {
      const response = await this.apiRequest(`/api/provider/patients/${patientId}/chart`);

      if (response.success) {
        await this.saveToStorage(`patient_chart_${patientId}`, response.chart);
        this.emit('patientChartLoaded', response.chart);
        return { success: true, data: response.chart };
      }
      return { success: false, error: response.message };
    } catch (error) {
      // Load from offline storage
      const offlineChart = await this.loadFromStorage(`patient_chart_${patientId}`);
      if (offlineChart) {
        this.emit('patientChartLoaded', offlineChart);
        return { success: true, data: offlineChart, offline: true };
      }
      return { success: false, error: error.message };
    }
  }

  async saveChartEntry(patientId, entry) {
    try {
      const response = await this.apiRequest(`/api/provider/patients/${patientId}/chart`, {
        method: 'POST',
        body: JSON.stringify(entry)
      });

      if (response.success) {
        this.emit('chartEntrySaved', { patientId, entry });
        return { success: true };
      }
      return { success: false, error: response.message };
    } catch (error) {
      // Store for offline sync
      await this.addOfflineUpdate('chart_entry', { patientId, entry });
      this.emit('chartEntrySaved', { patientId, entry, offline: true });
      return { success: true, offline: true };
    }
  }

  async prescribeMedication(patientId, prescription) {
    try {
      const response = await this.apiRequest(`/api/provider/patients/${patientId}/prescriptions`, {
        method: 'POST',
        body: JSON.stringify(prescription)
      });

      if (response.success) {
        this.emit('medicationPrescribed', { patientId, prescription });
        return { success: true };
      }
      return { success: false, error: response.message };
    } catch (error) {
      // Store for offline sync
      await this.addOfflineUpdate('prescription', { patientId, prescription });
      this.emit('medicationPrescribed', { patientId, prescription, offline: true });
      return { success: true, offline: true };
    }
  }

  async orderLabTest(patientId, labOrder) {
    try {
      const response = await this.apiRequest(`/api/provider/patients/${patientId}/lab-orders`, {
        method: 'POST',
        body: JSON.stringify(labOrder)
      });

      if (response.success) {
        this.emit('labTestOrdered', { patientId, labOrder });
        return { success: true };
      }
      return { success: false, error: response.message };
    } catch (error) {
      // Store for offline sync
      await this.addOfflineUpdate('lab_order', { patientId, labOrder });
      this.emit('labTestOrdered', { patientId, labOrder, offline: true });
      return { success: true, offline: true };
    }
  }

  // Messaging
  async loadProviderMessages() {
    try {
      const response = await this.apiRequest('/api/provider/messages');

      if (response.success) {
        this.messages = response.messages;
        await this.saveToStorage('provider_messages', this.messages);
        this.emit('messagesLoaded', this.messages);
        return { success: true, data: this.messages };
      }
      return { success: false, error: response.message };
    } catch (error) {
      // Load from offline storage
      const offlineMessages = await this.loadFromStorage('provider_messages');
      if (offlineMessages) {
        this.messages = offlineMessages;
        this.emit('messagesLoaded', this.messages);
        return { success: true, data: this.messages, offline: true };
      }
      return { success: false, error: error.message };
    }
  }

  async sendMessage(patientId, message) {
    try {
      const response = await this.apiRequest('/api/provider/messages', {
        method: 'POST',
        body: JSON.stringify({ patientId, message })
      });

      if (response.success) {
        this.emit('messageSent', { patientId, message });
        return { success: true };
      }
      return { success: false, error: response.message };
    } catch (error) {
      // Store for offline sync
      await this.addOfflineUpdate('message', { patientId, message });
      this.emit('messageSent', { patientId, message, offline: true });
      return { success: true, offline: true };
    }
  }

  // Notifications
  async loadNotifications() {
    try {
      const response = await this.apiRequest('/api/provider/notifications');

      if (response.success) {
        this.notifications = response.notifications;
        await this.saveToStorage('provider_notifications', this.notifications);
        this.emit('notificationsLoaded', this.notifications);
        return { success: true, data: this.notifications };
      }
      return { success: false, error: response.message };
    } catch (error) {
      const offlineNotifications = await this.loadFromStorage('provider_notifications');
      if (offlineNotifications) {
        this.notifications = offlineNotifications;
        this.emit('notificationsLoaded', this.notifications);
        return { success: true, data: this.notifications, offline: true };
      }
      return { success: false, error: error.message };
    }
  }

  async markNotificationRead(notificationId) {
    try {
      await this.apiRequest(`/api/provider/notifications/${notificationId}/read`, {
        method: 'PUT'
      });
      this.emit('notificationMarkedRead', notificationId);
    } catch (error) {
      // Handle offline
      await this.addOfflineUpdate('notification_read', { notificationId });
    }
  }

  // Offline Sync
  async syncOfflineData() {
    if (!this.isOnline()) {
      return { success: false, error: 'No internet connection' };
    }

    try {
      const pendingUpdates = await this.loadFromStorage('pending_provider_updates') || [];

      if (pendingUpdates.length === 0) {
        this.emit('syncComplete', 0);
        return { success: true, synced: 0 };
      }

      const response = await this.apiRequest('/api/provider/sync', {
        method: 'POST',
        body: JSON.stringify({ updates: pendingUpdates })
      });

      if (response.success) {
        // Clear synced updates
        await this.saveToStorage('pending_provider_updates', []);
        this.offlineData.lastSync = new Date();
        await this.saveToStorage('provider_sync_status', this.offlineData);

        this.emit('syncComplete', pendingUpdates.length);
        return { success: true, synced: pendingUpdates.length };
      }

      return { success: false, error: response.message };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async addOfflineUpdate(type, data) {
    const update = {
      id: Date.now().toString(),
      type,
      data,
      timestamp: new Date().toISOString()
    };

    const pendingUpdates = await this.loadFromStorage('pending_provider_updates') || [];
    pendingUpdates.push(update);
    await this.saveToStorage('pending_provider_updates', pendingUpdates);

    this.emit('offlineUpdateAdded', update);
  }

  // Utility methods
  getProviderInfo() {
    return this.providerData;
  }

  getPatientById(patientId) {
    return this.patients.find(p => p.id === patientId);
  }

  getAppointmentById(appointmentId) {
    return this.appointments.find(a => a.id === appointmentId);
  }

  formatProviderSchedule(schedule) {
    return schedule.map(slot => ({
      ...slot,
      formattedTime: this.formatTime(slot.startTime),
      formattedDate: this.formatDate(slot.date),
      statusColor: this.getAppointmentStatusColor(slot.status)
    }));
  }

  getAppointmentStatusColor(status) {
    const colors = {
      scheduled: '#2196F3',
      confirmed: '#4CAF50',
      in_progress: '#FF9800',
      completed: '#9C27B0',
      cancelled: '#F44336',
      no_show: '#607D8B'
    };
    return colors[status] || '#9E9E9E';
  }

  formatTime(timeString) {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  }

  formatDate(dateString) {
    return new Date(dateString).toLocaleDateString();
  }
}

export default ProviderModel;