/**
 * Appointment Controller - Handles appointment booking, rescheduling, and management
 */
import BaseController from '../BaseController';
import AppointmentModel from '../../models/appointment/AppointmentModel';
import PlatformUtils from '../../shared/utils/PlatformUtils';

export class AppointmentController extends BaseController {
  constructor(view) {
    const model = new AppointmentModel();
    super(model, view);
    this.providers = [];
    this.appointmentTypes = [];
    this.availableSlots = [];
  }

  async searchProviders(filters = {}) {
    return await this.handleAsyncAction(async () => {
      const response = await this.model.searchProviders(filters);
      
      if (response.success) {
        this.providers = response.providers;
        this.emit('providersUpdated', this.providers);
        return response;
      } else {
        throw new Error(response.message || 'Failed to search providers');
      }
    }, 'Failed to search providers.');
  }

  async loadProviderAvailability(providerId, date, duration = 30) {
    return await this.handleAsyncAction(async () => {
      const response = await this.model.getProviderAvailability(providerId, date, duration);
      
      if (response.success) {
        this.availableSlots = response.availableSlots;
        this.emit('availabilityUpdated', this.availableSlots);
        return response;
      } else {
        throw new Error(response.message || 'Failed to load availability');
      }
    }, 'Failed to load provider availability.');
  }

  async loadAppointmentTypes(providerId = null) {
    return await this.handleAsyncAction(async () => {
      const response = await this.model.getAppointmentTypes(providerId);
      
      if (response.success) {
        this.appointmentTypes = response.appointmentTypes;
        this.emit('appointmentTypesUpdated', this.appointmentTypes);
        return response;
      } else {
        throw new Error(response.message || 'Failed to load appointment types');
      }
    }, 'Failed to load appointment types.');
  }

  selectProvider(provider) {
    this.model.set('providerId', provider.id);
    this.model.set('provider', provider);
    this.model.set('facilityId', provider.facilityId);
    
    // Load appointment types for this provider
    this.loadAppointmentTypes(provider.id);
    
    this.emit('providerSelected', provider);
    this.showToast(`Selected ${provider.name}`, 'success');
  }

  selectAppointmentType(appointmentType) {
    this.model.set('appointmentTypeId', appointmentType.id);
    this.model.set('appointmentType', appointmentType);
    this.model.set('duration', appointmentType.duration);
    
    this.emit('appointmentTypeSelected', appointmentType);
    
    // Reload availability with new duration
    if (this.model.get('providerId') && this.model.get('appointmentDate')) {
      this.loadProviderAvailability(
        this.model.get('providerId'),
        this.model.get('appointmentDate'),
        appointmentType.duration
      );
    }
  }

  selectDate(date) {
    this.model.set('appointmentDate', date);
    this.emit('dateSelected', date);
    
    // Load availability for this date
    if (this.model.get('providerId')) {
      this.loadProviderAvailability(
        this.model.get('providerId'),
        date,
        this.model.get('duration')
      );
    }
  }

  selectTimeSlot(timeSlot) {
    this.model.set('startTime', timeSlot.startTime);
    this.model.set('endTime', timeSlot.endTime);
    this.emit('timeSlotSelected', timeSlot);
  }

  async bookAppointment(appointmentDetails) {
    return await this.handleAsyncAction(async () => {
      // Update model with appointment details
      this.model.setAll(appointmentDetails);
      
      // Validate appointment data
      const errors = this.model.validate();
      if (Object.keys(errors).length > 0) {
        Object.keys(errors).forEach(field => {
          this.setError(field, errors[field]);
        });
        throw new Error('Please fix the validation errors');
      }

      // Verify insurance if provided
      if (appointmentDetails.insuranceId) {
        await this.verifyInsurance(appointmentDetails.insuranceId);
      }

      // Book the appointment
      const result = await this.model.bookAppointment();
      
      if (result.success) {
        this.showToast('Appointment booked successfully!', 'success');
        this.emit('appointmentBooked', result.appointment);
        
        // Send confirmation
        await this.sendAppointmentConfirmation(result.appointment.id);
        
        return result;
      } else {
        throw new Error(result.message || 'Failed to book appointment');
      }
    }, 'Failed to book appointment.');
  }

  async rescheduleAppointment(appointmentId, newDate, newTime) {
    return await this.handleAsyncAction(async () => {
      // Load appointment if not already loaded
      if (this.model.get('id') !== appointmentId) {
        await this.model.load(appointmentId);
      }

      // Check if appointment can be rescheduled
      if (!this.model.canReschedule()) {
        throw new Error('This appointment cannot be rescheduled');
      }

      const result = await this.model.rescheduleAppointment(newDate, newTime);
      
      if (result.success) {
        this.showToast('Appointment rescheduled successfully!', 'success');
        this.emit('appointmentRescheduled', result.appointment);
        return result;
      } else {
        throw new Error(result.message || 'Failed to reschedule appointment');
      }
    }, 'Failed to reschedule appointment.');
  }

  async cancelAppointment(appointmentId, reason = '') {
    return await this.handleAsyncAction(async () => {
      // Load appointment if not already loaded
      if (this.model.get('id') !== appointmentId) {
        await this.model.load(appointmentId);
      }

      // Check if appointment can be cancelled
      if (!this.model.canCancel()) {
        throw new Error('This appointment cannot be cancelled');
      }

      // Show confirmation dialog
      const confirmed = await this.showConfirmationDialog(
        'Cancel Appointment',
        'Are you sure you want to cancel this appointment? This action cannot be undone.',
        'Cancel Appointment'
      );

      if (!confirmed) {
        return;
      }

      const result = await this.model.cancelAppointment(reason);
      
      if (result.success) {
        this.showToast('Appointment cancelled successfully', 'info');
        this.emit('appointmentCancelled', result.appointment);
        return result;
      } else {
        throw new Error(result.message || 'Failed to cancel appointment');
      }
    }, 'Failed to cancel appointment.');
  }

  async confirmAppointment(appointmentId) {
    return await this.handleAsyncAction(async () => {
      // Load appointment if not already loaded
      if (this.model.get('id') !== appointmentId) {
        await this.model.load(appointmentId);
      }

      const result = await this.model.confirmAppointment();
      
      if (result.success) {
        this.showToast('Appointment confirmed!', 'success');
        this.emit('appointmentConfirmed', result.appointment);
        return result;
      } else {
        throw new Error(result.message || 'Failed to confirm appointment');
      }
    }, 'Failed to confirm appointment.');
  }

  async loadPatientAppointments(patientId = null, status = null) {
    return await this.handleAsyncAction(async () => {
      const response = await this.model.getPatientAppointments(patientId, status);
      
      if (response.success) {
        this.emit('appointmentsLoaded', response.appointments);
        return response;
      } else {
        throw new Error(response.message || 'Failed to load appointments');
      }
    }, 'Failed to load appointments.');
  }

  async verifyInsurance(insuranceId) {
    return await this.handleAsyncAction(async () => {
      const insuranceInfo = {
        insuranceId,
        memberId: this.model.get('memberId'),
        groupNumber: this.model.get('groupNumber'),
      };

      const result = await this.model.verifyInsurance(insuranceInfo);
      
      if (result.success) {
        this.model.set('insuranceVerified', true);
        this.model.set('copayAmount', result.copayAmount);
        this.emit('insuranceVerified', result);
        return result;
      } else {
        this.model.set('insuranceVerified', false);
        throw new Error(result.message || 'Insurance verification failed');
      }
    }, 'Failed to verify insurance.');
  }

  async getEstimatedCost(providerId, appointmentTypeId, insuranceId = null) {
    return await this.handleAsyncAction(async () => {
      const result = await this.model.getEstimatedCost(providerId, appointmentTypeId, insuranceId);
      
      if (result.success) {
        this.model.set('estimatedCost', result.estimatedCost);
        this.model.set('copayAmount', result.copayAmount);
        this.emit('costEstimated', result);
        return result;
      } else {
        throw new Error(result.message || 'Failed to get cost estimate');
      }
    }, 'Failed to get cost estimate.');
  }

  async uploadDocument(file, documentType) {
    return await this.handleAsyncAction(async () => {
      const result = await this.model.uploadDocument(file, documentType);
      
      if (result.success) {
        this.showToast('Document uploaded successfully!', 'success');
        this.emit('documentUploaded', result.document);
        return result;
      } else {
        throw new Error(result.message || 'Failed to upload document');
      }
    }, 'Failed to upload document.');
  }

  async completeIntakeForm(formData) {
    return await this.handleAsyncAction(async () => {
      const result = await this.model.completeIntakeForm(formData);
      
      if (result.success) {
        this.showToast('Intake form completed successfully!', 'success');
        this.emit('intakeFormCompleted', result);
        return result;
      } else {
        throw new Error(result.message || 'Failed to complete intake form');
      }
    }, 'Failed to complete intake form.');
  }

  async joinTelehealthSession(appointmentId) {
    return await this.handleAsyncAction(async () => {
      // Load appointment if not already loaded
      if (this.model.get('id') !== appointmentId) {
        await this.model.load(appointmentId);
      }

      if (!this.model.get('isTelehealth')) {
        throw new Error('This is not a telehealth appointment');
      }

      const result = await this.model.joinTelehealthSession();
      
      if (result.success) {
        this.emit('telehealthSessionJoined', result.telehealth);
        
        // Platform-specific handling
        if (PlatformUtils.isWeb) {
          // Open meeting in new tab
          window.open(result.telehealth.meetingUrl, '_blank');
        } else {
          // Navigate to telehealth screen
          this.navigate('TelehealthSession', { 
            meetingUrl: result.telehealth.meetingUrl,
            meetingId: result.telehealth.meetingId,
          });
        }
        
        return result;
      } else {
        throw new Error(result.message || 'Failed to join telehealth session');
      }
    }, 'Failed to join telehealth session.');
  }

  async sendAppointmentConfirmation(appointmentId) {
    try {
      await this.model.apiRequest(`/appointments/${appointmentId}/send-confirmation`, {
        method: 'POST',
      });
    } catch (error) {
      console.warn('Failed to send appointment confirmation:', error);
    }
  }

  async showConfirmationDialog(title, message, confirmText) {
    return new Promise((resolve) => {
      // This would integrate with platform-specific dialog
      if (PlatformUtils.isWeb) {
        resolve(confirm(`${title}\n\n${message}`));
      } else {
        // For mobile, emit event for view to handle
        this.emit('confirmationDialog', {
          title,
          message,
          confirmText,
          onConfirm: () => resolve(true),
          onCancel: () => resolve(false),
        });
      }
    });
  }

  // Utility methods for the view
  getProviders() {
    return this.providers;
  }

  getAppointmentTypes() {
    return this.appointmentTypes;
  }

  getAvailableSlots() {
    return this.availableSlots;
  }

  getAppointmentData() {
    return this.model.getData();
  }

  getSelectedProvider() {
    return this.model.get('provider');
  }

  getSelectedAppointmentType() {
    return this.model.get('appointmentType');
  }

  isTimeSlotSelected() {
    return !!this.model.get('startTime');
  }

  getFormattedAppointmentTime() {
    return this.model.getFormattedDateTime();
  }

  getEstimatedDuration() {
    return this.model.getDurationText();
  }
}

export default AppointmentController;