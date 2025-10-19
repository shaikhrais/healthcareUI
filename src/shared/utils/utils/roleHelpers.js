// Jane App Role System Helpers
import { errorHandler } from '../../utilities/errorHandler';

// Memoized role mappings
const roleNames = {
  full_access: 'Full Access',
  admin_billing: 'Admin / Billing',
  practitioner_frontdesk: 'Practitioner / Front Desk',
  practitioner_limited: 'Practitioner (Limited)',
  no_access: 'No Access'
};

const roleColors = {
  full_access: '#667eea',
  admin_billing: '#f093fb',
  practitioner_frontdesk: '#4facfe',
  practitioner_limited: '#43e97b',
  no_access: '#999'
};

const roleIcons = {
  full_access: '👑',
  admin_billing: '💰',
  practitioner_frontdesk: '🏥',
  practitioner_limited: '🔒',
  no_access: '🚫'
};

export const ROLES = {
  FULL_ACCESS: 'full_access',
  ADMIN_BILLING: 'admin_billing',
  PRACTITIONER_FRONTDESK: 'practitioner_frontdesk',
  PRACTITIONER_LIMITED: 'practitioner_limited',
  NO_ACCESS: 'no_access'
};

export const getRoleDisplayName = (role) => {
  try {
    return roleNames[role] || role || 'Unknown Role';
  } catch (error) {
    errorHandler.logError(error, { operation: 'get role display name', role });
    return role || 'Unknown Role';
  }
};

export const getRoleColor = (role) => {
  try {
    return roleColors[role] || '#666';
  } catch (error) {
    errorHandler.logError(error, { operation: 'get role color', role });
    return '#666';
  }
};

export const getRoleIcon = (role) => {
  try {
    return roleIcons[role] || '👤';
  } catch (error) {
    errorHandler.logError(error, { operation: 'get role icon', role });
    return '👤';
  }
};

// Permission Checkers
/**
 * Checks if the user has access to billing.
 * @param {Object} user - The user object.
 * @returns {boolean}
 */
export const canAccessBilling = (user) => {
  try {
    return user?.permissions?.accessBilling === true;
  } catch (error) {
    errorHandler.logError(error, { operation: 'check billing access', userRole: user?.role });
    return false;
  }
};

/**
 * Checks if the user can view shared charts.
 * @param {Object} user - The user object.
 * @returns {boolean}
 */
export const canViewSharedCharts = (user) => {
  try {
    return user?.permissions?.viewChartsShared === true;
  } catch (error) {
    errorHandler.logError(error, { operation: 'check shared charts access', userRole: user?.role });
    return false;
  }
};

/**
 * Checks if the user can manage shifts.
 * @param {Object} user - The user object.
 * @returns {boolean}
 */
export const canManageShifts = (user) => {
  try {
    return user?.permissions?.manageShifts === true ||
           [ROLES.FULL_ACCESS, ROLES.ADMIN_BILLING].includes(user?.role);
  } catch (error) {
    errorHandler.logError(error, { operation: 'check shift management access', userRole: user?.role });
    return false;
  }
};

/**
 * Checks if the user can view all patients.
 * @param {Object} user - The user object.
 * @returns {boolean}
 */
export const canViewAllPatients = (user) => {
  try {
    return [
      ROLES.FULL_ACCESS,
      ROLES.ADMIN_BILLING,
      ROLES.PRACTITIONER_FRONTDESK
    ].includes(user?.role);
  } catch (error) {
    errorHandler.logError(error, { operation: 'check all patients access', userRole: user?.role });
    return false;
  }
};

/**
 * Checks if the user is an admin.
 * @param {Object} user - The user object.
 * @returns {boolean}
 */
export const isAdmin = (user) => {
  try {
    return [ROLES.FULL_ACCESS, ROLES.ADMIN_BILLING].includes(user?.role);
  } catch (error) {
    errorHandler.logError(error, { operation: 'check admin status', userRole: user?.role });
    return false;
  }
};
