/**
 * Patient Service
 * Specialized service for patient-related API operations
 */

import { healthcareAPI, API_ENDPOINTS } from './HealthcareAPIManager.js';

export class PatientService {
  
  /**
   * Get all patients with filtering and pagination
   * @param {Object} filters - Filter parameters
   * @param {number} page - Page number
   * @param {number} limit - Items per page
   * @returns {Promise<Object>} Patients list with pagination info
   */
  async getPatients(filters = {}, page = 1, limit = 20) {
    const params = {
      ...filters,
      page,
      limit,
    };
    
    return healthcareAPI.getPatients(params);
  }

  /**
   * Search patients with autocomplete
   * @param {string} query - Search query (minimum 2 characters)
   * @returns {Promise<Array>} Array of matching patients
   */
  async searchPatients(query) {
    if (!query || query.length < 2) {
      return [];
    }
    
    return healthcareAPI.searchPatients(query);
  }

  /**
   * Create a new patient
   * @param {Object} patientData - Patient information
   * @returns {Promise<Object>} Created patient object
   */
  async createPatient(patientData) {
    // Validate required fields
    const requiredFields = ['firstName', 'lastName', 'dateOfBirth'];
    for (const field of requiredFields) {
      if (!patientData[field]) {
        throw new Error(`${field} is required`);
      }
    }

    return healthcareAPI.createPatient(patientData);
  }

  /**
   * Get patient by ID
   * @param {string} patientId - Patient ID
   * @returns {Promise<Object>} Patient object
   */
  async getPatient(patientId) {
    if (!patientId) {
      throw new Error('Patient ID is required');
    }
    
    return healthcareAPI.getPatient(patientId);
  }

  /**
   * Update patient information
   * @param {string} patientId - Patient ID
   * @param {Object} updateData - Updated patient data
   * @returns {Promise<Object>} Updated patient object
   */
  async updatePatient(patientId, updateData) {
    if (!patientId) {
      throw new Error('Patient ID is required');
    }
    
    return healthcareAPI.updatePatient(patientId, updateData);
  }

  /**
   * Delete (soft delete) patient
   * @param {string} patientId - Patient ID
   * @returns {Promise<Object>} Deletion confirmation
   */
  async deletePatient(patientId) {
    if (!patientId) {
      throw new Error('Patient ID is required');
    }
    
    return healthcareAPI.deletePatient(patientId);
  }

  /**
   * Get patient's appointment history
   * @param {string} patientId - Patient ID
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Array>} Array of appointments
   */
  async getPatientAppointments(patientId, filters = {}) {
    if (!patientId) {
      throw new Error('Patient ID is required');
    }
    
    return healthcareAPI.getPatientAppointments(patientId);
  }

  /**
   * Get patient's medical history
   * @param {string} patientId - Patient ID
   * @returns {Promise<Object>} Medical history
   */
  async getPatientMedicalHistory(patientId) {
    if (!patientId) {
      throw new Error('Patient ID is required');
    }
    
    return healthcareAPI.get(API_ENDPOINTS.PATIENTS.GET_HISTORY(patientId), {}, {
      cache: true,
      cacheTTL: 300000, // 5 minutes
    });
  }

  /**
   * Bulk create patients
   * @param {Array} patientsData - Array of patient objects
   * @returns {Promise<Object>} Bulk creation result
   */
  async bulkCreatePatients(patientsData) {
    if (!Array.isArray(patientsData) || patientsData.length === 0) {
      throw new Error('Patients data array is required');
    }
    
    return healthcareAPI.post('/api/patients/bulk', { patients: patientsData });
  }

  /**
   * Export patients data
   * @param {Object} filters - Export filters
   * @param {string} format - Export format (csv, xlsx, pdf)
   * @returns {Promise<Blob>} Export file
   */
  async exportPatients(filters = {}, format = 'csv') {
    const params = {
      ...filters,
      format,
    };
    
    return healthcareAPI.get('/api/patients/export', params, {
      headers: {
        'Accept': 'application/octet-stream',
      }
    });
  }
}

// Create and export singleton instance
export const patientService = new PatientService();
export default patientService;