/**
 * Patient Controller - Handles patient authentication and profile management
 */
import BaseController from '../BaseController';
import PatientModel from '../../models/patient/PatientModel';
import PlatformUtils from '../../shared/utils/PlatformUtils';

export class PatientController extends BaseController {
  constructor(view) {
    const model = new PatientModel();
    super(model, view);
    this.setupEventListeners();
  }

  setupEventListeners() {
    super.setupEventListeners();
    
    if (this.model) {
      this.model.on('logout', () => {
        this.navigate('Login');
      });
    }
  }

  async register(formData) {
    return await this.handleAsyncAction(async () => {
      // Validate form data
      this.model.setAll(formData);
      const errors = this.model.validate();
      
      if (Object.keys(errors).length > 0) {
        Object.keys(errors).forEach(field => {
          this.setError(field, errors[field]);
        });
        throw new Error('Please fix the validation errors');
      }

      // Register patient
      const result = await this.model.register();
      
      if (result.success) {
        this.showToast('Registration successful! Please verify your email.', 'success');
        
        // Send email verification
        await this.sendEmailVerification();
        
        return result;
      } else {
        throw new Error(result.message || 'Registration failed');
      }
    }, 'Registration failed. Please try again.');
  }

  async login(email, password) {
    return await this.handleAsyncAction(async () => {
      const result = await this.model.login(email, password);
      
      if (result.success) {
        this.showToast('Login successful!', 'success');
        this.navigate('Dashboard');
        return result;
      } else {
        throw new Error(result.message || 'Invalid credentials');
      }
    }, 'Login failed. Please check your credentials.');
  }

  async loginWithBiometrics() {
    if (!PlatformUtils.isMobile) {
      this.setError('biometric', 'Biometric authentication is only available on mobile devices');
      return;
    }

    return await this.handleAsyncAction(async () => {
      const result = await this.model.loginWithBiometrics();
      
      if (result.success) {
        this.showToast('Biometric login successful!', 'success');
        this.navigate('Dashboard');
        return result;
      } else {
        throw new Error('Biometric authentication failed');
      }
    }, 'Biometric login failed. Please try again or use your password.');
  }

  async sendEmailVerification() {
    return await this.handleAsyncAction(async () => {
      const result = await this.model.sendEmailVerification();
      
      if (result.success) {
        this.showToast('Verification email sent!', 'success');
        return result;
      } else {
        throw new Error(result.message || 'Failed to send verification email');
      }
    }, 'Failed to send verification email.');
  }

  async verifyEmail(verificationCode) {
    return await this.handleAsyncAction(async () => {
      if (!verificationCode || verificationCode.length !== 6) {
        this.setError('verificationCode', 'Please enter a valid 6-digit code');
        return;
      }

      const result = await this.model.verifyEmail(verificationCode);
      
      if (result.success) {
        this.showToast('Email verified successfully!', 'success');
        this.navigate('Dashboard');
        return result;
      } else {
        throw new Error(result.message || 'Invalid verification code');
      }
    }, 'Email verification failed.');
  }

  async sendPhoneVerification() {
    return await this.handleAsyncAction(async () => {
      const phone = this.model.get('phone');
      if (!phone) {
        this.setError('phone', 'Please enter a phone number');
        return;
      }

      const result = await this.model.sendPhoneVerification();
      
      if (result.success) {
        this.showToast('Verification code sent to your phone!', 'success');
        return result;
      } else {
        throw new Error(result.message || 'Failed to send verification code');
      }
    }, 'Failed to send phone verification.');
  }

  async verifyPhone(verificationCode) {
    return await this.handleAsyncAction(async () => {
      if (!verificationCode || verificationCode.length !== 6) {
        this.setError('verificationCode', 'Please enter a valid 6-digit code');
        return;
      }

      const result = await this.model.verifyPhone(verificationCode);
      
      if (result.success) {
        this.showToast('Phone number verified successfully!', 'success');
        return result;
      } else {
        throw new Error(result.message || 'Invalid verification code');
      }
    }, 'Phone verification failed.');
  }

  async updateProfile(profileData) {
    return await this.handleAsyncAction(async () => {
      // Update model with new data
      this.model.setAll(profileData);
      
      // Validate data
      const errors = this.model.validate();
      if (Object.keys(errors).length > 0) {
        Object.keys(errors).forEach(field => {
          this.setError(field, errors[field]);
        });
        throw new Error('Please fix the validation errors');
      }

      const result = await this.model.updateProfile();
      
      if (result.success) {
        this.showToast('Profile updated successfully!', 'success');
        return result;
      } else {
        throw new Error(result.message || 'Profile update failed');
      }
    }, 'Failed to update profile.');
  }

  async uploadProfilePhoto() {
    if (!PlatformUtils.supportsCamera) {
      this.setError('camera', 'Camera not available on this device');
      return;
    }

    return await this.handleAsyncAction(async () => {
      // Request camera/photo library permissions
      const { ImagePicker } = require('expo-image-picker');
      
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Photo library permission required');
      }

      // Show image picker options
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const uploadResult = await this.model.uploadProfilePhoto(result.assets[0].uri);
        
        if (uploadResult.success) {
          this.showToast('Profile photo updated!', 'success');
          return uploadResult;
        } else {
          throw new Error('Failed to upload photo');
        }
      }
    }, 'Failed to upload profile photo.');
  }

  async takeProfilePhoto() {
    if (!PlatformUtils.supportsCamera) {
      this.setError('camera', 'Camera not available on this device');
      return;
    }

    return await this.handleAsyncAction(async () => {
      // Request camera permissions
      const { ImagePicker } = require('expo-image-picker');
      
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Camera permission required');
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const uploadResult = await this.model.uploadProfilePhoto(result.assets[0].uri);
        
        if (uploadResult.success) {
          this.showToast('Profile photo updated!', 'success');
          return uploadResult;
        } else {
          throw new Error('Failed to upload photo');
        }
      }
    }, 'Failed to take profile photo.');
  }

  async resetPassword(email) {
    return await this.handleAsyncAction(async () => {
      if (!email) {
        this.setError('email', 'Please enter your email address');
        return;
      }

      if (!this.model.isValidEmail(email)) {
        this.setError('email', 'Please enter a valid email address');
        return;
      }

      const result = await this.model.resetPassword(email);
      
      if (result.success) {
        this.showToast('Password reset instructions sent to your email!', 'success');
        return result;
      } else {
        throw new Error(result.message || 'Failed to send reset instructions');
      }
    }, 'Failed to reset password.');
  }

  async changePassword(currentPassword, newPassword, confirmPassword) {
    return await this.handleAsyncAction(async () => {
      // Validate passwords
      if (!currentPassword) {
        this.setError('currentPassword', 'Please enter your current password');
        return;
      }

      if (!newPassword) {
        this.setError('newPassword', 'Please enter a new password');
        return;
      }

      if (newPassword.length < 8) {
        this.setError('newPassword', 'Password must be at least 8 characters');
        return;
      }

      if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPassword)) {
        this.setError('newPassword', 'Password must contain uppercase, lowercase, and number');
        return;
      }

      if (newPassword !== confirmPassword) {
        this.setError('confirmPassword', 'Passwords do not match');
        return;
      }

      const result = await this.model.changePassword(currentPassword, newPassword);
      
      if (result.success) {
        this.showToast('Password changed successfully!', 'success');
        return result;
      } else {
        throw new Error(result.message || 'Failed to change password');
      }
    }, 'Failed to change password.');
  }

  async logout() {
    return await this.handleAsyncAction(async () => {
      await this.model.logout();
      this.showToast('Logged out successfully', 'info');
    }, 'Logout failed.');
  }

  // Utility methods for the view
  validateField(field, value) {
    const errors = this.validateField(field, value, this.getValidationRules(field));
    if (errors.length > 0) {
      this.setError(field, errors[0]);
    } else {
      this.setError(field, null);
    }
  }

  getValidationRules(field) {
    const rules = {
      firstName: { required: true, minLength: 2 },
      lastName: { required: true, minLength: 2 },
      email: { required: true, email: true },
      phone: { required: true, phone: true },
      password: { 
        required: true, 
        minLength: 8,
        pattern: /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        message: 'Password must contain uppercase, lowercase, and number'
      },
    };
    
    return rules[field] || {};
  }

  getPatientData() {
    return this.model.getData();
  }

  isAuthenticated() {
    return !!this.model.get('email') && (this.model.get('isEmailVerified') || this.model.get('isPhoneVerified'));
  }

  isBiometricAvailable() {
    return PlatformUtils.isMobile && PlatformUtils.supportsCamera;
  }
}

export default PatientController;