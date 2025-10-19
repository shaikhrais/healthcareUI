# Healthcare API Data Manager - Complete Guide

## 🎯 Overview

The Healthcare API Data Manager is a comprehensive, centralized solution for managing all API operations in your healthcare application. It provides a single point of access to all 225+ API endpoints with built-in error handling, caching, authentication, and specialized services.

## 📁 File Structure

```
src/services/api/
├── index.js                    # Main export and combined interface
├── apiConfig.js               # API configuration and endpoints map
├── HealthcareAPIManager.js    # Core API manager with interceptors
├── PatientService.js          # Patient-specific operations
├── AppointmentService.js      # Appointment-specific operations
├── PublicBookingService.js    # Public booking operations
└── README.md                  # This documentation
```

## 🚀 Quick Start

### Basic Import and Setup

```javascript
// Option 1: Import the complete interface (recommended)
import HealthcareAPI from '@/services/api';

// Option 2: Import specific services
import { patientService, appointmentService } from '@/services/api';

// Option 3: Import core manager only
import { healthcareAPI } from '@/services/api';
```

### Authentication

```javascript
// Login and set token automatically
const loginResult = await HealthcareAPI.auth.login({
  email: 'doctor@hospital.com',
  password: 'securePassword123'
});

// Or set token manually
HealthcareAPI.auth.setToken('your-jwt-token-here');

// Get current user
const currentUser = await HealthcareAPI.auth.getCurrentUser();

// Logout
await HealthcareAPI.auth.logout();
```

## 📋 Core Features

### 🔧 Configuration Management

```javascript
// Get current API configuration
const config = HealthcareAPI.utils.getAPIConfig();

// Update configuration (e.g., switch environments)
HealthcareAPI.utils.updateConfig({
  baseURL: 'https://api.production.healthcare.com',
  timeout: 30000
});

// Health check
const health = await HealthcareAPI.utils.healthCheck();
```

### 🗂️ Caching System

```javascript
// Automatic caching for GET requests
const patients = await HealthcareAPI.patients.getPatients(); // Cached for 1 minute

// Manual cache control
HealthcareAPI.utils.clearCache(); // Clear all cache

// Custom cache TTL
const patient = await HealthcareAPI.http.get('/api/patients/123', {}, {
  cache: true,
  cacheTTL: 600000 // 10 minutes
});
```

### 🔄 Request Interceptors

```javascript
// Add request logging
HealthcareAPI.interceptors.addRequestInterceptor((config) => {
  console.log('Making request to:', config.url);
  return config;
});

// Add custom headers
HealthcareAPI.interceptors.addRequestInterceptor((config) => {
  config.headers['X-Client-Version'] = '1.0.0';
  return config;
});

// Add error handling
HealthcareAPI.interceptors.addErrorHandler((error) => {
  if (error.message.includes('401')) {
    // Redirect to login
    window.location.href = '/login';
  }
  return Promise.reject(error);
});
```

## 👥 Patient Management

### Basic Operations

```javascript
// Search patients (autocomplete)
const searchResults = await HealthcareAPI.quick.searchPatients('john doe');

// Get patient by ID
const patient = await HealthcareAPI.patients.getPatient('patient-id-123');

// Create new patient
const newPatient = await HealthcareAPI.patients.createPatient({
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@email.com',
  phone: '+1-555-0123',
  dateOfBirth: '1985-03-15',
  gender: 'male',
  address: {
    street: '123 Main St',
    city: 'Anytown',
    state: 'CA',
    zipCode: '12345',
    country: 'US'
  }
});

// Update patient
const updatedPatient = await HealthcareAPI.patients.updatePatient('patient-id-123', {
  phone: '+1-555-9999',
  email: 'newemail@example.com'
});

// Get patient's appointments
const appointments = await HealthcareAPI.patients.getPatientAppointments('patient-id-123');
```

### Advanced Patient Operations

```javascript
// Bulk create patients
const bulkResult = await HealthcareAPI.advanced.bulkCreatePatients([
  { firstName: 'Jane', lastName: 'Smith', email: 'jane@email.com', dateOfBirth: '1990-01-01' },
  { firstName: 'Bob', lastName: 'Johnson', email: 'bob@email.com', dateOfBirth: '1988-05-15' }
]);

// Export patients to CSV
const exportData = await HealthcareAPI.patients.exportPatients(
  { dateRange: '2025-01-01,2025-12-31' }, 
  'csv'
);

// Get patient medical history
const medicalHistory = await HealthcareAPI.patients.getPatientMedicalHistory('patient-id-123');
```

## 📅 Appointment Management

### Basic Appointment Operations

```javascript
// Check availability
const availability = await HealthcareAPI.quick.checkAvailability({
  practitioner: 'practitioner-id-456',
  startTime: '2025-10-20T10:00:00Z',
  duration: 60
});

// Get available slots
const slots = await HealthcareAPI.quick.getAvailableSlots(
  'practitioner-id-456',
  '2025-10-20',
  60 // duration in minutes
);

// Create appointment
const appointment = await HealthcareAPI.appointments.createAppointment({
  patientId: 'patient-id-123',
  practitionerId: 'practitioner-id-456',
  treatmentId: 'treatment-id-789',
  startTime: '2025-10-20T10:00:00Z',
  duration: 60,
  notes: 'Regular checkup'
});

// Update appointment status
await HealthcareAPI.appointments.updateAppointmentStatus(
  'appointment-id-789',
  'confirmed'
);
```

### Advanced Appointment Features

```javascript
// Get today's appointments
const todaysAppointments = await HealthcareAPI.quick.getTodaysAppointments('practitioner-id-456');

// Get upcoming appointments (next 7 days)
const upcomingAppointments = await HealthcareAPI.appointments.getUpcomingAppointments(7, 'practitioner-id-456');

// Reschedule appointment
const rescheduled = await HealthcareAPI.appointments.rescheduleAppointment('appointment-id-789', {
  startTime: '2025-10-21T14:00:00Z',
  practitionerId: 'practitioner-id-456'
});

// Bulk update appointments
const bulkUpdates = await HealthcareAPI.advanced.bulkUpdateAppointments([
  { id: 'appointment-1', status: 'confirmed' },
  { id: 'appointment-2', status: 'cancelled' }
]);

// Get schedule for date range
const schedule = await HealthcareAPI.appointments.getScheduleRange({
  startDate: '2025-10-20',
  endDate: '2025-10-27',
  practitionerId: 'practitioner-id-456'
});
```

## 🌐 Public Booking (No Authentication)

### Public Booking Flow

```javascript
// Step 1: Get available services
const services = await HealthcareAPI.quick.getPublicServices();

// Step 2: Get practitioners for a service
const practitioners = await HealthcareAPI.publicBooking.getAvailablePractitioners('service-id-123');

// Step 3: Get available dates
const availableDates = await HealthcareAPI.publicBooking.getAvailableDates('practitioner-id-456');

// Step 4: Get available slots for a specific date
const availableSlots = await HealthcareAPI.publicBooking.getAvailableSlots(
  'practitioner-id-456',
  '2025-10-20'
);

// Step 5: Register patient (if new)
const patientRegistration = await HealthcareAPI.publicBooking.registerPatient({
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@email.com',
  phone: '+1-555-0123',
  dateOfBirth: '1985-03-15'
});

// Step 6: Create booking
const booking = await HealthcareAPI.publicBooking.createBooking({
  patientId: patientRegistration.patientId,
  practitionerId: 'practitioner-id-456',
  serviceId: 'service-id-123',
  startTime: '2025-10-20T10:00:00Z',
  duration: 60,
  notes: 'First visit'
});

// Get booking confirmation
const confirmation = await HealthcareAPI.publicBooking.getBookingConfirmation(booking.id);
```

### Complete Booking with Registration

```javascript
// One-step booking with patient registration
const completeBooking = await HealthcareAPI.advanced.completeBookingWithRegistration(
  // Patient data
  {
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@email.com',
    phone: '+1-555-0199',
    dateOfBirth: '1990-05-20'
  },
  // Booking data
  {
    practitionerId: 'practitioner-id-456',
    serviceId: 'service-id-123',
    startTime: '2025-10-21T14:00:00Z',
    duration: 45,
    notes: 'Consultation'
  }
);
```

## 🔄 Direct HTTP Operations

### Generic HTTP Methods

```javascript
// GET request
const data = await HealthcareAPI.http.get('/api/custom-endpoint', {
  param1: 'value1',
  param2: 'value2'
});

// POST request
const result = await HealthcareAPI.http.post('/api/custom-endpoint', {
  field1: 'value1',
  field2: 'value2'
});

// PUT request
const updated = await HealthcareAPI.http.put('/api/custom-endpoint/123', {
  field1: 'newValue'
});

// PATCH request
const patched = await HealthcareAPI.http.patch('/api/custom-endpoint/123', {
  status: 'active'
});

// DELETE request
const deleted = await HealthcareAPI.http.delete('/api/custom-endpoint/123');
```

### Custom Options

```javascript
// Request with custom options
const data = await HealthcareAPI.http.get('/api/reports/revenue', {
  startDate: '2025-01-01',
  endDate: '2025-12-31'
}, {
  cache: true,
  cacheTTL: 600000, // 10 minutes
  timeout: 30000,   // 30 seconds
  retries: 5,       // 5 retry attempts
  headers: {
    'X-Report-Format': 'detailed'
  }
});
```

## 🛠️ Environment Configuration

### Multiple Environment Support

```javascript
// Switch to production
HealthcareAPI.utils.updateConfig({
  baseURL: 'https://api.healthcare.com',
  timeout: 20000,
  retries: 2
});

// Switch to staging
HealthcareAPI.utils.updateConfig({
  baseURL: 'https://api-staging.healthcare.com',
  timeout: 15000,
  retries: 3
});

// Switch back to development
HealthcareAPI.utils.updateConfig({
  baseURL: 'http://localhost:3001',
  timeout: 10000,
  retries: 3
});
```

### Dynamic Configuration

```javascript
// Set configuration based on environment variable
const environment = process.env.NODE_ENV || 'development';

const configs = {
  development: {
    baseURL: 'http://localhost:3001',
    timeout: 10000
  },
  staging: {
    baseURL: 'https://api-staging.healthcare.com',
    timeout: 15000
  },
  production: {
    baseURL: 'https://api.healthcare.com',
    timeout: 20000
  }
};

HealthcareAPI.utils.updateConfig(configs[environment]);
```

## 🎯 Specialized Use Cases

### Real-time Availability Checking

```javascript
// Check availability for multiple time slots
const checkMultipleSlots = async (practitionerId, date, duration) => {
  const slots = await HealthcareAPI.quick.getAvailableSlots(practitionerId, date, duration);
  
  const availabilityChecks = await Promise.all(
    slots.slots.map(async (time) => {
      const availability = await HealthcareAPI.quick.checkAvailability({
        practitioner: practitionerId,
        startTime: `${date}T${time}:00Z`,
        duration
      });
      return { time, available: availability.available };
    })
  );
  
  return availabilityChecks.filter(check => check.available);
};
```

### Bulk Operations

```javascript
// Create multiple appointments
const createMultipleAppointments = async (appointmentsData) => {
  const results = await Promise.allSettled(
    appointmentsData.map(data => 
      HealthcareAPI.appointments.createAppointment(data)
    )
  );
  
  return {
    successful: results.filter(r => r.status === 'fulfilled').map(r => r.value),
    failed: results.filter(r => r.status === 'rejected').map(r => r.reason)
  };
};
```

### Error Handling Patterns

```javascript
// Robust error handling
const safeApiCall = async (operation) => {
  try {
    const result = await operation();
    return { success: true, data: result };
  } catch (error) {
    console.error('API call failed:', error);
    
    if (error.message.includes('401')) {
      // Handle authentication error
      await HealthcareAPI.auth.logout();
      window.location.href = '/login';
    }
    
    return { 
      success: false, 
      error: error.message,
      shouldRetry: !error.message.includes('400') // Don't retry bad requests
    };
  }
};

// Usage
const result = await safeApiCall(() => 
  HealthcareAPI.patients.getPatient('patient-id-123')
);

if (result.success) {
  console.log('Patient data:', result.data);
} else {
  console.error('Failed to get patient:', result.error);
}
```

## 📊 Performance Optimization

### Efficient Data Loading

```javascript
// Load data in parallel
const loadDashboardData = async () => {
  const [patients, appointments, notifications] = await Promise.all([
    HealthcareAPI.patients.getPatients({ limit: 10 }),
    HealthcareAPI.quick.getTodaysAppointments(),
    HealthcareAPI.core.get('/api/notifications/unread-count')
  ]);
  
  return { patients, appointments, notifications };
};

// Preload data with caching
const preloadData = async () => {
  // These will be cached for future use
  await Promise.all([
    HealthcareAPI.quick.getPublicServices(),
    HealthcareAPI.publicBooking.getAvailablePractitioners(),
    HealthcareAPI.utils.healthCheck()
  ]);
};
```

### Memory Management

```javascript
// Clear cache periodically (e.g., every 30 minutes)
setInterval(() => {
  HealthcareAPI.utils.clearCache();
  console.log('API cache cleared');
}, 30 * 60 * 1000);

// Clear cache on specific events
window.addEventListener('beforeunload', () => {
  HealthcareAPI.utils.clearCache();
});
```

## 🔒 Security Best Practices

### Token Management

```javascript
// Automatic token refresh (if your API supports it)
HealthcareAPI.interceptors.addResponseInterceptor(async (response) => {
  if (response.status === 401) {
    // Try to refresh token
    try {
      const refreshResult = await HealthcareAPI.auth.refreshToken();
      HealthcareAPI.auth.setToken(refreshResult.token);
      // Retry the original request
      return HealthcareAPI.request(response.config);
    } catch (error) {
      // Refresh failed, redirect to login
      await HealthcareAPI.auth.logout();
      window.location.href = '/login';
    }
  }
  return response;
});
```

### Request Validation

```javascript
// Add request validation
HealthcareAPI.interceptors.addRequestInterceptor((config) => {
  // Add CSRF token if available
  const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;
  if (csrfToken) {
    config.headers['X-CSRF-Token'] = csrfToken;
  }
  
  // Add request ID for tracking
  config.headers['X-Request-ID'] = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  return config;
});
```

## 🧪 Testing Support

### Mock Data Support

```javascript
// Switch to mock mode for testing
if (process.env.NODE_ENV === 'test') {
  HealthcareAPI.utils.updateConfig({
    baseURL: 'http://localhost:3001/mock',
    timeout: 5000
  });
}

// Create test helpers
export const testHelpers = {
  createTestPatient: () => HealthcareAPI.patients.createPatient({
    firstName: 'Test',
    lastName: 'Patient',
    email: `test.${Date.now()}@example.com`,
    phone: '+1-555-0100',
    dateOfBirth: '1990-01-01'
  }),
  
  createTestAppointment: (patientId, practitionerId) => 
    HealthcareAPI.appointments.createAppointment({
      patientId,
      practitionerId,
      startTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      duration: 30
    })
};
```

## 📈 Monitoring and Analytics

### Request Logging

```javascript
// Add comprehensive logging
HealthcareAPI.interceptors.addRequestInterceptor((config) => {
  const requestData = {
    method: config.method,
    url: config.url,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent
  };
  
  // Send to analytics service
  analytics.track('api_request', requestData);
  
  return config;
});

// Performance monitoring
HealthcareAPI.interceptors.addResponseInterceptor((response) => {
  const responseTime = Date.now() - response.config.startTime;
  
  analytics.track('api_response', {
    url: response.config.url,
    status: response.status,
    responseTime,
    timestamp: new Date().toISOString()
  });
  
  return response;
});
```

## 🚀 Production Deployment

### Production Configuration

```javascript
// Production setup
if (process.env.NODE_ENV === 'production') {
  // Update to production API
  HealthcareAPI.utils.updateConfig({
    baseURL: 'https://api.healthcare.com',
    timeout: 30000,
    retries: 2
  });
  
  // Add production error tracking
  HealthcareAPI.interceptors.addErrorHandler((error) => {
    // Send to error tracking service (e.g., Sentry)
    Sentry.captureException(error);
    return Promise.reject(error);
  });
  
  // Add production analytics
  HealthcareAPI.interceptors.addResponseInterceptor((response) => {
    // Track successful API calls
    analytics.track('api_success', {
      endpoint: response.config.url,
      method: response.config.method
    });
    return response;
  });
}
```

## 📚 Complete API Reference

For a complete list of all 225+ available endpoints, see:
- `src/services/api/apiConfig.js` - All endpoint definitions
- `http://localhost:3001/api-docs` - Interactive Swagger documentation
- `http://localhost:3001/api-docs.json` - OpenAPI specification

## 🎉 Summary

This Healthcare API Data Manager provides:

✅ **Centralized API Management** - All 225+ endpoints in one place  
✅ **Environment Flexibility** - Easy switching between dev/staging/production  
✅ **Built-in Caching** - Automatic caching with TTL controls  
✅ **Error Handling** - Robust error handling and retry logic  
✅ **Authentication** - JWT token management  
✅ **Specialized Services** - Domain-specific operations  
✅ **Type Safety** - Clear method signatures and validation  
✅ **Performance** - Request interceptors and parallel processing  
✅ **Testing Support** - Mock modes and test helpers  
✅ **Production Ready** - Error tracking and analytics integration  

Start using it immediately with just:

```javascript
import HealthcareAPI from '@/services/api';
await HealthcareAPI.auth.login({ email: 'user@hospital.com', password: 'pass' });
const patients = await HealthcareAPI.quick.searchPatients('john');
```

🎯 **One API Manager. All Healthcare Operations. Zero Complexity.**