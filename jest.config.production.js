/**
 * Jest Production Configuration for Healthcare Application
 * Enterprise-grade testing setup with HIPAA compliance and performance optimization
 */

module.exports = {
  preset: 'jest-expo',
  
  // Test environment setup
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: [
    '<rootDir>/jest.setup.js',
    '<rootDir>/jest.production.setup.js',
    '@testing-library/jest-native/extend-expect'
  ],

  // Performance and memory optimization
  maxWorkers: '50%', // Optimal for CI/CD environments
  workerIdleMemoryLimit: '512MB',
  logHeapUsage: true,
  detectOpenHandles: true,
  forceExit: true,
  
  // Healthcare-specific test patterns
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.{js,jsx,ts,tsx}',
    '<rootDir>/src/**/*.(test|spec).{js,jsx,ts,tsx}',
    '<rootDir>/__tests__/**/*.{js,jsx,ts,tsx}',
    '<rootDir>/tests/healthcare/**/*.{js,jsx,ts,tsx}',
    '<rootDir>/tests/compliance/**/*.{js,jsx,ts,tsx}',
    '<rootDir>/tests/security/**/*.{js,jsx,ts,tsx}'
  ],

  // Module transformation for React Native and Expo
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|@react-native/js-polyfills|react-native-paper|react-native-vector-icons|react-native-calendars|react-native-gesture-handler|react-native-reanimated|react-native-safe-area-context|react-native-screens))'
  ],

  // Coverage configuration for healthcare compliance
  collectCoverage: true,
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/index.{js,jsx,ts,tsx}',
    '!src/**/*.test.{js,jsx,ts,tsx}',
    '!src/**/*.spec.{js,jsx,ts,tsx}',
    '!src/**/mocks/**',
    '!src/**/test-utils/**',
    '!src/**/coverage/**',
    // Exclude non-critical files
    '!src/**/stories/**',
    '!src/**/storybook/**'
  ],

  // Healthcare industry standards (90%+ coverage requirement)
  coverageThreshold: {
    global: {
      branches: 85,
      functions: 90,
      lines: 90,
      statements: 90
    },
    // Critical healthcare modules require higher coverage
    './src/controllers/patient/': {
      branches: 95,
      functions: 95,
      lines: 95,
      statements: 95
    },
    './src/models/medical/': {
      branches: 95,
      functions: 95,
      lines: 95,
      statements: 95
    },
    './src/shared/security/': {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100
    }
  },

  // Coverage reporting for regulatory compliance
  coverageReporters: [
    'text',
    'lcov',
    'html',
    'json',
    'json-summary',
    'cobertura' // For enterprise CI/CD integration
  ],

  // Module name mapping for healthcare components
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@components/(.*)$': '<rootDir>/src/components/$1',
    '^@screens/(.*)$': '<rootDir>/src/screens/$1',
    '^@controllers/(.*)$': '<rootDir>/src/controllers/$1',
    '^@models/(.*)$': '<rootDir>/src/models/$1',
    '^@shared/(.*)$': '<rootDir>/src/shared/$1',
    '^@utils/(.*)$': '<rootDir>/src/shared/utils/$1',
    '^@services/(.*)$': '<rootDir>/src/shared/services/$1',
    '^@security/(.*)$': '<rootDir>/src/shared/security/$1',
    '^@healthcare/(.*)$': '<rootDir>/src/healthcare/$1',
    '^@compliance/(.*)$': '<rootDir>/src/compliance/$1'
  },

  // Test timeout for complex healthcare workflows
  testTimeout: 10000,

  // Retry configuration for flaky tests
  retry: 2,

  // Global test setup
  globals: {
    __DEV__: false,
    __PROD__: true,
    __HEALTHCARE_ENV__: 'production',
    __HIPAA_COMPLIANCE__: true,
    __AUDIT_LOGGING__: true
  },

  // Custom test results processor for healthcare reporting
  testResultsProcessor: '<rootDir>/scripts/healthcare-test-processor.js',

  // Clear mocks between tests for memory management
  clearMocks: true,
  restoreMocks: true,
  resetMocks: true,

  // Error handling for production reliability
  bail: false, // Continue testing even after failures
  verbose: true,
  errorOnDeprecated: true,

  // Cache configuration for performance
  cache: true,
  cacheDirectory: '<rootDir>/node_modules/.cache/jest',

  // Test environment variables
  setupFiles: [
    '<rootDir>/jest.env.setup.js'
  ],

  // Custom matchers for healthcare testing
  snapshotSerializers: [
    'enzyme-to-json/serializer'
  ],

  // Test runner optimization
  runner: 'jest-runner',
  maxConcurrency: 5,

  // Watch mode configuration (development)
  watchPathIgnorePatterns: [
    '<rootDir>/node_modules/',
    '<rootDir>/coverage/',
    '<rootDir>/build/',
    '<rootDir>/dist/',
    '<rootDir>/.expo/'
  ],

  // Notification configuration
  notify: true,
  notifyMode: 'failure-change',

  // Test reporting for healthcare compliance
  reporters: [
    'default',
    ['jest-html-reporters', {
      publicPath: './coverage/html-report',
      filename: 'healthcare-test-report.html',
      expand: true,
      hideIcon: false,
      pageTitle: 'Healthcare UI Test Report',
      logoImgPath: './assets/healthcare-logo.png'
    }],
    ['jest-junit', {
      outputDirectory: './coverage',
      outputName: 'healthcare-test-results.xml',
      ancestorSeparator: ' › ',
      uniqueOutputName: 'false',
      suiteNameTemplate: '{filepath}',
      classNameTemplate: '{classname}',
      titleTemplate: '{title}',
      addFileAttribute: 'true'
    }]
  ]
};