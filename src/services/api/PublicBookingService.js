/**
 * Public Booking Service
 * Specialized service for public (non-authenticated) booking operations
 */

import { healthcareAPI, API_ENDPOINTS } from './HealthcareAPIManager.js';

export class PublicBookingService {
  
  /**
   * Get available services for public booking
   * @returns {Promise<Array>} Array of available services
   */
  async getAvailableServices() {
    return healthcareAPI.getPublicServices();
  }

  /**
   * Get available practitioners for a service
   * @param {string} serviceId - Service ID
   * @returns {Promise<Array>} Array of available practitioners
   */
  async getAvailablePractitioners(serviceId = null) {
    const params = serviceId ? { serviceId } : {};
    return healthcareAPI.getPublicPractitioners(params);
  }

  /**
   * Get available dates for a practitioner
   * @param {string} practitionerId - Practitioner ID
   * @param {string} serviceId - Service ID
   * @returns {Promise<Array>} Array of available dates
   */
  async getAvailableDates(practitionerId, serviceId = null) {
    if (!practitionerId) {
      throw new Error('Practitioner ID is required');
    }

    const params = {
      practitionerId,
    };
    
    if (serviceId) {
      params.serviceId = serviceId;
    }
    
    return healthcareAPI.get(API_ENDPOINTS.PUBLIC.GET_AVAILABLE_DATES, params, {
      cache: true,
      cacheTTL: 300000, // 5 minutes
    });
  }

  /**
   * Get available time slots for a specific date
   * @param {string} practitionerId - Practitioner ID
   * @param {string} date - Date in YYYY-MM-DD format
   * @param {string} serviceId - Service ID
   * @param {number} duration - Duration in minutes (optional)
   * @returns {Promise<Object>} Available slots data
   */
  async getAvailableSlots(practitionerId, date, serviceId = null, duration = null) {
    if (!practitionerId || !date) {
      throw new Error('Practitioner ID and date are required');
    }

    const params = {
      practitionerId,
      date,
    };
    
    if (serviceId) {
      params.serviceId = serviceId;
    }
    
    if (duration) {
      params.duration = duration;
    }
    
    return healthcareAPI.getPublicAvailableSlots(params);
  }

  /**
   * Quick patient registration for online booking
   * @param {Object} patientData - Basic patient information
   * @returns {Promise<Object>} Registration result with patient ID
   */
  async registerPatient(patientData) {
    // Validate required fields for quick registration
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'dateOfBirth'];
    for (const field of requiredFields) {
      if (!patientData[field]) {
        throw new Error(`${field} is required for registration`);
      }
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(patientData.email)) {
      throw new Error('Valid email address is required');
    }

    // Validate phone format (basic validation)
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    if (!phoneRegex.test(patientData.phone.replace(/[\s\-\(\)]/g, ''))) {
      throw new Error('Valid phone number is required');
    }

    return healthcareAPI.post(API_ENDPOINTS.PUBLIC.REGISTER_PATIENT, patientData);
  }

  /**
   * Create a public booking
   * @param {Object} bookingData - Booking information
   * @returns {Promise<Object>} Booking confirmation with details
   */
  async createBooking(bookingData) {
    // Validate required fields
    const requiredFields = ['patientId', 'practitionerId', 'startTime'];
    for (const field of requiredFields) {
      if (!bookingData[field]) {
        throw new Error(`${field} is required for booking`);
      }
    }

    // Validate start time format
    const startTime = new Date(bookingData.startTime);
    if (isNaN(startTime.getTime())) {
      throw new Error('Valid start time is required');
    }

    // Check if booking is in the future
    if (startTime <= new Date()) {
      throw new Error('Booking time must be in the future');
    }

    // Optional: Check availability before booking
    if (bookingData.checkAvailability !== false) {
      try {
        const slots = await this.getAvailableSlots(
          bookingData.practitionerId,
          startTime.toISOString().split('T')[0],
          bookingData.serviceId,
          bookingData.duration
        );
        
        const requestedTime = startTime.toTimeString().substring(0, 5);
        if (!slots.slots || !slots.slots.includes(requestedTime)) {
          throw new Error('Selected time slot is no longer available');
        }
      } catch (error) {
        console.warn('Could not verify availability:', error.message);
        // Continue with booking attempt
      }
    }

    return healthcareAPI.createPublicBooking(bookingData);
  }

  /**
   * Get booking confirmation details
   * @param {string} bookingId - Booking ID or confirmation number
   * @returns {Promise<Object>} Booking details
   */
  async getBookingConfirmation(bookingId) {
    if (!bookingId) {
      throw new Error('Booking ID is required');
    }
    
    return healthcareAPI.getPublicBooking(bookingId);
  }

  /**
   * Cancel a public booking
   * @param {string} bookingId - Booking ID
   * @param {string} reason - Cancellation reason (optional)
   * @returns {Promise<Object>} Cancellation confirmation
   */
  async cancelBooking(bookingId, reason = '') {
    if (!bookingId) {
      throw new Error('Booking ID is required');
    }
    
    return healthcareAPI.cancelPublicBooking(bookingId, reason);
  }

  /**
   * Complete booking flow with patient registration
   * @param {Object} patientData - Patient information
   * @param {Object} bookingData - Booking information
   * @returns {Promise<Object>} Complete booking result
   */
  async completeBookingWithRegistration(patientData, bookingData) {
    try {
      // Step 1: Register patient
      const registrationResult = await this.registerPatient(patientData);
      
      // Step 2: Create booking with new patient ID
      const completeBookingData = {
        ...bookingData,
        patientId: registrationResult.patientId,
      };
      
      const bookingResult = await this.createBooking(completeBookingData);
      
      return {
        patient: registrationResult,
        booking: bookingResult,
        success: true,
      };
    } catch (error) {
      throw new Error(`Booking failed: ${error.message}`);
    }
  }

  /**
   * Get booking availability summary
   * @param {string} practitionerId - Practitioner ID
   * @param {number} daysAhead - Number of days to look ahead (default: 30)
   * @returns {Promise<Object>} Availability summary
   */
  async getAvailabilitySummary(practitionerId, daysAhead = 30) {
    if (!practitionerId) {
      throw new Error('Practitioner ID is required');
    }

    const today = new Date();
    const endDate = new Date(today);
    endDate.setDate(today.getDate() + daysAhead);

    const availableDates = await this.getAvailableDates(practitionerId);
    
    // Filter dates within the specified range
    const filteredDates = availableDates.filter(date => {
      const checkDate = new Date(date);
      return checkDate >= today && checkDate <= endDate;
    });

    return {
      practitionerId,
      totalAvailableDays: filteredDates.length,
      availableDates: filteredDates,
      dateRange: {
        start: today.toISOString().split('T')[0],
        end: endDate.toISOString().split('T')[0],
      },
    };
  }

  /**
   * Validate booking data before submission
   * @param {Object} bookingData - Booking data to validate
   * @returns {Object} Validation result
   */
  validateBookingData(bookingData) {
    const errors = [];
    const warnings = [];

    // Required field validation
    const requiredFields = ['patientId', 'practitionerId', 'startTime'];
    requiredFields.forEach(field => {
      if (!bookingData[field]) {
        errors.push(`${field} is required`);
      }
    });

    // Date validation
    if (bookingData.startTime) {
      const startTime = new Date(bookingData.startTime);
      if (isNaN(startTime.getTime())) {
        errors.push('Invalid start time format');
      } else {
        // Check if booking is in the future
        if (startTime <= new Date()) {
          errors.push('Booking time must be in the future');
        }
        
        // Check if booking is too far in the future (e.g., more than 6 months)
        const sixMonthsFromNow = new Date();
        sixMonthsFromNow.setMonth(sixMonthsFromNow.getMonth() + 6);
        if (startTime > sixMonthsFromNow) {
          warnings.push('Booking is more than 6 months in advance');
        }
      }
    }

    // Duration validation
    if (bookingData.duration && (bookingData.duration < 15 || bookingData.duration > 480)) {
      warnings.push('Duration should be between 15 minutes and 8 hours');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }
}

// Create and export singleton instance
export const publicBookingService = new PublicBookingService();
export default publicBookingService;