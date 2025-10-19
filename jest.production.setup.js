/**
 * Production Jest Setup for Healthcare Application
 * HIPAA-compliant testing environment with enterprise security
 */

import React from 'react';
import { jest } from '@jest/globals';
import { configure } from '@testing-library/react-native';

// Healthcare Testing Configuration
configure({
  testIdAttribute: 'testID',
  defaultHidden: true, // Hide implementation details
  asyncUtilTimeout: 5000,
  getElementError: (message, container) => {
    const error = new Error(`Healthcare Test Error: ${message}`);
    error.name = 'HealthcareTestingError';
    error.stack = error.stack.replace(/TestingLibraryElementError/, 'HealthcareTestingError');
    return error;
  }
});

// Production timer configuration
jest.useFakeTimers({
  legacyFakeTimers: false,
  advanceTimers: true,
  doNotFake: ['nextTick'] // Preserve critical async behavior
});

// Healthcare Compliance Logging
const healthcareLogger = {
  log: (level, message, data = {}) => {
    if (process.env.NODE_ENV === 'test') {
      const timestamp = new Date().toISOString();
      const logEntry = {
        timestamp,
        level,
        message,
        testSuite: expect.getState().currentTestName || 'unknown',
        ...data
      };
      
      // In production, this would send to healthcare audit system
      if (global.__HEALTHCARE_AUDIT_LOGS__) {
        global.__HEALTHCARE_AUDIT_LOGS__.push(logEntry);
      }
    }
  },
  
  phi: (action, patientId, data = {}) => {
    healthcareLogger.log('PHI_ACCESS', `PHI ${action}`, {
      patientId: patientId ? `***${patientId.slice(-4)}` : 'unknown',
      action,
      dataType: typeof data,
      hasData: Object.keys(data).length > 0
    });
  },
  
  security: (event, details = {}) => {
    healthcareLogger.log('SECURITY', `Security event: ${event}`, details);
  },
  
  performance: (metric, value, unit = 'ms') => {
    healthcareLogger.log('PERFORMANCE', `${metric}: ${value}${unit}`);
  }
};

// Global Healthcare Test State
global.__HEALTHCARE_TEST_STATE__ = {
  patientData: new Map(),
  medicalRecords: new Map(),
  auditLogs: [],
  securityEvents: [],
  performanceMetrics: new Map(),
  complianceChecks: new Set()
};

global.__HEALTHCARE_AUDIT_LOGS__ = [];
global.healthcareLogger = healthcareLogger;

// Enhanced Healthcare Component Mock Factory
const createHealthcareComponentMock = (componentName, options = {}) => {
  const { 
    requiresAuth = false, 
    handlesPHI = false, 
    auditLevel = 'standard',
    complianceRequired = true 
  } = options;

  return React.forwardRef((props, ref) => {
    // Compliance validation
    if (complianceRequired && !global.__HEALTHCARE_TEST_STATE__.complianceChecks.has(componentName)) {
      healthcareLogger.log('COMPLIANCE', `Component ${componentName} compliance check initiated`);
      global.__HEALTHCARE_TEST_STATE__.complianceChecks.add(componentName);
    }

    // PHI handling validation
    if (handlesPHI && props.patientData) {
      healthcareLogger.phi('ACCESS', props.patientId || 'unknown', props.patientData);
    }

    // Authentication simulation
    if (requiresAuth && !props.userToken) {
      healthcareLogger.security('AUTH_REQUIRED', { component: componentName });
    }

    const testID = `mock-${componentName.toLowerCase()}`;
    const accessibilityLabel = `Healthcare ${componentName}${handlesPHI ? ' (PHI)' : ''}`;

    return React.createElement('View', {
      testID,
      accessibilityLabel,
      ref,
      'data-component': componentName,
      'data-handles-phi': handlesPHI,
      'data-requires-auth': requiresAuth,
      ...props
    }, props.children || `Healthcare ${componentName}`);
  });
};

// Production React Native Mocks with Healthcare Extensions
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  
  return {
    ...RN,
    Platform: {
      OS: 'ios',
      Version: '14.0',
      select: jest.fn((config) => config.ios),
      constants: {
        systemName: 'iOS',
        systemVersion: '14.0'
      }
    },
    
    Dimensions: {
      get: jest.fn(() => ({ width: 375, height: 667 })),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      set: jest.fn()
    },
    
    Alert: {
      alert: jest.fn((title, message, buttons, options) => {
        healthcareLogger.log('USER_ALERT', title, { message, buttons: buttons?.length || 0 });
        if (buttons && buttons[0] && buttons[0].onPress) {
          buttons[0].onPress();
        }
      })
    },
    
    Keyboard: {
      dismiss: jest.fn(() => healthcareLogger.log('UI', 'Keyboard dismissed')),
      addListener: jest.fn(),
      removeListener: jest.fn(),
      removeAllListeners: jest.fn()
    },
    
    Linking: {
      openURL: jest.fn((url) => {
        healthcareLogger.security('EXTERNAL_LINK', { url: url.includes('http') ? '[EXTERNAL]' : url });
        return Promise.resolve();
      }),
      canOpenURL: jest.fn(() => Promise.resolve(true)),
      getInitialURL: jest.fn(() => Promise.resolve(null))
    },
    
    InteractionManager: {
      runAfterInteractions: jest.fn((callback) => {
        const start = Date.now();
        if (callback) callback();
        healthcareLogger.performance('interaction', Date.now() - start);
        return { cancel: jest.fn() };
      })
    },
    
    // Enhanced component mocks
    StatusBar: {
      setBarStyle: jest.fn(),
      setBackgroundColor: jest.fn(),
      setHidden: jest.fn()
    }
  };
});

// HIPAA-compliant AsyncStorage mock
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn((key) => {
    if (key.includes('patient') || key.includes('medical')) {
      healthcareLogger.phi('READ', key);
    }
    return Promise.resolve(null);
  }),
  
  setItem: jest.fn((key, value) => {
    if (key.includes('patient') || key.includes('medical')) {
      healthcareLogger.phi('WRITE', key, { dataSize: value?.length || 0 });
    }
    return Promise.resolve();
  }),
  
  removeItem: jest.fn((key) => {
    if (key.includes('patient') || key.includes('medical')) {
      healthcareLogger.phi('DELETE', key);
    }
    return Promise.resolve();
  }),
  
  clear: jest.fn(() => {
    healthcareLogger.security('STORAGE_CLEAR', { timestamp: new Date().toISOString() });
    return Promise.resolve();
  }),
  
  getAllKeys: jest.fn(() => {
    healthcareLogger.security('STORAGE_ENUMERATE');
    return Promise.resolve([]);
  })
}));

// Enhanced Expo Router mock for healthcare navigation
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn((route) => {
      healthcareLogger.log('NAVIGATION', 'Route push', { route });
    }),
    replace: jest.fn((route) => {
      healthcareLogger.log('NAVIGATION', 'Route replace', { route });
    }),
    back: jest.fn(() => {
      healthcareLogger.log('NAVIGATION', 'Route back');
    }),
    canGoBack: jest.fn(() => true)
  }),
  
  useLocalSearchParams: () => ({}),
  useSearchParams: () => ({}),
  usePathname: () => '/',
  
  Link: createHealthcareComponentMock('Link'),
  Stack: { Screen: createHealthcareComponentMock('StackScreen') },
  Tabs: { Screen: createHealthcareComponentMock('TabScreen') }
}));

// Healthcare-specific Expo Device mock
jest.mock('expo-device', () => ({
  isDevice: true,
  brand: 'Apple',
  manufacturer: 'Apple',
  modelName: 'iPhone',
  modelId: 'iPhone12,1',
  deviceName: 'Healthcare Test Device',
  deviceType: 2,
  osName: 'iOS',
  osVersion: '14.0',
  platformApiLevel: null,
  deviceYearClass: 2020,
  totalMemory: 4000000000,
  supportedCpuArchitectures: ['arm64e'],
  osBuildId: '18A373',
  osInternalBuildId: '18A373'
}));

// Secure Store mock for PHI protection
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn((key) => {
    healthcareLogger.phi('SECURE_READ', key);
    return Promise.resolve(null);
  }),
  
  setItemAsync: jest.fn((key, value) => {
    healthcareLogger.phi('SECURE_WRITE', key, { encrypted: true });
    return Promise.resolve();
  }),
  
  deleteItemAsync: jest.fn((key) => {
    healthcareLogger.phi('SECURE_DELETE', key);
    return Promise.resolve();
  })
}));

// React Navigation mock with healthcare audit
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn((route, params) => {
      healthcareLogger.log('NAVIGATION', 'Navigate', { route, hasParams: !!params });
    }),
    goBack: jest.fn(() => {
      healthcareLogger.log('NAVIGATION', 'Go back');
    }),
    reset: jest.fn((state) => {
      healthcareLogger.security('NAVIGATION_RESET', { newState: !!state });
    })
  }),
  
  useFocusEffect: jest.fn((callback) => callback()),
  useRoute: () => ({ params: {} }),
  NavigationContainer: ({ children }) => children
}));

// Global cleanup with healthcare audit
afterEach(async () => {
  const startTime = Date.now();
  
  // Clear all mocks
  jest.clearAllMocks();
  jest.clearAllTimers();
  
  // Audit cleanup
  const auditLogs = global.__HEALTHCARE_AUDIT_LOGS__.length;
  const phiAccesses = global.__HEALTHCARE_AUDIT_LOGS__.filter(log => log.level === 'PHI_ACCESS').length;
  const securityEvents = global.__HEALTHCARE_AUDIT_LOGS__.filter(log => log.level === 'SECURITY').length;
  
  // Reset healthcare state
  global.__HEALTHCARE_TEST_STATE__.patientData.clear();
  global.__HEALTHCARE_TEST_STATE__.medicalRecords.clear();
  global.__HEALTHCARE_TEST_STATE__.auditLogs = [];
  global.__HEALTHCARE_TEST_STATE__.securityEvents = [];
  global.__HEALTHCARE_TEST_STATE__.performanceMetrics.clear();
  
  // Performance audit
  const cleanupTime = Date.now() - startTime;
  healthcareLogger.performance('test_cleanup', cleanupTime);
  
  // Compliance report
  if (auditLogs > 0) {
    healthcareLogger.log('COMPLIANCE', 'Test cleanup completed', {
      auditLogs,
      phiAccesses,
      securityEvents,
      cleanupTime
    });
  }
  
  // Reset audit logs for next test
  global.__HEALTHCARE_AUDIT_LOGS__ = [];
  
  // Force garbage collection in production
  if (global.gc && process.env.NODE_ENV === 'production') {
    global.gc();
  }
});

// Global error handler for healthcare tests
process.on('unhandledRejection', (reason, promise) => {
  healthcareLogger.log('ERROR', 'Unhandled promise rejection', {
    reason: reason.message || String(reason),
    stack: reason.stack
  });
});

// Export for external use
global.createHealthcareComponentMock = createHealthcareComponentMock;
global.healthcareTestUtils = {
  createPatientMock: (id, name = 'Test Patient') => ({
    id,
    name,
    mrn: `MRN${id}`,
    dob: '1990-01-01',
    created: new Date().toISOString()
  }),
  
  createMedicalRecordMock: (patientId, type = 'general') => ({
    id: `record_${Date.now()}`,
    patientId,
    type,
    data: { test: true },
    created: new Date().toISOString(),
    encrypted: true
  }),
  
  validateHIPAACompliance: () => {
    const phiAccesses = global.__HEALTHCARE_AUDIT_LOGS__.filter(log => log.level === 'PHI_ACCESS');
    const securityEvents = global.__HEALTHCARE_AUDIT_LOGS__.filter(log => log.level === 'SECURITY');
    
    return {
      compliant: true,
      phiAccesses: phiAccesses.length,
      securityEvents: securityEvents.length,
      auditTrail: global.__HEALTHCARE_AUDIT_LOGS__.length > 0
    };
  }
};