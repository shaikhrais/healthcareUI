/**
 * App Navigator - Main navigation structure for the Healthcare Mobile App
 */
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { View, Text } from 'react-native';
import { List } from 'react-native-paper';
import PlatformUtils from '../../shared/utils/PlatformUtils';

// Auth Screens
import LoginScreen from '../../screens/auth/LoginScreen';
import RegistrationScreen from '../../screens/auth/RegistrationScreen';
import EmailVerificationScreen from '../../screens/auth/EmailVerificationScreen';
import PhoneVerificationScreen from '../../screens/auth/PhoneVerificationScreen';
import ForgotPasswordScreen from '../../screens/auth/ForgotPasswordScreen';

// Patient Portal Screens
import DashboardScreen from '../../screens/DashboardScreen';
import ProfileScreen from '../../screens/UserProfileScreen';
import ProfileEditScreen from '../../screens/ProfileManagementScreen';

// Appointment Screens
import AppointmentBookingScreen from '../../screens/appointment/AppointmentBookingScreen';
import AppointmentListScreen from '../../screens/appointment/AppointmentListScreen';
import AppointmentDetailsScreen from '../../screens/appointment/AppointmentDetailsScreen';
import AppointmentConfirmationScreen from '../../screens/appointment/AppointmentConfirmationScreen';
import RescheduleScreen from '../../screens/appointment/RescheduleScreen';

// Medical Records Screens
import MedicalRecordsScreen from '../../screens/records/MedicalRecordsScreen';
import VisitHistoryScreen from '../../screens/records/VisitHistoryScreen';
import TestResultsScreen from '../../screens/records/TestResultsScreen';
import PrescriptionsScreen from '../../screens/records/PrescriptionsScreen';
import DocumentsScreen from '../../screens/records/DocumentsScreen';

// Messaging Screens
import MessagingScreen from '../../screens/messaging/MessagingScreen';
import ChatScreen from '../../screens/messaging/ChatScreen';
import NewMessageScreen from '../../screens/messaging/NewMessageScreen';

// Billing Screens
import BillingScreen from '../../screens/billing/BillingScreen';
import PaymentScreen from '../../screens/billing/PaymentScreen';
import PaymentHistoryScreen from '../../screens/billing/PaymentHistoryScreen';
import PaymentMethodScreen from '../../screens/billing/PaymentMethodScreen';
import PaymentPlanScreen from '../../screens/billing/PaymentPlanScreen';
import InvoiceDetailScreen from '../../screens/billing/InvoiceDetailScreen';
import InsuranceScreen from '../../screens/billing/InsuranceScreen';

// Forms & Intake Screens
import FormsScreen from '../../screens/forms/FormsScreen';
import IntakeFormScreen from '../../screens/forms/IntakeFormScreen';
import DocumentUploadScreen from '../../screens/forms/DocumentUploadScreen';

// Provider App Screens
import ProviderDashboardScreen from '../../screens/provider/ProviderDashboardScreen';
import PatientListScreen from '../../screens/provider/PatientListScreen';
import PatientDetailsScreen from '../../screens/provider/PatientDetailsScreen';
import ScheduleScreen from '../../screens/provider/ScheduleScreen';
import ChartingScreen from '../../screens/provider/ChartingScreen';

// Telehealth Screens
import TelehealthWaitingRoom from '../../screens/telehealth/TelehealthWaitingRoom';
import TelehealthSessionScreen from '../../screens/telehealth/TelehealthSessionScreen';

// Utility Screens
import SettingsScreen from '../../screens/settings/SettingsScreen';
import AnalyticsDashboard from '../../core/registry/AnalyticsDashboard';
import NotificationsScreen from '../../screens/notifications/NotificationsScreen';
import HelpScreen from '../../screens/help/HelpScreen';
import TestManager from '../../screens/testing/TestManager';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

// Navigation Options based on platform
const getNavigationOptions = () => {
  return PlatformUtils.getPlatformSpecificStyles({
    web: {
      headerStyle: { height: 60 },
      cardStyle: { backgroundColor: '#ffffff' },
    },
    tv: {
      headerShown: true,
      gestureEnabled: false,
      animationEnabled: false,
      headerStyle: { height: 80, backgroundColor: '#667eea' },
      headerTitleStyle: { fontSize: 24, fontWeight: '600', color: '#ffffff' },
    },
    mobile: {
      headerShown: true,
      gestureEnabled: true,
      animationEnabled: true,
      headerStyle: { height: 56, backgroundColor: '#667eea' },
      headerTitleStyle: { fontSize: 18, fontWeight: '600', color: '#ffffff' },
      headerTintColor: '#ffffff',
    },
    default: {},
  });
};

// Auth Stack Navigator
function AuthStackNavigator() {
  const navigationOptions = getNavigationOptions();
  
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{
        ...navigationOptions,
        headerShown: false, // Auth screens typically don't show header
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegistrationScreen} />
      <Stack.Screen name="EmailVerification" component={EmailVerificationScreen} />
      <Stack.Screen name="PhoneVerification" component={PhoneVerificationScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </Stack.Navigator>
  );
}

// Patient Tab Navigator
function PatientTabNavigator() {
  const navigationOptions = getNavigationOptions();
  
  // Use different navigation patterns based on platform
  if (PlatformUtils.isTV) {
    // TV uses drawer navigation for better remote control experience
    return (
      <Drawer.Navigator
        initialRouteName="Dashboard"
        screenOptions={{
          ...navigationOptions,
          drawerPosition: 'left',
          drawerStyle: { width: 300, backgroundColor: '#f8f9fa' },
          drawerLabelStyle: { fontSize: 18 },
        }}
      >
        <Drawer.Screen 
          name="Dashboard" 
          component={DashboardScreen}
          options={{ title: 'Dashboard', drawerIcon: '🏠' }}
        />
        <Drawer.Screen 
          name="Appointments" 
          component={AppointmentStackNavigator}
          options={{ title: 'Appointments', drawerIcon: '📅' }}
        />
        <Drawer.Screen 
          name="Records" 
          component={RecordsStackNavigator}
          options={{ title: 'Medical Records', drawerIcon: '📋' }}
        />
        <Drawer.Screen 
          name="Messages" 
          component={MessagingStackNavigator}
          options={{ title: 'Messages', drawerIcon: '💬' }}
        />
        <Drawer.Screen 
          name="Billing" 
          component={BillingStackNavigator}
          options={{ title: 'Billing', drawerIcon: '💳' }}
        />
        <Drawer.Screen 
          name="Profile" 
          component={ProfileStackNavigator}
          options={{ title: 'Profile', drawerIcon: '👤' }}
        />
      </Drawer.Navigator>
    );
  } else {
    // Mobile and web use tab navigation
    return (
      <Tab.Navigator
        initialRouteName="Dashboard"
        screenOptions={{
          ...navigationOptions,
          tabBarStyle: { 
            height: PlatformUtils.isWeb ? 60 : 80,
            paddingBottom: PlatformUtils.isWeb ? 8 : 20,
          },
          tabBarLabelStyle: { fontSize: 12 },
          tabBarActiveTintColor: '#667eea',
          tabBarInactiveTintColor: '#6c757d',
        }}
      >
        <Tab.Screen 
          name="Dashboard" 
          component={DashboardScreen}
          options={{ 
            title: 'Dashboard',
            tabBarIcon: ({ color }) => '🏠',
          }}
        />
        <Tab.Screen 
          name="Appointments" 
          component={AppointmentStackNavigator}
          options={{ 
            title: 'Appointments',
            tabBarIcon: ({ color }) => '📅',
          }}
        />
        <Tab.Screen 
          name="Records" 
          component={RecordsStackNavigator}
          options={{ 
            title: 'Records',
            tabBarIcon: ({ color }) => '📋',
          }}
        />
        <Tab.Screen 
          name="Messages" 
          component={MessagingStackNavigator}
          options={{ 
            title: 'Messages',
            tabBarIcon: ({ color }) => '💬',
          }}
        />
        <Tab.Screen 
          name="More" 
          component={MoreStackNavigator}
          options={{ 
            title: 'More',
            tabBarIcon: ({ color }) => '⋯',
          }}
        />
      </Tab.Navigator>
    );
  }
}

// Appointment Stack Navigator
function AppointmentStackNavigator() {
  const navigationOptions = getNavigationOptions();
  
  return (
    <Stack.Navigator screenOptions={navigationOptions}>
      <Stack.Screen 
        name="AppointmentList" 
        component={AppointmentListScreen}
        options={{ title: 'My Appointments' }}
      />
      <Stack.Screen 
        name="BookAppointment" 
        component={AppointmentBookingScreen}
        options={{ title: 'Book Appointment' }}
      />
      <Stack.Screen 
        name="AppointmentDetails" 
        component={AppointmentDetailsScreen}
        options={{ title: 'Appointment Details' }}
      />
      <Stack.Screen 
        name="AppointmentConfirmation" 
        component={AppointmentConfirmationScreen}
        options={{ title: 'Appointment Confirmed' }}
      />
      <Stack.Screen 
        name="Reschedule" 
        component={RescheduleScreen}
        options={{ title: 'Reschedule Appointment' }}
      />
    </Stack.Navigator>
  );
}

// Medical Records Stack Navigator
function RecordsStackNavigator() {
  const navigationOptions = getNavigationOptions();
  
  return (
    <Stack.Navigator screenOptions={navigationOptions}>
      <Stack.Screen 
        name="MedicalRecords" 
        component={MedicalRecordsScreen}
        options={{ title: 'Medical Records' }}
      />
      <Stack.Screen 
        name="VisitHistory" 
        component={VisitHistoryScreen}
        options={{ title: 'Visit History' }}
      />
      <Stack.Screen 
        name="TestResults" 
        component={TestResultsScreen}
        options={{ title: 'Test Results' }}
      />
      <Stack.Screen 
        name="Prescriptions" 
        component={PrescriptionsScreen}
        options={{ title: 'Prescriptions' }}
      />
      <Stack.Screen 
        name="Documents" 
        component={DocumentsScreen}
        options={{ title: 'Documents' }}
      />
    </Stack.Navigator>
  );
}

// Messaging Stack Navigator
function MessagingStackNavigator() {
  const navigationOptions = getNavigationOptions();
  
  return (
    <Stack.Navigator screenOptions={navigationOptions}>
      <Stack.Screen 
        name="MessageList" 
        component={MessagingScreen}
        options={{ title: 'Messages' }}
      />
      <Stack.Screen 
        name="Chat" 
        component={ChatScreen}
        options={({ route }) => ({ title: route.params?.providerName || 'Chat' })}
      />
      <Stack.Screen 
        name="NewMessage" 
        component={NewMessageScreen}
        options={{ title: 'New Message' }}
      />
    </Stack.Navigator>
  );
}

// Billing Stack Navigator
function BillingStackNavigator() {
  const navigationOptions = getNavigationOptions();
  
  return (
    <Stack.Navigator screenOptions={navigationOptions}>
      <Stack.Screen 
        name="BillingOverview" 
        component={BillingScreen}
        options={{ title: 'Billing' }}
      />
      <Stack.Screen 
        name="Payment" 
        component={PaymentScreen}
        options={{ title: 'Make Payment' }}
      />
      <Stack.Screen 
        name="PaymentHistory" 
        component={PaymentHistoryScreen}
        options={{ title: 'Payment History' }}
      />
      <Stack.Screen 
        name="PaymentMethods" 
        component={PaymentMethodScreen}
        options={{ title: 'Payment Methods' }}
      />
      <Stack.Screen 
        name="PaymentPlans" 
        component={PaymentPlanScreen}
        options={{ title: 'Payment Plans' }}
      />
      <Stack.Screen 
        name="InvoiceDetail" 
        component={InvoiceDetailScreen}
        options={{ title: 'Invoice Details' }}
      />
      <Stack.Screen 
        name="Insurance" 
        component={InsuranceScreen}
        options={{ title: 'Insurance' }}
      />
    </Stack.Navigator>
  );
}

// Profile Stack Navigator
function ProfileStackNavigator() {
  const navigationOptions = getNavigationOptions();
  
  return (
    <Stack.Navigator screenOptions={navigationOptions}>
      <Stack.Screen 
        name="ProfileView" 
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
      <Stack.Screen 
        name="ProfileEdit" 
        component={ProfileEditScreen}
        options={{ title: 'Edit Profile' }}
      />
      <Stack.Screen 
        name="Settings" 
        component={SettingsScreen}
        options={{ title: 'Settings' }}
      />
      <Stack.Screen 
        name="AnalyticsDashboard" 
        component={AnalyticsDashboard}
        options={{ title: 'Component Analytics' }}
      />
    </Stack.Navigator>
  );
}

// More Stack Navigator (for mobile tab navigation)
function MoreStackNavigator() {
  const navigationOptions = getNavigationOptions();
  
  return (
    <Stack.Navigator screenOptions={navigationOptions}>
      <Stack.Screen 
        name="MoreMenu" 
        component={MoreMenuScreen}
        options={{ title: 'More' }}
      />
      <Stack.Screen 
        name="Billing" 
        component={BillingStackNavigator}
        options={{ title: 'Billing' }}
      />
      <Stack.Screen 
        name="Profile" 
        component={ProfileStackNavigator}
        options={{ title: 'Profile' }}
      />
      <Stack.Screen 
        name="Forms" 
        component={FormsStackNavigator}
        options={{ title: 'Forms' }}
      />
      <Stack.Screen 
        name="Settings" 
        component={SettingsScreen}
        options={{ title: 'Settings' }}
      />
      <Stack.Screen 
        name="Help" 
        component={HelpScreen}
        options={{ title: 'Help & Support' }}
      />
    </Stack.Navigator>
  );
}

// Forms Stack Navigator
function FormsStackNavigator() {
  const navigationOptions = getNavigationOptions();
  
  return (
    <Stack.Navigator screenOptions={navigationOptions}>
      <Stack.Screen 
        name="FormsList" 
        component={FormsScreen}
        options={{ title: 'Forms & Intake' }}
      />
      <Stack.Screen 
        name="IntakeForm" 
        component={IntakeFormScreen}
        options={{ title: 'Intake Form' }}
      />
      <Stack.Screen 
        name="DocumentUpload" 
        component={DocumentUploadScreen}
        options={{ title: 'Upload Documents' }}
      />
    </Stack.Navigator>
  );
}

// Provider App Navigator
function ProviderStackNavigator() {
  const navigationOptions = getNavigationOptions();
  
  return (
    <Stack.Navigator screenOptions={navigationOptions}>
      <Stack.Screen 
        name="ProviderTabs" 
        component={ProviderTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="PatientDetails" 
        component={PatientDetailsScreen}
        options={{ title: 'Patient Details' }}
      />
      <Stack.Screen 
        name="Charting" 
        component={ChartingScreen}
        options={{ title: 'Charting' }}
      />
    </Stack.Navigator>
  );
}

// Provider Tab Navigator
function ProviderTabNavigator() {
  const navigationOptions = getNavigationOptions();
  
  if (PlatformUtils.isTV) {
    return (
      <Drawer.Navigator
        initialRouteName="ProviderDashboard"
        screenOptions={{
          ...navigationOptions,
          drawerStyle: { width: 300, backgroundColor: '#f8f9fa' },
        }}
      >
        <Drawer.Screen name="ProviderDashboard" component={ProviderDashboardScreen} />
        <Drawer.Screen name="Schedule" component={ScheduleScreen} />
        <Drawer.Screen name="Patients" component={PatientListScreen} />
        <Drawer.Screen name="Messages" component={MessagingStackNavigator} />
      </Drawer.Navigator>
    );
  } else {
    return (
      <Tab.Navigator screenOptions={navigationOptions}>
        <Tab.Screen name="Dashboard" component={ProviderDashboardScreen} />
        <Tab.Screen name="Schedule" component={ScheduleScreen} />
        <Tab.Screen name="Patients" component={PatientListScreen} />
        <Tab.Screen name="Messages" component={MessagingStackNavigator} />
      </Tab.Navigator>
    );
  }
}

// Main App Navigator
function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Auth"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Auth" component={AuthStackNavigator} />
      <Stack.Screen name="Patient" component={PatientTabNavigator} />
      <Stack.Screen name="Provider" component={ProviderStackNavigator} />
      
      {/* Modal Screens */}
      <Stack.Group screenOptions={{ presentation: 'modal' }}>
        <Stack.Screen name="TelehealthWaiting" component={TelehealthWaitingRoom} />
        <Stack.Screen name="TelehealthSession" component={TelehealthSessionScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="TestManager" component={TestManager} />
      </Stack.Group>
    </Stack.Navigator>
  );
}

// More Menu Screen Component (for mobile)
function MoreMenuScreen({ navigation }) {
  const menuItems = [
    { title: 'Billing & Payments', icon: '💳', screen: 'Billing' },
    { title: 'Profile & Settings', icon: '👤', screen: 'Profile' },
    { title: 'Forms & Documents', icon: '📋', screen: 'Forms' },
    { title: 'Notifications', icon: '🔔', screen: 'Notifications' },
    { title: 'Test Manager', icon: '🧪', screen: 'TestManager' },
    { title: 'Help & Support', icon: '❓', screen: 'Help' },
    { title: 'Settings', icon: '⚙️', screen: 'Settings' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      {menuItems.map((item) => (
        <List.Item
          key={item.screen}
          title={item.title}
          left={() => <Text style={{ fontSize: 24 }}>{item.icon}</Text>}
          right={() => <List.Icon icon="chevron-right" />}
          onPress={() => navigation.navigate(item.screen)}
          style={{ borderBottomWidth: 1, borderBottomColor: '#f0f0f0' }}
        />
      ))}
    </View>
  );
}

export default AppNavigator;