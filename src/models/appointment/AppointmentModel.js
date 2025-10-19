/**
 * Appointment Model - Manages appointment data and booking
 */
import BaseModel from '../BaseModel';

export class AppointmentModel extends BaseModel {
  constructor(initialData = {}) {
    super({
      // Appointment Details
      id: null,
      patientId: null,
      providerId: null,
      facilityId: null,
      appointmentTypeId: null,
      
      // Scheduling
      appointmentDate: null,
      startTime: null,
      endTime: null,
      duration: 30, // minutes
      timezone: 'America/New_York',
      
      // Status
      status: 'scheduled', // scheduled, confirmed, cancelled, completed, no-show
      confirmationStatus: 'pending', // pending, confirmed, reminded
      
      // Provider Information
      provider: {
        id: null,
        name: '',
        specialty: '',
        title: '',
        photo: null,
        rating: 0,
        availability: [],
      },
      
      // Appointment Type
      appointmentType: {
        id: null,
        name: '',
        duration: 30,
        description: '',
        price: 0,
        requiresReferral: false,
      },
      
      // Facility Information
      facility: {
        id: null,
        name: '',
        address: '',
        phone: '',
        coordinates: null,
      },
      
      // Patient Notes
      reasonForVisit: '',
      symptoms: '',
      medications: [],
      allergies: [],
      
      // Insurance & Payment
      insuranceVerified: false,
      copayAmount: 0,
      estimatedCost: 0,
      paymentMethod: null,
      
      // Telehealth
      isTelehealth: false,
      telehealth: {
        meetingUrl: null,
        meetingId: null,
        accessCode: null,
        instructions: '',
      },
      
      // Reminders
      reminderPreferences: {
        email: true,
        sms: true,
        push: true,
        reminderTimes: [24, 2], // hours before appointment
      },
      
      // Forms and Documents
      formsCompleted: [],
      documentsRequired: [],
      documentsUploaded: [],
      
      ...initialData,
    });
  }

  validate() {
    const errors = {};
    
    if (!this.get('providerId')) {
      errors.provider = 'Please select a provider';
    }
    
    if (!this.get('appointmentDate')) {
      errors.appointmentDate = 'Please select an appointment date';
    }
    
    if (!this.get('startTime')) {
      errors.startTime = 'Please select an appointment time';
    }
    
    if (!this.get('appointmentTypeId')) {
      errors.appointmentType = 'Please select an appointment type';
    }
    
    if (!this.get('reasonForVisit')) {
      errors.reasonForVisit = 'Please provide a reason for your visit';
    }
    
    // Validate appointment is in the future
    const appointmentDateTime = new Date(`${this.get('appointmentDate')} ${this.get('startTime')}`);
    if (appointmentDateTime <= new Date()) {
      errors.appointmentDate = 'Appointment must be in the future';
    }
    
    return errors;
  }

  async searchProviders(filters = {}) {
    const query = new URLSearchParams({
      specialty: filters.specialty || '',
      location: filters.location || '',
      date: filters.date || '',
      insurance: filters.insurance || '',
      gender: filters.gender || '',
      language: filters.language || '',
      rating: filters.rating || '',
      sortBy: filters.sortBy || 'availability',
      limit: filters.limit || 20,
      offset: filters.offset || 0,
    });

    return await this.apiRequest(`/providers/search?${query}`);
  }

  async getProviderAvailability(providerId, date, duration = 30) {
    const query = new URLSearchParams({
      date,
      duration: duration.toString(),
    });

    return await this.apiRequest(`/providers/${providerId}/availability?${query}`);
  }

  async getAppointmentTypes(providerId = null) {
    const query = providerId ? `?providerId=${providerId}` : '';
    return await this.apiRequest(`/appointment-types${query}`);
  }

  async bookAppointment() {
    const appointmentData = {
      providerId: this.get('providerId'),
      facilityId: this.get('facilityId'),
      appointmentTypeId: this.get('appointmentTypeId'),
      appointmentDate: this.get('appointmentDate'),
      startTime: this.get('startTime'),
      endTime: this.get('endTime'),
      timezone: this.get('timezone'),
      reasonForVisit: this.get('reasonForVisit'),
      symptoms: this.get('symptoms'),
      isTelehealth: this.get('isTelehealth'),
      reminderPreferences: this.get('reminderPreferences'),
      paymentMethod: this.get('paymentMethod'),
    };

    const response = await this.apiRequest('/appointments', {
      method: 'POST',
      body: JSON.stringify(appointmentData),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.success) {
      this.setAll(response.appointment);
    }

    return response;
  }

  async rescheduleAppointment(newDate, newTime) {
    const rescheduleData = {
      appointmentId: this.get('id'),
      newDate,
      newTime,
      timezone: this.get('timezone'),
    };

    const response = await this.apiRequest(`/appointments/${this.get('id')}/reschedule`, {
      method: 'PUT',
      body: JSON.stringify(rescheduleData),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.success) {
      this.set('appointmentDate', newDate);
      this.set('startTime', newTime);
      this.set('status', 'scheduled');
    }

    return response;
  }

  async cancelAppointment(reason = '') {
    const cancelData = {
      reason,
      cancellationTime: new Date().toISOString(),
    };

    const response = await this.apiRequest(`/appointments/${this.get('id')}/cancel`, {
      method: 'PUT',
      body: JSON.stringify(cancelData),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.success) {
      this.set('status', 'cancelled');
    }

    return response;
  }

  async confirmAppointment() {
    const response = await this.apiRequest(`/appointments/${this.get('id')}/confirm`, {
      method: 'PUT',
    });

    if (response.success) {
      this.set('confirmationStatus', 'confirmed');
    }

    return response;
  }

  async getAppointmentDetails(appointmentId) {
    return await this.apiRequest(`/appointments/${appointmentId}`);
  }

  async getPatientAppointments(patientId = null, status = null, limit = 50) {
    const query = new URLSearchParams();
    if (patientId) query.append('patientId', patientId);
    if (status) query.append('status', status);
    query.append('limit', limit.toString());

    return await this.apiRequest(`/appointments?${query}`);
  }

  async verifyInsurance(insuranceInfo) {
    return await this.apiRequest('/insurance/verify', {
      method: 'POST',
      body: JSON.stringify(insuranceInfo),
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async getEstimatedCost(providerId, appointmentTypeId, insuranceId = null) {
    const query = new URLSearchParams({
      providerId: providerId.toString(),
      appointmentTypeId: appointmentTypeId.toString(),
    });
    
    if (insuranceId) {
      query.append('insuranceId', insuranceId);
    }

    return await this.apiRequest(`/appointments/cost-estimate?${query}`);
  }

  async uploadDocument(file, documentType) {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('type', documentType);
    formData.append('appointmentId', this.get('id'));

    return await this.apiRequest('/appointments/documents', {
      method: 'POST',
      body: formData,
    });
  }

  async completeIntakeForm(formData) {
    return await this.apiRequest(`/appointments/${this.get('id')}/intake`, {
      method: 'POST',
      body: JSON.stringify(formData),
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async joinTelehealthSession() {
    const response = await this.apiRequest(`/appointments/${this.get('id')}/telehealth/join`, {
      method: 'POST',
    });

    if (response.success) {
      this.set('telehealth', response.telehealth);
    }

    return response;
  }

  // Utility methods
  getFormattedDateTime() {
    const date = this.get('appointmentDate');
    const time = this.get('startTime');
    
    if (!date || !time) return '';
    
    const dateTime = new Date(`${date} ${time}`);
    return dateTime.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }

  getDurationText() {
    const duration = this.get('duration');
    return duration >= 60 ? `${duration / 60}h` : `${duration}m`;
  }

  getStatusColor() {
    const status = this.get('status');
    const colors = {
      scheduled: '#667eea',
      confirmed: '#28a745',
      cancelled: '#dc3545',
      completed: '#6c757d',
      'no-show': '#fd7e14',
    };
    return colors[status] || '#6c757d';
  }

  canReschedule() {
    const status = this.get('status');
    const appointmentDate = new Date(`${this.get('appointmentDate')} ${this.get('startTime')}`);
    const now = new Date();
    const hoursUntilAppointment = (appointmentDate - now) / (1000 * 60 * 60);
    
    return ['scheduled', 'confirmed'].includes(status) && hoursUntilAppointment >= 2;
  }

  canCancel() {
    const status = this.get('status');
    const appointmentDate = new Date(`${this.get('appointmentDate')} ${this.get('startTime')}`);
    const now = new Date();
    const hoursUntilAppointment = (appointmentDate - now) / (1000 * 60 * 60);
    
    return ['scheduled', 'confirmed'].includes(status) && hoursUntilAppointment >= 2;
  }

  async performSave() {
    if (this.get('id')) {
      // Update existing appointment
      return await this.apiRequest(`/appointments/${this.get('id')}`, {
        method: 'PUT',
        body: JSON.stringify(this.getData()),
        headers: {
          'Content-Type': 'application/json',
        },
      });
    } else {
      // Create new appointment
      return await this.bookAppointment();
    }
  }

  async performLoad(id) {
    const response = await this.getAppointmentDetails(id);
    return response.appointment;
  }

  async performDelete(id) {
    return await this.cancelAppointment('Appointment deleted');
  }
}

export default AppointmentModel;