/**
 * Navigation Header Component
 * Matches Jane App's top navigation bar design
 * Cyan background with horizontal tabs, centered clinic branding, and user profile
 */

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Appbar, Menu, Avatar } from 'react-native-paper';
import { colors, spacing } from '../theme/janeTheme';

const NavigationHeader = ({
  activeTab = 'schedule',
  onTabChange,
  clinicName = 'ExpoJane Clinic',
  userName = 'User',
  userInitials = 'U',
  onHelpPress,
  onProfilePress,
  onLogout,
}) => {
  const [menuVisible, setMenuVisible] = useState(false);

  const tabs = [
    { key: 'day', label: 'Day' },
    { key: 'schedule', label: 'Schedule' },
    { key: 'patients', label: 'Patients' },
    { key: 'staff', label: 'Staff' },
    { key: 'reports', label: 'Reports' },
    { key: 'settings', label: 'Settings' },
  ];

  const openMenu = () => setMenuVisible(true);
  const closeMenu = () => setMenuVisible(false);

  return (
    <View style={styles.container}>
      {/* Left Section - Navigation Tabs */}
      <View style={styles.leftSection}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tab,
              activeTab === tab.key && styles.activeTab,
            ]}
            onPress={() => onTabChange?.(tab.key)}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab.key && styles.activeTabText,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Center Section - Clinic Branding */}
      <View style={styles.centerSection}>
        <View style={styles.logoContainer}>
          {/* Jane logo placeholder - replace with actual logo */}
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>J</Text>
          </View>
          <Text style={styles.clinicName}>{clinicName}</Text>
        </View>
      </View>

      {/* Right Section - Help & User Profile */}
      <View style={styles.rightSection}>
        {/* Help Link */}
        <TouchableOpacity
          style={styles.helpButton}
          onPress={onHelpPress}
        >
          <Text style={styles.helpText}>Need Help ?</Text>
        </TouchableOpacity>

        {/* User Profile Menu */}
        <Menu
          visible={menuVisible}
          onDismiss={closeMenu}
          anchor={
            <TouchableOpacity
              style={styles.profileButton}
              onPress={openMenu}
            >
              <Avatar.Text
                size={32}
                label={userInitials}
                style={styles.avatar}
                labelStyle={styles.avatarLabel}
              />
              <Text style={styles.userName}>{userName}</Text>
              <Text style={styles.dropdownIcon}>▼</Text>
            </TouchableOpacity>
          }
        >
          <Menu.Item
            onPress={() => {
              closeMenu();
              onProfilePress?.();
            }}
            title="My Profile"
          />
          <Menu.Item
            onPress={() => {
              closeMenu();
              onTabChange?.('settings');
            }}
            title="Settings"
          />
          <Menu.Item
            onPress={() => {
              closeMenu();
              onLogout?.();
            }}
            title="Logout"
          />
        </Menu>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: spacing.navHeight,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    // Shadow for depth
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  // Left Section - Tabs
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  tab: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 4,
  },
  activeTab: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  tabText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '400',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  activeTabText: {
    fontWeight: '600',
  },

  // Center Section - Clinic Branding
  centerSection: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none', // Allow clicks to pass through
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  logoCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '700',
  },
  clinicName: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '500',
  },

  // Right Section - Help & Profile
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  helpButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  helpText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '400',
  },
  profileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 4,
  },
  avatar: {
    backgroundColor: colors.white,
  },
  avatarLabel: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  userName: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '500',
  },
  dropdownIcon: {
    color: colors.white,
    fontSize: 10,
  },
});

export default NavigationHeader;
