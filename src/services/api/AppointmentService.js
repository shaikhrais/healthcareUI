/**
 * Appointment Service
 * Specialized service for appointment-related API operations
 */

import { healthcareAPI, API_ENDPOINTS } from './HealthcareAPIManager.js';

export class AppointmentService {
  
  /**
   * Get appointments with filtering and pagination
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Object>} Appointments list with pagination
   */
  async getAppointments(filters = {}) {
    return healthcareAPI.getAppointments(filters);
  }

  /**
   * Create a new appointment
   * @param {Object} appointmentData - Appointment information
   * @returns {Promise<Object>} Created appointment object
   */
  async createAppointment(appointmentData) {
    // Validate required fields
    const requiredFields = ['patientId', 'practitionerId', 'startTime', 'duration'];
    for (const field of requiredFields) {
      if (!appointmentData[field]) {
        throw new Error(`${field} is required`);
      }
    }

    // Check availability first
    const isAvailable = await this.checkAvailability({
      practitioner: appointmentData.practitionerId,
      startTime: appointmentData.startTime,
      duration: appointmentData.duration,
    });

    if (!isAvailable.available) {
      throw new Error('Selected time slot is not available');
    }

    return healthcareAPI.createAppointment(appointmentData);
  }

  /**
   * Check if a time slot is available
   * @param {Object} availabilityData - Availability check data
   * @returns {Promise<Object>} Availability result
   */
  async checkAvailability(availabilityData) {
    const requiredFields = ['practitioner', 'startTime', 'duration'];
    for (const field of requiredFields) {
      if (!availabilityData[field]) {
        throw new Error(`${field} is required for availability check`);
      }
    }

    return healthcareAPI.checkAvailability(availabilityData);
  }

  /**
   * Get available time slots
   * @param {string} practitionerId - Practitioner ID
   * @param {string} date - Date in YYYY-MM-DD format
   * @param {number} duration - Appointment duration in minutes
   * @returns {Promise<Object>} Available slots
   */
  async getAvailableSlots(practitionerId, date, duration = 60) {
    if (!practitionerId || !date) {
      throw new Error('Practitioner ID and date are required');
    }

    const params = {
      practitioner: practitionerId,
      date,
      duration,
    };

    return healthcareAPI.getAvailableSlots(params);
  }

  /**
   * Get appointment by ID
   * @param {string} appointmentId - Appointment ID
   * @returns {Promise<Object>} Appointment object
   */
  async getAppointment(appointmentId) {
    if (!appointmentId) {
      throw new Error('Appointment ID is required');
    }
    
    return healthcareAPI.get(API_ENDPOINTS.APPOINTMENTS.GET_BY_ID(appointmentId), {}, {
      cache: true,
      cacheTTL: 60000, // 1 minute
    });
  }

  /**
   * Update appointment
   * @param {string} appointmentId - Appointment ID
   * @param {Object} updateData - Updated appointment data
   * @returns {Promise<Object>} Updated appointment object
   */
  async updateAppointment(appointmentId, updateData) {
    if (!appointmentId) {
      throw new Error('Appointment ID is required');
    }
    
    return healthcareAPI.put(API_ENDPOINTS.APPOINTMENTS.UPDATE(appointmentId), updateData);
  }

  /**
   * Update appointment status
   * @param {string} appointmentId - Appointment ID
   * @param {string} status - New status (scheduled, confirmed, in-progress, completed, cancelled, no-show)
   * @returns {Promise<Object>} Updated appointment
   */
  async updateAppointmentStatus(appointmentId, status) {
    if (!appointmentId || !status) {
      throw new Error('Appointment ID and status are required');
    }

    const validStatuses = ['scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'];
    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }
    
    return healthcareAPI.updateAppointmentStatus(appointmentId, status);
  }

  /**
   * Cancel appointment
   * @param {string} appointmentId - Appointment ID
   * @param {string} reason - Cancellation reason
   * @returns {Promise<Object>} Cancellation confirmation
   */
  async cancelAppointment(appointmentId, reason = '') {
    return this.updateAppointmentStatus(appointmentId, 'cancelled');
  }

  /**
   * Reschedule appointment
   * @param {string} appointmentId - Appointment ID
   * @param {Object} newSchedule - New schedule data
   * @returns {Promise<Object>} Rescheduled appointment
   */
  async rescheduleAppointment(appointmentId, newSchedule) {
    if (!appointmentId) {
      throw new Error('Appointment ID is required');
    }

    // Check availability for new time
    if (newSchedule.startTime && newSchedule.practitionerId) {
      const isAvailable = await this.checkAvailability({
        practitioner: newSchedule.practitionerId,
        startTime: newSchedule.startTime,
        duration: newSchedule.duration || 60,
      });

      if (!isAvailable.available) {
        throw new Error('New time slot is not available');
      }
    }
    
    return healthcareAPI.put(API_ENDPOINTS.APPOINTMENTS.RESCHEDULE(appointmentId), newSchedule);
  }

  /**
   * Delete appointment
   * @param {string} appointmentId - Appointment ID
   * @returns {Promise<Object>} Deletion confirmation
   */
  async deleteAppointment(appointmentId) {
    if (!appointmentId) {
      throw new Error('Appointment ID is required');
    }
    
    return healthcareAPI.delete(API_ENDPOINTS.APPOINTMENTS.DELETE(appointmentId));
  }

  /**
   * Get schedule for a date range
   * @param {Object} params - Range parameters
   * @returns {Promise<Object>} Schedule data
   */
  async getScheduleRange(params) {
    const { startDate, endDate, practitionerId } = params;
    
    if (!startDate || !endDate) {
      throw new Error('Start date and end date are required');
    }
    
    return healthcareAPI.get(API_ENDPOINTS.APPOINTMENTS.GET_SCHEDULE_RANGE, params, {
      cache: true,
      cacheTTL: 30000, // 30 seconds
    });
  }

  /**
   * Bulk update appointments
   * @param {Array} updates - Array of appointment updates
   * @returns {Promise<Object>} Bulk update result
   */
  async bulkUpdateAppointments(updates) {
    if (!Array.isArray(updates) || updates.length === 0) {
      throw new Error('Updates array is required');
    }
    
    return healthcareAPI.post(API_ENDPOINTS.APPOINTMENTS.BULK_UPDATE, { updates });
  }

  /**
   * Get appointment conflicts
   * @param {Object} checkData - Data to check for conflicts
   * @returns {Promise<Array>} Array of conflicting appointments
   */
  async getAppointmentConflicts(checkData) {
    return healthcareAPI.post(API_ENDPOINTS.APPOINTMENTS.GET_CONFLICTS, checkData);
  }

  /**
   * Get today's appointments
   * @param {string} practitionerId - Optional practitioner filter
   * @returns {Promise<Array>} Today's appointments
   */
  async getTodaysAppointments(practitionerId = null) {
    const today = new Date().toISOString().split('T')[0];
    const filters = {
      date: today,
    };
    
    if (practitionerId) {
      filters.practitionerId = practitionerId;
    }
    
    return this.getAppointments(filters);
  }

  /**
   * Get upcoming appointments
   * @param {number} days - Number of days to look ahead
   * @param {string} practitionerId - Optional practitioner filter
   * @returns {Promise<Array>} Upcoming appointments
   */
  async getUpcomingAppointments(days = 7, practitionerId = null) {
    const startDate = new Date().toISOString().split('T')[0];
    const endDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    const filters = {
      startDate,
      endDate,
      status: 'confirmed',
    };
    
    if (practitionerId) {
      filters.practitionerId = practitionerId;
    }
    
    return this.getAppointments(filters);
  }
}

// Create and export singleton instance
export const appointmentService = new AppointmentService();
export default appointmentService;