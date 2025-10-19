/**
 * Patient Model - Manages patient data and authentication
 */
import BaseModel from '../BaseModel';
import * as SecureStore from 'expo-secure-store';
import PlatformUtils from '../../shared/utils/PlatformUtils';

export class PatientModel extends BaseModel {
  constructor(initialData = {}) {
    super({
      // Personal Information
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      dateOfBirth: null,
      gender: '',
      
      // Address
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'US',
      
      // Authentication
      password: '',
      confirmPassword: '',
      isEmailVerified: false,
      isPhoneVerified: false,
      
      // Profile
      profilePhoto: null,
      emergencyContact: {
        name: '',
        phone: '',
        relationship: '',
      },
      
      // Medical Information
      bloodType: '',
      allergies: [],
      medications: [],
      medicalHistory: [],
      
      // Insurance
      insuranceProvider: '',
      policyNumber: '',
      groupNumber: '',
      
      // Preferences
      preferredLanguage: 'en',
      communicationPreferences: {
        email: true,
        sms: true,
        push: true,
      },
      
      ...initialData,
    });
  }

  validate() {
    const errors = {};
    
    // Required fields validation
    if (!this.get('firstName')) {
      errors.firstName = 'First name is required';
    }
    
    if (!this.get('lastName')) {
      errors.lastName = 'Last name is required';
    }
    
    if (!this.get('email')) {
      errors.email = 'Email is required';
    } else if (!this.isValidEmail(this.get('email'))) {
      errors.email = 'Please enter a valid email address';
    }
    
    if (!this.get('phone')) {
      errors.phone = 'Phone number is required';
    } else if (!this.isValidPhone(this.get('phone'))) {
      errors.phone = 'Please enter a valid phone number';
    }
    
    if (!this.get('dateOfBirth')) {
      errors.dateOfBirth = 'Date of birth is required';
    }
    
    if (!this.get('gender')) {
      errors.gender = 'Gender is required';
    }
    
    // Password validation (for registration)
    const password = this.get('password');
    if (password) {
      if (password.length < 8) {
        errors.password = 'Password must be at least 8 characters';
      } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
        errors.password = 'Password must contain uppercase, lowercase, and number';
      }
      
      if (password !== this.get('confirmPassword')) {
        errors.confirmPassword = 'Passwords do not match';
      }
    }
    
    return errors;
  }

  async register() {
    const registrationData = {
      firstName: this.get('firstName'),
      lastName: this.get('lastName'),
      email: this.get('email'),
      phone: this.get('phone'),
      password: this.get('password'),
      dateOfBirth: this.get('dateOfBirth'),
      gender: this.get('gender'),
      address: {
        street: this.get('street'),
        city: this.get('city'),
        state: this.get('state'),
        zipCode: this.get('zipCode'),
        country: this.get('country'),
      },
    };

    const response = await this.apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(registrationData),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.token) {
      await this.setAuthToken(response.token);
      this.setAll(response.patient);
    }

    return response;
  }

  async login(email, password) {
    const response = await this.apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.token) {
      await this.setAuthToken(response.token);
      this.setAll(response.patient);
      
      // Store biometric data if supported
      if (PlatformUtils.isMobile) {
        await this.storeBiometricData(email);
      }
    }

    return response;
  }

  async loginWithBiometrics() {
    // Import BiometricManager dynamically to avoid circular dependencies
    const BiometricManager = require('../../shared/utils/BiometricManager').default;

    // Authenticate with biometrics
    const authResult = await BiometricManager.authenticate({
      promptMessage: 'Sign in to your healthcare account',
      fallbackLabel: 'Use password',
    });

    if (!authResult.success) {
      throw new Error(authResult.reason || 'Biometric authentication failed');
    }

    // Get stored credentials
    const storedEmail = await this.getStoredBiometricEmail();
    const storedToken = await this.getAuthToken();

    if (storedEmail && storedToken) {
      // Verify token with server
      const response = await this.apiRequest('/auth/verify-token', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${storedToken}`,
        },
      });

      if (response.success) {
        this.setAll(response.patient);
        return response;
      }
    }

    throw new Error('Biometric authentication failed - please sign in with your password');
  }

  async storeBiometricData(email) {
    if (PlatformUtils.isMobile) {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.setItem('biometric_email', email);
    }
  }

  async getStoredBiometricEmail() {
    if (PlatformUtils.isMobile) {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      return await AsyncStorage.getItem('biometric_email');
    }
    return null;
  }

  async sendEmailVerification() {
    return await this.apiRequest('/auth/send-email-verification', {
      method: 'POST',
    });
  }

  async verifyEmail(verificationCode) {
    const response = await this.apiRequest('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ code: verificationCode }),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.success) {
      this.set('isEmailVerified', true);
    }

    return response;
  }

  async sendPhoneVerification() {
    return await this.apiRequest('/auth/send-phone-verification', {
      method: 'POST',
      body: JSON.stringify({ phone: this.get('phone') }),
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async verifyPhone(verificationCode) {
    const response = await this.apiRequest('/auth/verify-phone', {
      method: 'POST',
      body: JSON.stringify({ 
        phone: this.get('phone'),
        code: verificationCode,
      }),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.success) {
      this.set('isPhoneVerified', true);
    }

    return response;
  }

  async updateProfile() {
    const profileData = {
      firstName: this.get('firstName'),
      lastName: this.get('lastName'),
      phone: this.get('phone'),
      dateOfBirth: this.get('dateOfBirth'),
      gender: this.get('gender'),
      address: {
        street: this.get('street'),
        city: this.get('city'),
        state: this.get('state'),
        zipCode: this.get('zipCode'),
        country: this.get('country'),
      },
      emergencyContact: this.get('emergencyContact'),
      bloodType: this.get('bloodType'),
      allergies: this.get('allergies'),
      medications: this.get('medications'),
      insuranceProvider: this.get('insuranceProvider'),
      policyNumber: this.get('policyNumber'),
      groupNumber: this.get('groupNumber'),
      preferredLanguage: this.get('preferredLanguage'),
      communicationPreferences: this.get('communicationPreferences'),
    };

    const response = await this.apiRequest('/patient/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.success) {
      this.setAll(response.patient);
    }

    return response;
  }

  async uploadProfilePhoto(imageUri) {
    const formData = new FormData();
    formData.append('profilePhoto', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'profile.jpg',
    });

    const response = await this.apiRequest('/patient/profile-photo', {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    if (response.success) {
      this.set('profilePhoto', response.photoUrl);
    }

    return response;
  }

  async resetPassword(email) {
    return await this.apiRequest('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async changePassword(currentPassword, newPassword) {
    return await this.apiRequest('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ 
        currentPassword, 
        newPassword 
      }),
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async logout() {
    await this.clearAuthToken();

    // Clear biometric data
    if (PlatformUtils.isMobile) {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.removeItem('biometric_email');
    }

    this.clearData();
    this.emit('logout');
  }

  async performSave() {
    return await this.updateProfile();
  }

  async performLoad(id) {
    const response = await this.apiRequest(`/patient/profile/${id || 'me'}`);
    return response.patient;
  }

  async performDelete(id) {
    return await this.apiRequest(`/patient/profile/${id}`, {
      method: 'DELETE',
    });
  }
}

export default PatientModel;