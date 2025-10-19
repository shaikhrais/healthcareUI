/**
 * Environment Setup for Healthcare Testing
 * Production environment variables and configuration
 */

// Healthcare Environment Configuration
process.env.NODE_ENV = 'test';
process.env.HEALTHCARE_ENV = 'production';
process.env.HIPAA_COMPLIANCE = 'true';
process.env.AUDIT_LOGGING = 'true';
process.env.PHI_PROTECTION = 'enabled';
process.env.SECURITY_LEVEL = 'high';

// Test Configuration
process.env.JEST_TIMEOUT = '10000';
process.env.TEST_TIMEOUT = '5000';
process.env.ASYNC_TEST_TIMEOUT = '10000';

// Healthcare Compliance
process.env.PATIENT_ID_ENCRYPTION = 'enabled';
process.env.MEDICAL_RECORD_ENCRYPTION = 'enabled';
process.env.AUDIT_TRAIL_REQUIRED = 'true';
process.env.DATA_RETENTION_POLICY = 'healthcare_standard';

// Security Configuration
process.env.AUTH_REQUIRED = 'true';
process.env.SESSION_TIMEOUT = '3600';
process.env.PASSWORD_COMPLEXITY = 'high';
process.env.MFA_REQUIRED = 'true';

// Performance Configuration
process.env.MEMORY_LIMIT = '512MB';
process.env.MAX_CONCURRENT_TESTS = '5';
process.env.GC_ENABLED = 'true';
process.env.PERFORMANCE_MONITORING = 'enabled';

// Expo Configuration for Testing
process.env.EXPO_PUBLIC_ENV = 'test';
process.env.EXPO_PUBLIC_API_URL = 'https://api.test.healthcare.com';
process.env.EXPO_PUBLIC_WS_URL = 'wss://ws.test.healthcare.com';

// Database Configuration (Mock)
process.env.DB_HOST = 'localhost';
process.env.DB_PORT = '5432';
process.env.DB_NAME = 'healthcare_test';
process.env.DB_SSL = 'require';
process.env.DB_ENCRYPTION = 'enabled';

// External Services (Mock)
process.env.FHIR_SERVER_URL = 'https://fhir.test.healthcare.com';
process.env.HL7_ENDPOINT = 'https://hl7.test.healthcare.com';
process.env.EMR_INTEGRATION_URL = 'https://emr.test.healthcare.com';

// Regulatory Compliance
process.env.FDA_VALIDATION = 'enabled';
process.env.SOC2_COMPLIANCE = 'enabled';
process.env.GDPR_COMPLIANCE = 'enabled';
process.env.HITECH_COMPLIANCE = 'enabled';

// Logging Configuration
process.env.LOG_LEVEL = 'info';
process.env.AUDIT_LOG_LEVEL = 'debug';
process.env.SECURITY_LOG_LEVEL = 'warn';
process.env.PERFORMANCE_LOG_LEVEL = 'info';

// Global Test Constants
global.__TEST_CONSTANTS__ = {
  HEALTHCARE: {
    PATIENT_ID_PATTERN: /^PAT_\d{8}$/,
    MRN_PATTERN: /^MRN\d{6,10}$/,
    PROVIDER_ID_PATTERN: /^PROV_\d{6}$/,
    ENCOUNTER_ID_PATTERN: /^ENC_\d{10}$/
  },
  
  SECURITY: {
    SESSION_DURATION: 3600000, // 1 hour in milliseconds
    PASSWORD_MIN_LENGTH: 12,
    MFA_CODE_LENGTH: 6,
    TOKEN_EXPIRY: 900000 // 15 minutes in milliseconds
  },
  
  COMPLIANCE: {
    AUDIT_RETENTION_DAYS: 2555, // 7 years
    PHI_ANONYMIZATION_REQUIRED: true,
    DATA_ENCRYPTION_REQUIRED: true,
    ACCESS_LOGGING_REQUIRED: true
  },
  
  PERFORMANCE: {
    MAX_RESPONSE_TIME: 3000, // 3 seconds
    MAX_MEMORY_USAGE: 536870912, // 512MB
    MAX_CPU_USAGE: 80, // 80%
    CONCURRENT_USER_LIMIT: 1000
  }
};

// Mock Healthcare Data Generators
global.__MOCK_DATA_GENERATORS__ = {
  patient: () => ({
    id: `PAT_${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`,
    mrn: `MRN${Math.floor(Math.random() * 10000).toString().padStart(6, '0')}`,
    firstName: 'Test',
    lastName: 'Patient',
    dob: '1990-01-01',
    gender: 'M',
    ssn: '***-**-1234', // Masked for testing
    created: new Date().toISOString()
  }),
  
  provider: () => ({
    id: `PROV_${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`,
    npi: `NPI${Math.floor(Math.random() * 10000000000).toString().padStart(10, '0')}`,
    firstName: 'Dr.',
    lastName: 'Provider',
    specialty: 'Internal Medicine',
    licenseNumber: `LIC${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`,
    created: new Date().toISOString()
  }),
  
  encounter: () => ({
    id: `ENC_${Math.floor(Math.random() * 10000000000).toString().padStart(10, '0')}`,
    patientId: `PAT_${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`,
    providerId: `PROV_${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`,
    type: 'office_visit',
    status: 'completed',
    date: new Date().toISOString(),
    created: new Date().toISOString()
  }),
  
  medicalRecord: () => ({
    id: `MR_${Math.floor(Math.random() * 10000000000).toString().padStart(10, '0')}`,
    encounterId: `ENC_${Math.floor(Math.random() * 10000000000).toString().padStart(10, '0')}`,
    type: 'clinical_note',
    content: 'Test medical record content',
    encrypted: true,
    created: new Date().toISOString()
  })
};

// Global Test Utilities
global.__TEST_UTILS__ = {
  wait: (ms) => new Promise(resolve => setTimeout(resolve, ms)),
  
  createSecureId: () => {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  },
  
  maskPHI: (value) => {
    if (typeof value === 'string') {
      return value.replace(/\d/g, '*');
    }
    return '[MASKED]';
  },
  
  validateCompliance: (data) => {
    const required = ['id', 'created', 'type'];
    return required.every(field => data && data[field]);
  },
  
  simulateNetworkDelay: () => {
    return new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));
  }
};

// Setup global error tracking
global.__ERROR_TRACKER__ = {
  errors: [],
  warnings: [],
  
  trackError: (error) => {
    global.__ERROR_TRACKER__.errors.push({
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    });
  },
  
  trackWarning: (warning) => {
    global.__ERROR_TRACKER__.warnings.push({
      message: warning,
      timestamp: new Date().toISOString()
    });
  },
  
  getReport: () => ({
    errorCount: global.__ERROR_TRACKER__.errors.length,
    warningCount: global.__ERROR_TRACKER__.warnings.length,
    errors: global.__ERROR_TRACKER__.errors,
    warnings: global.__ERROR_TRACKER__.warnings
  })
};

// Cleanup function for test environment
global.__CLEANUP_TEST_ENV__ = () => {
  // Clear all mock data
  if (global.__HEALTHCARE_TEST_STATE__) {
    global.__HEALTHCARE_TEST_STATE__.patientData.clear();
    global.__HEALTHCARE_TEST_STATE__.medicalRecords.clear();
    global.__HEALTHCARE_TEST_STATE__.auditLogs = [];
    global.__HEALTHCARE_TEST_STATE__.securityEvents = [];
    global.__HEALTHCARE_TEST_STATE__.performanceMetrics.clear();
    global.__HEALTHCARE_TEST_STATE__.complianceChecks.clear();
  }
  
  // Clear audit logs
  if (global.__HEALTHCARE_AUDIT_LOGS__) {
    global.__HEALTHCARE_AUDIT_LOGS__ = [];
  }
  
  // Clear error tracking
  global.__ERROR_TRACKER__.errors = [];
  global.__ERROR_TRACKER__.warnings = [];
};

// Initialize test environment
console.log('🏥 Healthcare Test Environment Initialized');
console.log(`📊 HIPAA Compliance: ${process.env.HIPAA_COMPLIANCE}`);
console.log(`🔒 Security Level: ${process.env.SECURITY_LEVEL}`);
console.log(`📝 Audit Logging: ${process.env.AUDIT_LOGGING}`);
console.log(`⚡ Performance Monitoring: ${process.env.PERFORMANCE_MONITORING}`);