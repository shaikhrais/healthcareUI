import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import MasterLayout from '../layouts/MasterLayout';
import { useAuth } from '../context/AuthContext';

const JANE_CYAN = '#00C1CA';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('Profile');
  const [notifications, setNotifications] = useState(true);

  const settingsTabs = ['Profile', 'Account', 'Notifications', 'Security', 'Billing'];

  const leftSidebar = (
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
      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <Text style={styles.logoutButtonText}>🚪 Logout</Text>
      </TouchableOpacity>
    </View>
  );

  const renderContent = () => {
    if (activeTab === 'Profile') {
      return (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile Information</Text>
          <View style={styles.settingRow}>
            <View style={styles.settingLabel}>
              <Text style={styles.labelText}>Full Name</Text>
              <Text style={styles.labelSubtext}>Your name as it appears to patients</Text>
            </View>
            <Text style={styles.settingValue}>{user?.firstName} {user?.lastName}</Text>
          </View>
          <View style={styles.settingRow}>
            <View style={styles.settingLabel}>
              <Text style={styles.labelText}>Email</Text>
              <Text style={styles.labelSubtext}>Primary contact email</Text>
            </View>
            <Text style={styles.settingValue}>{user?.email}</Text>
          </View>
        </View>
      );
    }

    if (activeTab === 'Notifications') {
      return (
        <View style={styles.section}>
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
            />
          </View>
        </View>
      );
    }

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{activeTab}</Text>
        <Text style={styles.comingSoon}>Coming soon...</Text>
      </View>
    );
  };

  return (
    <MasterLayout currentPage="Settings" showLeftSidebar={true} leftSidebar={leftSidebar}>
      <ScrollView style={styles.mainContent}>
        {renderContent()}
      </ScrollView>
    </MasterLayout>
  );
}

const styles = StyleSheet.create({
  sidebar: { flex: 1, backgroundColor: 'white' },
  sidebarHeader: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  sidebarTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
  sidebarItem: { padding: 14, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  sidebarItemActive: { backgroundColor: '#e8f8f9', borderLeftWidth: 3, borderLeftColor: JANE_CYAN },
  sidebarItemText: { fontSize: 14, color: '#333' },
  sidebarItemTextActive: { color: JANE_CYAN, fontWeight: '500' },
  logoutButton: { margin: 12, padding: 12, backgroundColor: '#f5f5f5', borderRadius: 4, alignItems: 'center' },
  logoutButtonText: { fontSize: 14, color: '#dc3545', fontWeight: '500' },
  mainContent: { flex: 1, backgroundColor: '#f5f5f5' },
  section: { padding: 20 },
  sectionTitle: { fontSize: 24, fontWeight: '600', color: '#333', marginBottom: 24 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, backgroundColor: 'white', borderRadius: 8, marginBottom: 12, borderWidth: 1, borderColor: '#e0e0e0' },
  settingLabel: { flex: 1, marginRight: 16 },
  labelText: { fontSize: 16, fontWeight: '500', color: '#333', marginBottom: 4 },
  labelSubtext: { fontSize: 13, color: '#666' },
  settingValue: { fontSize: 14, color: '#666' },
  comingSoon: { fontSize: 16, color: '#999', textAlign: 'center', marginTop: 40 },
});
