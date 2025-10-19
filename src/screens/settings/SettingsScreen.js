/**
 * Settings Screen
 * Main settings screen with access to app configuration and analytics
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';

const SettingsScreen = () => {
  const navigation = useNavigation();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [biometricsEnabled, setBiometricsEnabled] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);

  const settingsOptions = [
    {
      title: 'Profile Settings',
      icon: '👤',
      onPress: () => navigation.navigate('Profile'),
      description: 'Manage your profile information'
    },
    {
      title: 'Notification Settings',
      icon: '🔔',
      onPress: () => navigation.navigate('NotificationSettings'),
      description: 'Configure notification preferences',
      hasSwitch: true,
      switchValue: notificationsEnabled,
      onSwitchChange: setNotificationsEnabled
    },
    {
      title: 'Security Settings',
      icon: '🔒',
      onPress: () => navigation.navigate('SecuritySettings'),
      description: 'Manage security and privacy settings'
    },
    {
      title: 'Biometric Authentication',
      icon: '👆',
      onPress: () => {},
      description: 'Enable fingerprint or face recognition',
      hasSwitch: true,
      switchValue: biometricsEnabled,
      onSwitchChange: setBiometricsEnabled
    },
    {
      title: 'Language & Region',
      icon: '🌍',
      onPress: () => navigation.navigate('LanguageSelectionScreen'),
      description: 'Change app language and region settings'
    },
    {
      title: 'Accessibility',
      icon: '♿',
      onPress: () => navigation.navigate('AccessibilitySettingsScreen'),
      description: 'Accessibility and display options'
    },
    {
      title: 'Component Analytics',
      icon: '📊',
      onPress: () => navigation.navigate('AnalyticsDashboard'),
      description: 'View component usage and performance metrics',
      badge: 'NEW'
    },
    {
      title: 'Privacy & Data',
      icon: '🛡️',
      onPress: () => navigation.navigate('PrivacySettings'),
      description: 'Manage data sharing and privacy'
    },
    {
      title: 'Help & Support',
      icon: '❓',
      onPress: () => navigation.navigate('Help'),
      description: 'Get help and contact support'
    },
    {
      title: 'About',
      icon: 'ℹ️',
      onPress: () => navigation.navigate('About'),
      description: 'App version and information'
    }
  ];

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: () => {
          // Handle logout logic here
          console.log('User logged out');
        }}
      ]
    );
  };

  const renderSettingItem = (item, index) => (
    <TouchableOpacity
      key={index}
      style={styles.settingItem}
      onPress={item.onPress}
      activeOpacity={0.7}
    >
      <View style={styles.settingLeft}>
        <Text style={styles.settingIcon}>{item.icon}</Text>
        <View style={styles.settingText}>
          <View style={styles.settingHeader}>
            <Text style={styles.settingTitle}>{item.title}</Text>
            {item.badge && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.badge}</Text>
              </View>
            )}
          </View>
          <Text style={styles.settingDescription}>{item.description}</Text>
        </View>
      </View>

      {item.hasSwitch ? (
        <Switch
          value={item.switchValue}
          onValueChange={item.onSwitchChange}
          trackColor={{ false: '#767577', true: '#00C1CA' }}
          thumbColor={item.switchValue ? '#fff' : '#f4f3f4'}
        />
      ) : (
        <Text style={styles.arrow}>›</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>Manage your app preferences</Text>
        </View>

        {/* Settings Options */}
        <View style={styles.settingsList}>
          {settingsOptions.map((item, index) => renderSettingItem(item, index))}
        </View>

        {/* Logout Button */}
        <View style={styles.logoutSection}>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Version Info */}
        <View style={styles.versionSection}>
          <Text style={styles.versionText}>Healthcare App v1.0.0</Text>
          <Text style={styles.copyrightText}>© 2024 Healthcare Inc.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  settingsList: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 12,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    fontSize: 24,
    marginRight: 16,
    width: 30,
    textAlign: 'center',
  },
  settingText: {
    flex: 1,
  },
  settingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  badge: {
    backgroundColor: '#00C1CA',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 8,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
  },
  arrow: {
    fontSize: 20,
    color: '#CCC',
    fontWeight: 'bold',
  },
  logoutSection: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  logoutButton: {
    backgroundColor: '#DC3545',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  versionSection: {
    alignItems: 'center',
    paddingBottom: 40,
  },
  versionText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  copyrightText: {
    fontSize: 12,
    color: '#999',
  },
});

export default SettingsScreen;