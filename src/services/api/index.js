/**
 * Healthcare API Services - Main Export
 * Central hub for all API services and utilities
 */

// Core API Manager
export { 
  healthcareAPI,
  HealthcareAPIManager,
  API_ENDPOINTS 
} from './HealthcareAPIManager.js';

// Configuration
export { 
  getAPIConfig,
  HTTP_METHODS,
  DEFAULT_HEADERS,
  getAuthHeader,
  CORS_CONFIG 
} from './apiConfig.js';

// Specialized Services
export { patientService, PatientService } from './PatientService.js';
export { appointmentService, AppointmentService } from './AppointmentService.js';
export { publicBookingService, PublicBookingService } from './PublicBookingService.js';

// Import individual services for the combined API object
import { healthcareAPI } from './HealthcareAPIManager.js';
import { patientService } from './PatientService.js';
import { appointmentService } from './AppointmentService.js';
import { publicBookingService } from './PublicBookingService.js';

/**
 * Combined Healthcare API Interface
 * One-stop solution for all healthcare API operations
 */
export const HealthcareAPI = {
  // Core API manager (for direct endpoint access)
  core: healthcareAPI,
  
  // Specialized services
  patients: patientService,
  appointments: appointmentService,
  publicBooking: publicBookingService,
  
  // Authentication methods (from core)
  auth: {
    login: (credentials) => healthcareAPI.login(credentials),
    register: (userData) => healthcareAPI.register(userData),
    getCurrentUser: () => healthcareAPI.getCurrentUser(),
    logout: () => healthcareAPI.logout(),
    setToken: (token) => healthcareAPI.setAuthToken(token),
    clearToken: () => healthcareAPI.clearAuthToken(),
  },
  
  // Utility methods
  utils: {
    healthCheck: () => healthcareAPI.healthCheck(),
    getAPIConfig: () => healthcareAPI.config,
    updateConfig: (config) => healthcareAPI.updateConfig(config),
    clearCache: () => healthcareAPI.clearCache(),
    getAPIDocumentation: () => healthcareAPI.getAPIDocumentation(),
  },
  
  // Generic HTTP methods (for any endpoint)
  http: {
    get: (endpoint, params, options) => healthcareAPI.get(endpoint, params, options),
    post: (endpoint, data, options) => healthcareAPI.post(endpoint, data, options),
    put: (endpoint, data, options) => healthcareAPI.put(endpoint, data, options),
    patch: (endpoint, data, options) => healthcareAPI.patch(endpoint, data, options),
    delete: (endpoint, options) => healthcareAPI.delete(endpoint, options),
  },
  
  // Quick access to common operations
  quick: {
    // Quick patient operations
    searchPatients: (query) => patientService.searchPatients(query),
    getPatient: (id) => patientService.getPatient(id),
    createPatient: (data) => patientService.createPatient(data),
    
    // Quick appointment operations
    checkAvailability: (data) => appointmentService.checkAvailability(data),
    getAvailableSlots: (practitionerId, date, duration) => 
      appointmentService.getAvailableSlots(practitionerId, date, duration),
    createAppointment: (data) => appointmentService.createAppointment(data),
    getTodaysAppointments: (practitionerId) => 
      appointmentService.getTodaysAppointments(practitionerId),
    
    // Quick public booking operations
    getPublicServices: () => publicBookingService.getAvailableServices(),
    createPublicBooking: (data) => publicBookingService.createBooking(data),
    getBookingConfirmation: (id) => publicBookingService.getBookingConfirmation(id),
  },
  
  // Advanced operations
  advanced: {
    // Bulk operations
    bulkCreatePatients: (patients) => patientService.bulkCreatePatients(patients),
    bulkUpdateAppointments: (updates) => appointmentService.bulkUpdateAppointments(updates),
    
    // Complex booking flows
    completeBookingWithRegistration: (patientData, bookingData) => 
      publicBookingService.completeBookingWithRegistration(patientData, bookingData),
    
    // Analytics and reporting
    getAvailabilitySummary: (practitionerId, days) => 
      publicBookingService.getAvailabilitySummary(practitionerId, days),
    
    // Validation utilities
    validateBookingData: (data) => publicBookingService.validateBookingData(data),
  },
  
  // Event handlers and interceptors
  interceptors: {
    addRequestInterceptor: (interceptor) => healthcareAPI.addRequestInterceptor(interceptor),
    addResponseInterceptor: (interceptor) => healthcareAPI.addResponseInterceptor(interceptor),
    addErrorHandler: (handler) => healthcareAPI.addErrorHandler(handler),
  },
};

/**
 * Usage Examples:
 * 
 * // Basic usage
 * import { HealthcareAPI } from './services/api';
 * 
 * // Authentication
 * await HealthcareAPI.auth.login({ email: 'user@example.com', password: 'password' });
 * 
 * // Quick operations
 * const patients = await HealthcareAPI.quick.searchPatients('john');
 * const slots = await HealthcareAPI.quick.getAvailableSlots('practitioner-id', '2025-10-20', 60);
 * 
 * // Specialized services
 * const patient = await HealthcareAPI.patients.createPatient(patientData);
 * const appointment = await HealthcareAPI.appointments.createAppointment(appointmentData);
 * 
 * // Public booking
 * const booking = await HealthcareAPI.publicBooking.createBooking(bookingData);
 * 
 * // Direct HTTP calls
 * const data = await HealthcareAPI.http.get('/api/custom-endpoint', { param: 'value' });
 * 
 * // Advanced operations
 * const result = await HealthcareAPI.advanced.completeBookingWithRegistration(
 *   patientData, 
 *   bookingData
 * );
 * 
 * // Configuration
 * HealthcareAPI.utils.updateConfig({ baseURL: 'https://api.production.com' });
 */

// For backward compatibility and direct access
export { HealthcareAPI as API };

// Default export is the combined interface
export default HealthcareAPI;