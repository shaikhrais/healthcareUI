import React from 'react';
import { render, fireEvent, waitFor, screen } from '../test-utils';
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

describe('Authentication Screens', () => {
  describe('ForgotPasswordScreen', () => {
    test('should render forgot password form', () => {
      render(<ForgotPasswordScreen navigation={mockNavigation} />);

      expect(screen.getByText('🔒 Reset Password')).toBeTruthy();
      expect(screen.getByPlaceholderText('Enter your email')).toBeTruthy();
      expect(screen.getByText('Send Reset Instructions')).toBeTruthy();
      expect(screen.getByText('Back to Login')).toBeTruthy();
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
  });

  describe('UserProfileScreen', () => {
    test('should render profile form correctly', () => {
      render(<UserProfileScreen navigation={mockNavigation} />);

      expect(screen.getByText('Personal Information')).toBeTruthy();
      expect(screen.getByText('Address')).toBeTruthy();
      expect(screen.getByText('Emergency Contact')).toBeTruthy();
      expect(screen.getByText('Notification Preferences')).toBeTruthy();
      expect(screen.getByText('Change Password')).toBeTruthy();
      expect(screen.getByText('Save Changes')).toBeTruthy();
    });
  });
});