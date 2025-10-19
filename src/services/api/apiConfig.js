/**
 * Healthcare API Configuration
 * Master configuration for all API endpoints and settings
 */

// Environment-based API configuration
const API_CONFIG = {
  development: {
    baseURL: 'http://localhost:3001',
    timeout: 10000,
    retries: 3,
  },
  staging: {
    baseURL: 'https://api-staging.healthcare.com',
    timeout: 15000,
    retries: 2,
  },
  production: {
    baseURL: 'https://api.healthcare.com',
    timeout: 20000,
    retries: 1,
  }
};

// Current environment (can be changed dynamically)
const CURRENT_ENV = process.env.NODE_ENV || 'development';

// Get current API configuration
export const getAPIConfig = () => API_CONFIG[CURRENT_ENV];

// API Endpoints Map - Master list of all 225 endpoints
export const API_ENDPOINTS = {
  // =============================================================================
  // AUTHENTICATION ENDPOINTS (3)
  // =============================================================================
  AUTH: {
    REGISTER: '/api/auth/register',
    LOGIN: '/api/auth/login',
    ME: '/api/auth/me',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh',
  },

  // =============================================================================
  // PATIENT MANAGEMENT ENDPOINTS (7)
  // =============================================================================
  PATIENTS: {
    LIST: '/api/patients',
    SEARCH: '/api/patients/search',
    CREATE: '/api/patients',
    GET_BY_ID: (id) => `/api/patients/${id}`,
    UPDATE: (id) => `/api/patients/${id}`,
    DELETE: (id) => `/api/patients/${id}`,
    GET_APPOINTMENTS: (id) => `/api/patients/${id}/appointments`,
    GET_HISTORY: (id) => `/api/patients/${id}/history`,
  },

  // =============================================================================
  // APPOINTMENT MANAGEMENT ENDPOINTS (12)
  // =============================================================================
  APPOINTMENTS: {
    LIST: '/api/appointments',
    CREATE: '/api/appointments',
    GET_BY_ID: (id) => `/api/appointments/${id}`,
    UPDATE: (id) => `/api/appointments/${id}`,
    DELETE: (id) => `/api/appointments/${id}`,
    UPDATE_STATUS: (id) => `/api/appointments/${id}/status`,
    CHECK_AVAILABILITY: '/api/appointments/check-availability',
    GET_AVAILABLE_SLOTS: '/api/appointments/available-slots',
    GET_SCHEDULE_RANGE: '/api/appointments/schedule/range',
    BULK_UPDATE: '/api/appointments/bulk-update',
    GET_CONFLICTS: '/api/appointments/conflicts',
    RESCHEDULE: (id) => `/api/appointments/${id}/reschedule`,
  },

  // =============================================================================
  // STAFF & PRACTITIONER ENDPOINTS (4)
  // =============================================================================
  STAFF: {
    LIST: '/api/staff',
    CREATE: '/api/staff',
    GET_BY_ID: (id) => `/api/staff/${id}`,
    UPDATE: (id) => `/api/staff/${id}`,
    UPDATE_SERVICES: (id) => `/api/staff/${id}/services`,
    GET_SCHEDULE: (id) => `/api/staff/${id}/schedule`,
  },

  // =============================================================================
  // SHIFT MANAGEMENT ENDPOINTS (9)
  // =============================================================================
  SHIFTS: {
    LIST: '/api/shifts',
    CREATE: '/api/shifts',
    CREATE_RECURRING: '/api/shifts/recurring',
    GET_BY_ID: (id) => `/api/shifts/${id}`,
    UPDATE: (id) => `/api/shifts/${id}`,
    DELETE: (id) => `/api/shifts/${id}`,
    CANCEL: (id) => `/api/shifts/${id}/cancel`,
    GET_SLOTS: (id) => `/api/shifts/${id}/slots`,
    GET_BY_PRACTITIONER: (practitionerId) => `/api/shifts/practitioner/${practitionerId}`,
  },

  // =============================================================================
  // TREATMENT SERVICES ENDPOINTS (5)
  // =============================================================================
  TREATMENTS: {
    LIST: '/api/treatments',
    CREATE: '/api/treatments',
    GET_BY_ID: (id) => `/api/treatments/${id}`,
    UPDATE: (id) => `/api/treatments/${id}`,
    DELETE: (id) => `/api/treatments/${id}`,
    GET_CATEGORIES: '/api/treatments/categories',
  },

  // =============================================================================
  // TASK MANAGEMENT ENDPOINTS (29)
  // =============================================================================
  TASKS: {
    LIST: '/api/tasks',
    CREATE: '/api/tasks',
    GET_BY_ID: (id) => `/api/tasks/${id}`,
    UPDATE: (id) => `/api/tasks/${id}`,
    DELETE: (id) => `/api/tasks/${id}`,
    MY_TASKS: '/api/tasks/my-tasks',
    OVERDUE: '/api/tasks/overdue',
    DUE_SOON: '/api/tasks/due-soon',
    BY_CATEGORY: (category) => `/api/tasks/category/${category}`,
    TEAM_TASKS: '/api/tasks/team',
    ADD_COMMENT: (id) => `/api/tasks/${id}/comments`,
    ADD_SUBTASK: (id) => `/api/tasks/${id}/subtasks`,
    TOGGLE_SUBTASK: (id, subtaskId) => `/api/tasks/${id}/subtasks/${subtaskId}`,
    ADD_WATCHER: (id) => `/api/tasks/${id}/watchers`,
  },

  // =============================================================================
  // WAITLIST MANAGEMENT ENDPOINTS (8)
  // =============================================================================
  WAITLIST: {
    LIST: '/api/waitlist',
    CREATE: '/api/waitlist',
    GET_BY_ID: (id) => `/api/waitlist/${id}`,
    UPDATE: (id) => `/api/waitlist/${id}`,
    DELETE: (id) => `/api/waitlist/${id}`,
    UPDATE_STATUS: (id) => `/api/waitlist/${id}/status`,
    MARK_NOTIFIED: (id) => `/api/waitlist/${id}/notify`,
    GET_MATCHING_SLOTS: (id) => `/api/waitlist/${id}/matching-slots`,
  },

  // =============================================================================
  // PUBLIC BOOKING ENDPOINTS (8) - No Authentication Required
  // =============================================================================
  PUBLIC: {
    GET_SERVICES: '/api/public/services',
    GET_PRACTITIONERS: '/api/public/practitioners',
    GET_AVAILABLE_DATES: '/api/public/available-dates',
    GET_AVAILABLE_SLOTS: '/api/public/available-slots',
    REGISTER_PATIENT: '/api/public/register-patient',
    CREATE_BOOKING: '/api/public/book',
    GET_BOOKING: (id) => `/api/public/booking/${id}`,
    CANCEL_BOOKING: (id) => `/api/public/booking/${id}/cancel`,
  },

  // =============================================================================
  // PAYMENT & BILLING ENDPOINTS (10)
  // =============================================================================
  PAYMENTS: {
    LIST: '/api/payments',
    CREATE: '/api/payments',
    GET_BY_ID: (id) => `/api/payments/${id}`,
    STRIPE_CONFIRM: '/api/payments/stripe/confirm',
    REFUND: (id) => `/api/payments/${id}/refund`,
    GET_PATIENT_HISTORY: (patientId) => `/api/payments/patient/${patientId}`,
    GET_PATIENT_BALANCE: (patientId) => `/api/payments/patient/${patientId}/balance`,
    GENERATE_INVOICE: (id) => `/api/payments/${id}/invoice`,
    GET_DAILY_STATS: '/api/payments/stats/daily',
    GET_RANGE_STATS: '/api/payments/stats/range',
  },

  // =============================================================================
  // CHECK-IN MANAGEMENT ENDPOINTS (10)
  // =============================================================================
  CHECKIN: {
    CREATE: '/api/checkin',
    GET_BY_ID: (id) => `/api/checkin/${id}`,
    UPDATE_STATUS: (id) => `/api/checkin/${id}/status`,
    ADD_VITALS: (id) => `/api/checkin/${id}/vitals`,
    ADD_SYMPTOMS: (id) => `/api/checkin/${id}/symptoms`,
    GET_QUEUE: (practitionerId) => `/api/checkin/queue/${practitionerId}`,
    GET_WAITING_ROOM: '/api/checkin/waiting-room',
    GET_TODAY: '/api/checkin/today',
    GET_WAIT_TIME_STATS: (practitionerId) => `/api/checkin/stats/wait-time/${practitionerId}`,
    GET_PATIENT_HISTORY: (patientId) => `/api/checkin/patient/${patientId}`,
  },

  // =============================================================================
  // NOTIFICATION SYSTEM ENDPOINTS (11)
  // =============================================================================
  NOTIFICATIONS: {
    LIST: '/api/notifications',
    GET_BY_ID: (id) => `/api/notifications/${id}`,
    GET_UNREAD_COUNT: '/api/notifications/unread-count',
    GET_URGENT: '/api/notifications/urgent',
    GET_BY_TYPE: (type) => `/api/notifications/type/${type}`,
    MARK_READ: (id) => `/api/notifications/${id}/read`,
    MARK_ALL_READ: '/api/notifications/read-all',
    DELETE: (id) => `/api/notifications/${id}`,
    DELETE_ALL_READ: '/api/notifications/read',
    SEND_TEST: '/api/notifications/test',
    REGISTER_PUSH_TOKEN: '/api/notifications/register-push-token',
  },

  // =============================================================================
  // ANALYTICS & REPORTING ENDPOINTS (14)
  // =============================================================================
  ANALYTICS: {
    GET_USER_ACCESS: (userId) => `/api/analytics/access/${userId}`,
    GET_MY_ACCESS: '/api/analytics/access/me',
    GET_SOCIAL_MEDIA: '/api/analytics/social-media',
    GET_SECURITY_DASHBOARD: '/api/analytics/security-dashboard',
    GET_DEVICES: '/api/analytics/devices',
    TRUST_DEVICE: (deviceId) => `/api/analytics/devices/${deviceId}/trust`,
    REMOVE_DEVICE: (deviceId) => `/api/analytics/devices/${deviceId}`,
    GET_SECURITY_RECOMMENDATIONS: '/api/analytics/security/recommendations',
    GET_SECURITY_POSTURE: '/api/analytics/security/posture',
    GET_IMPLEMENTATION_GUIDE: '/api/analytics/security/implementation-guide',
    GET_ACCESS_LOGS: '/api/analytics/access-logs',
    GET_REFERRAL_SOURCES: '/api/analytics/referral-sources',
    FLAG_ACCESS_LOG: (logId) => `/api/analytics/flag-access/${logId}`,
  },

  // =============================================================================
  // BUSINESS REPORTS ENDPOINTS (4)
  // =============================================================================
  REPORTS: {
    APPOINTMENTS: '/api/reports/appointments',
    REVENUE: '/api/reports/revenue',
    PRACTITIONERS: '/api/reports/practitioners',
    PATIENTS: '/api/reports/patients',
  },

  // =============================================================================
  // CLINICAL NOTES ENDPOINTS (13)
  // =============================================================================
  CLINICAL_NOTES: {
    LIST: '/api/clinical-notes',
    CREATE: '/api/clinical-notes',
    GET_BY_ID: (id) => `/api/clinical-notes/${id}`,
    UPDATE: (id) => `/api/clinical-notes/${id}`,
    DELETE: (id) => `/api/clinical-notes/${id}`,
    SIGN: (id) => `/api/clinical-notes/${id}/sign`,
    AMEND: (id) => `/api/clinical-notes/${id}/amend`,
    ADD_ADDENDUM: (id) => `/api/clinical-notes/${id}/addendum`,
    GET_BY_PATIENT: (patientId) => `/api/clinical-notes/patient/${patientId}`,
    GET_MY_NOTES: '/api/clinical-notes/practitioner/my-notes',
    GET_UNSIGNED: '/api/clinical-notes/unsigned',
    GET_FOLLOW_UP_REQUIRED: '/api/clinical-notes/follow-up-required',
    SEARCH_BY_DIAGNOSIS: (code) => `/api/clinical-notes/diagnosis/${code}`,
  },

  // =============================================================================
  // NOTE TEMPLATES ENDPOINTS (9)
  // =============================================================================
  NOTE_TEMPLATES: {
    CREATE: '/api/note-templates',
    GET_BY_ID: (id) => `/api/note-templates/${id}`,
    UPDATE: (id) => `/api/note-templates/${id}`,
    DELETE: (id) => `/api/note-templates/${id}`,
    CLONE: (id) => `/api/note-templates/${id}/clone`,
    GET_PUBLIC: '/api/note-templates/public',
    GET_MY_TEMPLATES: '/api/note-templates/my-templates',
    GET_BY_SPECIALTY: (specialty) => `/api/note-templates/specialty/${specialty}`,
    GET_MOST_USED: '/api/note-templates/most-used',
  },

  // =============================================================================
  // INSURANCE MANAGEMENT ENDPOINTS (20)
  // =============================================================================
  INSURANCE: {
    LIST: '/api/insurance',
    CREATE: '/api/insurance',
    GET_BY_ID: (id) => `/api/insurance/${id}`,
    UPDATE: (id) => `/api/insurance/${id}`,
    VERIFY: (id) => `/api/insurance/${id}/verify`,
    BATCH_VERIFY: '/api/insurance/batch-verify',
    GET_BY_PATIENT: (patientId) => `/api/insurance/patient/${patientId}`,
    GET_PATIENT_SUMMARY: (patientId) => `/api/insurance/patient/${patientId}/summary`,
    GET_EXPIRING_SOON: '/api/insurance/expiring-soon',
    GET_NEEDS_VERIFICATION: '/api/insurance/needs-verification',
    GET_ANALYTICS: '/api/insurance/analytics',
    
    // Claims endpoints
    CLAIMS: {
      CREATE: '/api/insurance/claims',
      SUBMIT: (id) => `/api/insurance/claims/${id}/submit`,
      CHECK_STATUS: (id) => `/api/insurance/claims/${id}/status`,
      BATCH_CHECK: '/api/insurance/claims/batch-check',
      PROCESS_PAYMENT: (id) => `/api/insurance/claims/${id}/payment`,
      APPEAL: (id) => `/api/insurance/claims/${id}/appeal`,
      GET_PENDING: '/api/insurance/claims/pending',
      GET_OVERDUE: '/api/insurance/claims/overdue',
      GET_DENIED: '/api/insurance/claims/denied',
      GET_BY_PATIENT: (patientId) => `/api/insurance/claims/patient/${patientId}`,
    }
  },

  // =============================================================================
  // MESSAGING SYSTEM ENDPOINTS (13)
  // =============================================================================
  MESSAGING: {
    GET_OVERVIEW: '/api/messaging',
    GET_CONVERSATIONS: '/api/messaging/conversations',
    CREATE_CONVERSATION: '/api/messaging/conversations',
    GET_MESSAGES: (id) => `/api/messaging/conversations/${id}/messages`,
    SEND_MESSAGE: (id) => `/api/messaging/conversations/${id}/messages`,
    MARK_MESSAGE_READ: (id) => `/api/messaging/messages/${id}/read`,
    MARK_CONVERSATION_READ: (id) => `/api/messaging/conversations/${id}/read-all`,
    ADD_REACTION: (id) => `/api/messaging/messages/${id}/reactions`,
    DELETE_MESSAGE: (id) => `/api/messaging/messages/${id}`,
    EDIT_MESSAGE: (id) => `/api/messaging/messages/${id}`,
    ARCHIVE_CONVERSATION: (id) => `/api/messaging/conversations/${id}/archive`,
    PIN_CONVERSATION: (id) => `/api/messaging/conversations/${id}/pin`,
    GET_UNREAD_COUNT: '/api/messaging/unread-count',
  },

  // =============================================================================
  // SCHEDULE MANAGEMENT ENDPOINTS (1)
  // =============================================================================
  SCHEDULE: {
    GET: '/api/schedule',
    GET_BY_DATE: '/api/schedule',
  },

  // =============================================================================
  // UTILITY ENDPOINTS
  // =============================================================================
  UTILITY: {
    HEALTH: '/health',
    SEED_DATA: '/api/seed',
    API_DOCS: '/api-docs',
    API_DOCS_JSON: '/api-docs.json',
  }
};

// HTTP Methods enum
export const HTTP_METHODS = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  PATCH: 'PATCH',
  DELETE: 'DELETE',
};

// Request headers configuration
export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  'X-Requested-With': 'XMLHttpRequest',
};

// Authentication header
export const getAuthHeader = (token) => ({
  'Authorization': `Bearer ${token}`,
});

// CORS configuration
export const CORS_CONFIG = {
  credentials: 'include',
  mode: 'cors',
};

export default {
  API_ENDPOINTS,
  HTTP_METHODS,
  DEFAULT_HEADERS,
  getAPIConfig,
  getAuthHeader,
  CORS_CONFIG,
};