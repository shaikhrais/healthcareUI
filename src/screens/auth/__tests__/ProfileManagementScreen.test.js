/**
 * ProfileManagementScreen.test.js
 * Comprehensive test suite for profile management functionality
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import ProfileManagementScreen from '../ProfileManagementScreen';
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

// Mock expo-image-picker for profile photo
jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
}));

// Mock expo-secure-store for sensitive data
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

describe('ProfileManagementScreen', () => {
  const mockUser = {
    id: '123',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '+1234567890',
    dateOfBirth: '1990-01-01',
    address: {
      street: '123 Main St',
      city: 'Anytown',
      state: 'CA',
      zipCode: '12345',
    },
    emergencyContact: {
      name: 'Jane Doe',
      relationship: 'Spouse',
      phone: '+1234567891',
    },
    profilePhoto: 'https://example.com/photo.jpg',
    preferences: {
      language: 'en',
      notifications: true,
      marketingEmails: false,
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.auth = {
      getCurrentUser: jest.fn().mockResolvedValue(mockUser),
      updateProfile: jest.fn(),
      updatePassword: jest.fn(),
      uploadProfilePhoto: jest.fn(),
      deleteAccount: jest.fn(),
    };
    CoreLibrary.user = {
      updatePreferences: jest.fn(),
    };
  });

  describe('Initial Render and Data Loading', () => {
    it('renders profile management interface', () => {
      render(<ProfileManagementScreen />);

      expect(screen.getByText('Profile Management')).toBeTruthy();
      expect(screen.getByText('Loading profile...')).toBeTruthy();
    });

    it('loads and displays user profile data', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        expect(screen.getByDisplayValue('John')).toBeTruthy();
        expect(screen.getByDisplayValue('Doe')).toBeTruthy();
        expect(screen.getByDisplayValue('john.doe@example.com')).toBeTruthy();
        expect(screen.getByDisplayValue('+1234567890')).toBeTruthy();
      });
    });

    it('displays profile photo', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        const profilePhoto = screen.getByTestId('profile-photo');
        expect(profilePhoto.props.source.uri).toBe('https://example.com/photo.jpg');
      });
    });

    it('shows profile sections', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        expect(screen.getByText('Personal Information')).toBeTruthy();
        expect(screen.getByText('Contact Information')).toBeTruthy();
        expect(screen.getByText('Emergency Contact')).toBeTruthy();
        expect(screen.getByText('Preferences')).toBeTruthy();
        expect(screen.getByText('Security')).toBeTruthy();
      });
    });
  });

  describe('Personal Information Editing', () => {
    it('allows editing first and last name', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        const firstNameInput = screen.getByDisplayValue('John');
        const lastNameInput = screen.getByDisplayValue('Doe');

        fireEvent.changeText(firstNameInput, 'Jane');
        fireEvent.changeText(lastNameInput, 'Smith');

        expect(firstNameInput.props.value).toBe('Jane');
        expect(lastNameInput.props.value).toBe('Smith');
      });
    });

    it('validates date of birth format', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        const dobInput = screen.getByPlaceholderText('Date of Birth (YYYY-MM-DD)');
        fireEvent.changeText(dobInput, 'invalid-date');

        // Trigger validation by pressing save
        fireEvent.press(screen.getByText('Save Changes'));

        expect(screen.getByText('Please enter a valid date in YYYY-MM-DD format')).toBeTruthy();
      });
    });

    it('saves personal information changes', async () => {
      CoreLibrary.auth.updateProfile.mockResolvedValue({ success: true });

      render(<ProfileManagementScreen />);

      await waitFor(() => {
        const firstNameInput = screen.getByDisplayValue('John');
        fireEvent.changeText(firstNameInput, 'Jane');

        fireEvent.press(screen.getByText('Save Changes'));
      });

      await waitFor(() => {
        expect(CoreLibrary.auth.updateProfile).toHaveBeenCalledWith({
          firstName: 'Jane',
          lastName: 'Doe',
          dateOfBirth: '1990-01-01',
        });
        expect(screen.getByText('Profile updated successfully')).toBeTruthy();
      });
    });
  });

  describe('Contact Information Management', () => {
    it('displays and allows editing contact information', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        expect(screen.getByDisplayValue('+1234567890')).toBeTruthy();
        expect(screen.getByDisplayValue('123 Main St')).toBeTruthy();
        expect(screen.getByDisplayValue('Anytown')).toBeTruthy();
      });
    });

    it('validates phone number format', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        const phoneInput = screen.getByDisplayValue('+1234567890');
        fireEvent.changeText(phoneInput, 'invalid-phone');

        fireEvent.press(screen.getByText('Save Changes'));

        expect(screen.getByText('Please enter a valid phone number')).toBeTruthy();
      });
    });

    it('validates email format', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        const emailInput = screen.getByDisplayValue('john.doe@example.com');
        fireEvent.changeText(emailInput, 'invalid-email');

        fireEvent.press(screen.getByText('Save Changes'));

        expect(screen.getByText('Please enter a valid email address')).toBeTruthy();
      });
    });
  });

  describe('Emergency Contact Management', () => {
    it('displays emergency contact information', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        expect(screen.getByDisplayValue('Jane Doe')).toBeTruthy();
        expect(screen.getByDisplayValue('Spouse')).toBeTruthy();
        expect(screen.getByDisplayValue('+1234567891')).toBeTruthy();
      });
    });

    it('allows editing emergency contact', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        const contactNameInput = screen.getByDisplayValue('Jane Doe');
        fireEvent.changeText(contactNameInput, 'John Smith');

        fireEvent.press(screen.getByText('Save Changes'));
      });

      await waitFor(() => {
        expect(CoreLibrary.auth.updateProfile).toHaveBeenCalledWith(
          expect.objectContaining({
            emergencyContact: expect.objectContaining({
              name: 'John Smith',
            }),
          })
        );
      });
    });
  });

  describe('Profile Photo Management', () => {
    it('allows changing profile photo from gallery', async () => {
      const { requestMediaLibraryPermissionsAsync, launchImageLibraryAsync } = require('expo-image-picker');

      requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: true });
      launchImageLibraryAsync.mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'new-photo.jpg' }],
      });
      CoreLibrary.auth.uploadProfilePhoto.mockResolvedValue({
        success: true,
        photoUrl: 'https://example.com/new-photo.jpg',
      });

      render(<ProfileManagementScreen />);

      await waitFor(() => {
        const changePhotoButton = screen.getByText('Change Photo');
        fireEvent.press(changePhotoButton);
      });

      await waitFor(() => {
        const galleryOption = screen.getByText('Choose from Gallery');
        fireEvent.press(galleryOption);
      });

      await waitFor(() => {
        expect(CoreLibrary.auth.uploadProfilePhoto).toHaveBeenCalledWith('new-photo.jpg');
        expect(screen.getByText('Profile photo updated successfully')).toBeTruthy();
      });
    });

    it('allows taking new photo with camera', async () => {
      const { launchCameraAsync } = require('expo-image-picker');

      launchCameraAsync.mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'camera-photo.jpg' }],
      });
      CoreLibrary.auth.uploadProfilePhoto.mockResolvedValue({
        success: true,
        photoUrl: 'https://example.com/camera-photo.jpg',
      });

      render(<ProfileManagementScreen />);

      await waitFor(() => {
        const changePhotoButton = screen.getByText('Change Photo');
        fireEvent.press(changePhotoButton);
      });

      await waitFor(() => {
        const cameraOption = screen.getByText('Take Photo');
        fireEvent.press(cameraOption);
      });

      await waitFor(() => {
        expect(CoreLibrary.auth.uploadProfilePhoto).toHaveBeenCalledWith('camera-photo.jpg');
      });
    });

    it('handles photo upload errors', async () => {
      const { launchImageLibraryAsync } = require('expo-image-picker');

      launchImageLibraryAsync.mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'photo.jpg' }],
      });
      CoreLibrary.auth.uploadProfilePhoto.mockRejectedValue(new Error('Upload failed'));

      render(<ProfileManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Change Photo'));
      });

      await waitFor(() => {
        fireEvent.press(screen.getByText('Choose from Gallery'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to upload profile photo. Please try again.')).toBeTruthy();
      });
    });
  });

  describe('Preferences Management', () => {
    it('displays user preferences', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        expect(screen.getByText('Language')).toBeTruthy();
        expect(screen.getByText('Notifications')).toBeTruthy();
        expect(screen.getByText('Marketing Emails')).toBeTruthy();
      });
    });

    it('allows changing language preference', async () => {
      CoreLibrary.user.updatePreferences.mockResolvedValue({ success: true });

      render(<ProfileManagementScreen />);

      await waitFor(() => {
        const languagePicker = screen.getByTestId('language-picker');
        fireEvent(languagePicker, 'onValueChange', 'es');

        fireEvent.press(screen.getByText('Save Preferences'));
      });

      await waitFor(() => {
        expect(CoreLibrary.user.updatePreferences).toHaveBeenCalledWith({
          language: 'es',
          notifications: true,
          marketingEmails: false,
        });
      });
    });

    it('toggles notification preferences', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        const notificationsToggle = screen.getByTestId('notifications-toggle');
        fireEvent(notificationsToggle, 'onValueChange', false);

        expect(notificationsToggle.props.value).toBe(false);
      });
    });
  });

  describe('Security Settings', () => {
    it('allows changing password', async () => {
      CoreLibrary.auth.updatePassword.mockResolvedValue({ success: true });

      render(<ProfileManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Change Password'));
      });

      await waitFor(() => {
        const currentPasswordInput = screen.getByPlaceholderText('Current Password');
        const newPasswordInput = screen.getByPlaceholderText('New Password');
        const confirmPasswordInput = screen.getByPlaceholderText('Confirm New Password');

        fireEvent.changeText(currentPasswordInput, 'oldpassword');
        fireEvent.changeText(newPasswordInput, 'NewPassword123!');
        fireEvent.changeText(confirmPasswordInput, 'NewPassword123!');

        fireEvent.press(screen.getByText('Update Password'));
      });

      await waitFor(() => {
        expect(CoreLibrary.auth.updatePassword).toHaveBeenCalledWith('oldpassword', 'NewPassword123!');
        expect(screen.getByText('Password updated successfully')).toBeTruthy();
      });
    });

    it('validates password strength', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Change Password'));
      });

      await waitFor(() => {
        const newPasswordInput = screen.getByPlaceholderText('New Password');
        fireEvent.changeText(newPasswordInput, 'weak');

        fireEvent.press(screen.getByText('Update Password'));

        expect(screen.getByText('Password must be at least 8 characters and contain uppercase, lowercase, and numbers')).toBeTruthy();
      });
    });

    it('validates password confirmation', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Change Password'));
      });

      await waitFor(() => {
        const newPasswordInput = screen.getByPlaceholderText('New Password');
        const confirmPasswordInput = screen.getByPlaceholderText('Confirm New Password');

        fireEvent.changeText(newPasswordInput, 'NewPassword123!');
        fireEvent.changeText(confirmPasswordInput, 'DifferentPassword123!');

        fireEvent.press(screen.getByText('Update Password'));

        expect(screen.getByText('Passwords do not match')).toBeTruthy();
      });
    });
  });

  describe('Account Deletion', () => {
    it('shows account deletion option', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        expect(screen.getByText('Delete Account')).toBeTruthy();
      });
    });

    it('requires confirmation for account deletion', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Delete Account'));
      });

      await waitFor(() => {
        expect(mockAlert).toHaveBeenCalledWith(
          'Delete Account',
          'Are you sure you want to delete your account? This action cannot be undone.',
          expect.arrayContaining([
            expect.objectContaining({ text: 'Cancel' }),
            expect.objectContaining({ text: 'Delete', style: 'destructive' }),
          ])
        );
      });
    });

    it('deletes account when confirmed', async () => {
      CoreLibrary.auth.deleteAccount.mockResolvedValue({ success: true });

      render(<ProfileManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Delete Account'));
      });

      // Simulate pressing Delete in alert
      const alertCall = mockAlert.mock.calls[0];
      const deleteButton = alertCall[2].find(button => button.text === 'Delete');
      deleteButton.onPress();

      await waitFor(() => {
        expect(CoreLibrary.auth.deleteAccount).toHaveBeenCalled();
        expect(screen.getByText('Account deleted successfully')).toBeTruthy();
      });
    });
  });

  describe('Data Privacy and Export', () => {
    it('allows downloading personal data', async () => {
      CoreLibrary.user.exportData = jest.fn().mockResolvedValue({
        success: true,
        downloadUrl: 'https://example.com/data-export.zip',
      });

      render(<ProfileManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Download My Data'));
      });

      await waitFor(() => {
        expect(CoreLibrary.user.exportData).toHaveBeenCalled();
        expect(screen.getByText('Data export initiated. You will receive an email with download instructions.')).toBeTruthy();
      });
    });

    it('shows data retention information', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        expect(screen.getByText('Data Retention & Privacy')).toBeTruthy();
        expect(screen.getByText(/Your data is retained/)).toBeTruthy();
      });
    });
  });

  describe('Error Handling', () => {
    it('handles profile update errors', async () => {
      CoreLibrary.auth.updateProfile.mockRejectedValue(new Error('Update failed'));

      render(<ProfileManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Save Changes'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to update profile. Please try again.')).toBeTruthy();
      });
    });

    it('handles network errors gracefully', async () => {
      CoreLibrary.auth.getCurrentUser.mockRejectedValue(new Error('Network error'));

      render(<ProfileManagementScreen />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load profile. Please check your connection and try again.')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });

    it('allows retrying failed operations', async () => {
      CoreLibrary.auth.getCurrentUser
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce(mockUser);

      render(<ProfileManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Retry'));
      });

      await waitFor(() => {
        expect(screen.getByDisplayValue('John')).toBeTruthy();
      });
    });
  });

  describe('Loading States', () => {
    it('shows loading indicator during data fetch', () => {
      CoreLibrary.auth.getCurrentUser.mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve(mockUser), 100))
      );

      render(<ProfileManagementScreen />);

      expect(screen.getByText('Loading profile...')).toBeTruthy();
    });

    it('shows loading during save operations', async () => {
      CoreLibrary.auth.updateProfile.mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve({ success: true }), 100))
      );

      render(<ProfileManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Save Changes'));
      });

      expect(screen.getByText('Saving...')).toBeTruthy();
    });

    it('disables form during operations', async () => {
      CoreLibrary.auth.updateProfile.mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve({ success: true }), 100))
      );

      render(<ProfileManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Save Changes'));
      });

      expect(screen.getByText('Save Changes')).toBeDisabled();
    });
  });

  describe('HIPAA Compliance', () => {
    it('includes HIPAA notice for data handling', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        expect(screen.getByText(/HIPAA Compliance/)).toBeTruthy();
        expect(screen.getByText(/Your health information is protected/)).toBeTruthy();
      });
    });

    it('requires consent for data sharing preferences', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        const dataSharingToggle = screen.getByTestId('data-sharing-consent');
        expect(dataSharingToggle).toBeTruthy();

        // Should be checked by default for existing users
        expect(dataSharingToggle.props.value).toBe(true);
      });
    });

    it('logs profile access for audit trail', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        // Profile access should be logged for HIPAA compliance
        expect(CoreLibrary.audit).toHaveBeenCalledWith({
          action: 'profile_access',
          userId: '123',
          timestamp: expect.any(Date),
        });
      });
    });
  });

  describe('Accessibility', () => {
    it('provides accessible form labels', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        const firstNameInput = screen.getByDisplayValue('John');
        expect(firstNameInput.props.accessibilityLabel).toBe('First name input field');
      });
    });

    it('supports screen reader navigation', async () => {
      render(<ProfileManagementScreen />);

      await waitFor(() => {
        const saveButton = screen.getByText('Save Changes');
        expect(saveButton.props.accessible).toBe(true);
        expect(saveButton.props.accessibilityRole).toBe('button');
      });
    });
  });
});