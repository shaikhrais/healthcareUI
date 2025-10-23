// Authentication Screens
export * from './auth';

// Patient Screens
export * from './patient';

// Provider Screens
export { default as ProviderDashboardScreen } from './provider/ProviderDashboardScreen';
export { default as ProviderScheduleScreen } from './provider/ProviderScheduleScreen';
export { default as PatientListScreen } from './provider/PatientListScreen';

// Appointment Screens
export { default as ScheduleAppointmentScreen } from './appointments/ScheduleAppointmentScreen';
export { default as AppointmentDetailsScreen } from './appointments/AppointmentDetailsScreen';
export { default as AppointmentHistoryScreen } from './appointments/AppointmentHistoryScreen';

// Messaging Screens
export { default as ConversationsScreen } from './messaging/ConversationsScreen';
export { default as ChatScreen } from './messaging/ChatScreen';

// Billing Screens
export { default as InvoicesScreen } from './billing/InvoicesScreen';
export { default as PaymentsScreen } from './billing/PaymentsScreen';
export { default as InsuranceScreen } from './billing/InsuranceScreen';

// Telehealth Screens
export { default as VideoCallScreen } from './telehealth/VideoCallScreen';
export { default as WaitingRoomScreen } from './telehealth/WaitingRoomScreen';

// Settings Screens
export { default as AccountSettingsScreen } from './settings/AccountSettingsScreen';
export { default as PreferencesScreen } from './settings/PreferencesScreen';
export { default as NotificationsScreen } from './settings/NotificationsScreen';
