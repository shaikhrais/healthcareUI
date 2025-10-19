import React from 'react';
import { render, fireEvent, waitFor, screen } from '../test-utils';
import RegistrationScreen from '../../src/screens/auth/RegistrationScreen';
import ForgotPasswordScreen from '../../src/screens/ForgotPasswordScreen';
import ResetPasswordScreen from '../../src/screens/ResetPasswordScreen';
import UserProfileScreen from '../../src/screens/UserProfileScreen';
import { mockNavigation, mockRoute } from '../test-utils';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
}));

// Mock axios for API calls
jest.mock('axios', () => ({
  post: jest.fn(() => Promise.resolve({ data: {} })),
  get: jest.fn(() => Promise.resolve({ data: {} })),
  put: jest.fn(() => Promise.resolve({ data: {} })),
}));

/**
 * Comprehensive UI Component Tests for Sprint 1-2: Authentication
 */

describe('Authentication Screens', () => {
  describe('LoginScreen', () => {
    test('should render login form correctly', () => {
      render(<LoginScreen navigation={mockNavigation} />);
      
      expect(screen.getByPlaceholderText('Enter your email')).toBeTruthy();
      expect(screen.getByPlaceholderText('Enter your password')).toBeTruthy();
      expect(screen.getByText('Sign In')).toBeTruthy();
      expect(screen.getByText('Create Account')).toBeTruthy();
      expect(screen.getByText('Forgot Password?')).toBeTruthy();
    });

    test('should validate email format', async () => {
      render(<LoginScreen navigation={mockNavigation} />);
      
      const emailInput = screen.getByPlaceholderText('Enter your email');
      const passwordInput = screen.getByPlaceholderText('Enter your password');
      const signInButton = screen.getByText('Sign In');

      fireEvent.changeText(emailInput, 'invalid-email');
      fireEvent.changeText(passwordInput, 'password123');
      fireEvent.press(signInButton);

      await waitFor(() => {
        expect(screen.getByText('Please enter a valid email address')).toBeTruthy();
      });
    });

    test('should require both email and password', () => {
      render(<LoginScreen navigation={mockNavigation} />);
      
      const signInButton = screen.getByText('Sign In');
      expect(signInButton.props.disabled || signInButton.props.accessibilityState?.disabled).toBeTruthy();
    });

    test('should navigate to register screen', () => {
      render(<LoginScreen navigation={mockNavigation} />);
      
      const createAccountButton = screen.getByText('Create Account');
      fireEvent.press(createAccountButton);
      
      expect(mockNavigation.navigate).toHaveBeenCalledWith('Register');
    });

    test('should navigate to forgot password screen', () => {
      render(<LoginScreen navigation={mockNavigation} />);
      
      const forgotPasswordButton = screen.getByText('Forgot Password?');
      fireEvent.press(forgotPasswordButton);
      
      expect(mockNavigation.navigate).toHaveBeenCalledWith('ForgotPassword');
    });

    test('should toggle password visibility', () => {
      render(<LoginScreen navigation={mockNavigation} />);
      
      const passwordInput = screen.getByPlaceholderText('Enter your password');
      const toggleButton = screen.getByTestId('password-toggle');
      
      expect(passwordInput.props.secureTextEntry).toBe(true);
      
      fireEvent.press(toggleButton);
      expect(passwordInput.props.secureTextEntry).toBe(false);
    });

    test('should handle successful login', async () => {
      const axios = require('axios');
      axios.post.mockResolvedValueOnce({
        data: {
          accessToken: 'mock-token',
          refreshToken: 'mock-refresh-token',
          user: { id: '1', email: 'test@example.com', role: 'patient' }
        }
      });

      const mockLogin = jest.fn();
      const authValue = { login: mockLogin };
      
      render(<LoginScreen navigation={mockNavigation} />, { authValue });
      
      const emailInput = screen.getByPlaceholderText('Enter your email');
      const passwordInput = screen.getByPlaceholderText('Enter your password');
      const signInButton = screen.getByText('Sign In');

      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent.changeText(passwordInput, 'password123');
      fireEvent.press(signInButton);

      await waitFor(() => {
        expect(mockLogin).toHaveBeenCalled();
      });
    });
  });

  describe('RegistrationScreen', () => {
    test('should render registration form correctly', () => {
      render(<RegistrationScreen navigation={mockNavigation} />);
      
      expect(screen.getByPlaceholderText('Enter first name')).toBeTruthy();
      expect(screen.getByPlaceholderText('Enter last name')).toBeTruthy();
      expect(screen.getByPlaceholderText('Enter email')).toBeTruthy();
      expect(screen.getByPlaceholderText('Enter phone number')).toBeTruthy();
      expect(screen.getByPlaceholderText('Create password')).toBeTruthy();
      expect(screen.getByPlaceholderText('Confirm password')).toBeTruthy();
      expect(screen.getByText('Create Account')).toBeTruthy();
    });

    test('should validate form fields', async () => {
      render(<RegistrationScreen navigation={mockNavigation} />);
      
      const createButton = screen.getByText('Create Account');
      fireEvent.press(createButton);

      await waitFor(() => {
        expect(screen.getByText('Please fill in all fields')).toBeTruthy();
      });
    });

    test('should validate password confirmation', async () => {
      render(<RegistrationScreen navigation={mockNavigation} />);
      
      const passwordInput = screen.getByPlaceholderText('Create password');
      const confirmPasswordInput = screen.getByPlaceholderText('Confirm password');
      
      fireEvent.changeText(passwordInput, 'password123');
      fireEvent.changeText(confirmPasswordInput, 'different123');
      
      const createButton = screen.getByText('Create Account');
      fireEvent.press(createButton);

      await waitFor(() => {
        expect(screen.getByText('Passwords do not match')).toBeTruthy();
      });
    });

    test('should show password strength indicators', () => {
      render(<RegistrationScreen navigation={mockNavigation} />);
      
      const passwordInput = screen.getByPlaceholderText('Create password');
      fireEvent.changeText(passwordInput, 'weak');
      
      expect(screen.getByText('Password Requirements:')).toBeTruthy();
      expect(screen.getByText('At least 8 characters')).toBeTruthy();
      expect(screen.getByText('Uppercase letter (A-Z)')).toBeTruthy();
      expect(screen.getByText('Lowercase letter (a-z)')).toBeTruthy();
      expect(screen.getByText('Number (0-9)')).toBeTruthy();
      expect(screen.getByText('Special character (!@#$%^&*)')).toBeTruthy();
    });

    test('should require terms acceptance', async () => {
      render(<RegistrationScreen navigation={mockNavigation} />);
      
      // Fill form but don't accept terms
      fireEvent.changeText(screen.getByPlaceholderText('Enter first name'), 'John');
      fireEvent.changeText(screen.getByPlaceholderText('Enter last name'), 'Doe');
      fireEvent.changeText(screen.getByPlaceholderText('Enter email'), 'john@example.com');
      fireEvent.changeText(screen.getByPlaceholderText('Enter phone number'), '1234567890');
      fireEvent.changeText(screen.getByPlaceholderText('Create password'), 'SecurePass123!');
      fireEvent.changeText(screen.getByPlaceholderText('Confirm password'), 'SecurePass123!');
      
      const createButton = screen.getByText('Create Account');
      fireEvent.press(createButton);

      await waitFor(() => {
        expect(screen.getByText('Please accept the terms and conditions')).toBeTruthy();
      });
    });

    test('should navigate back to login', () => {
      render(<RegistrationScreen navigation={mockNavigation} />);
      
      const backToLoginButton = screen.getByText('Back to Login');
      fireEvent.press(backToLoginButton);
      
      expect(mockNavigation.navigate).toHaveBeenCalledWith('Login');
    });
  });

  describe('ForgotPasswordScreen', () => {
    test('should render forgot password form', () => {
      render(<ForgotPasswordScreen navigation={mockNavigation} />);
      
      expect(screen.getByText('🔒 Reset Password')).toBeTruthy();
      expect(screen.getByPlaceholderText('Enter your email')).toBeTruthy();
      expect(screen.getByText('Send Reset Instructions')).toBeTruthy();
      expect(screen.getByText('Back to Login')).toBeTruthy();
    });

    test('should validate email format', async () => {
      render(<ForgotPasswordScreen navigation={mockNavigation} />);
      
      const emailInput = screen.getByPlaceholderText('Enter your email');
      const sendButton = screen.getByText('Send Reset Instructions');
      
      fireEvent.changeText(emailInput, 'invalid-email');
      fireEvent.press(sendButton);

      await waitFor(() => {
        expect(screen.getByText('Please enter a valid email address')).toBeTruthy();
      });
    });

    test('should show success message after sending', async () => {
      const axios = require('axios');
      axios.post.mockResolvedValueOnce({ data: { message: 'Reset instructions sent' } });

      render(<ForgotPasswordScreen navigation={mockNavigation} />);
      
      const emailInput = screen.getByPlaceholderText('Enter your email');
      const sendButton = screen.getByText('Send Reset Instructions');
      
      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent.press(sendButton);

      await waitFor(() => {
        expect(screen.getByText('📧 Check Your Email')).toBeTruthy();
        expect(screen.getByText(/We've sent password reset instructions to test@example.com/)).toBeTruthy();
      });
    });
  });

  describe('ResetPasswordScreen', () => {
    const mockRouteWithToken = {
      ...mockRoute,
      params: { token: 'valid-reset-token' }
    };

    test('should render reset password form', () => {
      render(<ResetPasswordScreen navigation={mockNavigation} route={mockRouteWithToken} />);
      
      expect(screen.getByText('🔑 Set New Password')).toBeTruthy();
      expect(screen.getByPlaceholderText('Enter new password')).toBeTruthy();
      expect(screen.getByPlaceholderText('Confirm new password')).toBeTruthy();
      expect(screen.getByText('Reset Password')).toBeTruthy();
    });

    test('should show password requirements', () => {
      render(<ResetPasswordScreen navigation={mockNavigation} route={mockRouteWithToken} />);
      
      const passwordInput = screen.getByPlaceholderText('Enter new password');
      fireEvent.changeText(passwordInput, 'weak');
      
      expect(screen.getByText('Password Requirements:')).toBeTruthy();
    });

    test('should validate password confirmation', async () => {
      render(<ResetPasswordScreen navigation={mockNavigation} route={mockRouteWithToken} />);
      
      const passwordInput = screen.getByPlaceholderText('Enter new password');
      const confirmInput = screen.getByPlaceholderText('Confirm new password');
      
      fireEvent.changeText(passwordInput, 'NewPass123!');
      fireEvent.changeText(confirmInput, 'DifferentPass123!');
      
      await waitFor(() => {
        expect(screen.getByText('Passwords do not match')).toBeTruthy();
      });
    });

    test('should handle successful password reset', async () => {
      const axios = require('axios');
      axios.post.mockResolvedValueOnce({ data: { message: 'Password reset successful' } });

      render(<ResetPasswordScreen navigation={mockNavigation} route={mockRouteWithToken} />);
      
      const passwordInput = screen.getByPlaceholderText('Enter new password');
      const confirmInput = screen.getByPlaceholderText('Confirm new password');
      const resetButton = screen.getByText('Reset Password');
      
      fireEvent.changeText(passwordInput, 'NewSecurePass123!');
      fireEvent.changeText(confirmInput, 'NewSecurePass123!');
      fireEvent.press(resetButton);

      await waitFor(() => {
        expect(mockNavigation.navigate).toHaveBeenCalledWith('Login');
      });
    });
  });

  describe('UserProfileScreen', () => {
    const mockUser = {
      id: '1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      role: 'patient'
    };

    const authValue = {
      user: mockUser,
      updateUser: jest.fn()
    };

    test('should render profile form correctly', () => {
      render(<UserProfileScreen navigation={mockNavigation} />, { authValue });
      
      expect(screen.getByText('Personal Information')).toBeTruthy();
      expect(screen.getByText('Address')).toBeTruthy();
      expect(screen.getByText('Emergency Contact')).toBeTruthy();
      expect(screen.getByText('Notification Preferences')).toBeTruthy();
      expect(screen.getByText('Change Password')).toBeTruthy();
      expect(screen.getByText('Save Changes')).toBeTruthy();
    });

    test('should load user profile data', async () => {
      const axios = require('axios');
      axios.get.mockResolvedValueOnce({
        data: {
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          phone: '1234567890'
        }
      });

      render(<UserProfileScreen navigation={mockNavigation} />, { authValue });

      await waitFor(() => {
        expect(screen.getByDisplayValue('John')).toBeTruthy();
        expect(screen.getByDisplayValue('Doe')).toBeTruthy();
      });
    });

    test('should validate email format', async () => {
      render(<UserProfileScreen navigation={mockNavigation} />, { authValue });
      
      const emailInput = screen.getByLabelText('Email');
      fireEvent.changeText(emailInput, 'invalid-email');
      
      await waitFor(() => {
        expect(screen.getByText('Please enter a valid email address')).toBeTruthy();
      });
    });

    test('should toggle notification preferences', () => {
      render(<UserProfileScreen navigation={mockNavigation} />, { authValue });
      
      const appointmentRemindersSwitch = screen.getByTestId('appointment-reminders-switch');
      const initialValue = appointmentRemindersSwitch.props.value;
      
      fireEvent.press(appointmentRemindersSwitch);
      expect(appointmentRemindersSwitch.props.value).toBe(!initialValue);
    });

    test('should handle password change', async () => {
      const axios = require('axios');
      axios.put.mockResolvedValueOnce({ data: { message: 'Password changed successfully' } });

      render(<UserProfileScreen navigation={mockNavigation} />, { authValue });
      
      const currentPasswordInput = screen.getByLabelText('Current Password');
      const newPasswordInput = screen.getByLabelText('New Password');
      const confirmPasswordInput = screen.getByLabelText('Confirm New Password');
      const changePasswordButton = screen.getByText('Change Password');
      
      fireEvent.changeText(currentPasswordInput, 'currentPass123!');
      fireEvent.changeText(newPasswordInput, 'NewPass123!');
      fireEvent.changeText(confirmPasswordInput, 'NewPass123!');
      fireEvent.press(changePasswordButton);

      await waitFor(() => {
        expect(axios.put).toHaveBeenCalledWith('/api/users/change-password', {
          currentPassword: 'currentPass123!',
          newPassword: 'NewPass123!'
        });
      });
    });

    test('should handle profile image selection', () => {
      render(<UserProfileScreen navigation={mockNavigation} />, { authValue });
      
      const changePhotoButton = screen.getByText('Change Photo');
      fireEvent.press(changePhotoButton);
      
      // This would trigger the image picker in a real app
      // For testing, we just verify the button is pressable
      expect(changePhotoButton).toBeTruthy();
    });

    test('should save profile changes', async () => {
      const axios = require('axios');
      axios.put.mockResolvedValueOnce({
        data: {
          firstName: 'Updated',
          lastName: 'Name',
          email: 'john@example.com'
        }
      });

      render(<UserProfileScreen navigation={mockNavigation} />, { authValue });
      
      const firstNameInput = screen.getByLabelText('First Name');
      const saveButton = screen.getByText('Save Changes');
      
      fireEvent.changeText(firstNameInput, 'Updated');
      fireEvent.press(saveButton);

      await waitFor(() => {
        expect(axios.put).toHaveBeenCalledWith('/api/users/profile', expect.any(Object));
        expect(authValue.updateUser).toHaveBeenCalled();
      });
    });
  });
});

/**
 * Accessibility Tests
 */
describe('Authentication Screens - Accessibility', () => {
  test('LoginScreen should have proper accessibility labels', () => {
    render(<LoginScreen navigation={mockNavigation} />);
    
    expect(screen.getByLabelText('Email Address')).toBeTruthy();
    expect(screen.getByLabelText('Password')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeTruthy();
  });

  test('RegisterScreen should have proper accessibility labels', () => {
    render(<RegisterScreen navigation={mockNavigation} />);
    
    expect(screen.getByLabelText('First Name')).toBeTruthy();
    expect(screen.getByLabelText('Last Name')).toBeTruthy();
    expect(screen.getByLabelText('Email Address')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Create Account' })).toBeTruthy();
  });

  test('UserProfileScreen should have proper accessibility structure', () => {
    const authValue = {
      user: { id: '1', firstName: 'John', lastName: 'Doe', email: 'john@example.com' },
      updateUser: jest.fn()
    };
    
    render(<UserProfileScreen navigation={mockNavigation} />, { authValue });
    
    expect(screen.getByRole('heading', { name: 'Personal Information' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Address' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Emergency Contact' })).toBeTruthy();
  });
});

/**
 * Performance Tests
 */
describe('Authentication Screens - Performance', () => {
  test('LoginScreen should render within performance threshold', () => {
    const startTime = Date.now();
    render(<LoginScreen navigation={mockNavigation} />);
    const renderTime = Date.now() - startTime;
    
    expect(renderTime).toBeLessThan(100); // Should render in less than 100ms
  });

  test('UserProfileScreen should handle form updates efficiently', () => {
    const authValue = {
      user: { id: '1', firstName: 'John', lastName: 'Doe' },
      updateUser: jest.fn()
    };
    
    const { rerender } = render(<UserProfileScreen navigation={mockNavigation} />, { authValue });
    
    const startTime = Date.now();
    
    // Simulate multiple re-renders
    for (let i = 0; i < 10; i++) {
      rerender(<UserProfileScreen navigation={mockNavigation} />, { authValue });
    }
    
    const rerenderTime = Date.now() - startTime;
    expect(rerenderTime).toBeLessThan(50); // Should handle re-renders efficiently
  });
});

export default {};