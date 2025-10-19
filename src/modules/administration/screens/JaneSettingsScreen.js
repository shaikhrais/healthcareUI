import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import JaneLayout from '../components/JaneLayout';
import { useAuth } from '../context/AuthContext';

const JANE_CYAN = '#00C1CA';

export default function JaneSettingsScreen() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('Profile');
  const [notifications, setNotifications] = useState(true);
  const [emailReminders, setEmailReminders] = useState(true);

  const settingsTabs = [
    'Profile',
    'Account',
    'Notifications',
    'Security',
    'Billing',
    'Integrations',
    'Team',
    'Advanced'
  ];

  const renderLeftSidebar = () => {
    return (
      <View style={styles.sidebar}>
        <View style={styles.sidebarHeader}>
          <Text style={styles.sidebarTitle}>Settings</Text>
        </View>

        <ScrollView>
          {settingsTabs.map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.sidebarItem, activeTab === tab && styles.sidebarItemActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.sidebarItemText, activeTab === tab && styles.sidebarItemTextActive]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.sidebarFooter}>
          <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <Text style={styles.logoutButtonText}>🚪 Logout</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderProfileTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Profile Information</Text>

      <View style={styles.settingRow}>
        <View style={styles.settingLabel}>
          <Text style={styles.labelText}>Full Name</Text>
          <Text style={styles.labelSubtext}>Your name as it appears to patients</Text>
        </View>
        <Text style={styles.settingValue}>
          {user?.firstName} {user?.lastName}
        </Text>
      </View>

      <View style={styles.settingRow}>
        <View style={styles.settingLabel}>
          <Text style={styles.labelText}>Email</Text>
          <Text style={styles.labelSubtext}>Primary contact email</Text>
        </View>
        <Text style={styles.settingValue}>{user?.email}</Text>
      </View>

      <View style={styles.settingRow}>
        <View style={styles.settingLabel}>
          <Text style={styles.labelText}>Role</Text>
          <Text style={styles.labelSubtext}>Your role in the clinic</Text>
        </View>
        <Text style={styles.settingValue}>{user?.role || 'Practitioner'}</Text>
      </View>
    </View>
  );

  const renderNotificationsTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Notification Preferences</Text>

      <View style={styles.settingRow}>
        <View style={styles.settingLabel}>
          <Text style={styles.labelText}>Push Notifications</Text>
          <Text style={styles.labelSubtext}>Receive notifications on this device</Text>
        </View>
        <Switch
          value={notifications}
          onValueChange={setNotifications}
          trackColor={{ false: '#ccc', true: JANE_CYAN }}
          thumbColor="white"
        />
      </View>

      <View style={styles.settingRow}>
        <View style={styles.settingLabel}>
          <Text style={styles.labelText}>Email Reminders</Text>
          <Text style={styles.labelSubtext}>Get appointment reminders via email</Text>
        </View>
        <Switch
          value={emailReminders}
          onValueChange={setEmailReminders}
          trackColor={{ false: '#ccc', true: JANE_CYAN }}
          thumbColor="white"
        />
      </View>

      <View style={styles.settingRow}>
        <View style={styles.settingLabel}>
          <Text style={styles.labelText}>SMS Notifications</Text>
          <Text style={styles.labelSubtext}>Receive text message notifications</Text>
        </View>
        <Switch
          value={false}
          onValueChange={() => {}}
          trackColor={{ false: '#ccc', true: JANE_CYAN }}
          thumbColor="white"
        />
      </View>
    </View>
  );

  const renderAccountTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Account Settings</Text>

      <View style={styles.settingRow}>
        <View style={styles.settingLabel}>
          <Text style={styles.labelText}>Clinic Name</Text>
          <Text style={styles.labelSubtext}>Oxford College- Burlington Student Clinic</Text>
        </View>
        <TouchableOpacity style={styles.editButton}>
          <Text style={styles.editButtonText}>Edit</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.settingRow}>
        <View style={styles.settingLabel}>
          <Text style={styles.labelText}>Subscription Plan</Text>
          <Text style={styles.labelSubtext}>Professional Plan</Text>
        </View>
        <TouchableOpacity style={styles.upgradeButton}>
          <Text style={styles.upgradeButtonText}>Upgrade</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.settingRow}>
        <View style={styles.settingLabel}>
          <Text style={styles.labelText}>Account Status</Text>
          <Text style={styles.labelSubtext}>Active since 2025</Text>
        </View>
        <View style={styles.statusBadge}>
          <Text style={styles.statusBadgeText}>Active</Text>
        </View>
      </View>
    </View>
  );

  const renderSecurityTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Security & Privacy</Text>

      <View style={styles.settingRow}>
        <View style={styles.settingLabel}>
          <Text style={styles.labelText}>Password</Text>
          <Text style={styles.labelSubtext}>Last changed 30 days ago</Text>
        </View>
        <TouchableOpacity style={styles.changeButton}>
          <Text style={styles.changeButtonText}>Change</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.settingRow}>
        <View style={styles.settingLabel}>
          <Text style={styles.labelText}>Two-Factor Authentication</Text>
          <Text style={styles.labelSubtext}>Add an extra layer of security</Text>
        </View>
        <TouchableOpacity style={styles.enableButton}>
          <Text style={styles.enableButtonText}>Enable</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.settingRow}>
        <View style={styles.settingLabel}>
          <Text style={styles.labelText}>Active Sessions</Text>
          <Text style={styles.labelSubtext}>Manage logged in devices</Text>
        </View>
        <TouchableOpacity style={styles.viewButton}>
          <Text style={styles.viewButtonText}>View</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Profile':
        return renderProfileTab();
      case 'Notifications':
        return renderNotificationsTab();
      case 'Account':
        return renderAccountTab();
      case 'Security':
        return renderSecurityTab();
      default:
        return (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>{activeTab}</Text>
            <Text style={styles.comingSoonText}>Coming soon...</Text>
          </View>
        );
    }
  };

  return (
    <JaneLayout
      currentPage="Settings"
      showLeftSidebar={true}
      leftSidebarContent={renderLeftSidebar()}
    >
      <ScrollView style={styles.mainContainer}>
        {renderTabContent()}
      </ScrollView>
    </JaneLayout>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    flex: 1,
    backgroundColor: 'white',
  },
  sidebarHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  sidebarTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  sidebarItem: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sidebarItemActive: {
    backgroundColor: '#e8f8f9',
    borderLeftWidth: 3,
    borderLeftColor: JANE_CYAN,
  },
  sidebarItemText: {
    fontSize: 14,
    color: '#333',
  },
  sidebarItemTextActive: {
    color: JANE_CYAN,
    fontWeight: '500',
  },
  sidebarFooter: {
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  logoutButton: {
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    alignItems: 'center',
  },
  logoutButtonText: {
    fontSize: 14,
    color: '#dc3545',
    fontWeight: '500',
  },
  mainContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  tabContent: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginBottom: 24,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  settingLabel: {
    flex: 1,
    marginRight: 16,
  },
  labelText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  labelSubtext: {
    fontSize: 13,
    color: '#666',
  },
  settingValue: {
    fontSize: 14,
    color: '#666',
  },
  editButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  editButtonText: {
    fontSize: 13,
    color: '#333',
  },
  changeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: JANE_CYAN,
    borderRadius: 4,
  },
  changeButtonText: {
    fontSize: 13,
    color: 'white',
    fontWeight: '500',
  },
  enableButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: JANE_CYAN,
    borderRadius: 4,
  },
  enableButtonText: {
    fontSize: 13,
    color: 'white',
    fontWeight: '500',
  },
  viewButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  viewButtonText: {
    fontSize: 13,
    color: '#333',
  },
  upgradeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#667eea',
    borderRadius: 4,
  },
  upgradeButtonText: {
    fontSize: 13,
    color: 'white',
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#28a745',
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
  },
  comingSoonText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginTop: 40,
  },
});
