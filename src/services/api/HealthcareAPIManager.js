/**
 * Healthcare API Data Manager
 * Master API client for all healthcare endpoints
 * Centralized solution for API calls with error handling, caching, and interceptors
 */

import { 
  API_ENDPOINTS, 
  HTTP_METHODS, 
  DEFAULT_HEADERS, 
  getAPIConfig, 
  getAuthHeader,
  CORS_CONFIG 
} from './apiConfig.js';

class HealthcareAPIManager {
  constructor() {
    this.config = getAPIConfig();
    this.cache = new Map();
    this.requestInterceptors = [];
    this.responseInterceptors = [];
    this.errorHandlers = [];
    
    // Setup default interceptors
    this.setupDefaultInterceptors();
  }

  // =============================================================================
  // CONFIGURATION METHODS
  // =============================================================================

  /**
   * Update API configuration (useful for switching environments)
   */
  updateConfig(newConfig) {
    this.config = { ...this.config, ...newConfig };
    this.clearCache(); // Clear cache when config changes
  }

  /**
   * Set authentication token
   */
  setAuthToken(token) {
    this.authToken = token;
  }

  /**
   * Clear authentication token
   */
  clearAuthToken() {
    this.authToken = null;
  }

  // =============================================================================
  // INTERCEPTOR METHODS
  // =============================================================================

  /**
   * Add request interceptor
   */
  addRequestInterceptor(interceptor) {
    this.requestInterceptors.push(interceptor);
  }

  /**
   * Add response interceptor
   */
  addResponseInterceptor(interceptor) {
    this.responseInterceptors.push(interceptor);
  }

  /**
   * Add error handler
   */
  addErrorHandler(handler) {
    this.errorHandlers.push(handler);
  }

  /**
   * Setup default interceptors
   */
  setupDefaultInterceptors() {
    // Request logging
    this.addRequestInterceptor((config) => {
      console.log(`🚀 API Request: ${config.method} ${config.url}`);
      return config;
    });

    // Response logging
    this.addResponseInterceptor((response) => {
      console.log(`✅ API Response: ${response.status} ${response.config?.url}`);
      return response;
    });

    // Default error handler
    this.addErrorHandler((error) => {
      console.error('❌ API Error:', error);
      return Promise.reject(error);
    });
  }

  // =============================================================================
  // CACHE METHODS
  // =============================================================================

  /**
   * Get from cache
   */
  getFromCache(key) {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data;
    }
    this.cache.delete(key);
    return null;
  }

  /**
   * Set to cache
   */
  setToCache(key, data, ttl = 300000) { // 5 minutes default
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  /**
   * Clear cache
   */
  clearCache() {
    this.cache.clear();
  }

  // =============================================================================
  // CORE REQUEST METHOD
  // =============================================================================

  /**
   * Core request method that handles all API calls
   */
  async request(endpoint, options = {}) {
    const {
      method = HTTP_METHODS.GET,
      data = null,
      params = {},
      headers = {},
      cache = false,
      cacheTTL = 300000,
      retries = this.config.retries || 3,
      timeout = this.config.timeout || 10000,
      ...restOptions
    } = options;

    // Build URL
    const baseURL = this.config.baseURL;
    const url = new URL(endpoint, baseURL);
    
    // Add query parameters
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null) {
        url.searchParams.append(key, params[key]);
      }
    });

    // Check cache for GET requests
    const cacheKey = `${method}:${url.toString()}`;
    if (method === HTTP_METHODS.GET && cache) {
      const cachedData = this.getFromCache(cacheKey);
      if (cachedData) {
        console.log(`📦 Cache Hit: ${url.toString()}`);
        return cachedData;
      }
    }

    // Build request configuration
    let requestConfig = {
      method,
      url: url.toString(),
      headers: {
        ...DEFAULT_HEADERS,
        ...headers,
      },
      ...CORS_CONFIG,
      ...restOptions,
    };

    // Add authentication header
    if (this.authToken) {
      requestConfig.headers = {
        ...requestConfig.headers,
        ...getAuthHeader(this.authToken),
      };
    }

    // Add request body for POST/PUT/PATCH
    if (data && [HTTP_METHODS.POST, HTTP_METHODS.PUT, HTTP_METHODS.PATCH].includes(method)) {
      requestConfig.body = JSON.stringify(data);
    }

    // Apply request interceptors
    for (const interceptor of this.requestInterceptors) {
      requestConfig = await interceptor(requestConfig);
    }

    // Retry logic
    let lastError;
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        // Set timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);
        
        requestConfig.signal = controller.signal;

        // Make request
        const response = await fetch(requestConfig.url, requestConfig);
        clearTimeout(timeoutId);

        // Apply response interceptors
        let processedResponse = response;
        for (const interceptor of this.responseInterceptors) {
          processedResponse = await interceptor(processedResponse);
        }

        // Handle response
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        // Parse response
        const responseData = await response.json().catch(() => null);
        
        // Cache successful GET requests
        if (method === HTTP_METHODS.GET && cache && responseData) {
          this.setToCache(cacheKey, responseData, cacheTTL);
        }

        return responseData;

      } catch (error) {
        lastError = error;
        
        // Apply error handlers
        for (const handler of this.errorHandlers) {
          await handler(error);
        }

        // Don't retry on certain errors
        if (error.name === 'AbortError' || 
            (error.message && error.message.includes('401'))) {
          break;
        }

        // Wait before retry (exponential backoff)
        if (attempt < retries) {
          const delay = Math.pow(2, attempt) * 1000;
          console.log(`⏳ Retrying in ${delay}ms (attempt ${attempt + 1}/${retries})`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    throw lastError;
  }

  // =============================================================================
  // AUTHENTICATION API METHODS
  // =============================================================================

  async login(credentials) {
    const response = await this.request(API_ENDPOINTS.AUTH.LOGIN, {
      method: HTTP_METHODS.POST,
      data: credentials,
    });
    
    if (response.token) {
      this.setAuthToken(response.token);
    }
    
    return response;
  }

  async register(userData) {
    return this.request(API_ENDPOINTS.AUTH.REGISTER, {
      method: HTTP_METHODS.POST,
      data: userData,
    });
  }

  async getCurrentUser() {
    return this.request(API_ENDPOINTS.AUTH.ME, {
      cache: true,
      cacheTTL: 600000, // 10 minutes
    });
  }

  async logout() {
    this.clearAuthToken();
    this.clearCache();
    // Call logout endpoint if exists
    try {
      await this.request(API_ENDPOINTS.AUTH.LOGOUT, {
        method: HTTP_METHODS.POST,
      });
    } catch (error) {
      console.log('Logout endpoint not available or failed');
    }
  }

  // =============================================================================
  // PATIENT API METHODS
  // =============================================================================

  async getPatients(params = {}) {
    return this.request(API_ENDPOINTS.PATIENTS.LIST, {
      params,
      cache: true,
      cacheTTL: 60000, // 1 minute
    });
  }

  async searchPatients(query) {
    return this.request(API_ENDPOINTS.PATIENTS.SEARCH, {
      params: { q: query },
      cache: true,
      cacheTTL: 30000, // 30 seconds
    });
  }

  async createPatient(patientData) {
    const response = await this.request(API_ENDPOINTS.PATIENTS.CREATE, {
      method: HTTP_METHODS.POST,
      data: patientData,
    });
    this.clearCache(); // Clear cache after create
    return response;
  }

  async getPatient(id) {
    return this.request(API_ENDPOINTS.PATIENTS.GET_BY_ID(id), {
      cache: true,
      cacheTTL: 300000, // 5 minutes
    });
  }

  async updatePatient(id, patientData) {
    const response = await this.request(API_ENDPOINTS.PATIENTS.UPDATE(id), {
      method: HTTP_METHODS.PUT,
      data: patientData,
    });
    this.clearCache(); // Clear cache after update
    return response;
  }

  async deletePatient(id) {
    const response = await this.request(API_ENDPOINTS.PATIENTS.DELETE(id), {
      method: HTTP_METHODS.DELETE,
    });
    this.clearCache(); // Clear cache after delete
    return response;
  }

  async getPatientAppointments(id) {
    return this.request(API_ENDPOINTS.PATIENTS.GET_APPOINTMENTS(id), {
      cache: true,
      cacheTTL: 60000, // 1 minute
    });
  }

  // =============================================================================
  // APPOINTMENT API METHODS
  // =============================================================================

  async getAppointments(params = {}) {
    return this.request(API_ENDPOINTS.APPOINTMENTS.LIST, {
      params,
      cache: true,
      cacheTTL: 30000, // 30 seconds
    });
  }

  async createAppointment(appointmentData) {
    const response = await this.request(API_ENDPOINTS.APPOINTMENTS.CREATE, {
      method: HTTP_METHODS.POST,
      data: appointmentData,
    });
    this.clearCache(); // Clear cache after create
    return response;
  }

  async checkAvailability(availabilityData) {
    return this.request(API_ENDPOINTS.APPOINTMENTS.CHECK_AVAILABILITY, {
      method: HTTP_METHODS.POST,
      data: availabilityData,
    });
  }

  async getAvailableSlots(params) {
    return this.request(API_ENDPOINTS.APPOINTMENTS.GET_AVAILABLE_SLOTS, {
      params,
      cache: true,
      cacheTTL: 60000, // 1 minute
    });
  }

  async updateAppointmentStatus(id, status) {
    const response = await this.request(API_ENDPOINTS.APPOINTMENTS.UPDATE_STATUS(id), {
      method: HTTP_METHODS.PATCH,
      data: { status },
    });
    this.clearCache(); // Clear cache after update
    return response;
  }

  // =============================================================================
  // PUBLIC BOOKING API METHODS (No Authentication Required)
  // =============================================================================

  async getPublicServices() {
    return this.request(API_ENDPOINTS.PUBLIC.GET_SERVICES, {
      cache: true,
      cacheTTL: 600000, // 10 minutes
    });
  }

  async getPublicPractitioners(params = {}) {
    return this.request(API_ENDPOINTS.PUBLIC.GET_PRACTITIONERS, {
      params,
      cache: true,
      cacheTTL: 300000, // 5 minutes
    });
  }

  async getPublicAvailableSlots(params) {
    return this.request(API_ENDPOINTS.PUBLIC.GET_AVAILABLE_SLOTS, {
      params,
      cache: true,
      cacheTTL: 60000, // 1 minute
    });
  }

  async createPublicBooking(bookingData) {
    return this.request(API_ENDPOINTS.PUBLIC.CREATE_BOOKING, {
      method: HTTP_METHODS.POST,
      data: bookingData,
    });
  }

  async getPublicBooking(id) {
    return this.request(API_ENDPOINTS.PUBLIC.GET_BOOKING(id));
  }

  async cancelPublicBooking(id, reason) {
    return this.request(API_ENDPOINTS.PUBLIC.CANCEL_BOOKING(id), {
      method: HTTP_METHODS.POST,
      data: { reason },
    });
  }

  // =============================================================================
  // STAFF API METHODS
  // =============================================================================

  async getStaff(params = {}) {
    return this.request(API_ENDPOINTS.STAFF.LIST, {
      params,
      cache: true,
      cacheTTL: 300000, // 5 minutes
    });
  }

  async getStaffMember(id) {
    return this.request(API_ENDPOINTS.STAFF.GET_BY_ID(id), {
      cache: true,
      cacheTTL: 300000, // 5 minutes
    });
  }

  // =============================================================================
  // NOTIFICATION API METHODS
  // =============================================================================

  async getNotifications(params = {}) {
    return this.request(API_ENDPOINTS.NOTIFICATIONS.LIST, {
      params,
    });
  }

  async getUnreadNotificationCount() {
    return this.request(API_ENDPOINTS.NOTIFICATIONS.GET_UNREAD_COUNT, {
      cache: true,
      cacheTTL: 10000, // 10 seconds
    });
  }

  async markNotificationAsRead(id) {
    return this.request(API_ENDPOINTS.NOTIFICATIONS.MARK_READ(id), {
      method: HTTP_METHODS.PATCH,
    });
  }

  async markAllNotificationsAsRead() {
    const response = await this.request(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ, {
      method: HTTP_METHODS.PATCH,
    });
    this.clearCache(); // Clear cache after update
    return response;
  }

  // =============================================================================
  // UTILITY METHODS
  // =============================================================================

  async healthCheck() {
    return this.request(API_ENDPOINTS.UTILITY.HEALTH);
  }

  async getAPIDocumentation() {
    return this.request(API_ENDPOINTS.UTILITY.API_DOCS_JSON);
  }

  // =============================================================================
  // GENERIC CRUD METHODS
  // =============================================================================

  /**
   * Generic GET method for any endpoint
   */
  async get(endpoint, params = {}, options = {}) {
    return this.request(endpoint, {
      method: HTTP_METHODS.GET,
      params,
      ...options,
    });
  }

  /**
   * Generic POST method for any endpoint
   */
  async post(endpoint, data, options = {}) {
    return this.request(endpoint, {
      method: HTTP_METHODS.POST,
      data,
      ...options,
    });
  }

  /**
   * Generic PUT method for any endpoint
   */
  async put(endpoint, data, options = {}) {
    return this.request(endpoint, {
      method: HTTP_METHODS.PUT,
      data,
      ...options,
    });
  }

  /**
   * Generic PATCH method for any endpoint
   */
  async patch(endpoint, data, options = {}) {
    return this.request(endpoint, {
      method: HTTP_METHODS.PATCH,
      data,
      ...options,
    });
  }

  /**
   * Generic DELETE method for any endpoint
   */
  async delete(endpoint, options = {}) {
    return this.request(endpoint, {
      method: HTTP_METHODS.DELETE,
      ...options,
    });
  }
}

// Create and export singleton instance
export const healthcareAPI = new HealthcareAPIManager();

// Export the class for creating custom instances
export { HealthcareAPIManager };

// Export endpoints for direct access
export { API_ENDPOINTS } from './apiConfig.js';

export default healthcareAPI;