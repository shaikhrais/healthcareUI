/**
 * User Model
 * Handles user data, authentication, and role-based operations
 */

import BaseModel from '../BaseModel';
import { errorHandler } from '../../shared/utilities/errorHandler';
import { ROLES, hasPermission, getUserPermissions } from '../../shared/utils/utils/permissions';
import { EXTENDED_ROLES, generateAllUsers, getUserByEmail, validateLogin } from '../../shared/utils/userSeeder';

class UserModel extends BaseModel {
  constructor(userData = {}) {
    // Define default user data structure
    const defaultData = {
      id: null,
      email: '',
      firstName: '',
      lastName: '',
      role: EXTENDED_ROLES.PATIENT,
      jobTitle: '',
      department: '',
      phone: '',
      avatar: '',
      isActive: true,
      permissions: {},
      profile: {
        bio: '',
        specialties: [],
        education: '',
        licenseNumber: '',
      },
      settings: {
        theme: 'light',
        notifications: true,
        language: 'en',
        timezone: 'America/New_York',
      },
      metadata: {
        createdAt: null,
        updatedAt: null,
        lastLogin: null,
        loginCount: 0,
        isEmailVerified: false,
      }
    };

    // Merge defaults with provided data and pass to BaseModel
    super({ ...defaultData, ...userData });

    this.apiEndpoint = '/api/users';
  }

  /**
   * Generate and seed all role-based users to storage
   * @returns {Promise<boolean>} Success status
   */
  async seedAllUsers() {
    try {
      const users = generateAllUsers();
      const results = [];

      for (const userData of users) {
        const userModel = new UserModel(userData);
        const result = await userModel.save();
        results.push(result);
      }

      const successCount = results.filter(r => r).length;
      console.log(`Seeded ${successCount}/${users.length} users to database`);
      
      return successCount === users.length;
    } catch (error) {
      errorHandler.logError(error, { operation: 'seed all users', context: 'UserModel' });
      return false;
    }
  }

  /**
   * Authenticate user with email and password
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object|null>} User data if authenticated, null otherwise
   */
  async authenticate(email, password) {
    try {
      // First try to authenticate against seeded users
      const seededUser = validateLogin(email, password);
      if (seededUser) {
        // Update this model with the authenticated user data
        this.setAll(seededUser);
        return this.getData();
      }

      // Try to authenticate against API/database
      const response = await this.apiRequest('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (response && response.success && response.data?.user) {
        const userData = response.data.user;
        this.setAll(userData);
        
        // Update last login
        await this.updateLastLogin();
        
        return this.getData();
      }

      return null;
    } catch (error) {
      errorHandler.logError(error, { operation: 'authenticate user', email, context: 'UserModel' });
      return null;
    }
  }

  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @returns {Promise<Object|null>} Created user data or null
   */
  async register(userData) {
    try {
      // Validate required fields
      const required = ['email', 'password', 'firstName', 'lastName', 'role'];
      const missing = required.filter(field => !userData[field]);
      
      if (missing.length > 0) {
        throw new Error(`Missing required fields: ${missing.join(', ')}`);
      }

      // Set user data
      this.setAll({
        ...userData,
        id: this.generateId(),
        isActive: true,
        metadata: {
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          lastLogin: null,
          loginCount: 0,
          isEmailVerified: false,
        }
      });

      // Save to database
      const saved = await this.save();
      if (saved) {
        // Return user data without password
        const { password, ...userWithoutPassword } = this.getData();
        return userWithoutPassword;
      }

      return null;
    } catch (error) {
      errorHandler.logError(error, { operation: 'register user', email: userData?.email, context: 'UserModel' });
      throw error;
    }
  }

  /**
   * Load user by email
   * @param {string} email - User email
   * @returns {Promise<boolean>} Success status
   */
  async loadByEmail(email) {
    try {
      // First check seeded users
      const seededUser = getUserByEmail(email);
      if (seededUser) {
        this.setAll(seededUser);
        return true;
      }

      // Try to load from API/database
      const response = await this.apiRequest(`/api/users/email/${email}`);
      
      if (response && response.success && response.data) {
        this.setAll(response.data);
        return true;
      }

      return false;
    } catch (error) {
      errorHandler.logError(error, { operation: 'load user by email', email, context: 'UserModel' });
      return false;
    }
  }

  /**
   * Update user's last login timestamp
   * @returns {Promise<boolean>} Success status
   */
  async updateLastLogin() {
    try {
      this.set('metadata.lastLogin', new Date().toISOString());
      this.set('metadata.loginCount', (this.get('metadata.loginCount', 0)) + 1);
      return await this.save();
    } catch (error) {
      errorHandler.logError(error, { operation: 'update last login', userId: this.get('id'), context: 'UserModel' });
      return false;
    }
  }

  /**
   * Check if user has specific permission
   * @param {string} permission - Permission name
   * @returns {boolean} Has permission
   */
  hasPermission(permission) {
    try {
      return hasPermission(this.getData(), permission);
    } catch (error) {
      errorHandler.logError(error, { operation: 'check permission', permission, userId: this.get('id'), context: 'UserModel' });
      return false;
    }
  }

  /**
   * Get all user permissions
   * @returns {Object} User permissions
   */
  getAllPermissions() {
    try {
      return getUserPermissions(this.getData());
    } catch (error) {
      errorHandler.logError(error, { operation: 'get all permissions', userId: this.get('id'), context: 'UserModel' });
      return {};
    }
  }

  /**
   * Update user profile
   * @param {Object} profileData - Profile data to update
   * @returns {Promise<boolean>} Success status
   */
  async updateProfile(profileData) {
    try {
      const currentProfile = this.get('profile', {});
      this.set('profile', { ...currentProfile, ...profileData });
      this.set('metadata.updatedAt', new Date().toISOString());
      
      return await this.save();
    } catch (error) {
      errorHandler.logError(error, { operation: 'update profile', userId: this.get('id'), context: 'UserModel' });
      return false;
    }
  }

  /**
   * Update user settings
   * @param {Object} settingsData - Settings data to update
   * @returns {Promise<boolean>} Success status
   */
  async updateSettings(settingsData) {
    try {
      const currentSettings = this.get('settings', {});
      this.set('settings', { ...currentSettings, ...settingsData });
      this.set('metadata.updatedAt', new Date().toISOString());
      
      return await this.save();
    } catch (error) {
      errorHandler.logError(error, { operation: 'update settings', userId: this.get('id'), context: 'UserModel' });
      return false;
    }
  }

  /**
   * Change user password
   * @param {string} currentPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Promise<boolean>} Success status
   */
  async changePassword(currentPassword, newPassword) {
    try {
      // Verify current password
      const currentPasswordStored = this.get('password');
      if (currentPasswordStored !== currentPassword) {
        throw new Error('Current password is incorrect');
      }

      // Update password
      this.set('password', newPassword);
      this.set('metadata.updatedAt', new Date().toISOString());
      
      return await this.save();
    } catch (error) {
      errorHandler.logError(error, { operation: 'change password', userId: this.get('id'), context: 'UserModel' });
      throw error;
    }
  }

  /**
   * Deactivate user account
   * @returns {Promise<boolean>} Success status
   */
  async deactivate() {
    try {
      this.set('isActive', false);
      this.set('metadata.updatedAt', new Date().toISOString());
      
      return await this.save();
    } catch (error) {
      errorHandler.logError(error, { operation: 'deactivate user', userId: this.get('id'), context: 'UserModel' });
      return false;
    }
  }

  /**
   * Activate user account
   * @returns {Promise<boolean>} Success status
   */
  async activate() {
    try {
      this.set('isActive', true);
      this.set('metadata.updatedAt', new Date().toISOString());
      
      return await this.save();
    } catch (error) {
      errorHandler.logError(error, { operation: 'activate user', userId: this.get('id'), context: 'UserModel' });
      return false;
    }
  }

  /**
   * Get user display name
   * @returns {string} Display name
   */
  getDisplayName() {
    try {
      const firstName = this.get('firstName', '');
      const lastName = this.get('lastName', '');
      const email = this.get('email', '');
      
      if (firstName && lastName) {
        return `${firstName} ${lastName}`;
      } else if (firstName) {
        return firstName;
      } else if (email) {
        return email.split('@')[0];
      } else {
        return 'Unknown User';
      }
    } catch (error) {
      errorHandler.logError(error, { operation: 'get display name', userId: this.get('id'), context: 'UserModel' });
      return 'Unknown User';
    }
  }

  /**
   * Get user initials
   * @returns {string} User initials
   */
  getInitials() {
    try {
      const firstName = this.get('firstName', '');
      const lastName = this.get('lastName', '');
      
      if (firstName && lastName) {
        return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
      } else if (firstName) {
        return firstName.charAt(0).toUpperCase();
      } else {
        const email = this.get('email', '');
        return email ? email.charAt(0).toUpperCase() : '?';
      }
    } catch (error) {
      errorHandler.logError(error, { operation: 'get initials', userId: this.get('id'), context: 'UserModel' });
      return '?';
    }
  }

  /**
   * Check if user is active
   * @returns {boolean} Is active
   */
  isActiveUser() {
    return this.get('isActive', false);
  }

  /**
   * Get user role display name
   * @returns {string} Role display name
   */
  getRoleDisplayName() {
    try {
      const role = this.get('role');
      const jobTitle = this.get('jobTitle', '');
      
      if (jobTitle) {
        return jobTitle;
      }
      
      // Fallback to role-based names
      const roleNames = {
        [ROLES.FULL_ACCESS]: 'Full Access',
        [ROLES.ADMIN_BILLING]: 'Admin / Billing',
        [ROLES.PRACTITIONER_FRONTDESK]: 'Practitioner / Front Desk',
        [ROLES.PRACTITIONER_LIMITED]: 'Practitioner (Limited)',
        [ROLES.NO_ACCESS]: 'No Access',
        'owner': 'Practice Owner',
        'admin_scheduling': 'Admin Scheduling',
        'admin_reports': 'Admin Reports',
        'frontdesk_only': 'Front Desk Only',
        'billing_only': 'Billing Only',
        'scheduler_only': 'Scheduler Only',
        'support_staff': 'Support Staff',
        'patient': 'Patient',
      };
      
      return roleNames[role] || role || 'Unknown Role';
    } catch (error) {
      errorHandler.logError(error, { operation: 'get role display name', userId: this.get('id'), context: 'UserModel' });
      return 'Unknown Role';
    }
  }

  /**
   * Generate a unique user ID
   * @returns {string} Generated ID
   */
  generateId() {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Validate user data
   * @returns {Object} Validation result
   */
  validate() {
    try {
      const errors = {};
      
      // Required fields
      if (!this.get('email')) {
        errors.email = 'Email is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.get('email'))) {
        errors.email = 'Invalid email format';
      }
      
      if (!this.get('firstName')) {
        errors.firstName = 'First name is required';
      }
      
      if (!this.get('lastName')) {
        errors.lastName = 'Last name is required';
      }
      
      if (!this.get('role')) {
        errors.role = 'Role is required';
      }
      
      return {
        isValid: Object.keys(errors).length === 0,
        errors
      };
    } catch (error) {
      errorHandler.logError(error, { operation: 'validate user', userId: this.get('id'), context: 'UserModel' });
      return {
        isValid: false,
        errors: { general: 'Validation error occurred' }
      };
    }
  }

  /**
   * Override save method to include validation
   * @returns {Promise<boolean>} Success status
   */
  async save() {
    try {
      const validation = this.validate();
      if (!validation.isValid) {
        throw new Error(`Validation failed: ${Object.values(validation.errors).join(', ')}`);
      }
      
      // Update timestamp
      this.set('metadata.updatedAt', new Date().toISOString());
      
      return await super.save();
    } catch (error) {
      errorHandler.logError(error, { operation: 'save user', userId: this.get('id'), context: 'UserModel' });
      throw error;
    }
  }

  /**
   * Convert user data to JSON (without password)
   * @returns {Object} Safe user data
   */
  toJSON() {
    try {
      const { password, ...userWithoutPassword } = this.getData();
      return userWithoutPassword;
    } catch (error) {
      errorHandler.logError(error, { operation: 'convert to JSON', userId: this.get('id'), context: 'UserModel' });
      return {};
    }
  }
}

export default UserModel;