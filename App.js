/**
 * Healthcare Management System
 * Phase 2 Complete - All Layout Components Demo
 */
import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ThemeProvider, useTheme } from './theme/ThemeContext';
import { useLayout, PhoneOnly } from './components/Layout';

// Phase 1 - Navigation Components
import MainTopBar from './components/navigation/MainTopBar';
import BottomTabBar from './components/navigation/BottomTabBar';
import Sidebar from './components/navigation/Sidebar';
import { SpeedDialFAB } from './components/navigation/FloatingActionButton';

// Phase 2 - Layout Components
import DashboardLayout, { StatCard, ChartCard, QuickActionCard } from './components/layouts/DashboardLayout';
import ListLayout, { ListItem, GridItem } from './components/layouts/ListLayout';
import DetailLayout, { InfoRow, Section, Card } from './components/layouts/DetailLayout';
import AuthLayout, { FormInput, Checkbox, Button, SocialButton, Divider } from './components/layouts/AuthLayout';

// All Application Screens
import * as Screens from './screens';

// ==========================================
// DEMO SCREENS
// ==========================================

// Dashboard Demo
const DashboardDemo = () => {
  const { theme, spacing } = useTheme();

  const stats = [
    {
      title: 'Total Patients',
      value: '1,234',
      icon: 'account-group',
      iconColor: theme.colors.primary,
      trend: '+12%',
      trendDirection: 'up',
      subtitle: 'vs last month',
      onPress: () => Alert.alert('Stats', 'Total Patients clicked'),
    },
    {
      title: 'Appointments',
      value: '45',
      icon: 'calendar-clock',
      iconColor: theme.colors.secondary,
      trend: '+8%',
      trendDirection: 'up',
      subtitle: 'today',
    },
    {
      title: 'Revenue',
      value: '$12.5K',
      icon: 'cash',
      iconColor: theme.colors.success,
      trend: '-3%',
      trendDirection: 'down',
      subtitle: 'this week',
    },
    {
      title: 'Messages',
      value: '23',
      icon: 'message',
      iconColor: theme.colors.warning,
      trend: '+5',
      trendDirection: 'up',
      subtitle: 'unread',
    },
  ];

  const quickActions = [
    {
      icon: 'account-plus',
      title: 'Add Patient',
      subtitle: 'Register new',
      color: theme.colors.primary,
      onPress: () => Alert.alert('Action', 'Add Patient'),
    },
    {
      icon: 'calendar-plus',
      title: 'Schedule',
      subtitle: 'New appointment',
      color: theme.colors.secondary,
      onPress: () => Alert.alert('Action', 'Schedule'),
    },
    {
      icon: 'file-document',
      title: 'Records',
      subtitle: 'Medical files',
      color: theme.colors.success,
      onPress: () => Alert.alert('Action', 'Records'),
    },
    {
      icon: 'clipboard-text',
      title: 'Billing',
      subtitle: 'Invoices',
      color: theme.colors.warning,
      onPress: () => Alert.alert('Action', 'Billing'),
    },
  ];

  const charts = [
    {
      title: 'Patient Visits',
      subtitle: 'Last 7 days',
      height: 250,
      headerRight: (
        <TouchableOpacity>
          <Text style={{ color: theme.colors.primary }}>View All</Text>
        </TouchableOpacity>
      ),
      content: (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <MaterialCommunityIcons name="chart-line" size={48} color={theme.colors.textTertiary} />
          <Text style={{ marginTop: spacing[2], color: theme.colors.textSecondary }}>Chart placeholder</Text>
        </View>
      ),
    },
  ];

  const recentActivity = (
    <Card title="Recent Activity" subtitle="Last 24 hours">
      <InfoRow icon="account-check" label="Patient registered" value="John Doe - 2 hours ago" />
      <InfoRow icon="calendar-check" label="Appointment completed" value="Jane Smith - 3 hours ago" />
      <InfoRow icon="file-document" label="Report uploaded" value="Lab results - 5 hours ago" />
    </Card>
  );

  return <DashboardLayout stats={stats} quickActions={quickActions} charts={charts} recentActivity={recentActivity} />;
};

// List Demo
const ListDemo = () => {
  const { theme } = useTheme();
  const [filters, setFilters] = useState([{ label: 'Active' }, { label: 'Age: 25-40' }]);

  const patients = [
    {
      id: '1',
      title: 'John Doe',
      subtitle: 'Age: 35 • Male',
      description: 'Last visit: 2 days ago',
      leftIcon: 'account',
      leftIconColor: theme.colors.primary,
      badge: 'Active',
      badgeColor: theme.colors.success,
      rightContent: <MaterialCommunityIcons name="chevron-right" size={20} color={theme.colors.textTertiary} />,
    },
    {
      id: '2',
      title: 'Jane Smith',
      subtitle: 'Age: 28 • Female',
      description: 'Last visit: 1 week ago',
      leftIcon: 'account',
      leftIconColor: theme.colors.secondary,
      badge: 'Pending',
      badgeColor: theme.colors.warning,
      rightContent: <MaterialCommunityIcons name="chevron-right" size={20} color={theme.colors.textTertiary} />,
    },
    {
      id: '3',
      title: 'Robert Johnson',
      subtitle: 'Age: 42 • Male',
      description: 'Last visit: 3 days ago',
      leftIcon: 'account',
      leftIconColor: theme.colors.success,
      badge: 'Active',
      badgeColor: theme.colors.success,
      rightContent: <MaterialCommunityIcons name="chevron-right" size={20} color={theme.colors.textTertiary} />,
    },
  ];

  return (
    <ListLayout
      data={patients}
      renderItem={({ item }) => <ListItem {...item} onPress={() => Alert.alert('Patient', item.title)} />}
      keyExtractor={(item) => item.id}
      searchPlaceholder="Search patients..."
      onSearch={(text) => console.log('Search:', text)}
      filters={filters}
      onFilterRemove={(filter) => setFilters(filters.filter((f) => f !== filter))}
      onFilterPress={() => Alert.alert('Filters', 'Open filter modal')}
      onSortPress={() => Alert.alert('Sort', 'Open sort modal')}
      sortLabel="Name A-Z"
      emptyMessage="No patients found"
      emptyIcon="account-search"
    />
  );
};

// Detail Demo
const DetailDemo = () => {
  const { theme } = useTheme();

  const header = {
    title: 'John Doe',
    subtitle: 'Patient ID: #12345',
    description: 'Male • 35 years old • Blood Type: O+',
    icon: 'account',
    iconColor: theme.colors.primary,
    badge: 'Active',
    badgeColor: theme.colors.success,
    actions: [
      { label: 'Call', icon: 'phone', onPress: () => Alert.alert('Action', 'Call patient') },
      { label: 'Message', icon: 'message', primary: true, onPress: () => Alert.alert('Action', 'Message patient') },
    ],
    onBack: () => Alert.alert('Back', 'Go back'),
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: 'information' },
    { id: 'records', label: 'Records', icon: 'file-document', badge: 5 },
    { id: 'appointments', label: 'Appointments', icon: 'calendar' },
    { id: 'billing', label: 'Billing', icon: 'cash' },
  ];

  const renderContent = (activeTab) => {
    switch (activeTab) {
      case 'overview':
        return (
          <>
            <Section title="Contact Information">
              <Card>
                <InfoRow icon="email" label="Email" value="john.doe@example.com" />
                <InfoRow icon="phone" label="Phone" value="+1 234 567 8900" />
                <InfoRow icon="map-marker" label="Address" value="123 Main St, New York, NY 10001" />
              </Card>
            </Section>

            <Section title="Medical Information">
              <Card>
                <InfoRow icon="heart-pulse" label="Blood Pressure" value="120/80 mmHg" />
                <InfoRow icon="weight" label="Weight" value="75 kg" />
                <InfoRow icon="human-male-height" label="Height" value="180 cm" />
              </Card>
            </Section>

            <Section title="Recent Visits">
              <Card
                title="General Checkup"
                subtitle="Dr. Sarah Johnson • March 15, 2024"
                actions={[
                  { label: 'View Details', onPress: () => Alert.alert('View', 'Details') },
                  { label: 'Download', primary: true, onPress: () => Alert.alert('Download', 'Report') },
                ]}
              >
                <Text>Regular checkup completed. All vitals normal.</Text>
              </Card>
            </Section>
          </>
        );
      case 'records':
        return (
          <Section title="Medical Records">
            <Card title="Lab Results" subtitle="March 10, 2024">
              <Text>Blood test results available</Text>
            </Card>
            <Card title="X-Ray" subtitle="February 28, 2024">
              <Text>Chest X-ray scan</Text>
            </Card>
          </Section>
        );
      default:
        return (
          <View style={{ padding: 20, alignItems: 'center' }}>
            <Text>Content for {activeTab}</Text>
          </View>
        );
    }
  };

  return <DetailLayout header={header} tabs={tabs} defaultTab="overview">{renderContent}</DetailLayout>;
};

// Auth Demo
const AuthDemo = () => {
  const { theme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const logo = (
    <View style={{ alignItems: 'center' }}>
      <View
        style={{
          width: 80,
          height: 80,
          borderRadius: 40,
          backgroundColor: theme.colors.primary,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <MaterialCommunityIcons name="hospital-building" size={40} color="#FFFFFF" />
      </View>
    </View>
  );

  const footer = (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Text style={{ color: theme.colors.textSecondary }}>Don't have an account? </Text>
      <TouchableOpacity onPress={() => Alert.alert('Sign Up', 'Navigate to sign up')}>
        <Text style={{ color: theme.colors.primary, fontWeight: 'bold' }}>Sign Up</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <AuthLayout title="Welcome Back" subtitle="Sign in to continue to HealthCare" logo={logo} footer={footer}>
      <FormInput
        label="Email"
        placeholder="Enter your email"
        value={email}
        onChangeText={setEmail}
        icon="email"
        keyboardType="email-address"
      />

      <FormInput
        label="Password"
        placeholder="Enter your password"
        value={password}
        onChangeText={setPassword}
        icon="lock"
        secureTextEntry
      />

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Checkbox label="Remember me" checked={rememberMe} onPress={() => setRememberMe(!rememberMe)} />
        <TouchableOpacity onPress={() => Alert.alert('Forgot', 'Reset password')}>
          <Text style={{ color: theme.colors.primary, fontSize: 14 }}>Forgot Password?</Text>
        </TouchableOpacity>
      </View>

      <Button label="Sign In" onPress={() => Alert.alert('Sign In', `Email: ${email}`)} fullWidth />

      <Divider text="OR CONTINUE WITH" />

      <SocialButton provider="google" onPress={() => Alert.alert('Google', 'Sign in with Google')} />
      <SocialButton provider="apple" onPress={() => Alert.alert('Apple', 'Sign in with Apple')} />
    </AuthLayout>
  );
};

// ==========================================
// MAIN APP CONTENT
// ==========================================
const AppContent = () => {
  const { theme, fontsLoaded, fonts } = useTheme();
  const layout = useLayout();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showSidebar, setShowSidebar] = useState(false);

  if (!fontsLoaded) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={[styles.loadingText, { color: theme.colors.text, fontFamily: fonts.regular }]}>
          Loading fonts...
        </Text>
      </View>
    );
  }

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: 'view-dashboard' },
    { id: 'patients', label: 'Patients', icon: 'account-group' },
    { id: 'appointments', label: 'Appointments', icon: 'calendar' },
    { id: 'messages', label: 'Messages', icon: 'message' },
    { id: 'more', label: 'More', icon: 'dots-horizontal' },
  ];

  // All screen mappings
  const screens = {
    // Authentication
    'login': <Screens.LoginScreen navigation={{ navigate: (screen) => setActiveTab(screen.toLowerCase()) }} />,
    'register': <Screens.RegisterScreen navigation={{ navigate: (screen) => setActiveTab(screen.toLowerCase()) }} />,
    'forgot-password': <Screens.ForgotPasswordScreen navigation={{ navigate: (screen) => setActiveTab(screen.toLowerCase()) }} />,

    // Patient Screens
    'dashboard': <Screens.DashboardScreen navigation={{ navigate: (screen) => setActiveTab(screen.toLowerCase()) }} />,
    'profile': <Screens.ProfileScreen navigation={{ navigate: (screen) => setActiveTab(screen.toLowerCase()) }} />,
    'medical-records': <Screens.MedicalRecordsScreen />,
    'patient-appointments': <Screens.AppointmentsScreen />,

    // Provider Screens
    'provider-dashboard': <Screens.ProviderDashboardScreen />,
    'provider-schedule': <Screens.ProviderScheduleScreen />,
    'patient-list': <Screens.PatientListScreen />,

    // Appointment Screens
    'appointments': <Screens.AppointmentHistoryScreen />,
    'schedule-appointment': <Screens.ScheduleAppointmentScreen />,
    'appointment-details': <Screens.AppointmentDetailsScreen />,

    // Messaging Screens
    'messages': <Screens.ConversationsScreen />,
    'chat': <Screens.ChatScreen />,

    // Billing Screens
    'invoices': <Screens.InvoicesScreen />,
    'payments': <Screens.PaymentsScreen />,
    'insurance': <Screens.InsuranceScreen />,

    // Telehealth Screens
    'video-call': <Screens.VideoCallScreen />,
    'waiting-room': <Screens.WaitingRoomScreen />,

    // Settings Screens
    'settings': <Screens.AccountSettingsScreen />,
    'preferences': <Screens.PreferencesScreen />,
    'notifications': <Screens.NotificationsScreen />,

    // For patients grouping
    'patients': <Screens.PatientListScreen />,

    // More menu placeholder
    'more': <ListDemo />,
  };

  // Get screen title
  const getScreenTitle = () => {
    const titles = {
      'dashboard': 'Dashboard',
      'patients': 'Patients',
      'patient-list': 'Patient List',
      'appointments': 'Appointments',
      'schedule-appointment': 'Schedule Appointment',
      'messages': 'Messages',
      'chat': 'Chat',
      'invoices': 'Invoices',
      'payments': 'Payments',
      'insurance': 'Insurance',
      'video-call': 'Video Call',
      'waiting-room': 'Waiting Room',
      'settings': 'Settings',
      'preferences': 'Preferences',
      'notifications': 'Notifications',
      'profile': 'Profile',
      'medical-records': 'Medical Records',
      'provider-dashboard': 'Provider Dashboard',
      'provider-schedule': 'My Schedule',
      'more': 'More',
    };
    return titles[activeTab] || 'HealthCare';
  };

  return (
    <View style={[styles.appContainer, { backgroundColor: theme.colors.background }]}>
      {/* Top Bar */}
      {!['login', 'register', 'forgot-password'].includes(activeTab) && (
        <MainTopBar
          title={getScreenTitle()}
          onMenuPress={() => setShowSidebar(!showSidebar)}
          onSearchPress={() => Alert.alert('Search', 'Open search')}
          onNotificationPress={() => setActiveTab('notifications')}
          onProfilePress={() => setActiveTab('profile')}
          notificationCount={3}
        />
      )}

      {/* Content Area */}
      <View style={styles.contentArea}>
        {/* Sidebar - Only Desktop (1024px+) */}
        {!['login', 'register', 'forgot-password'].includes(activeTab) && layout.width >= 1024 && (
          <Sidebar
            activeItem={activeTab}
            onItemPress={(id) => {
              // Map sidebar items to screens
              const screenMap = {
                // Dashboard items
                'overview': 'dashboard',
                'analytics': 'dashboard',
                'reports': 'dashboard',

                // Patient items
                'patient-list': 'patients',
                'add-patient': 'patients',
                'patient-search': 'patients',

                // Appointment items
                'calendar': 'appointments',
                'appointment-list': 'appointments',
                'schedule': 'schedule-appointment',
                'pending': 'appointments',

                // Medical Records items
                'view-records': 'medical-records',
                'upload': 'medical-records',
                'lab-results': 'medical-records',

                // Billing items
                'invoices': 'invoices',
                'payments': 'payments',
                'insurance': 'insurance',

                // Messages items
                'inbox': 'messages',
                'sent': 'messages',
                'notifications': 'notifications',

                // Telehealth items
                'video-calls': 'video-call',
                'chat': 'chat',
                'prescriptions': 'medical-records',

                // Staff items
                'doctors': 'provider-dashboard',
                'nurses': 'provider-dashboard',
                'admin': 'provider-dashboard',

                // Settings items
                'profile': 'profile',
                'preferences': 'preferences',
                'security': 'settings',
                'about': 'settings',
              };
              setActiveTab(screenMap[id] || id);
            }}
          />
        )}

        {/* Mobile Sidebar Overlay - Show for screens < 1024px when menu button clicked */}
        {!['login', 'register', 'forgot-password'].includes(activeTab) && layout.width < 1024 && showSidebar && (
          <View style={styles.sidebarOverlay}>
            <TouchableOpacity style={styles.overlay} onPress={() => setShowSidebar(false)} activeOpacity={1} />
            <View style={styles.sidebarModal}>
              <Sidebar
                activeItem={activeTab}
                onItemPress={(id) => {
                  const screenMap = {
                    'overview': 'dashboard',
                    'analytics': 'dashboard',
                    'reports': 'dashboard',
                    'patient-list': 'patients',
                    'add-patient': 'patients',
                    'patient-search': 'patients',
                    'calendar': 'appointments',
                    'appointment-list': 'appointments',
                    'schedule': 'schedule-appointment',
                    'pending': 'appointments',
                    'view-records': 'medical-records',
                    'upload': 'medical-records',
                    'lab-results': 'medical-records',
                    'invoices': 'invoices',
                    'payments': 'payments',
                    'insurance': 'insurance',
                    'inbox': 'messages',
                    'sent': 'messages',
                    'notifications': 'notifications',
                    'video-calls': 'video-call',
                    'chat': 'chat',
                    'prescriptions': 'medical-records',
                    'doctors': 'provider-dashboard',
                    'nurses': 'provider-dashboard',
                    'admin': 'provider-dashboard',
                    'profile': 'profile',
                    'preferences': 'preferences',
                    'security': 'settings',
                    'about': 'settings',
                  };
                  setActiveTab(screenMap[id] || id);
                  setShowSidebar(false);
                }}
              />
            </View>
          </View>
        )}

        {/* Main Content */}
        <View style={styles.mainContent}>
          {screens[activeTab] || (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
              <MaterialCommunityIcons name="alert-circle" size={64} color={theme.colors.warning} />
              <Text style={{ marginTop: 16, fontSize: 18, color: theme.colors.text }}>
                Screen not found: {activeTab}
              </Text>
              <TouchableOpacity
                onPress={() => setActiveTab('dashboard')}
                style={{ marginTop: 16, paddingHorizontal: 24, paddingVertical: 12, backgroundColor: theme.colors.primary, borderRadius: 8 }}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>Go to Dashboard</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      {/* Bottom Tab Bar - Show on screens < 1024px (not desktop) */}
      {!['login', 'register', 'forgot-password'].includes(activeTab) && layout.width < 1024 && (
        <BottomTabBar tabs={tabs} activeTab={activeTab} onTabPress={setActiveTab} />
      )}

      {/* Floating Action Button - Positioned above bottom bar when visible */}
      {!['login', 'register', 'forgot-password'].includes(activeTab) && (
        <SpeedDialFAB
          mainIcon="plus"
          bottomOffset={layout.width < 1024 ? 56 : 0}
          actions={[
            { id: 'add-patient', label: 'Add Patient', icon: 'account-plus', onPress: () => setActiveTab('patients') },
            { id: 'schedule', label: 'Schedule', icon: 'calendar-plus', onPress: () => setActiveTab('schedule-appointment') },
            { id: 'message', label: 'Message', icon: 'message-plus', onPress: () => setActiveTab('messages') },
          ]}
        />
      )}

      <StatusBar style="auto" />
    </View>
  );
};

// ==========================================
// MAIN APP COMPONENT
// ==========================================
export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

// ==========================================
// STYLES
// ==========================================
const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  appContainer: {
    flex: 1,
  },
  contentArea: {
    flex: 1,
    flexDirection: 'row',
  },
  mainContent: {
    flex: 1,
  },
  sidebarOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sidebarModal: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 280,
    backgroundColor: '#FFFFFF',
  },
});
