import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { errorHandler, withRetry, validateRequired } from '../../utilities/errorHandler';

// Change this to your backend URL
const API_URL = __DEV__
  ? 'http://localhost:3001/api'
  : 'https://your-production-api.com/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 second timeout
});

// Add token to requests
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    } catch (error) {
      errorHandler.logError(error, { operation: 'get auth token', service: 'api' });
      return config;
    }
  },
  (error) => {
    errorHandler.logError(error, { operation: 'request interceptor', service: 'api' });
    return Promise.reject(error);
  }
);

// Response interceptor for global error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const appError = errorHandler.handleApiError(error);
    errorHandler.logError(appError, { url: error.config?.url, method: error.config?.method });
    return Promise.reject(appError);
  }
);

// Helper function for consistent error handling with retry logic
const handleApiCall = async (apiCall, operation = 'operation', enableRetry = true) => {
  try {
    const callWithRetry = enableRetry
      ? () => withRetry(apiCall, 2, 1000) // 2 retries with 1 second base delay
      : apiCall;

    const response = await callWithRetry();
    return response.data;
  } catch (error) {
    // Error is already handled by interceptor, just re-throw
    throw error;
  }
};

// Auth
export const login = async (email, password) => {
  validateRequired({ email, password }, ['email', 'password']);

  return handleApiCall(
    () => api.post('/auth/login', { email: email.trim(), password }),
    'login'
  );
};

export const register = async (userData) => {
  validateRequired(userData, ['email', 'password']);

  return handleApiCall(
    () => api.post('/auth/register', userData),
    'register'
  );
};

// Appointments
export const getAppointments = async (params = {}) => {
  return handleApiCall(
    () => api.get('/appointments', { params }),
    'get appointments'
  );
};

export const getAppointment = async (id) => {
  if (!id) {
    throw new Error('Appointment ID is required');
  }

  return handleApiCall(
    () => api.get(`/appointments/${id}`),
    'get appointment'
  );
};

export const createAppointment = async (data) => {
  if (!data) {
    throw new Error('Appointment data is required');
  }

  return handleApiCall(
    () => api.post('/appointments', data),
    'create appointment'
  );
};

export const updateAppointment = async (id, data) => {
  if (!id) {
    throw new Error('Appointment ID is required');
  }
  if (!data) {
    throw new Error('Appointment data is required');
  }

  return handleApiCall(
    () => api.put(`/appointments/${id}`, data),
    'update appointment'
  );
};

export const deleteAppointment = async (id) => {
  if (!id) {
    throw new Error('Appointment ID is required');
  }

  return handleApiCall(
    () => api.delete(`/appointments/${id}`),
    'delete appointment'
  );
};

// Schedule
export const getSchedule = async (date, practitionerId) => {
  if (!date) {
    throw new Error('Date is required');
  }

  return handleApiCall(
    () => api.get('/schedule', { params: { date, practitionerId } }),
    'get schedule'
  );
};

// Tasks
export const getTasks = async (params = {}) => {
  return handleApiCall(
    () => api.get('/tasks', { params }),
    'get tasks'
  );
};

export const createTask = async (data) => {
  if (!data) {
    throw new Error('Task data is required');
  }

  return handleApiCall(
    () => api.post('/tasks', data),
    'create task'
  );
};

export const updateTask = async (id, data) => {
  if (!id) {
    throw new Error('Task ID is required');
  }
  if (!data) {
    throw new Error('Task data is required');
  }

  return handleApiCall(
    () => api.put(`/tasks/${id}`, data),
    'update task'
  );
};

export const deleteTask = async (id) => {
  if (!id) {
    throw new Error('Task ID is required');
  }

  return handleApiCall(
    () => api.delete(`/tasks/${id}`),
    'delete task'
  );
};

// Patients
export const getPatients = async (params = {}) => {
  return handleApiCall(
    () => api.get('/patients', { params }),
    'get patients'
  );
};

export const getPatient = async (id) => {
  if (!id) {
    throw new Error('Patient ID is required');
  }

  return handleApiCall(
    () => api.get(`/patients/${id}`),
    'get patient'
  );
};

export const createPatient = async (data) => {
  if (!data) {
    throw new Error('Patient data is required');
  }

  return handleApiCall(
    () => api.post('/patients', data),
    'create patient'
  );
};

export const updatePatient = async (id, data) => {
  if (!id) {
    throw new Error('Patient ID is required');
  }
  if (!data) {
    throw new Error('Patient data is required');
  }

  return handleApiCall(
    () => api.put(`/patients/${id}`, data),
    'update patient'
  );
};

// Staff
export const getStaff = async (params = {}) => {
  return handleApiCall(
    () => api.get('/staff', { params }),
    'get staff'
  );
};

export const getStaffMember = async (id) => {
  if (!id) {
    throw new Error('Staff ID is required');
  }

  return handleApiCall(
    () => api.get(`/staff/${id}`),
    'get staff member'
  );
};

// Treatments
export const getTreatments = async (params = {}) => {
  return handleApiCall(
    () => api.get('/treatments', { params }),
    'get treatments'
  );
};

export const getTreatment = async (id) => {
  if (!id) {
    throw new Error('Treatment ID is required');
  }

  return handleApiCall(
    () => api.get(`/treatments/${id}`),
    'get treatment'
  );
};

export const createTreatment = async (data) => {
  if (!data) {
    throw new Error('Treatment data is required');
  }

  return handleApiCall(
    () => api.post('/treatments', data),
    'create treatment'
  );
};

export const updateTreatment = async (id, data) => {
  if (!id) {
    throw new Error('Treatment ID is required');
  }
  if (!data) {
    throw new Error('Treatment data is required');
  }

  return handleApiCall(
    () => api.put(`/treatments/${id}`, data),
    'update treatment'
  );
};

// Shifts
export const getShifts = async (params = {}) => {
  return handleApiCall(
    () => api.get('/shifts', { params }),
    'get shifts'
  );
};

export const createShift = async (data) => {
  if (!data) {
    throw new Error('Shift data is required');
  }

  return handleApiCall(
    () => api.post('/shifts', data),
    'create shift'
  );
};

export const updateShift = async (id, data) => {
  if (!id) {
    throw new Error('Shift ID is required');
  }
  if (!data) {
    throw new Error('Shift data is required');
  }

  return handleApiCall(
    () => api.put(`/shifts/${id}`, data),
    'update shift'
  );
};

// Waitlist
export const getWaitlist = async (params = {}) => {
  return handleApiCall(
    () => api.get('/waitlist', { params }),
    'get waitlist'
  );
};

export const createWaitlistEntry = async (data) => {
  if (!data) {
    throw new Error('Waitlist entry data is required');
  }

  return handleApiCall(
    () => api.post('/waitlist', data),
    'create waitlist entry'
  );
};

export const updateWaitlistEntry = async (id, data) => {
  if (!id) {
    throw new Error('Waitlist entry ID is required');
  }
  if (!data) {
    throw new Error('Waitlist entry data is required');
  }

  return handleApiCall(
    () => api.put(`/waitlist/${id}`, data),
    'update waitlist entry'
  );
};

// Appointment status updates
export const updateAppointmentStatus = async (id, status) => {
  if (!id) {
    throw new Error('Appointment ID is required');
  }
  if (!status) {
    throw new Error('Status is required');
  }

  return handleApiCall(
    () => api.patch(`/appointments/${id}/status`, { status }),
    'update appointment status'
  );
};

// Insurance API Functions
export const getInsurancePolicies = async (params = {}) => {
  return handleApiCall(
    () => api.get('/insurance', { params }),
    'get insurance policies'
  );
};

export const getInsurancePolicy = async (id) => {
  if (!id) {
    throw new Error('Insurance policy ID is required');
  }

  return handleApiCall(
    () => api.get(`/insurance/${id}`),
    'get insurance policy'
  );
};

export const createInsurancePolicy = async (data) => {
  if (!data) {
    throw new Error('Insurance policy data is required');
  }

  return handleApiCall(
    () => api.post('/insurance', data),
    'create insurance policy'
  );
};

export const updateInsurancePolicy = async (id, data) => {
  if (!id) {
    throw new Error('Insurance policy ID is required');
  }
  if (!data) {
    throw new Error('Insurance policy data is required');
  }

  return handleApiCall(
    () => api.put(`/insurance/${id}`, data),
    'update insurance policy'
  );
};

export const verifyInsurance = async (id) => {
  if (!id) {
    throw new Error('Insurance policy ID is required');
  }

  return handleApiCall(
    () => api.post(`/insurance/${id}/verify`),
    'verify insurance'
  );
};

export const getPatientInsurances = async (patientId) => {
  if (!patientId) {
    throw new Error('Patient ID is required');
  }

  return handleApiCall(
    () => api.get(`/insurance/patient/${patientId}`),
    'get patient insurances'
  );
};

// Claims API Functions
export const getClaims = async (params = {}) => {
  return handleApiCall(
    () => api.get('/insurance/claims', { params }),
    'get claims'
  );
};

export const createClaim = async (data) => {
  if (!data) {
    throw new Error('Claim data is required');
  }

  return handleApiCall(
    () => api.post('/insurance/claims', data),
    'create claim'
  );
};

export const getClaimStatus = async (id) => {
  if (!id) {
    throw new Error('Claim ID is required');
  }

  return handleApiCall(
    () => api.get(`/insurance/claims/${id}/status`),
    'get claim status'
  );
};

export const submitClaim = async (id) => {
  if (!id) {
    throw new Error('Claim ID is required');
  }

  return handleApiCall(
    () => api.post(`/insurance/claims/${id}/submit`),
    'submit claim'
  );
};

export const getClaimsByPatient = async (patientId, params = {}) => {
  if (!patientId) {
    throw new Error('Patient ID is required');
  }

  return handleApiCall(
    () => api.get(`/insurance/claims/patient/${patientId}`, { params }),
    'get claims by patient'
  );
};

export const getPendingClaims = async () => {
  return handleApiCall(
    () => api.get('/insurance/claims/pending'),
    'get pending claims'
  );
};

export const getOverdueClaims = async () => {
  return handleApiCall(
    () => api.get('/insurance/claims/overdue'),
    'get overdue claims'
  );
};

// Clinical Notes API Functions
export const getClinicalNotes = async (params = {}) => {
  return handleApiCall(
    () => api.get('/clinical-notes', { params }),
    'get clinical notes'
  );
};

export const getClinicalNote = async (id) => {
  if (!id) {
    throw new Error('Clinical note ID is required');
  }

  return handleApiCall(
    () => api.get(`/clinical-notes/${id}`),
    'get clinical note'
  );
};

export const createClinicalNote = async (data) => {
  if (!data) {
    throw new Error('Clinical note data is required');
  }

  return handleApiCall(
    () => api.post('/clinical-notes', data),
    'create clinical note'
  );
};

export const updateClinicalNote = async (id, data) => {
  if (!id) {
    throw new Error('Clinical note ID is required');
  }
  if (!data) {
    throw new Error('Clinical note data is required');
  }

  return handleApiCall(
    () => api.put(`/clinical-notes/${id}`, data),
    'update clinical note'
  );
};

export const signClinicalNote = async (id, signature) => {
  if (!id) {
    throw new Error('Clinical note ID is required');
  }
  if (!signature) {
    throw new Error('Signature is required');
  }

  return handleApiCall(
    () => api.post(`/clinical-notes/${id}/sign`, { signature }),
    'sign clinical note'
  );
};

export const amendClinicalNote = async (id, reason, updates) => {
  if (!id) {
    throw new Error('Clinical note ID is required');
  }
  if (!reason) {
    throw new Error('Amendment reason is required');
  }
  if (!updates) {
    throw new Error('Amendment updates are required');
  }

  return handleApiCall(
    () => api.post(`/clinical-notes/${id}/amend`, { reason, updates }),
    'amend clinical note'
  );
};

export const getPatientClinicalNotes = async (patientId, params = {}) => {
  if (!patientId) {
    throw new Error('Patient ID is required');
  }

  return handleApiCall(
    () => api.get(`/clinical-notes/patient/${patientId}`, { params }),
    'get patient clinical notes'
  );
};

export const getUnsignedNotes = async () => {
  return handleApiCall(
    () => api.get('/clinical-notes/unsigned'),
    'get unsigned notes'
  );
};

export const getPractitionerNotes = async (params = {}) => {
  return handleApiCall(
    () => api.get('/clinical-notes/practitioner/my-notes', { params }),
    'get practitioner notes'
  );
};

// Messaging API Functions
export const getConversations = async (params = {}) => {
  return handleApiCall(
    () => api.get('/messaging/conversations', { params }),
    'get conversations'
  );
};

export const createConversation = async (data) => {
  if (!data) {
    throw new Error('Conversation data is required');
  }

  return handleApiCall(
    () => api.post('/messaging/conversations', data),
    'create conversation'
  );
};

export const getMessages = async (conversationId, params = {}) => {
  if (!conversationId) {
    throw new Error('Conversation ID is required');
  }

  return handleApiCall(
    () => api.get(`/messaging/conversations/${conversationId}/messages`, { params }),
    'get messages'
  );
};

export const sendMessage = async (conversationId, data) => {
  if (!conversationId) {
    throw new Error('Conversation ID is required');
  }
  if (!data) {
    throw new Error('Message data is required');
  }

  return handleApiCall(
    () => api.post(`/messaging/conversations/${conversationId}/messages`, data),
    'send message'
  );
};

export const markMessageAsRead = async (messageId) => {
  if (!messageId) {
    throw new Error('Message ID is required');
  }

  return handleApiCall(
    () => api.patch(`/messaging/messages/${messageId}/read`),
    'mark message as read'
  );
};

export const markConversationAsRead = async (conversationId) => {
  if (!conversationId) {
    throw new Error('Conversation ID is required');
  }

  return handleApiCall(
    () => api.patch(`/messaging/conversations/${conversationId}/read-all`),
    'mark conversation as read'
  );
};

export const getUnreadCount = async () => {
  return handleApiCall(
    () => api.get('/messaging/unread-count'),
    'get unread count'
  );
};

// Analytics API Functions
export const getAnalyticsDashboard = async (params = {}) => {
  return handleApiCall(
    () => api.get('/analytics/dashboard', { params }),
    'get analytics dashboard'
  );
};

export const getRevenueAnalytics = async (startDate, endDate) => {
  if (!startDate || !endDate) {
    throw new Error('Start date and end date are required');
  }

  return handleApiCall(
    () => api.get('/analytics/revenue', { params: { startDate, endDate } }),
    'get revenue analytics'
  );
};

export const getPatientAnalytics = async (params = {}) => {
  return handleApiCall(
    () => api.get('/analytics/patients', { params }),
    'get patient analytics'
  );
};

export const getClaimsAnalytics = async (startDate, endDate) => {
  if (!startDate || !endDate) {
    throw new Error('Start date and end date are required');
  }

  return handleApiCall(
    () => api.get('/analytics/claims', { params: { startDate, endDate } }),
    'get claims analytics'
  );
};

export const getProviderPerformance = async (params = {}) => {
  return handleApiCall(
    () => api.get('/analytics/provider-performance', { params }),
    'get provider performance'
  );
};

export const getInsuranceAnalytics = async (startDate, endDate) => {
  if (!startDate || !endDate) {
    throw new Error('Start date and end date are required');
  }

  return handleApiCall(
    () => api.get('/insurance/analytics', { params: { startDate, endDate } }),
    'get insurance analytics'
  );
};

export const getServiceLineAnalysis = async (serviceLine, startDate, endDate) => {
  if (!serviceLine) {
    throw new Error('Service line is required');
  }
  if (!startDate || !endDate) {
    throw new Error('Start date and end date are required');
  }

  return handleApiCall(
    () => api.get(`/analytics/service-line/${serviceLine}`, { params: { startDate, endDate } }),
    'get service line analysis'
  );
};

export const generateServiceLineAnalysis = async (data) => {
  if (!data) {
    throw new Error('Analysis data is required');
  }

  return handleApiCall(
    () => api.post('/analytics/service-line/generate', data),
    'generate service line analysis'
  );
};

// Dashboard API Functions
export const getDashboardMetrics = async (role = 'staff') => {
  return handleApiCall(
    () => api.get('/dashboard/metrics', { params: { role } }),
    'get dashboard metrics'
  );
};

export const getFrontDeskDashboard = async () => {
  return handleApiCall(
    () => api.get('/dashboard/front-desk'),
    'get front desk dashboard'
  );
};

export const getOwnerDashboard = async () => {
  return handleApiCall(
    () => api.get('/dashboard/owner'),
    'get owner dashboard'
  );
};

export const getPerformanceMetrics = async (params = {}) => {
  return handleApiCall(
    () => api.get('/dashboard/performance', { params }),
    'get performance metrics'
  );
};

export default api;
