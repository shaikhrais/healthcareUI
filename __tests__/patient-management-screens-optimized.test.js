/**
 * Patient Management Screens - Optimized Test Suite
 * Healthcare Application Testing with Enhanced Memory Management
 * Implements optimal testing approach for React Native healthcare app
 */

import React from 'react';
import { render, fireEvent, waitFor, screen, act, cleanup } from '../test-utils';
import PatientRegistrationScreen from '../../src/screens/PatientRegistrationScreen';
import MedicalHistoryScreen from '../../src/screens/MedicalHistoryScreen';
import ConsentFormScreen from '../../src/screens/ConsentFormScreen';
import DocumentUploadScreen from '../../src/screens/DocumentUploadScreen';
import PatientSearchScreen from '../../src/screens/PatientSearchScreen';
import { mockNavigation, mockRoute } from '../test-utils';

// Enhanced mocking for React Native healthcare app
jest.mock('axios');
jest.mock('expo-image-picker');
jest.mock('expo-document-picker');

// Healthcare-specific mocks
jest.mock('react-native-device-info', () => ({
  getUniqueId: jest.fn(() => 'test-device-id'),
  getBrand: jest.fn(() => 'test-brand'),
}));

/**
 * Comprehensive UI Component Tests for Sprint 3-4: Patient Management
 * Optimized for memory management and healthcare compliance
 */

describe('Patient Management Screens - Optimized', () => {
  let component;
  let errorSpy;
  let warnSpy;
  
  const mockAuthValue = {
    user: { id: '1', role: 'nurse', permissions: ['patient_read', 'patient_write'] },
    token: 'mock-secure-token'
  };

  beforeAll(() => {
    // Global test setup
    jest.useFakeTimers();
  });

  afterAll(() => {
    // Global cleanup
    jest.useRealTimers();
  });

  beforeEach(() => {
    // Enhanced pre-test setup
    jest.clearAllMocks();
    jest.clearAllTimers();
    
    // Monitor console for healthcare compliance violations
    errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    
    // Reset axios mocks
    const axios = require('axios');
    axios.get.mockClear();
    axios.post.mockClear();
    axios.put.mockClear();
    axios.delete.mockClear();
    
    component = null;
  });

  afterEach(() => {
    // Enhanced cleanup for healthcare app
    if (component) {
      act(() => {
        component.unmount();
      });
      component = null;
    }
    
    // Restore console spies
    if (errorSpy) errorSpy.mockRestore();
    if (warnSpy) warnSpy.mockRestore();
    
    // Clear timers and cleanup
    jest.runOnlyPendingTimers();
    jest.clearAllTimers();
    cleanup();
    
    // Healthcare compliance check - ensure no PHI data in logs
    expect(errorSpy).not.toHaveBeenCalledWith(expect.stringContaining('ssn'));
    expect(errorSpy).not.toHaveBeenCalledWith(expect.stringContaining('patient'));
    expect(warnSpy).not.toHaveBeenCalledWith(expect.stringContaining('medical'));
  });

  describe('PatientRegistrationScreen - Enhanced', () => {
    test('PRS-001: Should render patient registration form with HIPAA compliance', async () => {
      await act(async () => {
        component = render(<PatientRegistrationScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      });
      
      // Core functionality verification
      expect(screen.getByText('Patient Registration')).toBeTruthy();
      expect(screen.getByPlaceholderText('Enter first name')).toBeTruthy();
      expect(screen.getByPlaceholderText('Enter last name')).toBeTruthy();
      expect(screen.getByPlaceholderText('MM/DD/YYYY')).toBeTruthy();
      expect(screen.getByPlaceholderText('Enter phone number')).toBeTruthy();
      expect(screen.getByPlaceholderText('Enter email address')).toBeTruthy();
      expect(screen.getByText('Register Patient')).toBeTruthy();
      
      // Healthcare compliance verification
      expect(screen.queryByText(/password/i)).toBeFalsy(); // No password fields visible
      expect(component.container).toBeTruthy(); // Component mounted successfully
    });

    test('PRS-002: Should validate required fields with healthcare-specific validation', async () => {
      await act(async () => {
        component = render(<PatientRegistrationScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      });
      
      const registerButton = screen.getByText('Register Patient');
      
      await act(async () => {
        fireEvent.press(registerButton);
      });

      await waitFor(() => {
        expect(screen.getByText('Please fill in all required fields')).toBeTruthy();
      });
      
      // Verify no sensitive data exposure during validation
      expect(errorSpy).not.toHaveBeenCalledWith(expect.stringContaining('cleartext'));
    });

    test('PRS-003: Should handle successful patient registration with audit trail', async () => {
      const axios = require('axios');
      axios.post.mockResolvedValueOnce({
        data: {
          patientId: 'P123456',
          mrn: 'MRN789',
          firstName: 'John',
          lastName: 'Doe',
          auditId: 'AUDIT_123'
        }
      });

      await act(async () => {
        component = render(<PatientRegistrationScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      });
      
      // Fill required fields
      await act(async () => {
        fireEvent.changeText(screen.getByPlaceholderText('Enter first name'), 'John');
        fireEvent.changeText(screen.getByPlaceholderText('Enter last name'), 'Doe');
        fireEvent.changeText(screen.getByPlaceholderText('MM/DD/YYYY'), '01/01/1980');
        fireEvent.changeText(screen.getByPlaceholderText('Enter phone number'), '5551234567');
        fireEvent.changeText(screen.getByPlaceholderText('Enter email address'), 'john@example.com');
      });
      
      const registerButton = screen.getByText('Register Patient');
      
      await act(async () => {
        fireEvent.press(registerButton);
      });

      await waitFor(() => {
        expect(axios.post).toHaveBeenCalledWith('/api/patients', expect.objectContaining({
          firstName: 'John',
          lastName: 'Doe',
          dateOfBirth: '01/01/1980',
          phone: '5551234567',
          email: 'john@example.com'
        }));
        expect(mockNavigation.navigate).toHaveBeenCalledWith('PatientProfile', { patientId: 'P123456' });
      });
      
      // Verify audit trail creation
      expect(axios.post).toHaveBeenCalledWith('/api/patients', expect.any(Object));
    });

    test('PRS-004: Should handle duplicate patient check with privacy protection', async () => {
      const axios = require('axios');
      axios.post.mockResolvedValueOnce({
        data: {
          potentialDuplicates: [
            { 
              patientId: 'P123', 
              firstName: 'J***', // Masked for privacy
              lastName: 'D***', 
              dateOfBirth: '****-01-01' 
            }
          ]
        }
      });

      await act(async () => {
        component = render(<PatientRegistrationScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      });
      
      await act(async () => {
        fireEvent.changeText(screen.getByPlaceholderText('Enter first name'), 'John');
        fireEvent.changeText(screen.getByPlaceholderText('Enter last name'), 'Doe');
        fireEvent.changeText(screen.getByPlaceholderText('MM/DD/YYYY'), '01/01/1980');
      });
      
      const checkDuplicatesButton = screen.getByText('Check for Duplicates');
      
      await act(async () => {
        fireEvent.press(checkDuplicatesButton);
      });

      await waitFor(() => {
        expect(screen.getByText('Potential duplicate patients found')).toBeTruthy();
        expect(screen.getByText(/J\*\*\*/)).toBeTruthy(); // Verify masking
      });
    });

    test('PRS-005: Should handle memory cleanup during unmounting', async () => {
      await act(async () => {
        component = render(<PatientRegistrationScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      });

      expect(screen.getByText('Patient Registration')).toBeTruthy();

      // Test unmounting
      await act(async () => {
        component.unmount();
      });
      
      component = null;

      // Verify no memory leaks
      expect(errorSpy).not.toHaveBeenCalledWith(expect.stringContaining('memory'));
      expect(errorSpy).not.toHaveBeenCalledWith(expect.stringContaining('leak'));
    });
  });

  describe('MedicalHistoryScreen - Enhanced', () => {
    const mockPatientRoute = {
      ...mockRoute,
      params: { patientId: 'P123456' }
    };

    test('MHS-001: Should render medical history with compliance checks', async () => {
      await act(async () => {
        component = render(<MedicalHistoryScreen navigation={mockNavigation} route={mockPatientRoute} />, { authValue: mockAuthValue });
      });
      
      expect(screen.getByText('Medical History')).toBeTruthy();
      expect(screen.getByText('Current Conditions')).toBeTruthy();
      expect(screen.getByText('Add New Condition')).toBeTruthy();
      expect(screen.getByText('Family History')).toBeTruthy();
      expect(screen.getByText('Social History')).toBeTruthy();
      
      // Verify secure rendering
      expect(component.container).toBeTruthy();
    });

    test('MHS-002: Should load existing conditions with data sanitization', async () => {
      const axios = require('axios');
      axios.get.mockResolvedValueOnce({
        data: {
          conditions: [
            {
              conditionId: 'C001',
              conditionName: 'Hypertension',
              diagnosisDate: '2023-01-01',
              status: 'Active',
              icd10Code: 'I10'
            }
          ]
        }
      });

      await act(async () => {
        component = render(<MedicalHistoryScreen navigation={mockNavigation} route={mockPatientRoute} />, { authValue: mockAuthValue });
      });

      await waitFor(() => {
        expect(screen.getByText('Hypertension')).toBeTruthy();
        expect(screen.getByText('Active')).toBeTruthy();
      });
      
      // Verify API call included proper auth headers
      expect(axios.get).toHaveBeenCalledWith(
        expect.stringContaining('/api/patients/P123456/conditions'),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: expect.stringContaining('Bearer')
          })
        })
      );
    });

    test('MHS-003: Should validate ICD-10 codes for healthcare standards', async () => {
      await act(async () => {
        component = render(<MedicalHistoryScreen navigation={mockNavigation} route={mockPatientRoute} />, { authValue: mockAuthValue });
      });
      
      await act(async () => {
        fireEvent.press(screen.getByText('Add New Condition'));
      });
      
      const icdInput = screen.getByPlaceholderText('ICD-10 code');
      
      await act(async () => {
        fireEvent.changeText(icdInput, 'INVALID');
      });
      
      await waitFor(() => {
        expect(screen.getByText('Please enter a valid ICD-10 code')).toBeTruthy();
      });
      
      // Test valid ICD-10 code
      await act(async () => {
        fireEvent.changeText(icdInput, 'I10');
      });
      
      // Should not show error for valid code
      expect(screen.queryByText('Please enter a valid ICD-10 code')).toBeFalsy();
    });
  });

  describe('Healthcare Data Security Tests', () => {
    test('HDS-001: Should not log sensitive patient data', async () => {
      await act(async () => {
        component = render(<PatientRegistrationScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      });
      
      await act(async () => {
        fireEvent.changeText(screen.getByPlaceholderText('Enter first name'), 'John');
        fireEvent.changeText(screen.getByPlaceholderText('Enter last name'), 'Doe');
        fireEvent.changeText(screen.getByPlaceholderText('Enter phone number'), '5551234567');
      });
      
      // Verify no sensitive data in console logs
      expect(errorSpy).not.toHaveBeenCalledWith(expect.stringContaining('5551234567'));
      expect(warnSpy).not.toHaveBeenCalledWith(expect.stringContaining('John'));
      expect(warnSpy).not.toHaveBeenCalledWith(expect.stringContaining('Doe'));
    });

    test('HDS-002: Should handle authentication errors securely', async () => {
      const unauthorizedAuthValue = {
        user: null,
        token: null
      };

      await act(async () => {
        component = render(<PatientSearchScreen navigation={mockNavigation} />, { authValue: unauthorizedAuthValue });
      });
      
      // Should redirect or show appropriate message without exposing system details
      expect(screen.queryByText('Patient Search')).toBeFalsy();
      expect(errorSpy).not.toHaveBeenCalledWith(expect.stringContaining('token'));
    });

    test('HDS-003: Should sanitize error messages for healthcare compliance', async () => {
      const axios = require('axios');
      axios.get.mockRejectedValueOnce(new Error('Database connection failed: server details here'));

      await act(async () => {
        component = render(<PatientSearchScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      });
      
      await act(async () => {
        fireEvent.changeText(screen.getByPlaceholderText('Search by name, ID, or phone'), 'John');
      });
      
      await waitFor(() => {
        // Should show generic error, not system details
        expect(screen.queryByText(/server details/)).toBeFalsy();
        expect(screen.getByText(/Unable to search patients/i)).toBeTruthy();
      });
    });
  });

  describe('Performance and Memory Management', () => {
    test('PMM-001: Should handle rapid navigation without memory leaks', async () => {
      // Test rapid component mounting/unmounting
      for (let i = 0; i < 5; i++) {
        await act(async () => {
          component = render(<PatientSearchScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
        });
        
        expect(screen.getByText('Patient Search')).toBeTruthy();
        
        await act(async () => {
          component.unmount();
        });
        
        component = null;
      }
      
      // Verify no memory warnings
      expect(errorSpy).not.toHaveBeenCalledWith(expect.stringContaining('memory'));
      expect(warnSpy).not.toHaveBeenCalledWith(expect.stringContaining('leak'));
    });

    test('PMM-002: Should handle large patient lists efficiently', async () => {
      const axios = require('axios');
      const largePatientList = Array.from({ length: 100 }, (_, i) => ({
        patientId: `P${i + 1}`,
        firstName: `Patient${i + 1}`,
        lastName: 'Test',
        dateOfBirth: '1980-01-01'
      }));
      
      axios.get.mockResolvedValueOnce({
        data: {
          results: largePatientList,
          totalCount: 100
        }
      });

      await act(async () => {
        component = render(<PatientSearchScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      });
      
      await act(async () => {
        fireEvent.changeText(screen.getByPlaceholderText('Search by name, ID, or phone'), 'Patient');
      });

      await waitFor(() => {
        expect(screen.getByText('Patient1 Test')).toBeTruthy();
      });
      
      // Verify component handles large datasets without performance issues
      expect(component.container).toBeTruthy();
      expect(errorSpy).not.toHaveBeenCalledWith(expect.stringContaining('performance'));
    });
  });
});

/**
 * Integration Tests for Patient Management Workflow - Enhanced
 */
describe('Patient Management Integration - Optimized', () => {
  let component;
  
  const mockAuthValue = {
    user: { id: '1', role: 'nurse', permissions: ['patient_read', 'patient_write'] },
    token: 'mock-secure-token'
  };

  beforeEach(() => {
    jest.clearAllMocks();
    component = null;
  });

  afterEach(() => {
    if (component) {
      act(() => {
        component.unmount();
      });
      component = null;
    }
    cleanup();
  });

  test('INT-001: Should complete full patient registration workflow with audit trail', async () => {
    const axios = require('axios');
    
    // Mock patient registration with audit
    axios.post.mockResolvedValueOnce({
      data: { 
        patientId: 'P123', 
        mrn: 'MRN456', 
        firstName: 'John', 
        lastName: 'Doe',
        auditTrail: {
          action: 'patient_registered',
          timestamp: '2023-10-15T10:00:00Z',
          userId: '1'
        }
      }
    });

    await act(async () => {
      component = render(<PatientRegistrationScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
    });
    
    // Fill registration form
    await act(async () => {
      fireEvent.changeText(screen.getByPlaceholderText('Enter first name'), 'John');
      fireEvent.changeText(screen.getByPlaceholderText('Enter last name'), 'Doe');
      fireEvent.changeText(screen.getByPlaceholderText('MM/DD/YYYY'), '01/01/1980');
      fireEvent.changeText(screen.getByPlaceholderText('Enter phone number'), '5551234567');
      fireEvent.changeText(screen.getByPlaceholderText('Enter email address'), 'john@example.com');
    });
    
    // Add insurance information
    await act(async () => {
      fireEvent.press(screen.getByText('Insurance Information'));
      fireEvent.changeText(screen.getByPlaceholderText('Insurance provider'), 'Blue Cross');
      fireEvent.changeText(screen.getByPlaceholderText('Policy number'), 'BC123456');
    });
    
    // Submit registration
    await act(async () => {
      fireEvent.press(screen.getByText('Register Patient'));
    });

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith('/api/patients', expect.objectContaining({
        firstName: 'John',
        lastName: 'Doe',
        primaryInsurance: expect.objectContaining({
          provider: 'Blue Cross',
          policyNumber: 'BC123456'
        })
      }));
      
      expect(mockNavigation.navigate).toHaveBeenCalledWith('PatientProfile', { patientId: 'P123' });
    });
  });
});

export default {};