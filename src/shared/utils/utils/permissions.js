/**
 * Role-Based Access Control (RBAC) Permissions
 *
 * Roles in order of access level (high to low):
 * 1. full_access - Full access to everything
 * 2. admin_billing - Administrative / All Billing
 * 3. practitioner_frontdesk - Practitioner / Front Desk
 * 4. practitioner_limited - Practitioner (Limited)
 * 5. no_access - No administrative access
 */
import { errorHandler } from '../../utilities/errorHandler';

// Role definitions
export const ROLES = {
  FULL_ACCESS: 'full_access',
  ADMIN_BILLING: 'admin_billing',
  PRACTITIONER_FRONTDESK: 'practitioner_frontdesk',
  PRACTITIONER_LIMITED: 'practitioner_limited',
  NO_ACCESS: 'no_access',
};

// Role hierarchy (higher number = more access)
const ROLE_LEVELS = {
  [ROLES.FULL_ACCESS]: 5,
  [ROLES.ADMIN_BILLING]: 4,
  [ROLES.PRACTITIONER_FRONTDESK]: 3,
  [ROLES.PRACTITIONER_LIMITED]: 2,
  [ROLES.NO_ACCESS]: 1,
};

// Detailed permissions by role
export const ROLE_PERMISSIONS = {
  [ROLES.FULL_ACCESS]: {
    // Navigation
    canViewSchedule: true,
    canViewDay: true,
    canViewPatients: true,
    canViewStaff: true,
    canViewReports: true,
    canViewSettings: true,

    // Patients
    canCreatePatient: true,
    canEditPatient: true,
    canDeletePatient: true,
    canViewAllPatients: true,
    canViewPatientCharts: true,
    canViewPatientBilling: true,
    canExportPatients: true,

    // Appointments
    canCreateAppointment: true,
    canEditAppointment: true,
    canDeleteAppointment: true,
    canCancelAppointment: true,
    canViewAllAppointments: true,
    canManageWaitlist: true,

    // Staff
    canCreateStaff: true,
    canEditStaff: true,
    canDeleteStaff: true,
    canViewAllStaff: true,
    canManageStaffSchedule: true,
    canViewStaffPerformance: true,

    // Billing
    canAccessBilling: true,
    canCreateInvoice: true,
    canProcessPayment: true,
    canRefund: true,
    canViewAllBilling: true,
    canExportBilling: true,

    // Reports
    canViewAllReports: true,
    canExportReports: true,
    canCreateCustomReports: true,

    // Settings
    canManageClinicSettings: true,
    canManageIntegrations: true,
    canManageRoles: true,
    canManageTreatments: true,
    canManageForms: true,

    // Tasks
    canCreateTask: true,
    canEditTask: true,
    canDeleteTask: true,
    canAssignTasks: true,
    canViewAllTasks: true,

    // Other
    canViewSharedCharts: true,
    canManageShifts: true,
    canSendMessages: true,
    canAccessAPI: true,
  },

  [ROLES.ADMIN_BILLING]: {
    // Navigation
    canViewSchedule: true,
    canViewDay: true,
    canViewPatients: true,
    canViewStaff: true,
    canViewReports: true,
    canViewSettings: false, // Limited settings

    // Patients
    canCreatePatient: true,
    canEditPatient: true,
    canDeletePatient: false, // Cannot delete
    canViewAllPatients: true,
    canViewPatientCharts: false,
    canViewPatientBilling: true,
    canExportPatients: true,

    // Appointments
    canCreateAppointment: true,
    canEditAppointment: true,
    canDeleteAppointment: false,
    canCancelAppointment: true,
    canViewAllAppointments: true,
    canManageWaitlist: true,

    // Staff
    canCreateStaff: false,
    canEditStaff: false,
    canDeleteStaff: false,
    canViewAllStaff: true,
    canManageStaffSchedule: false,
    canViewStaffPerformance: true,

    // Billing
    canAccessBilling: true,
    canCreateInvoice: true,
    canProcessPayment: true,
    canRefund: true,
    canViewAllBilling: true,
    canExportBilling: true,

    // Reports
    canViewAllReports: true,
    canExportReports: true,
    canCreateCustomReports: false,

    // Settings
    canManageClinicSettings: false,
    canManageIntegrations: false,
    canManageRoles: false,
    canManageTreatments: true,
    canManageForms: false,

    // Tasks
    canCreateTask: true,
    canEditTask: true,
    canDeleteTask: true,
    canAssignTasks: true,
    canViewAllTasks: true,

    // Other
    canViewSharedCharts: false,
    canManageShifts: true,
    canSendMessages: true,
    canAccessAPI: false,
  },

  [ROLES.PRACTITIONER_FRONTDESK]: {
    // Navigation
    canViewSchedule: true,
    canViewDay: true,
    canViewPatients: true,
    canViewStaff: true,
    canViewReports: false,
    canViewSettings: false,

    // Patients
    canCreatePatient: true,
    canEditPatient: true,
    canDeletePatient: false,
    canViewAllPatients: true,
    canViewPatientCharts: true, // Can view charts
    canViewPatientBilling: false,
    canExportPatients: false,

    // Appointments
    canCreateAppointment: true,
    canEditAppointment: true,
    canDeleteAppointment: false,
    canCancelAppointment: true,
    canViewAllAppointments: true,
    canManageWaitlist: true,

    // Staff
    canCreateStaff: false,
    canEditStaff: false,
    canDeleteStaff: false,
    canViewAllStaff: true,
    canManageStaffSchedule: false,
    canViewStaffPerformance: false,

    // Billing
    canAccessBilling: false,
    canCreateInvoice: false,
    canProcessPayment: false,
    canRefund: false,
    canViewAllBilling: false,
    canExportBilling: false,

    // Reports
    canViewAllReports: false,
    canExportReports: false,
    canCreateCustomReports: false,

    // Settings
    canManageClinicSettings: false,
    canManageIntegrations: false,
    canManageRoles: false,
    canManageTreatments: false,
    canManageForms: false,

    // Tasks
    canCreateTask: true,
    canEditTask: true,
    canDeleteTask: false,
    canAssignTasks: false,
    canViewAllTasks: false, // Only own tasks

    // Other
    canViewSharedCharts: true,
    canManageShifts: false,
    canSendMessages: true,
    canAccessAPI: false,
  },

  [ROLES.PRACTITIONER_LIMITED]: {
    // Navigation
    canViewSchedule: true,
    canViewDay: true,
    canViewPatients: true,
    canViewStaff: false,
    canViewReports: false,
    canViewSettings: false,

    // Patients
    canCreatePatient: true,
    canEditPatient: true,
    canDeletePatient: false,
    canViewAllPatients: false, // Only own patients
    canViewPatientCharts: false, // Only own charts
    canViewPatientBilling: false,
    canExportPatients: false,

    // Appointments
    canCreateAppointment: true,
    canEditAppointment: true,
    canDeleteAppointment: false,
    canCancelAppointment: false,
    canViewAllAppointments: false, // Only own appointments
    canManageWaitlist: false,

    // Staff
    canCreateStaff: false,
    canEditStaff: false,
    canDeleteStaff: false,
    canViewAllStaff: false,
    canManageStaffSchedule: false,
    canViewStaffPerformance: false,

    // Billing
    canAccessBilling: false,
    canCreateInvoice: false,
    canProcessPayment: false,
    canRefund: false,
    canViewAllBilling: false,
    canExportBilling: false,

    // Reports
    canViewAllReports: false,
    canExportReports: false,
    canCreateCustomReports: false,

    // Settings
    canManageClinicSettings: false,
    canManageIntegrations: false,
    canManageRoles: false,
    canManageTreatments: false,
    canManageForms: false,

    // Tasks
    canCreateTask: true,
    canEditTask: true,
    canDeleteTask: false,
    canAssignTasks: false,
    canViewAllTasks: false, // Only own tasks

    // Other
    canViewSharedCharts: false, // Need explicit permission
    canManageShifts: false,
    canSendMessages: false,
    canAccessAPI: false,
  },

  [ROLES.NO_ACCESS]: {
    // Minimal access - can only view own profile
    canViewSchedule: false,
    canViewDay: false,
    canViewPatients: false,
    canViewStaff: false,
    canViewReports: false,
    canViewSettings: false,
    canCreatePatient: false,
    canEditPatient: false,
    canDeletePatient: false,
    canViewAllPatients: false,
    canViewPatientCharts: false,
    canViewPatientBilling: false,
    canExportPatients: false,
    canCreateAppointment: false,
    canEditAppointment: false,
    canDeleteAppointment: false,
    canCancelAppointment: false,
    canViewAllAppointments: false,
    canManageWaitlist: false,
    canCreateStaff: false,
    canEditStaff: false,
    canDeleteStaff: false,
    canViewAllStaff: false,
    canManageStaffSchedule: false,
    canViewStaffPerformance: false,
    canAccessBilling: false,
    canCreateInvoice: false,
    canProcessPayment: false,
    canRefund: false,
    canViewAllBilling: false,
    canExportBilling: false,
    canViewAllReports: false,
    canExportReports: false,
    canCreateCustomReports: false,
    canManageClinicSettings: false,
    canManageIntegrations: false,
    canManageRoles: false,
    canManageTreatments: false,
    canManageForms: false,
    canCreateTask: false,
    canEditTask: false,
    canDeleteTask: false,
    canAssignTasks: false,
    canViewAllTasks: false,
    canViewSharedCharts: false,
    canManageShifts: false,
    canSendMessages: false,
    canAccessAPI: false,
  },
};

/**
 * Check if user has a specific permission
 * @param {Object} user - User object with role
 * @param {String} permission - Permission name
 * @returns {Boolean}
 */
export const hasPermission = (user, permission) => {
  try {
    if (!user) {
      return false;
    }

    if (!permission || typeof permission !== 'string') {
      return false;
    }

    if (!user.role) return false;

    const rolePermissions = ROLE_PERMISSIONS[user.role];
    if (!rolePermissions) return false;

    // Check role-based permission
    const hasRolePermission = rolePermissions[permission] === true;

    // Check individual permission overrides
    if (user.permissions && permission in user.permissions) {
      return user.permissions[permission] === true;
    }

    return hasRolePermission;
  } catch (error) {
    errorHandler.logError(error, { operation: 'check permission', permission, userRole: user?.role });
    return false; // Default to no permission on error
  }
};

/**
 * Check if user has any of the specified permissions
 * @param {Object} user - User object
 * @param {Array} permissions - Array of permission names
 * @returns {Boolean}
 */
export const hasAnyPermission = (user, permissions) => {
  try {
    if (!user) return false;
    if (!Array.isArray(permissions) || permissions.length === 0) return false;

    return permissions.some(permission => hasPermission(user, permission));
  } catch (error) {
    errorHandler.logError(error, { operation: 'check any permission', permissionsCount: permissions?.length });
    return false;
  }
};

/**
 * Check if user has all specified permissions
 * @param {Object} user - User object
 * @param {Array} permissions - Array of permission names
 * @returns {Boolean}
 */
export const hasAllPermissions = (user, permissions) => {
  try {
    if (!user) return false;
    if (!Array.isArray(permissions) || permissions.length === 0) return false;

    return permissions.every(permission => hasPermission(user, permission));
  } catch (error) {
    errorHandler.logError(error, { operation: 'check all permissions', permissionsCount: permissions?.length });
    return false;
  }
};

/**
 * Check if user role is equal to or higher than required role
 * @param {Object} user - User object
 * @param {String} requiredRole - Required role
 * @returns {Boolean}
 */
export const hasRole = (user, requiredRole) => {
  try {
    if (!user) return false;
    if (!requiredRole || typeof requiredRole !== 'string') return false;

    if (!user.role) return false;

    const userLevel = ROLE_LEVELS[user.role] || 0;
    const requiredLevel = ROLE_LEVELS[requiredRole] || 0;

    return userLevel >= requiredLevel;
  } catch (error) {
    errorHandler.logError(error, { operation: 'check role', userRole: user?.role, requiredRole });
    return false;
  }
};

/**
 * Get all permissions for a user
 * @param {Object} user - User object
 * @returns {Object} All permissions
 */
export const getUserPermissions = (user) => {
  try {
    if (!user) return {};

    if (!user.role) return {};

    const rolePermissions = ROLE_PERMISSIONS[user.role] || {};
    const userPermissions = user.permissions || {};

    // Merge role permissions with individual overrides
    return { ...rolePermissions, ...userPermissions };
  } catch (error) {
    errorHandler.logError(error, { operation: 'get user permissions', userRole: user?.role });
    return {};
  }
};

/**
 * Get role display name
 * @param {String} role - Role key
 * @returns {String} Display name
 */
export const getRoleDisplayName = (role) => {
  try {
    const roleNames = {
      [ROLES.FULL_ACCESS]: 'Full Access',
      [ROLES.ADMIN_BILLING]: 'Admin / Billing',
      [ROLES.PRACTITIONER_FRONTDESK]: 'Practitioner / Front Desk',
      [ROLES.PRACTITIONER_LIMITED]: 'Practitioner (Limited)',
      [ROLES.NO_ACCESS]: 'No Access',
    };

    return roleNames[role] || role || 'Unknown Role';
  } catch (error) {
    errorHandler.logError(error, { operation: 'get role display name', role });
    return role || 'Unknown Role';
  }
};

/**
 * Get navigation items based on user permissions
 * @param {Object} user - User object
 * @returns {Array} Allowed navigation items
 */
export const getAllowedNavItems = (user) => {
  try {
    const allNavItems = [
      { name: 'Day', permission: 'canViewDay' },
      { name: 'Schedule', permission: 'canViewSchedule' },
      { name: 'Patients', permission: 'canViewPatients' },
      { name: 'Staff', permission: 'canViewStaff' },
      { name: 'Reports', permission: 'canViewReports' },
      { name: 'Settings', permission: 'canViewSettings' },
    ];

    return allNavItems.filter(item => hasPermission(user, item.permission));
  } catch (error) {
    errorHandler.logError(error, { operation: 'get allowed nav items', userRole: user?.role });
    return []; // Return empty array on error
  }
};

export default {
  ROLES,
  ROLE_PERMISSIONS,
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  hasRole,
  getUserPermissions,
  getRoleDisplayName,
  getAllowedNavItems,
};
