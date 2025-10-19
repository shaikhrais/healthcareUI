import React, { useContext } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { AuthContext } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/ResetPasswordScreen';
import UserProfileScreen from '../screens/UserProfileScreen';

// Import pages
import SchedulePage from '../pages/SchedulePage_Simple';
import CreateVirtualPatientScreen from '../screens/CreateVirtualPatientScreen';
import CreateNewPatientScreen from '../screens/CreateNewPatientScreen';
import PatientsScheduleScreen from '../screens/PatientsScheduleScreen';
import PatientsPage from '../screens/PatientsPage';
import PatientsScreen from '../screens/PatientsScreen';
import PaymentScreen from '../screens/PaymentScreen';
import PatientDetailsScreen from '../screens/PatientDetailsScreen';
import TreatmentNotesScreen from '../screens/TreatmentNotesScreen';
import AppointmentScreen from '../screens/AppointmentScreen';

// Insurance Screens
import InsuranceListScreen from '../screens/Insurance/InsuranceListScreen';
import InsuranceVerificationScreen from '../screens/Insurance/InsuranceVerificationScreen';
import ClaimsTrackingScreen from '../screens/Insurance/ClaimsTrackingScreen';
import CreateClaimScreen from '../screens/Insurance/CreateClaimScreen';
import EOBViewerScreen from '../screens/Insurance/EOBViewerScreen';
import InsuranceSettingsScreen from '../screens/Insurance/InsuranceSettingsScreen';

// Clinical Notes Screens
import ClinicalNoteEditorScreen from '../screens/ClinicalNotes/ClinicalNoteEditorScreen';
import SOAPNoteScreen from '../screens/ClinicalNotes/SOAPNoteScreen';
import UnsignedNotesScreen from '../screens/ClinicalNotes/UnsignedNotesScreen';

// Messaging Screens
import ConversationListScreen from '../screens/Messaging/ConversationListScreen';
import ChatScreen from '../screens/Messaging/ChatScreen';

// Analytics Screens
import ClaimsAnalyticsScreen from '../screens/Analytics/ClaimsAnalyticsScreen';
import ProviderPerformanceScreen from '../screens/Analytics/ProviderPerformanceScreen';
import RevenueSummaryScreen from '../screens/Analytics/RevenueSummaryScreen';

// Dashboard Screens
import FrontDeskDashboardScreen from '../screens/Dashboard/FrontDeskDashboardScreen';
import OwnerDashboardScreen from '../screens/Dashboard/OwnerDashboardScreen';
import StaffPage from '../pages/StaffPage';
import ReportsPage from '../pages/ReportsPage';
import SettingsPage from '../pages/SettingsPage';
import ProjectManagementPage from '../pages/ProjectManagementPage';

// Import Jane screens (feature-rich versions)
import JaneTodayScreen from '../screens/JaneTodayScreen';
import JaneTasksScreen from '../screens/JaneTasksScreen';
import GeneratedIndex from '../generated/GeneratedIndex';
import GeneratedDetail from '../generated/GeneratedDetail';
// Generated screens created from task descriptions
import * as GenFromDesc from '../generated_from_desc';
import GeneratedTasksOverview from '../screens/GeneratedTasksOverview';
import { createStackNavigator as createNativeStack } from '@react-navigation/stack';

const Stack = createStackNavigator();
const Drawer = createDrawerNavigator();
const Tab = createBottomTabNavigator();
const GenStack = createNativeStack();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Today') {
            iconName = focused ? 'today' : 'today-outline';
          } else if (route.name === 'Schedule') {
            iconName = focused ? 'calendar' : 'calendar-outline';
          } else if (route.name === 'Patients') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === 'Tasks') {
            iconName = focused ? 'checkmark-circle' : 'checkmark-circle-outline';
          } else if (route.name === 'Staff') {
            iconName = focused ? 'person' : 'person-outline';
          } else if (route.name === 'Reports') {
            iconName = focused ? 'bar-chart' : 'bar-chart-outline';
          } else if (route.name === 'Projects') {
            iconName = focused ? 'git-branch' : 'git-branch-outline';
          } else if (route.name === 'Settings') {
            iconName = focused ? 'settings' : 'settings-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person-circle' : 'person-circle-outline';
          } else if (route.name === 'Insurance') {
            iconName = focused ? 'shield-checkmark' : 'shield-checkmark-outline';
          } else if (route.name === 'Notes') {
            iconName = focused ? 'medical' : 'medical-outline';
          } else if (route.name === 'Messages') {
            iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
          } else if (route.name === 'Analytics') {
            iconName = focused ? 'analytics' : 'analytics-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#00C1CA',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
  <Tab.Screen name="Today" component={JaneTodayScreen} />
  <Tab.Screen name="Generated" component={GeneratedStackNavigator} />
  <Tab.Screen name="Generated(desc)" component={GeneratedDescStackNavigator} />
      <Tab.Screen name="Schedule" component={SchedulePage} />
      <Tab.Screen name="Patients" component={PatientsPage} />
      <Tab.Screen name="Tasks" component={JaneTasksScreen} />
      <Tab.Screen name="Staff" component={StaffPage} />
      <Tab.Screen name="Reports" component={ReportsPage} />
      <Tab.Screen name="Projects" component={ProjectManagementPage} />
      <Tab.Screen name="Settings" component={SettingsPage} />
      
      {/* Healthcare Screens - Core */}
      <Tab.Screen 
        name="Insurance" 
        component={InsuranceListScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="shield-checkmark" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Notes" 
        component={ClinicalNoteEditorScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="medical" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Messages" 
        component={ConversationListScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="chatbubbles" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Analytics" 
        component={ClaimsAnalyticsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="analytics" size={size} color={color} />
          ),
        }}
      />
      
      <Tab.Screen name="Profile" component={UserProfileScreen} />
    </Tab.Navigator>
  );
}

function GeneratedStackNavigator() {
  return (
    <GenStack.Navigator screenOptions={{ headerShown: false }}>
      <GenStack.Screen name="GeneratedIndex" component={GeneratedIndex} />
      <GenStack.Screen name="GeneratedDetail" component={GeneratedDetail} />
    </GenStack.Navigator>
  );
}

function DescList({ navigation }) {
  const list = GenFromDesc.screens || [];
  // simple inlined list screen for navigation developers
  return (
    <GenStack.Screen
      name="DescListInternal"
      component={({ navigation: nav }) => {
        const React = require('react');
        const { ScrollView, TouchableOpacity, View, Text } = require('react-native');
        return (
          <ScrollView contentContainerStyle={{ padding: 16 }}>
            <Text style={{ fontSize: 20, fontWeight: '600', marginBottom: 12 }}>Generated (descriptions)</Text>
            {list.map((s) => {
              const routeName = (s.taskId || '').replace(/[^a-zA-Z0-9_]/g, '_');
              return (
                <TouchableOpacity
                  key={routeName}
                  onPress={() => nav.navigate(routeName)}
                  style={{ padding: 10, borderWidth: 1, borderColor: '#ddd', borderRadius: 6, marginBottom: 8 }}
                >
                  <Text style={{ fontSize: 16, fontWeight: '500' }}>{s.title}</Text>
                  <Text style={{ color: 'gray' }}>{s.moduleName}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        );
      }}
    />
  );
}

function GeneratedDescStackNavigator() {
  const screens = GenFromDesc.screens || [];
  return (
    <GenStack.Navigator screenOptions={{ headerShown: false }}>
      <GenStack.Screen name="GeneratedTasksOverview" component={GeneratedTasksOverview} />
      {/* simple list screen implemented inline */}
      <GenStack.Screen name="GeneratedDescIndex" component={GeneratedDescIndexInternal} />
      {/* register each generated screen */}

      {screens.map((s) => {
        const routeName = (s.taskId || '').replace(/[^a-zA-Z0-9_]/g, '_');
        const Component = GenFromDesc[routeName];
        // If a generated component is missing, register a lightweight placeholder so navigation doesn't crash
        const ScreenComponent = Component || (({ navigation, route }) => {
          const React = require('react');
          const { View, Text, ScrollView } = require('react-native');
          return (
            <ScrollView contentContainerStyle={{ padding: 16 }}>
              <Text style={{ fontSize: 20, fontWeight: '700', marginBottom: 8 }}>{s.title || routeName}</Text>
              <Text style={{ color: 'gray', marginBottom: 12 }}>{s.description || 'No description'}</Text>
              <Text style={{ color: '#aa0000' }}>Generated screen not implemented yet.</Text>
            </ScrollView>
          );
        });
        return <GenStack.Screen key={routeName} name={routeName} component={ScreenComponent} />;
      })}
    </GenStack.Navigator>
  );
}

// Small internal component used above to avoid inline heavy renders in the navigator
function GeneratedDescIndexInternal({ navigation }) {
  const list = GenFromDesc.screens || [];
  const React = require('react');
  const { ScrollView, TouchableOpacity, View, Text } = require('react-native');
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <Text style={{ fontSize: 20, fontWeight: '600', marginBottom: 12 }}>Generated (descriptions)</Text>
      {list.map((s) => {
        const routeName = (s.taskId || '').replace(/[^a-zA-Z0-9_]/g, '_');
        return (
          <TouchableOpacity
            key={routeName}
            onPress={() => navigation.navigate(routeName)}
            style={{ padding: 10, borderWidth: 1, borderColor: '#ddd', borderRadius: 6, marginBottom: 8 }}
          >
            <Text style={{ fontSize: 16, fontWeight: '500' }}>{s.title}</Text>
            <Text style={{ color: 'gray' }}>{s.moduleName}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

function DrawerNavigator() {
  return (
    <Drawer.Navigator
      screenOptions={{
        drawerActiveTintColor: '#00C1CA',
        drawerInactiveTintColor: 'gray',
      }}
    >
      <Drawer.Screen
        name="Today"
        component={JaneTodayScreen}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="today-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Schedule"
        component={SchedulePage}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="calendar-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Patients"
        component={PatientsPage}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="people-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Tasks"
        component={JaneTasksScreen}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="checkmark-circle-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Staff"
        component={StaffPage}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="person-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Reports"
        component={ReportsPage}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="bar-chart-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Projects"
        component={ProjectManagementPage}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="git-branch-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Settings"
        component={SettingsPage}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="settings-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Generated Overview"
        component={GeneratedTasksOverview}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="layers-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      
      {/* Insurance Section */}
      <Drawer.Screen
        name="Insurance List"
        component={InsuranceListScreen}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="shield-checkmark-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Claims Tracking"
        component={ClaimsTrackingScreen}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="document-text-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Insurance Verification"
        component={InsuranceVerificationScreen}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="checkmark-done-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Create Claim"
        component={CreateClaimScreen}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="add-circle-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      
      {/* Clinical Notes Section */}
      <Drawer.Screen
        name="Clinical Notes Editor"
        component={ClinicalNoteEditorScreen}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="medical-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="SOAP Notes"
        component={SOAPNoteScreen}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="clipboard-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Unsigned Notes"
        component={UnsignedNotesScreen}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="document-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      
      {/* Messaging Section */}
      <Drawer.Screen
        name="Conversations"
        component={ConversationListScreen}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="chatbubbles-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Chat"
        component={ChatScreen}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="chatbubble-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      
      {/* Analytics Section */}
      <Drawer.Screen
        name="Claims Analytics"
        component={ClaimsAnalyticsScreen}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="analytics-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Provider Performance"
        component={ProviderPerformanceScreen}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="trending-up-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Revenue Summary"
        component={RevenueSummaryScreen}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="cash-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      
      {/* Dashboard Section */}
      <Drawer.Screen
        name="Front Desk Dashboard"
        component={FrontDeskDashboardScreen}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="desktop-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Owner Dashboard"
        component={OwnerDashboardScreen}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="grid-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
      
      <Drawer.Screen
        name="Profile"
        component={UserProfileScreen}
        options={{
          drawerIcon: ({ color }) => (
            <Ionicons name="person-circle-outline" size={22} color={color} />
          ),
          headerShown: false,
        }}
      />
    </Drawer.Navigator>
  );
}

export default function AppNavigator() {
  const { user } = useContext(AuthContext);
  const { width } = useWindowDimensions();

  // Responsive navigation:
  // Mobile: Bottom Tabs
  // Tablet/Desktop: Drawer
  // TV: Custom large UI (use Drawer for simplicity)
  const isLargeScreen = width >= 768 || Platform.isTV;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
        </>
      ) : (
        <>
          <Stack.Screen
            name="Main"
            component={isLargeScreen ? DrawerNavigator : TabNavigator}
          />
          <Stack.Screen name="Profile" component={UserProfileScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}
