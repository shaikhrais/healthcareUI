/**
 * Sidebar Component
 * Navigation sidebar for tablet and desktop
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';

const Sidebar = ({
  activeItem = 'dashboard',
  onItemPress,
  collapsed = false,
  onToggleCollapse,
  userInfo = { name: 'John Doe', role: 'Doctor', avatar: 'JD' },
}) => {
  const { theme, fonts, spacing, shadows, isRTL } = useTheme();
  const [expandedSections, setExpandedSections] = useState(['dashboard']);

  const menuSections = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      icon: 'view-dashboard',
      items: [
        { id: 'overview', label: 'Overview', icon: 'chart-box' },
        { id: 'analytics', label: 'Analytics', icon: 'chart-line' },
        { id: 'reports', label: 'Reports', icon: 'file-chart' },
      ],
    },
    {
      id: 'patients',
      title: 'Patients',
      icon: 'account-group',
      items: [
        { id: 'patient-list', label: 'Patient List', icon: 'format-list-bulleted' },
        { id: 'add-patient', label: 'Add Patient', icon: 'account-plus' },
        { id: 'patient-search', label: 'Search', icon: 'magnify' },
      ],
    },
    {
      id: 'appointments',
      title: 'Appointments',
      icon: 'calendar-clock',
      badge: 5,
      items: [
        { id: 'calendar', label: 'Calendar View', icon: 'calendar-month' },
        { id: 'appointment-list', label: 'List View', icon: 'format-list-bulleted' },
        { id: 'schedule', label: 'Schedule', icon: 'calendar-plus' },
        { id: 'pending', label: 'Pending', icon: 'clock-alert', badge: 5 },
      ],
    },
    {
      id: 'records',
      title: 'Medical Records',
      icon: 'file-document',
      items: [
        { id: 'view-records', label: 'View Records', icon: 'file-eye' },
        { id: 'upload', label: 'Upload Documents', icon: 'file-upload' },
        { id: 'lab-results', label: 'Lab Results', icon: 'test-tube' },
      ],
    },
    {
      id: 'billing',
      title: 'Billing & Payments',
      icon: 'currency-usd',
      items: [
        { id: 'invoices', label: 'Invoices', icon: 'receipt' },
        { id: 'payments', label: 'Payments', icon: 'cash' },
        { id: 'insurance', label: 'Insurance Claims', icon: 'shield-check' },
      ],
    },
    {
      id: 'messages',
      title: 'Messages',
      icon: 'message',
      badge: 12,
      items: [
        { id: 'inbox', label: 'Inbox', icon: 'inbox', badge: 8 },
        { id: 'sent', label: 'Sent', icon: 'send' },
        { id: 'notifications', label: 'Notifications', icon: 'bell', badge: 4 },
      ],
    },
    {
      id: 'telehealth',
      title: 'Telehealth',
      icon: 'video',
      items: [
        { id: 'video-calls', label: 'Video Calls', icon: 'video' },
        { id: 'chat', label: 'Chat', icon: 'chat' },
        { id: 'prescriptions', label: 'Prescriptions', icon: 'pill' },
      ],
    },
    {
      id: 'staff',
      title: 'Staff Management',
      icon: 'account-tie',
      items: [
        { id: 'doctors', label: 'Doctors', icon: 'doctor' },
        { id: 'nurses', label: 'Nurses', icon: 'hand-heart' },
        { id: 'admin', label: 'Admin Staff', icon: 'account-cog' },
      ],
    },
    {
      id: 'settings',
      title: 'Settings',
      icon: 'cog',
      items: [
        { id: 'profile', label: 'Profile', icon: 'account-circle' },
        { id: 'preferences', label: 'Preferences', icon: 'tune' },
        { id: 'security', label: 'Security', icon: 'shield-lock' },
        { id: 'about', label: 'About', icon: 'information' },
      ],
    },
  ];

  const toggleSection = (sectionId) => {
    if (expandedSections.includes(sectionId)) {
      setExpandedSections(expandedSections.filter((id) => id !== sectionId));
    } else {
      setExpandedSections([...expandedSections, sectionId]);
    }
  };

  const renderMenuItem = (item, isChild = false) => {
    const isActive = activeItem === item.id;

    return (
      <TouchableOpacity
        key={item.id}
        style={[
          styles.menuItem,
          isChild && styles.childMenuItem,
          isActive && {
            backgroundColor: theme.colors.primary + '15',
            borderLeftColor: theme.colors.primary,
            borderLeftWidth: 3,
          },
          { paddingHorizontal: collapsed ? spacing[2] : spacing[4] },
        ]}
        onPress={() => onItemPress?.(item.id)}
      >
        <View style={styles.menuItemContent}>
          <MaterialCommunityIcons
            name={item.icon}
            size={20}
            color={isActive ? theme.colors.primary : theme.colors.textSecondary}
          />
          {!collapsed && (
            <>
              <Text
                style={[
                  styles.menuItemText,
                  {
                    fontFamily: isActive ? fonts.semiBold : fonts.regular,
                    color: isActive ? theme.colors.primary : theme.colors.text,
                    marginLeft: spacing[3],
                  },
                ]}
              >
                {item.label}
              </Text>
              {item.badge && item.badge > 0 && (
                <View
                  style={[
                    styles.itemBadge,
                    { backgroundColor: theme.colors.error },
                  ]}
                >
                  <Text style={styles.itemBadgeText}>
                    {item.badge > 99 ? '99+' : item.badge}
                  </Text>
                </View>
              )}
            </>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderSection = (section) => {
    const isExpanded = expandedSections.includes(section.id);
    const hasActiveChild = section.items.some((item) => item.id === activeItem);

    return (
      <View key={section.id} style={styles.section}>
        <TouchableOpacity
          style={[
            styles.sectionHeader,
            { paddingHorizontal: collapsed ? spacing[2] : spacing[4] },
          ]}
          onPress={() => toggleSection(section.id)}
        >
          <View style={styles.sectionHeaderContent}>
            <MaterialCommunityIcons
              name={section.icon}
              size={22}
              color={
                hasActiveChild ? theme.colors.primary : theme.colors.textSecondary
              }
            />
            {!collapsed && (
              <>
                <Text
                  style={[
                    styles.sectionTitle,
                    {
                      fontFamily: fonts.semiBold,
                      color: hasActiveChild
                        ? theme.colors.primary
                        : theme.colors.text,
                      marginLeft: spacing[3],
                    },
                  ]}
                >
                  {section.title}
                </Text>
                {section.badge && section.badge > 0 && (
                  <View
                    style={[
                      styles.sectionBadge,
                      { backgroundColor: theme.colors.error },
                    ]}
                  >
                    <Text style={styles.sectionBadgeText}>
                      {section.badge > 99 ? '99+' : section.badge}
                    </Text>
                  </View>
                )}
                <MaterialCommunityIcons
                  name={isExpanded ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={theme.colors.textSecondary}
                  style={{ marginLeft: 'auto' }}
                />
              </>
            )}
          </View>
        </TouchableOpacity>

        {!collapsed && isExpanded && (
          <View style={styles.sectionItems}>
            {section.items.map((item) => renderMenuItem(item, true))}
          </View>
        )}
      </View>
    );
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderRightColor: theme.colors.border,
          width: collapsed ? 70 : 280,
          ...shadows.sm,
        },
      ]}
    >
      {/* User Profile Section */}
      <View
        style={[
          styles.userSection,
          {
            backgroundColor: theme.colors.primary + '10',
            borderBottomColor: theme.colors.border,
            paddingHorizontal: collapsed ? spacing[2] : spacing[4],
          },
        ]}
      >
        <View
          style={[
            styles.avatar,
            { backgroundColor: theme.colors.primary },
          ]}
        >
          <Text style={[styles.avatarText, { fontFamily: fonts.bold }]}>
            {userInfo.avatar}
          </Text>
        </View>
        {!collapsed && (
          <View style={styles.userInfo}>
            <Text
              style={[
                styles.userName,
                { fontFamily: fonts.semiBold, color: theme.colors.text },
              ]}
            >
              {userInfo.name}
            </Text>
            <Text
              style={[
                styles.userRole,
                {
                  fontFamily: fonts.regular,
                  color: theme.colors.textSecondary,
                },
              ]}
            >
              {userInfo.role}
            </Text>
          </View>
        )}
      </View>

      {/* Menu Sections */}
      <ScrollView style={styles.menuScroll} showsVerticalScrollIndicator={false}>
        {menuSections.map((section) => renderSection(section))}

        {/* Logout */}
        <TouchableOpacity
          style={[
            styles.logoutButton,
            {
              marginHorizontal: spacing[4],
              marginVertical: spacing[4],
              backgroundColor: theme.colors.error + '15',
              paddingHorizontal: collapsed ? spacing[2] : spacing[4],
            },
          ]}
          onPress={() => onItemPress?.('logout')}
        >
          <MaterialCommunityIcons
            name="logout"
            size={20}
            color={theme.colors.error}
          />
          {!collapsed && (
            <Text
              style={[
                styles.logoutText,
                {
                  fontFamily: fonts.medium,
                  color: theme.colors.error,
                  marginLeft: spacing[3],
                },
              ]}
            >
              Logout
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Collapse Toggle */}
      <TouchableOpacity
        style={[
          styles.collapseButton,
          {
            backgroundColor: theme.colors.surface,
            borderTopColor: theme.colors.border,
          },
        ]}
        onPress={onToggleCollapse}
      >
        <MaterialCommunityIcons
          name={collapsed ? 'chevron-right' : 'chevron-left'}
          size={24}
          color={theme.colors.textSecondary}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRightWidth: 1,
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 18,
  },
  userInfo: {
    marginLeft: 12,
    flex: 1,
  },
  userName: {
    fontSize: 16,
  },
  userRole: {
    fontSize: 12,
    marginTop: 2,
  },
  menuScroll: {
    flex: 1,
  },
  section: {
    marginVertical: 4,
  },
  sectionHeader: {
    paddingVertical: 12,
  },
  sectionHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 14,
    flex: 1,
  },
  sectionBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    marginLeft: 8,
  },
  sectionBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  sectionItems: {
    marginTop: 4,
  },
  menuItem: {
    paddingVertical: 10,
    paddingLeft: 16,
  },
  childMenuItem: {
    paddingLeft: 48,
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemText: {
    fontSize: 14,
    flex: 1,
  },
  itemBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    marginLeft: 8,
  },
  itemBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  logoutText: {
    fontSize: 14,
  },
  collapseButton: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 1,
  },
});

export default Sidebar;
