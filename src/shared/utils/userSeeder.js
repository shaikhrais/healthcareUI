/**
 * User Seed Data Generator
 * Generates realistic test users for all healthcare roles
 */

import { ROLES } from './utils/permissions';
import { errorHandler } from '../utilities/errorHandler';

// Extended roles to match the 13-role system
export const EXTENDED_ROLES = {
  ...ROLES,
  OWNER: 'owner',
  ADMIN_SCHEDULING: 'admin_scheduling',
  ADMIN_REPORTS: 'admin_reports',
  FRONTDESK_ONLY: 'frontdesk_only',
  BILLING_ONLY: 'billing_only',
  SCHEDULER_ONLY: 'scheduler_only',
  SUPPORT_STAFF: 'support_staff',
  PATIENT: 'patient',
};

export const GENERATED_USERS = {
  // Level 13 - Owner
  [EXTENDED_ROLES.OWNER]: {
    id: 'user_owner_001',
    email: 'owner@healthcare.demo',
    password: 'Owner123!',
    firstName: 'Sarah',
    lastName: 'Williams',
    role: EXTENDED_ROLES.OWNER,
    jobTitle: 'Practice Owner',
    department: 'Administration',
    phone: '(555) 001-0001',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah-williams',
    isActive: true,
    permissions: {
      canAccessEverything: true,
      isSystemAdmin: true,
    },
    profile: {
      bio: 'Practice owner with 15+ years in healthcare management',
      specialties: ['Healthcare Administration', 'Practice Management'],
      education: 'MBA Healthcare Management',
      licenseNumber: 'ADM-001-2024',
    }
  },

  // Level 12 - Full Access
  [EXTENDED_ROLES.FULL_ACCESS]: {
    id: 'user_full_access_001',
    email: 'fulladmin@healthcare.demo',
    password: 'Admin123!',
    firstName: 'Michael',
    lastName: 'Johnson',
    role: EXTENDED_ROLES.FULL_ACCESS,
    jobTitle: 'System Administrator',
    department: 'IT & Administration',
    phone: '(555) 002-0002',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=michael-johnson',
    isActive: true,
    permissions: {
      canAccessEverything: true,
      canManageUsers: true,
      canViewReports: true,
    },
    profile: {
      bio: 'Full system administrator with comprehensive access',
      specialties: ['System Administration', 'Healthcare IT'],
      education: 'BS Computer Science',
      licenseNumber: 'SYS-002-2024',
    }
  },

  // Level 11 - Admin Billing
  [EXTENDED_ROLES.ADMIN_BILLING]: {
    id: 'user_admin_billing_001',
    email: 'billing@healthcare.demo',
    password: 'Billing123!',
    firstName: 'Jennifer',
    lastName: 'Davis',
    role: EXTENDED_ROLES.ADMIN_BILLING,
    jobTitle: 'Billing Administrator',
    department: 'Financial Services',
    phone: '(555) 003-0003',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jennifer-davis',
    isActive: true,
    permissions: {
      canAccessBilling: true,
      canProcessPayments: true,
      canAccessInsurance: true,
      canViewFinancialReports: true,
    },
    profile: {
      bio: 'Healthcare billing specialist with expertise in insurance claims',
      specialties: ['Medical Billing', 'Insurance Claims', 'Financial Management'],
      education: 'Certificate in Medical Billing & Coding',
      licenseNumber: 'BIL-003-2024',
    }
  },

  // Level 10 - Admin Scheduling
  [EXTENDED_ROLES.ADMIN_SCHEDULING]: {
    id: 'user_admin_scheduling_001',
    email: 'scheduling@healthcare.demo',
    password: 'Schedule123!',
    firstName: 'Robert',
    lastName: 'Miller',
    role: EXTENDED_ROLES.ADMIN_SCHEDULING,
    jobTitle: 'Scheduling Administrator',
    department: 'Operations',
    phone: '(555) 004-0004',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=robert-miller',
    isActive: true,
    permissions: {
      canViewAllSchedules: true,
      canEditSchedule: true,
      canManageWaitlist: true,
      canManageAppointments: true,
    },
    profile: {
      bio: 'Appointment scheduling coordinator with 8+ years experience',
      specialties: ['Appointment Management', 'Resource Planning', 'Patient Flow'],
      education: 'Associate Degree Healthcare Administration',
      licenseNumber: 'SCH-004-2024',
    }
  },

  // Level 9 - Admin Reports
  [EXTENDED_ROLES.ADMIN_REPORTS]: {
    id: 'user_admin_reports_001',
    email: 'reports@healthcare.demo',
    password: 'Reports123!',
    firstName: 'Amanda',
    lastName: 'Wilson',
    role: EXTENDED_ROLES.ADMIN_REPORTS,
    jobTitle: 'Reports Administrator',
    department: 'Analytics',
    phone: '(555) 005-0005',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=amanda-wilson',
    isActive: true,
    permissions: {
      canAccessReports: true,
      canAccessAnalytics: true,
      canViewFinancialData: true,
      canExportData: true,
    },
    profile: {
      bio: 'Healthcare data analyst specializing in practice performance metrics',
      specialties: ['Healthcare Analytics', 'Data Reporting', 'Performance Metrics'],
      education: 'BS Healthcare Informatics',
      licenseNumber: 'RPT-005-2024',
    }
  },

  // Level 8 - Practitioner Front Desk
  [EXTENDED_ROLES.PRACTITIONER_FRONTDESK]: {
    id: 'user_practitioner_frontdesk_001',
    email: 'drfrontdesk@healthcare.demo',
    password: 'Doctor123!',
    firstName: 'Dr. Emily',
    lastName: 'Brown',
    role: EXTENDED_ROLES.PRACTITIONER_FRONTDESK,
    jobTitle: 'Primary Care Physician',
    department: 'Clinical',
    phone: '(555) 006-0006',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=emily-brown',
    isActive: true,
    permissions: {
      canViewAllPatients: true,
      canEditPatient: true,
      canViewAllClinicalNotes: true,
      canCreateClinicalNotes: true,
      canSignClinicalNotes: true,
      canCheckInPatients: true,
    },
    profile: {
      bio: 'Board-certified family medicine physician with front desk privileges',
      specialties: ['Family Medicine', 'Preventive Care', 'Patient Management'],
      education: 'MD, Residency in Family Medicine',
      licenseNumber: 'MD-006-2024',
    }
  },

  // Level 7 - Practitioner Limited
  [EXTENDED_ROLES.PRACTITIONER_LIMITED]: {
    id: 'user_practitioner_limited_001',
    email: 'drlimited@healthcare.demo',
    password: 'Limited123!',
    firstName: 'Dr. David',
    lastName: 'Garcia',
    role: EXTENDED_ROLES.PRACTITIONER_LIMITED,
    jobTitle: 'Specialist Physician',
    department: 'Clinical',
    phone: '(555) 007-0007',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=david-garcia',
    isActive: true,
    permissions: {
      canViewOwnPatients: true,
      canCreateClinicalNotes: true,
      canSignClinicalNotes: true,
      canViewOwnSchedule: true,
    },
    profile: {
      bio: 'Specialist physician with limited administrative access',
      specialties: ['Cardiology', 'Internal Medicine'],
      education: 'MD, Fellowship in Cardiology',
      licenseNumber: 'MD-007-2024',
    }
  },

  // Level 6 - Front Desk Only
  [EXTENDED_ROLES.FRONTDESK_ONLY]: {
    id: 'user_frontdesk_only_001',
    email: 'frontdesk@healthcare.demo',
    password: 'FrontDesk123!',
    firstName: 'Lisa',
    lastName: 'Anderson',
    role: EXTENDED_ROLES.FRONTDESK_ONLY,
    jobTitle: 'Front Desk Coordinator',
    department: 'Reception',
    phone: '(555) 008-0008',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lisa-anderson',
    isActive: true,
    permissions: {
      canCheckInPatients: true,
      canViewAllPatients: true,
      canManageAppointments: true,
      canAccessMessaging: true,
    },
    profile: {
      bio: 'Front desk coordinator handling patient check-ins and appointments',
      specialties: ['Patient Relations', 'Appointment Scheduling', 'Customer Service'],
      education: 'Certificate in Medical Office Administration',
      licenseNumber: 'FD-008-2024',
    }
  },

  // Level 5 - Billing Only
  [EXTENDED_ROLES.BILLING_ONLY]: {
    id: 'user_billing_only_001',
    email: 'billingclerk@healthcare.demo',
    password: 'BillClerk123!',
    firstName: 'Maria',
    lastName: 'Rodriguez',
    role: EXTENDED_ROLES.BILLING_ONLY,
    jobTitle: 'Billing Clerk',
    department: 'Financial Services',
    phone: '(555) 009-0009',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=maria-rodriguez',
    isActive: true,
    permissions: {
      canAccessBilling: true,
      canProcessPayments: true,
      canViewBillingReports: true,
    },
    profile: {
      bio: 'Medical billing clerk specializing in claims processing',
      specialties: ['Medical Billing', 'Claims Processing', 'Payment Processing'],
      education: 'Certificate in Medical Billing',
      licenseNumber: 'BC-009-2024',
    }
  },

  // Level 4 - Scheduler Only
  [EXTENDED_ROLES.SCHEDULER_ONLY]: {
    id: 'user_scheduler_only_001',
    email: 'scheduler@healthcare.demo',
    password: 'Scheduler123!',
    firstName: 'James',
    lastName: 'Taylor',
    role: EXTENDED_ROLES.SCHEDULER_ONLY,
    jobTitle: 'Appointment Scheduler',
    department: 'Operations',
    phone: '(555) 010-0010',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=james-taylor',
    isActive: true,
    permissions: {
      canViewAllSchedules: true,
      canEditSchedule: true,
      canManageWaitlist: true,
      canCreateAppointment: true,
    },
    profile: {
      bio: 'Appointment scheduler focused on optimizing patient flow',
      specialties: ['Appointment Scheduling', 'Calendar Management', 'Patient Coordination'],
      education: 'High School Diploma, On-the-job Training',
      licenseNumber: 'SCO-010-2024',
    }
  },

  // Level 3 - Support Staff
  [EXTENDED_ROLES.SUPPORT_STAFF]: {
    id: 'user_support_staff_001',
    email: 'support@healthcare.demo',
    password: 'Support123!',
    firstName: 'Karen',
    lastName: 'White',
    role: EXTENDED_ROLES.SUPPORT_STAFF,
    jobTitle: 'Medical Assistant',
    department: 'Clinical Support',
    phone: '(555) 011-0011',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=karen-white',
    isActive: true,
    permissions: {
      canManageTasks: true,
      canAccessMessaging: true,
      canAssistPatients: true,
    },
    profile: {
      bio: 'Medical assistant providing clinical and administrative support',
      specialties: ['Clinical Support', 'Patient Care', 'Administrative Tasks'],
      education: 'Certificate in Medical Assisting',
      licenseNumber: 'MA-011-2024',
    }
  },

  // Level 2 - Patient
  [EXTENDED_ROLES.PATIENT]: {
    id: 'user_patient_001',
    email: 'patient@healthcare.demo',
    password: 'Patient123!',
    firstName: 'John',
    lastName: 'Smith',
    role: EXTENDED_ROLES.PATIENT,
    jobTitle: 'Software Engineer',
    department: 'Technology',
    phone: '(555) 012-0012',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=john-smith',
    isActive: true,
    permissions: {
      canViewOwnPatients: true,
      canAccessMessaging: true,
      canBookAppointment: true,
      canViewOwnRecords: true,
    },
    profile: {
      bio: 'Software engineer and patient using the healthcare portal',
      specialties: ['Technology'],
      education: 'BS Computer Science',
      patientId: 'PAT-012-2024',
      emergencyContact: {
        name: 'Jane Smith',
        phone: '(555) 012-0013',
        relationship: 'Spouse'
      }
    }
  },

  // Level 1 - No Access
  [EXTENDED_ROLES.NO_ACCESS]: {
    id: 'user_no_access_001',
    email: 'noaccess@healthcare.demo',
    password: 'NoAccess123!',
    firstName: 'Test',
    lastName: 'User',
    role: EXTENDED_ROLES.NO_ACCESS,
    jobTitle: 'Inactive User',
    department: 'None',
    phone: '(555) 013-0013',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=test-user',
    isActive: false,
    permissions: {},
    profile: {
      bio: 'Inactive user with no system access',
      specialties: [],
      education: 'N/A',
      licenseNumber: 'NA-013-2024',
    }
  }
};

/**
 * Generate all role-based users
 * @returns {Array} Array of user objects
 */
export const generateAllUsers = () => {
  try {
    const users = Object.values(GENERATED_USERS);
    
    // Add timestamps and additional metadata
    return users.map(user => ({
      ...user,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastLogin: null,
      loginCount: 0,
      isEmailVerified: true,
      settings: {
        theme: 'light',
        notifications: true,
        language: 'en',
        timezone: 'America/New_York',
      },
      metadata: {
        generatedBy: 'userSeeder',
        version: '1.0.0',
        environment: __DEV__ ? 'development' : 'production',
      }
    }));
  } catch (error) {
    errorHandler.logError(error, { operation: 'generate all users', context: 'userSeeder' });
    return [];
  }
};

/**
 * Get user by role
 * @param {string} role - User role
 * @returns {Object|null} User object or null
 */
export const getUserByRole = (role) => {
  try {
    return GENERATED_USERS[role] || null;
  } catch (error) {
    errorHandler.logError(error, { operation: 'get user by role', role, context: 'userSeeder' });
    return null;
  }
};

/**
 * Get user by email
 * @param {string} email - User email
 * @returns {Object|null} User object or null
 */
export const getUserByEmail = (email) => {
  try {
    const users = Object.values(GENERATED_USERS);
    return users.find(user => user.email.toLowerCase() === email.toLowerCase()) || null;
  } catch (error) {
    errorHandler.logError(error, { operation: 'get user by email', email, context: 'userSeeder' });
    return null;
  }
};

/**
 * Get all role names and descriptions
 * @returns {Array} Array of role information
 */
export const getAllRoles = () => {
  try {
    return Object.keys(GENERATED_USERS).map(role => {
      const user = GENERATED_USERS[role];
      return {
        role: role,
        name: user.jobTitle,
        department: user.department,
        level: getRoleLevel(role),
        description: user.profile.bio,
        email: user.email,
        permissions: Object.keys(user.permissions).filter(p => user.permissions[p])
      };
    }).sort((a, b) => b.level - a.level); // Sort by level descending
  } catch (error) {
    errorHandler.logError(error, { operation: 'get all roles', context: 'userSeeder' });
    return [];
  }
};

/**
 * Get role level for sorting
 * @param {string} role - Role name
 * @returns {number} Role level
 */
const getRoleLevel = (role) => {
  const levels = {
    [EXTENDED_ROLES.OWNER]: 13,
    [EXTENDED_ROLES.FULL_ACCESS]: 12,
    [EXTENDED_ROLES.ADMIN_BILLING]: 11,
    [EXTENDED_ROLES.ADMIN_SCHEDULING]: 10,
    [EXTENDED_ROLES.ADMIN_REPORTS]: 9,
    [EXTENDED_ROLES.PRACTITIONER_FRONTDESK]: 8,
    [EXTENDED_ROLES.PRACTITIONER_LIMITED]: 7,
    [EXTENDED_ROLES.FRONTDESK_ONLY]: 6,
    [EXTENDED_ROLES.BILLING_ONLY]: 5,
    [EXTENDED_ROLES.SCHEDULER_ONLY]: 4,
    [EXTENDED_ROLES.SUPPORT_STAFF]: 3,
    [EXTENDED_ROLES.PATIENT]: 2,
    [EXTENDED_ROLES.NO_ACCESS]: 1,
  };
  
  return levels[role] || 0;
};

/**
 * Validate user login credentials
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Object|null} User object if valid, null if invalid
 */
export const validateLogin = (email, password) => {
  try {
    const user = getUserByEmail(email);
    
    if (!user) {
      return null;
    }
    
    if (user.password !== password) {
      return null;
    }
    
    if (!user.isActive) {
      return null;
    }
    
    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    return {
      ...userWithoutPassword,
      lastLogin: new Date().toISOString(),
      loginCount: (user.loginCount || 0) + 1,
    };
  } catch (error) {
    errorHandler.logError(error, { operation: 'validate login', email, context: 'userSeeder' });
    return null;
  }
};

/**
 * Get quick login data for UI
 * @returns {Array} Array of quick login options
 */
/**
 * Get quick login data for UI
 * @returns {Array} Array of quick login options
 */
export const getQuickLoginOptions = () => {
  try {
    return getAllRoles()
      .filter(role => role.role !== EXTENDED_ROLES.NO_ACCESS)
      .map(role => ({
        role: role.role,
        label: role.name,
        email: role.email,
        description: role.description,
        department: role.department,
        level: role.level,
      }));
  } catch (error) {
    errorHandler.logError(error, { operation: 'get quick login options', context: 'userSeeder' });
    return [];
  }
};

export default {
  GENERATED_USERS,
  generateAllUsers,
  getUserByRole,
  getUserByEmail,
  getAllRoles,
  validateLogin,
  getQuickLoginOptions,
};