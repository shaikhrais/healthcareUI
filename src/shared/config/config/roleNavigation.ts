/**
 * Role-Based Navigation Configuration
 * Defines which navigation items are visible for each role
 */

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  path: string;
  badge?: string;
  children?: NavItem[];
}

export type UserRole =
  | 'owner'
  | 'full_access'
  | 'admin_billing'
  | 'admin_scheduling'
  | 'admin_reports'
  | 'practitioner_frontdesk'
  | 'practitioner_limited'
  | 'frontdesk_only'
  | 'billing_only'
  | 'scheduler_only'
  | 'support_staff'
  | 'patient'
  | 'no_access';

export const ROLE_LEVEL: Record<UserRole, number> = {
  owner: 13,
  full_access: 12,
  admin_billing: 11,
  admin_scheduling: 10,
  admin_reports: 9,
  practitioner_frontdesk: 8,
  practitioner_limited: 7,
  frontdesk_only: 6,
  billing_only: 5,
  scheduler_only: 4,
  support_staff: 3,
  patient: 2,
  no_access: 1,
};

// All possible navigation items
const NAV_ITEMS = {
  dashboard: {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'grid',
    path: '/dashboard',
  },
  schedule: {
    id: 'schedule',
    label: 'Schedule',
    icon: 'calendar',
    path: '/schedule',
  },
  mySchedule: {
    id: 'my-schedule',
    label: 'My Schedule',
    icon: 'calendar',
    path: '/my-schedule',
  },
  patients: {
    id: 'patients',
    label: 'Patients',
    icon: 'users',
    path: '/patients',
  },
  myPatients: {
    id: 'my-patients',
    label: 'My Patients',
    icon: 'users',
    path: '/my-patients',
  },
  treatments: {
    id: 'treatments',
    label: 'Treatments',
    icon: 'activity',
    path: '/treatments',
  },
  billing: {
    id: 'billing',
    label: 'Billing',
    icon: 'dollar-sign',
    path: '/billing',
  },
  insurance: {
    id: 'insurance',
    label: 'Insurance',
    icon: 'shield',
    path: '/insurance',
  },
  clinicalNotes: {
    id: 'clinical-notes',
    label: 'Clinical Notes',
    icon: 'file-text',
    path: '/clinical-notes',
  },
  myNotes: {
    id: 'my-notes',
    label: 'My Notes',
    icon: 'file-text',
    path: '/my-notes',
  },
  tasks: {
    id: 'tasks',
    label: 'Tasks',
    icon: 'check-square',
    path: '/tasks',
  },
  myTasks: {
    id: 'my-tasks',
    label: 'My Tasks',
    icon: 'check-square',
    path: '/my-tasks',
  },
  messaging: {
    id: 'messaging',
    label: 'Messaging',
    icon: 'message-square',
    path: '/messaging',
  },
  staff: {
    id: 'staff',
    label: 'Staff',
    icon: 'briefcase',
    path: '/staff',
  },
  reports: {
    id: 'reports',
    label: 'Reports',
    icon: 'bar-chart-2',
    path: '/reports',
  },
  analytics: {
    id: 'analytics',
    label: 'Analytics',
    icon: 'trending-up',
    path: '/analytics',
  },
  settings: {
    id: 'settings',
    label: 'Settings',
    icon: 'settings',
    path: '/settings',
  },
  checkIn: {
    id: 'check-in',
    label: 'Check-In',
    icon: 'user-check',
    path: '/check-in',
  },
  waitlist: {
    id: 'waitlist',
    label: 'Waitlist',
    icon: 'clock',
    path: '/waitlist',
  },
  appointments: {
    id: 'appointments',
    label: 'Appointments',
    icon: 'calendar-check',
    path: '/appointments',
  },
  shifts: {
    id: 'shifts',
    label: 'Shifts',
    icon: 'clock',
    path: '/shifts',
  },
  // Patient portal items
  myAppointments: {
    id: 'my-appointments',
    label: 'My Appointments',
    icon: 'calendar',
    path: '/patient/appointments',
  },
  bookAppointment: {
    id: 'book-appointment',
    label: 'Book Appointment',
    icon: 'plus-circle',
    path: '/patient/book',
  },
  myRecords: {
    id: 'my-records',
    label: 'My Records',
    icon: 'file',
    path: '/patient/records',
  },
  myProfile: {
    id: 'my-profile',
    label: 'My Profile',
    icon: 'user',
    path: '/patient/profile',
  },
  myBilling: {
    id: 'my-billing',
    label: 'My Billing',
    icon: 'credit-card',
    path: '/patient/billing',
  },
};

// Role-specific navigation configurations
export const ROLE_NAVIGATION: Record<UserRole, NavItem[]> = {
  // Owner - Full system access
  owner: [
    NAV_ITEMS.dashboard,
    NAV_ITEMS.schedule,
    NAV_ITEMS.patients,
    NAV_ITEMS.treatments,
    NAV_ITEMS.billing,
    NAV_ITEMS.insurance,
    NAV_ITEMS.clinicalNotes,
    NAV_ITEMS.tasks,
    NAV_ITEMS.messaging,
    NAV_ITEMS.staff,
    NAV_ITEMS.reports,
    NAV_ITEMS.analytics,
    NAV_ITEMS.settings,
  ],

  // Full Access - Everything except owner-specific features
  full_access: [
    NAV_ITEMS.dashboard,
    NAV_ITEMS.schedule,
    NAV_ITEMS.patients,
    NAV_ITEMS.treatments,
    NAV_ITEMS.billing,
    NAV_ITEMS.insurance,
    NAV_ITEMS.clinicalNotes,
    NAV_ITEMS.tasks,
    NAV_ITEMS.messaging,
    NAV_ITEMS.reports,
    NAV_ITEMS.analytics,
    NAV_ITEMS.settings,
  ],

  // Admin Billing - Financial focus
  admin_billing: [
    NAV_ITEMS.dashboard,
    NAV_ITEMS.billing,
    NAV_ITEMS.insurance,
    NAV_ITEMS.patients, // Limited view
    NAV_ITEMS.reports, // Financial reports only
    NAV_ITEMS.treatments, // View pricing
  ],

  // Admin Scheduling - Scheduling focus
  admin_scheduling: [
    NAV_ITEMS.dashboard,
    NAV_ITEMS.schedule,
    NAV_ITEMS.appointments,
    NAV_ITEMS.waitlist,
    NAV_ITEMS.shifts,
    NAV_ITEMS.checkIn,
    NAV_ITEMS.patients, // View for scheduling
    NAV_ITEMS.reports, // Scheduling reports
  ],

  // Admin Reports - Analytics and reporting
  admin_reports: [
    NAV_ITEMS.dashboard,
    NAV_ITEMS.reports,
    NAV_ITEMS.analytics,
    NAV_ITEMS.schedule, // View only
    NAV_ITEMS.patients, // View for reporting
    NAV_ITEMS.billing, // View for reporting
  ],

  // Practitioner Front Desk - Clinical + Reception
  practitioner_frontdesk: [
    NAV_ITEMS.dashboard,
    NAV_ITEMS.mySchedule,
    NAV_ITEMS.schedule,
    NAV_ITEMS.patients,
    NAV_ITEMS.checkIn,
    NAV_ITEMS.clinicalNotes,
    NAV_ITEMS.tasks,
    NAV_ITEMS.waitlist,
    NAV_ITEMS.messaging,
  ],

  // Practitioner Limited - Clinical only
  practitioner_limited: [
    NAV_ITEMS.dashboard,
    NAV_ITEMS.mySchedule,
    NAV_ITEMS.myPatients,
    NAV_ITEMS.myNotes,
    NAV_ITEMS.myTasks,
  ],

  // Front Desk Only - Reception duties
  frontdesk_only: [
    NAV_ITEMS.dashboard,
    NAV_ITEMS.checkIn,
    NAV_ITEMS.schedule,
    NAV_ITEMS.appointments,
    NAV_ITEMS.waitlist,
    NAV_ITEMS.patients, // Demographics only
  ],

  // Billing Only - Payment processing
  billing_only: [
    NAV_ITEMS.dashboard,
    NAV_ITEMS.billing,
    NAV_ITEMS.patients, // Billing info only
    NAV_ITEMS.treatments, // View pricing
  ],

  // Scheduler Only - Appointment booking
  scheduler_only: [
    NAV_ITEMS.dashboard,
    NAV_ITEMS.schedule,
    NAV_ITEMS.appointments,
    NAV_ITEMS.waitlist,
    NAV_ITEMS.shifts, // View only
  ],

  // Support Staff - Limited task access
  support_staff: [
    NAV_ITEMS.dashboard,
    NAV_ITEMS.myTasks,
    NAV_ITEMS.messaging, // Limited
  ],

  // Patient - Patient portal
  patient: [
    NAV_ITEMS.dashboard,
    NAV_ITEMS.myAppointments,
    NAV_ITEMS.bookAppointment,
    NAV_ITEMS.myRecords,
    NAV_ITEMS.messaging,
    NAV_ITEMS.myProfile,
    NAV_ITEMS.myBilling,
  ],

  // No Access - Empty navigation
  no_access: [],
};

// Permission helpers
export const hasMinimumRole = (userRole: UserRole, minimumRole: UserRole): boolean => {
  return ROLE_LEVEL[userRole] >= ROLE_LEVEL[minimumRole];
};

export const canAccessRoute = (userRole: UserRole, route: string): boolean => {
  const userNav = ROLE_NAVIGATION[userRole];
  return userNav.some(item => item.path === route || item.children?.some(child => child.path === route));
};

export const getNavigationForRole = (role: UserRole): NavItem[] => {
  return ROLE_NAVIGATION[role] || [];
};

// Feature permissions by role
export interface RolePermissions {
  canViewAllPatients: boolean;
  canViewOwnPatients: boolean;
  canEditPatient: boolean;
  canViewAllSchedules: boolean;
  canEditSchedule: boolean;
  canAccessBilling: boolean;
  canProcessPayments: boolean;
  canAccessInsurance: boolean;
  canViewAllClinicalNotes: boolean;
  canCreateClinicalNotes: boolean;
  canSignClinicalNotes: boolean;
  canAccessReports: boolean;
  canAccessAnalytics: boolean;
  canManageStaff: boolean;
  canManageSettings: boolean;
  canCheckInPatients: boolean;
  canManageWaitlist: boolean;
  canManageTasks: boolean;
  canAccessMessaging: boolean;
}

export const getRolePermissions = (role: UserRole): RolePermissions => {
  const level = ROLE_LEVEL[role];

  return {
    // Patient access
    canViewAllPatients: level >= ROLE_LEVEL.frontdesk_only,
    canViewOwnPatients: level >= ROLE_LEVEL.patient,
    canEditPatient: level >= ROLE_LEVEL.practitioner_frontdesk,

    // Schedule access
    canViewAllSchedules: level >= ROLE_LEVEL.scheduler_only,
    canEditSchedule: level >= ROLE_LEVEL.scheduler_only,

    // Billing access
    canAccessBilling: level >= ROLE_LEVEL.billing_only || role === 'admin_billing',
    canProcessPayments: level >= ROLE_LEVEL.billing_only || role === 'admin_billing',

    // Insurance access
    canAccessInsurance: level >= ROLE_LEVEL.admin_billing,

    // Clinical notes
    canViewAllClinicalNotes: level >= ROLE_LEVEL.practitioner_frontdesk,
    canCreateClinicalNotes: level >= ROLE_LEVEL.practitioner_limited,
    canSignClinicalNotes: level >= ROLE_LEVEL.practitioner_limited,

    // Reports and analytics
    canAccessReports:
      level >= ROLE_LEVEL.admin_reports ||
      role === 'admin_billing' ||
      role === 'admin_scheduling',
    canAccessAnalytics: level >= ROLE_LEVEL.admin_reports,

    // Staff management
    canManageStaff: level >= ROLE_LEVEL.owner,

    // Settings
    canManageSettings: level >= ROLE_LEVEL.owner,

    // Check-in
    canCheckInPatients: level >= ROLE_LEVEL.frontdesk_only,

    // Waitlist
    canManageWaitlist: level >= ROLE_LEVEL.scheduler_only,

    // Tasks
    canManageTasks: level >= ROLE_LEVEL.support_staff,

    // Messaging
    canAccessMessaging: level >= ROLE_LEVEL.support_staff || role === 'patient',
  };
};

// Export for use in components
export default {
  ROLE_NAVIGATION,
  ROLE_LEVEL,
  hasMinimumRole,
  canAccessRoute,
  getNavigationForRole,
  getRolePermissions,
};
