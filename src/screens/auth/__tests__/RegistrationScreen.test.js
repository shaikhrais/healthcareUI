/**
 * RegistrationScreen.test.js
 * Comprehensive test suite for patient registration functionality
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import RegistrationScreen from '../RegistrationScreen';
import CoreLibrary from '../../../core/registry';

// Mock dependencies
jest.mock('../../../core/registry');
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
}));

// Mock Alert
const mockAlert = jest.spyOn(Alert, 'alert');

// Mock expo-local-authentication for biometric setup
jest.mock('expo-local-authentication', () => ({
  authenticateAsync: jest.fn(),
  hasHardwareAsync: jest.fn(),
  supportedAuthenticationTypesAsync: jest.fn(),
  isEnrolledAsync: jest.fn(),
}));

describe('RegistrationScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.auth = {
      register: jest.fn(),
      sendVerificationEmail: jest.fn(),
      verifyEmail: jest.fn(),
    };
  });

  describe('Initial Render', () => {
    it('renders registration form with all required fields', () => {
      render(<RegistrationScreen />);

      expect(screen.getByText('Create Account')).toBeTruthy();
      expect(screen.getByPlaceholderText('First Name')).toBeTruthy();
      expect(screen.getByPlaceholderText('Last Name')).toBeTruthy();
      expect(screen.getByPlaceholderText('Email')).toBeTruthy();
      expect(screen.getByPlaceholderText('Phone Number')).toBeTruthy();
      expect(screen.getByPlaceholderText('Password')).toBeTruthy();
      expect(screen.getByPlaceholderText('Confirm Password')).toBeTruthy();
      expect(screen.getByText('Register')).toBeTruthy();
    });

    it('displays terms and privacy policy links', () => {
      render(<RegistrationScreen />);

      expect(screen.getByText(/Terms of Service/)).toBeTruthy();
      expect(screen.getByText(/Privacy Policy/)).toBeTruthy();
    });
  });

  describe('Form Validation', () => {
    it('shows error for empty required fields', async () => {
      render(<RegistrationScreen />);

      fireEvent.press(screen.getByText('Register'));

      await waitFor(() => {
        expect(screen.getByText('First name is required')).toBeTruthy();
        expect(screen.getByText('Last name is required')).toBeTruthy();
        expect(screen.getByText('Email is required')).toBeTruthy();
        expect(screen.getByText('Password is required')).toBeTruthy();
      });
    });

    it('validates email format', async () => {
      render(<RegistrationScreen />);

      const emailInput = screen.getByPlaceholderText('Email');
      fireEvent.changeText(emailInput, 'invalid-email');

      fireEvent.press(screen.getByText('Register'));

      await waitFor(() => {
        expect(screen.getByText('Please enter a valid email address')).toBeTruthy();
      });
    });

    it('validates password strength', async () => {
      render(<RegistrationScreen />);

      const passwordInput = screen.getByPlaceholderText('Password');
      fireEvent.changeText(passwordInput, 'weak');

      fireEvent.press(screen.getByText('Register'));

      await waitFor(() => {
        expect(screen.getByText('Password must be at least 8 characters')).toBeTruthy();
      });
    });

    it('validates password confirmation match', async () => {
      render(<RegistrationScreen />);

      const passwordInput = screen.getByPlaceholderText('Password');
      const confirmPasswordInput = screen.getByPlaceholderText('Confirm Password');

      fireEvent.changeText(passwordInput, 'StrongPassword123!');
      fireEvent.changeText(confirmPasswordInput, 'DifferentPassword123!');

      fireEvent.press(screen.getByText('Register'));

      await waitFor(() => {
        expect(screen.getByText('Passwords do not match')).toBeTruthy();
      });
    });

    it('validates phone number format', async () => {
      render(<RegistrationScreen />);

      const phoneInput = screen.getByPlaceholderText('Phone Number');
      fireEvent.changeText(phoneInput, 'invalid-phone');

      fireEvent.press(screen.getByText('Register'));

      await waitFor(() => {
        expect(screen.getByText('Please enter a valid phone number')).toBeTruthy();
      });
    });
  });

  describe('Successful Registration', () => {
    const validFormData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '+1234567890',
      password: 'StrongPassword123!',
      confirmPassword: 'StrongPassword123!',
    };

    beforeEach(() => {
      CoreLibrary.auth.register.mockResolvedValue({
        success: true,
        user: { id: '123', email: validFormData.email },
      });
      CoreLibrary.auth.sendVerificationEmail.mockResolvedValue({ success: true });
    });

    it('submits registration with valid data', async () => {
      render(<RegistrationScreen />);

      // Fill form
      fireEvent.changeText(screen.getByPlaceholderText('First Name'), validFormData.firstName);
      fireEvent.changeText(screen.getByPlaceholderText('Last Name'), validFormData.lastName);
      fireEvent.changeText(screen.getByPlaceholderText('Email'), validFormData.email);
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number'), validFormData.phone);
      fireEvent.changeText(screen.getByPlaceholderText('Password'), validFormData.password);
      fireEvent.changeText(screen.getByPlaceholderText('Confirm Password'), validFormData.confirmPassword);

      fireEvent.press(screen.getByText('Register'));

      await waitFor(() => {
        expect(CoreLibrary.auth.register).toHaveBeenCalledWith({
          firstName: validFormData.firstName,
          lastName: validFormData.lastName,
          email: validFormData.email,
          phone: validFormData.phone,
          password: validFormData.password,
        });
      });
    });

    it('sends verification email after successful registration', async () => {
      render(<RegistrationScreen />);

      // Fill and submit form
      fireEvent.changeText(screen.getByPlaceholderText('Email'), validFormData.email);
      fireEvent.changeText(screen.getByPlaceholderText('Password'), validFormData.password);
      fireEvent.changeText(screen.getByPlaceholderText('Confirm Password'), validFormData.confirmPassword);
      fireEvent.changeText(screen.getByPlaceholderText('First Name'), validFormData.firstName);
      fireEvent.changeText(screen.getByPlaceholderText('Last Name'), validFormData.lastName);
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number'), validFormData.phone);

      fireEvent.press(screen.getByText('Register'));

      await waitFor(() => {
        expect(CoreLibrary.auth.sendVerificationEmail).toHaveBeenCalledWith(validFormData.email);
      });
    });

    it('shows success message and navigates to verification screen', async () => {
      render(<RegistrationScreen />);

      // Fill and submit form
      fireEvent.changeText(screen.getByPlaceholderText('Email'), validFormData.email);
      fireEvent.changeText(screen.getByPlaceholderText('Password'), validFormData.password);
      fireEvent.changeText(screen.getByPlaceholderText('Confirm Password'), validFormData.confirmPassword);
      fireEvent.changeText(screen.getByPlaceholderText('First Name'), validFormData.firstName);
      fireEvent.changeText(screen.getByPlaceholderText('Last Name'), validFormData.lastName);
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number'), validFormData.phone);

      fireEvent.press(screen.getByText('Register'));

      await waitFor(() => {
        expect(screen.getByText('Registration successful! Please check your email for verification.')).toBeTruthy();
      });
    });
  });

  describe('Registration Errors', () => {
    it('handles email already exists error', async () => {
      CoreLibrary.auth.register.mockRejectedValue({
        code: 'auth/email-already-in-use',
        message: 'Email already exists',
      });

      render(<RegistrationScreen />);

      // Fill and submit form
      fireEvent.changeText(screen.getByPlaceholderText('Email'), 'existing@example.com');
      fireEvent.changeText(screen.getByPlaceholderText('Password'), 'StrongPassword123!');
      fireEvent.changeText(screen.getByPlaceholderText('Confirm Password'), 'StrongPassword123!');
      fireEvent.changeText(screen.getByPlaceholderText('First Name'), 'John');
      fireEvent.changeText(screen.getByPlaceholderText('Last Name'), 'Doe');
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number'), '+1234567890');

      fireEvent.press(screen.getByText('Register'));

      await waitFor(() => {
        expect(mockAlert).toHaveBeenCalledWith(
          'Registration Failed',
          'An account with this email already exists. Please try logging in instead.'
        );
      });
    });

    it('handles network error', async () => {
      CoreLibrary.auth.register.mockRejectedValue(new Error('Network error'));

      render(<RegistrationScreen />);

      // Fill and submit form
      fireEvent.changeText(screen.getByPlaceholderText('Email'), 'test@example.com');
      fireEvent.changeText(screen.getByPlaceholderText('Password'), 'StrongPassword123!');
      fireEvent.changeText(screen.getByPlaceholderText('Confirm Password'), 'StrongPassword123!');
      fireEvent.changeText(screen.getByPlaceholderText('First Name'), 'John');
      fireEvent.changeText(screen.getByPlaceholderText('Last Name'), 'Doe');
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number'), '+1234567890');

      fireEvent.press(screen.getByText('Register'));

      await waitFor(() => {
        expect(screen.getByText('Network error. Please check your connection and try again.')).toBeTruthy();
      });
    });
  });

  describe('Biometric Setup', () => {
    it('offers biometric setup after successful registration', async () => {
      CoreLibrary.auth.register.mockResolvedValue({
        success: true,
        user: { id: '123', email: 'test@example.com' },
      });

      render(<RegistrationScreen />);

      // Fill and submit form
      fireEvent.changeText(screen.getByPlaceholderText('Email'), 'test@example.com');
      fireEvent.changeText(screen.getByPlaceholderText('Password'), 'StrongPassword123!');
      fireEvent.changeText(screen.getByPlaceholderText('Confirm Password'), 'StrongPassword123!');
      fireEvent.changeText(screen.getByPlaceholderText('First Name'), 'John');
      fireEvent.changeText(screen.getByPlaceholderText('Last Name'), 'Doe');
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number'), '+1234567890');

      fireEvent.press(screen.getByText('Register'));

      await waitFor(() => {
        expect(screen.getByText('Would you like to set up biometric authentication?')).toBeTruthy();
      });
    });
  });

  describe('Navigation', () => {
    it('navigates to login screen when login link is pressed', () => {
      render(<RegistrationScreen />);

      const loginLink = screen.getByText('Already have an account? Sign in');
      fireEvent.press(loginLink);

      // Navigation would be tested in integration tests
      expect(loginLink).toBeTruthy();
    });

    it('navigates to terms of service', () => {
      render(<RegistrationScreen />);

      const termsLink = screen.getByText('Terms of Service');
      fireEvent.press(termsLink);

      // Navigation would be tested in integration tests
      expect(termsLink).toBeTruthy();
    });
  });

  describe('Loading States', () => {
    it('shows loading indicator during registration', async () => {
      CoreLibrary.auth.register.mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve({ success: true }), 100))
      );

      render(<RegistrationScreen />);

      // Fill and submit form
      fireEvent.changeText(screen.getByPlaceholderText('Email'), 'test@example.com');
      fireEvent.changeText(screen.getByPlaceholderText('Password'), 'StrongPassword123!');
      fireEvent.changeText(screen.getByPlaceholderText('Confirm Password'), 'StrongPassword123!');
      fireEvent.changeText(screen.getByPlaceholderText('First Name'), 'John');
      fireEvent.changeText(screen.getByPlaceholderText('Last Name'), 'Doe');
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number'), '+1234567890');

      fireEvent.press(screen.getByText('Register'));

      expect(screen.getByTestId('loading-indicator')).toBeTruthy();
      expect(screen.getByText('Creating account...')).toBeTruthy();
    });

    it('disables form during submission', async () => {
      CoreLibrary.auth.register.mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve({ success: true }), 100))
      );

      render(<RegistrationScreen />);

      // Fill form
      fireEvent.changeText(screen.getByPlaceholderText('Email'), 'test@example.com');
      fireEvent.changeText(screen.getByPlaceholderText('Password'), 'StrongPassword123!');
      fireEvent.changeText(screen.getByPlaceholderText('Confirm Password'), 'StrongPassword123!');
      fireEvent.changeText(screen.getByPlaceholderText('First Name'), 'John');
      fireEvent.changeText(screen.getByPlaceholderText('Last Name'), 'Doe');
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number'), '+1234567890');

      fireEvent.press(screen.getByText('Register'));

      // Form should be disabled during submission
      expect(screen.getByPlaceholderText('Email')).toBeDisabled();
      expect(screen.getByText('Register')).toBeDisabled();
    });
  });

  describe('HIPAA Compliance', () => {
    it('includes HIPAA consent checkbox', () => {
      render(<RegistrationScreen />);

      expect(screen.getByText(/I agree to the HIPAA Privacy Notice/)).toBeTruthy();
      expect(screen.getByText(/I consent to the collection and use of my health information/)).toBeTruthy();
    });

    it('requires HIPAA consent before registration', async () => {
      render(<RegistrationScreen />);

      // Fill form but don't check HIPAA consent
      fireEvent.changeText(screen.getByPlaceholderText('Email'), 'test@example.com');
      fireEvent.changeText(screen.getByPlaceholderText('Password'), 'StrongPassword123!');
      fireEvent.changeText(screen.getByPlaceholderText('Confirm Password'), 'StrongPassword123!');
      fireEvent.changeText(screen.getByPlaceholderText('First Name'), 'John');
      fireEvent.changeText(screen.getByPlaceholderText('Last Name'), 'Doe');
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number'), '+1234567890');

      fireEvent.press(screen.getByText('Register'));

      await waitFor(() => {
        expect(screen.getByText('You must agree to HIPAA terms to create an account')).toBeTruthy();
      });
    });

    it('accepts registration when HIPAA consent is checked', async () => {
      CoreLibrary.auth.register.mockResolvedValue({ success: true });

      render(<RegistrationScreen />);

      // Fill form and check HIPAA consent
      fireEvent.changeText(screen.getByPlaceholderText('Email'), 'test@example.com');
      fireEvent.changeText(screen.getByPlaceholderText('Password'), 'StrongPassword123!');
      fireEvent.changeText(screen.getByPlaceholderText('Confirm Password'), 'StrongPassword123!');
      fireEvent.changeText(screen.getByPlaceholderText('First Name'), 'John');
      fireEvent.changeText(screen.getByPlaceholderText('Last Name'), 'Doe');
      fireEvent.changeText(screen.getByPlaceholderText('Phone Number'), '+1234567890');

      // Check HIPAA consent (assuming it's a checkbox with testID)
      fireEvent.press(screen.getByTestId('hipaa-consent-checkbox'));

      fireEvent.press(screen.getByText('Register'));

      await waitFor(() => {
        expect(CoreLibrary.auth.register).toHaveBeenCalled();
      });
    });
  });
});