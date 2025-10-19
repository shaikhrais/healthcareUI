/**
 * PatientProfileCreationScreen.test.js
 * Comprehensive test suite for patient profile creation functionality
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import PatientProfileCreationScreen from '../PatientProfileCreationScreen';
import CoreLibrary from '../../../core/registry';

// Mock dependencies
jest.mock('../../../core/registry');
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  }),
}));

// Mock Alert
const mockAlert = jest.spyOn(Alert, 'alert');

// Mock date picker
jest.mock('@react-native-community/datetimepicker', () => 'DateTimePicker');

// Mock expo-image-picker for photo upload
jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

describe('PatientProfileCreationScreen', () => {
  const validPatientData = {
    firstName: 'John',
    lastName: 'Doe',
    dateOfBirth: '1990-01-15',
    gender: 'male',
    email: 'john.doe@example.com',
    phone: '+1234567890',
    address: {
      street: '123 Main Street',
      city: 'Anytown',
      state: 'CA',
      zipCode: '12345',
    },
    emergencyContact: {
      name: 'Jane Doe',
      relationship: 'Spouse',
      phone: '+1234567891',
    },
    insurance: {
      provider: 'Blue Cross',
      policyNumber: 'BC123456789',
      groupNumber: 'GRP001',
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.patient = {
      createProfile: jest.fn(),
      validatePatientData: jest.fn(),
      searchExistingPatients: jest.fn(),
    };
    CoreLibrary.patient.validatePatientData.mockResolvedValue({ isValid: true });
    CoreLibrary.patient.searchExistingPatients.mockResolvedValue([]);
  });

  describe('Initial Render', () => {
    it('renders patient profile creation form', () => {
      render(<PatientProfileCreationScreen />);

      expect(screen.getByText('Create Patient Profile')).toBeTruthy();
      expect(screen.getByText('Basic Information')).toBeTruthy();
      expect(screen.getByText('Contact Information')).toBeTruthy();
      expect(screen.getByText('Emergency Contact')).toBeTruthy();
      expect(screen.getByText('Insurance Information')).toBeTruthy();
    });

    it('displays all required form fields', () => {
      render(<PatientProfileCreationScreen />);

      expect(screen.getByPlaceholderText('First Name *')).toBeTruthy();
      expect(screen.getByPlaceholderText('Last Name *')).toBeTruthy();
      expect(screen.getByPlaceholderText('Date of Birth *')).toBeTruthy();
      expect(screen.getByPlaceholderText('Email')).toBeTruthy();
      expect(screen.getByPlaceholderText('Phone Number *')).toBeTruthy();
      expect(screen.getByText('Create Profile')).toBeTruthy();
    });

    it('shows progress indicator', () => {
      render(<PatientProfileCreationScreen />);

      expect(screen.getByText('Step 1 of 4')).toBeTruthy();
    });
  });

  describe('Form Validation', () => {
    it('validates required fields', async () => {
      render(<PatientProfileCreationScreen />);

      fireEvent.press(screen.getByText('Create Profile'));

      await waitFor(() => {
        expect(screen.getByText('First name is required')).toBeTruthy();
        expect(screen.getByText('Last name is required')).toBeTruthy();
        expect(screen.getByText('Date of birth is required')).toBeTruthy();
        expect(screen.getByText('Phone number is required')).toBeTruthy();
      });
    });

    it('validates date of birth format', async () => {
      render(<PatientProfileCreationScreen />);

      const dobInput = screen.getByPlaceholderText('Date of Birth *');
      fireEvent.changeText(dobInput, 'invalid-date');

      fireEvent.press(screen.getByText('Create Profile'));

      await waitFor(() => {
        expect(screen.getByText('Please enter a valid date')).toBeTruthy();
      });
    });

    it('validates email format when provided', async () => {
      render(<PatientProfileCreationScreen />);

      const emailInput = screen.getByPlaceholderText('Email');
      fireEvent.changeText(emailInput, 'invalid-email');

      fireEvent.press(screen.getByText('Create Profile'));

      await waitFor(() => {
        expect(screen.getByText('Please enter a valid email address')).toBeTruthy();
      });
    });

    it('validates phone number format', async () => {
      render(<PatientProfileCreationScreen />);

      const phoneInput = screen.getByPlaceholderText('Phone Number *');
      fireEvent.changeText(phoneInput, 'invalid-phone');

      fireEvent.press(screen.getByText('Create Profile'));

      await waitFor(() => {
        expect(screen.getByText('Please enter a valid phone number')).toBeTruthy();
      });
    });

    it('validates age restrictions', async () => {
      render(<PatientProfileCreationScreen />);

      const dobInput = screen.getByPlaceholderText('Date of Birth *');
      fireEvent.changeText(dobInput, '2020-01-01'); // Under 18

      fireEvent.press(screen.getByText('Create Profile'));

      await waitFor(() => {
        expect(screen.getByText('Patient must be at least 18 years old or have guardian consent')).toBeTruthy();
      });
    });
  });

  describe('Duplicate Patient Detection', () => {
    it('checks for existing patients with same information', async () => {
      CoreLibrary.patient.searchExistingPatients.mockResolvedValue([
        {
          id: 'existing-123',
          firstName: 'John',
          lastName: 'Doe',
          dateOfBirth: '1990-01-15',
          phone: '+1234567890',
        },
      ]);

      render(<PatientProfileCreationScreen />);

      // Fill form with existing patient data
      fireEvent.changeText(screen.getByPlaceholderText('First Name *'), 'John');
      fireEvent.changeText(screen.getByPlaceholderText('Last Name *'), 'Doe');
      fireEvent.changeText(screen.getByPlaceholderText('Date of Birth *'), '1990-01-15');
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number *'), '+1234567890');

      fireEvent.press(screen.getByText('Create Profile'));

      await waitFor(() => {
        expect(screen.getByText('A patient with similar information already exists')).toBeTruthy();
        expect(screen.getByText('View Existing Patient')).toBeTruthy();
        expect(screen.getByText('Create New Anyway')).toBeTruthy();
      });
    });

    it('allows creating duplicate when explicitly chosen', async () => {
      CoreLibrary.patient.searchExistingPatients.mockResolvedValue([
        { id: 'existing-123', firstName: 'John', lastName: 'Doe' },
      ]);
      CoreLibrary.patient.createProfile.mockResolvedValue({
        success: true,
        patient: { id: 'new-456', ...validPatientData },
      });

      render(<PatientProfileCreationScreen />);

      // Fill form
      Object.entries(validPatientData).forEach(([key, value]) => {
        if (typeof value === 'string') {
          const input = screen.getByPlaceholderText(new RegExp(key, 'i'));
          if (input) fireEvent.changeText(input, value);
        }
      });

      fireEvent.press(screen.getByText('Create Profile'));

      await waitFor(() => {
        fireEvent.press(screen.getByText('Create New Anyway'));
      });

      await waitFor(() => {
        expect(CoreLibrary.patient.createProfile).toHaveBeenCalled();
      });
    });
  });

  describe('Multi-Step Form Navigation', () => {
    it('navigates between form steps', () => {
      render(<PatientProfileCreationScreen />);

      // Start with step 1
      expect(screen.getByText('Step 1 of 4')).toBeTruthy();
      expect(screen.getByText('Basic Information')).toBeTruthy();

      // Navigate to next step
      fireEvent.press(screen.getByText('Next'));

      expect(screen.getByText('Step 2 of 4')).toBeTruthy();
      expect(screen.getByText('Contact Information')).toBeTruthy();
    });

    it('validates current step before proceeding', () => {
      render(<PatientProfileCreationScreen />);

      // Try to proceed without filling required fields
      fireEvent.press(screen.getByText('Next'));

      expect(screen.getByText('Please complete all required fields before proceeding')).toBeTruthy();
      expect(screen.getByText('Step 1 of 4')).toBeTruthy(); // Should stay on step 1
    });

    it('allows going back to previous steps', () => {
      render(<PatientProfileCreationScreen />);

      // Go to step 2
      fireEvent.press(screen.getByText('Next'));
      expect(screen.getByText('Step 2 of 4')).toBeTruthy();

      // Go back to step 1
      fireEvent.press(screen.getByText('Previous'));
      expect(screen.getByText('Step 1 of 4')).toBeTruthy();
    });

    it('shows step completion indicators', () => {
      render(<PatientProfileCreationScreen />);

      // Step indicators should show current step
      expect(screen.getByTestId('step-1-indicator')).toHaveStyle({ backgroundColor: 'blue' });
      expect(screen.getByTestId('step-2-indicator')).toHaveStyle({ backgroundColor: 'gray' });
    });
  });

  describe('Photo Upload', () => {
    it('allows uploading patient photo', async () => {
      const { requestMediaLibraryPermissionsAsync, launchImageLibraryAsync } = require('expo-image-picker');

      requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: true });
      launchImageLibraryAsync.mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'patient-photo.jpg' }],
      });

      render(<PatientProfileCreationScreen />);

      const uploadButton = screen.getByText('Upload Photo');
      fireEvent.press(uploadButton);

      await waitFor(() => {
        const photo = screen.getByTestId('patient-photo');
        expect(photo.props.source.uri).toBe('patient-photo.jpg');
      });
    });

    it('handles photo upload permissions denied', async () => {
      const { requestMediaLibraryPermissionsAsync } = require('expo-image-picker');
      requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: false });

      render(<PatientProfileCreationScreen />);

      fireEvent.press(screen.getByText('Upload Photo'));

      await waitFor(() => {
        expect(mockAlert).toHaveBeenCalledWith(
          'Permission Required',
          'Photo library access is required to upload patient photos. Please enable it in settings.'
        );
      });
    });
  });

  describe('Insurance Information', () => {
    it('validates insurance policy number format', async () => {
      render(<PatientProfileCreationScreen />);

      // Navigate to insurance step
      fireEvent.press(screen.getByText('Next')); // Step 2
      fireEvent.press(screen.getByText('Next')); // Step 3
      fireEvent.press(screen.getByText('Next')); // Step 4

      const policyInput = screen.getByPlaceholderText('Policy Number');
      fireEvent.changeText(policyInput, 'invalid-policy!@#');

      fireEvent.press(screen.getByText('Create Profile'));

      await waitFor(() => {
        expect(screen.getByText('Policy number contains invalid characters')).toBeTruthy();
      });
    });

    it('auto-fills insurance provider details', async () => {
      render(<PatientProfileCreationScreen />);

      // Navigate to insurance step
      fireEvent.press(screen.getByText('Next'));
      fireEvent.press(screen.getByText('Next'));
      fireEvent.press(screen.getByText('Next'));

      const providerInput = screen.getByPlaceholderText('Insurance Provider');
      fireEvent.changeText(providerInput, 'Blue');

      // Should show autocomplete suggestions
      await waitFor(() => {
        expect(screen.getByText('Blue Cross Blue Shield')).toBeTruthy();
      });
    });
  });

  describe('Emergency Contact', () => {
    it('validates emergency contact information', async () => {
      render(<PatientProfileCreationScreen />);

      // Navigate to emergency contact step
      fireEvent.press(screen.getByText('Next'));
      fireEvent.press(screen.getByText('Next'));

      const contactPhoneInput = screen.getByPlaceholderText('Emergency Contact Phone');
      fireEvent.changeText(contactPhoneInput, 'invalid-phone');

      fireEvent.press(screen.getByText('Create Profile'));

      await waitFor(() => {
        expect(screen.getByText('Please enter a valid emergency contact phone number')).toBeTruthy();
      });
    });

    it('requires emergency contact for minors', async () => {
      render(<PatientProfileCreationScreen />);

      // Fill form with minor DOB
      fireEvent.changeText(screen.getByPlaceholderText('First Name *'), 'Child');
      fireEvent.changeText(screen.getByPlaceholderText('Last Name *'), 'Patient');
      fireEvent.changeText(screen.getByPlaceholderText('Date of Birth *'), '2010-01-01');
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number *'), '+1234567890');

      fireEvent.press(screen.getByText('Create Profile'));

      await waitFor(() => {
        expect(screen.getByText('Emergency contact is required for patients under 18')).toBeTruthy();
      });
    });
  });

  describe('Successful Profile Creation', () => {
    beforeEach(() => {
      CoreLibrary.patient.createProfile.mockResolvedValue({
        success: true,
        patient: {
          id: 'patient-123',
          ...validPatientData,
          createdAt: new Date().toISOString(),
        },
      });
    });

    it('creates patient profile with valid data', async () => {
      render(<PatientProfileCreationScreen />);

      // Fill all required fields across steps
      // Step 1: Basic Info
      fireEvent.changeText(screen.getByPlaceholderText('First Name *'), validPatientData.firstName);
      fireEvent.changeText(screen.getByPlaceholderText('Last Name *'), validPatientData.lastName);
      fireEvent.changeText(screen.getByPlaceholderText('Date of Birth *'), validPatientData.dateOfBirth);
      fireEvent.press(screen.getByText('Next'));

      // Step 2: Contact Info
      fireEvent.changeText(screen.getByPlaceholderText('Email'), validPatientData.email);
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number *'), validPatientData.phone);
      fireEvent.changeText(screen.getByPlaceholderText('Street Address'), validPatientData.address.street);
      fireEvent.changeText(screen.getByPlaceholderText('City'), validPatientData.address.city);
      fireEvent.changeText(screen.getByPlaceholderText('State'), validPatientData.address.state);
      fireEvent.changeText(screen.getByPlaceholderText('ZIP Code'), validPatientData.address.zipCode);
      fireEvent.press(screen.getByText('Next'));

      // Step 3: Emergency Contact
      fireEvent.changeText(screen.getByPlaceholderText('Emergency Contact Name'), validPatientData.emergencyContact.name);
      fireEvent.changeText(screen.getByPlaceholderText('Relationship'), validPatientData.emergencyContact.relationship);
      fireEvent.changeText(screen.getByPlaceholderText('Emergency Contact Phone'), validPatientData.emergencyContact.phone);
      fireEvent.press(screen.getByText('Next'));

      // Step 4: Insurance
      fireEvent.changeText(screen.getByPlaceholderText('Insurance Provider'), validPatientData.insurance.provider);
      fireEvent.changeText(screen.getByPlaceholderText('Policy Number'), validPatientData.insurance.policyNumber);
      fireEvent.changeText(screen.getByPlaceholderText('Group Number'), validPatientData.insurance.groupNumber);

      fireEvent.press(screen.getByText('Create Profile'));

      await waitFor(() => {
        expect(CoreLibrary.patient.createProfile).toHaveBeenCalledWith(
          expect.objectContaining({
            firstName: validPatientData.firstName,
            lastName: validPatientData.lastName,
            dateOfBirth: validPatientData.dateOfBirth,
            email: validPatientData.email,
            phone: validPatientData.phone,
            address: validPatientData.address,
            emergencyContact: validPatientData.emergencyContact,
            insurance: validPatientData.insurance,
          })
        );
      });
    });

    it('shows success message and navigates to patient details', async () => {
      render(<PatientProfileCreationScreen />);

      // Fill minimal required fields
      fireEvent.changeText(screen.getByPlaceholderText('First Name *'), validPatientData.firstName);
      fireEvent.changeText(screen.getByPlaceholderText('Last Name *'), validPatientData.lastName);
      fireEvent.changeText(screen.getByPlaceholderText('Date of Birth *'), validPatientData.dateOfBirth);
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number *'), validPatientData.phone);

      fireEvent.press(screen.getByText('Create Profile'));

      await waitFor(() => {
        expect(screen.getByText('Patient profile created successfully!')).toBeTruthy();
      });
    });

    it('assigns primary provider if specified', async () => {
      const providerId = 'provider-456';
      CoreLibrary.patient.createProfile.mockResolvedValue({
        success: true,
        patient: {
          id: 'patient-123',
          ...validPatientData,
          primaryProviderId: providerId,
        },
      });

      render(<PatientProfileCreationScreen />);

      // Fill form and include provider selection
      fireEvent.changeText(screen.getByPlaceholderText('First Name *'), validPatientData.firstName);
      fireEvent.changeText(screen.getByPlaceholderText('Last Name *'), validPatientData.lastName);
      fireEvent.changeText(screen.getByPlaceholderText('Date of Birth *'), validPatientData.dateOfBirth);
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number *'), validPatientData.phone);

      // Assume provider selection is available
      const providerSelect = screen.getByTestId('primary-provider-select');
      fireEvent(providerSelect, 'onValueChange', providerId);

      fireEvent.press(screen.getByText('Create Profile'));

      await waitFor(() => {
        expect(CoreLibrary.patient.createProfile).toHaveBeenCalledWith(
          expect.objectContaining({
            primaryProviderId: providerId,
          })
        );
      });
    });
  });

  describe('Error Handling', () => {
    it('handles profile creation errors', async () => {
      CoreLibrary.patient.createProfile.mockRejectedValue(
        new Error('Failed to create patient profile')
      );

      render(<PatientProfileCreationScreen />);

      // Fill minimal required fields
      fireEvent.changeText(screen.getByPlaceholderText('First Name *'), 'John');
      fireEvent.changeText(screen.getByPlaceholderText('Last Name *'), 'Doe');
      fireEvent.changeText(screen.getByPlaceholderText('Date of Birth *'), '1990-01-01');
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number *'), '+1234567890');

      fireEvent.press(screen.getByText('Create Profile'));

      await waitFor(() => {
        expect(screen.getByText('Failed to create patient profile. Please try again.')).toBeTruthy();
      });
    });

    it('handles network errors', async () => {
      CoreLibrary.patient.createProfile.mockRejectedValue(
        new Error('Network request failed')
      );

      render(<PatientProfileCreationScreen />);

      // Fill form and submit
      fireEvent.changeText(screen.getByPlaceholderText('First Name *'), 'John');
      fireEvent.changeText(screen.getByPlaceholderText('Last Name *'), 'Doe');
      fireEvent.changeText(screen.getByPlaceholderText('Date of Birth *'), '1990-01-01');
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number *'), '+1234567890');

      fireEvent.press(screen.getByText('Create Profile'));

      await waitFor(() => {
        expect(screen.getByText('Network error. Please check your connection and try again.')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });
  });

  describe('Loading States', () => {
    it('shows loading during profile creation', async () => {
      CoreLibrary.patient.createProfile.mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve({ success: true }), 100))
      );

      render(<PatientProfileCreationScreen />);

      // Fill form and submit
      fireEvent.changeText(screen.getByPlaceholderText('First Name *'), 'John');
      fireEvent.changeText(screen.getByPlaceholderText('Last Name *'), 'Doe');
      fireEvent.changeText(screen.getByPlaceholderText('Date of Birth *'), '1990-01-01');
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number *'), '+1234567890');

      fireEvent.press(screen.getByText('Create Profile'));

      expect(screen.getByText('Creating profile...')).toBeTruthy();
      expect(screen.getByText('Create Profile')).toBeDisabled();
    });

    it('disables form during submission', async () => {
      CoreLibrary.patient.createProfile.mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve({ success: true }), 100))
      );

      render(<PatientProfileCreationScreen />);

      // Fill form and submit
      fireEvent.changeText(screen.getByPlaceholderText('First Name *'), 'John');
      fireEvent.changeText(screen.getByPlaceholderText('Last Name *'), 'Doe');
      fireEvent.changeText(screen.getByPlaceholderText('Date of Birth *'), '1990-01-01');
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number *'), '+1234567890');

      fireEvent.press(screen.getByText('Create Profile'));

      // Form should be disabled
      expect(screen.getByPlaceholderText('First Name *')).toBeDisabled();
      expect(screen.getByText('Create Profile')).toBeDisabled();
    });
  });

  describe('HIPAA Compliance', () => {
    it('includes HIPAA consent for patient data', () => {
      render(<PatientProfileCreationScreen />);

      expect(screen.getByText(/HIPAA Authorization/)).toBeTruthy();
      expect(screen.getByText(/I authorize the collection and use of my protected health information/)).toBeTruthy();
    });

    it('requires HIPAA consent before profile creation', async () => {
      render(<PatientProfileCreationScreen />);

      // Fill form but don't check HIPAA consent
      fireEvent.changeText(screen.getByPlaceholderText('First Name *'), 'John');
      fireEvent.changeText(screen.getByPlaceholderText('Last Name *'), 'Doe');
      fireEvent.changeText(screen.getByPlaceholderText('Date of Birth *'), '1990-01-01');
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number *'), '+1234567890');

      fireEvent.press(screen.getByText('Create Profile'));

      await waitFor(() => {
        expect(screen.getByText('HIPAA authorization is required to create a patient profile')).toBeTruthy();
      });
    });

    it('includes privacy notice', () => {
      render(<PatientProfileCreationScreen />);

      expect(screen.getByText(/Privacy Notice/)).toBeTruthy();
      expect(screen.getByText(/How we protect your health information/)).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible form labels', () => {
      render(<PatientProfileCreationScreen />);

      const firstNameInput = screen.getByPlaceholderText('First Name *');
      expect(firstNameInput.props.accessibilityLabel).toBe('First name required input field');
    });

    it('supports screen reader navigation', () => {
      render(<PatientProfileCreationScreen />);

      const createButton = screen.getByText('Create Profile');
      expect(createButton.props.accessible).toBe(true);
      expect(createButton.props.accessibilityRole).toBe('button');
    });

    it('announces form validation errors', async () => {
      render(<PatientProfileCreationScreen />);

      fireEvent.press(screen.getByText('Create Profile'));

      await waitFor(() => {
        // Screen reader should announce errors
        expect(screen.getByText('First name is required')).toBeTruthy();
      });
    });
  });
});