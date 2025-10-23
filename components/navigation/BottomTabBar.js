/**
 * BottomTabBar Component
 * Main navigation tabs at bottom of screen (Phone only)
 */
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';

const BottomTabBar = ({
  tabs = [],
  activeTab = 'dashboard',
  onTabPress,
  showLabels = true,
}) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  // Default tabs if none provided
  const defaultTabs = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: 'view-dashboard',
      badge: null,
    },
    {
      id: 'patients',
      label: 'Patients',
      icon: 'account-group',
      badge: null,
    },
    {
      id: 'appointments',
      label: 'Appointments',
      icon: 'calendar-clock',
      badge: 5,
    },
    {
      id: 'messages',
      label: 'Messages',
      icon: 'message',
      badge: 12,
    },
    {
      id: 'more',
      label: 'More',
      icon: 'menu',
      badge: null,
    },
  ];

  const tabItems = tabs.length > 0 ? tabs : defaultTabs;

  const renderTab = (tab) => {
    const isActive = activeTab === tab.id;
    const color = isActive ? theme.colors.primary : theme.colors.textSecondary;

    return (
      <TouchableOpacity
        key={tab.id}
        style={styles.tab}
        onPress={() => onTabPress?.(tab.id)}
        accessibilityLabel={tab.label}
        accessibilityState={{ selected: isActive }}
      >
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name={tab.icon} size={26} color={color} />
          {tab.badge && tab.badge > 0 && (
            <View
              style={[styles.badge, { backgroundColor: theme.colors.error }]}
            >
              <Text style={styles.badgeText}>
                {tab.badge > 99 ? '99+' : tab.badge}
              </Text>
            </View>
          )}
        </View>
        {showLabels && (
          <Text
            style={[
              styles.label,
              {
                fontFamily: isActive ? fonts.semiBold : fonts.regular,
                color: color,
              },
            ]}
          >
            {tab.label}
          </Text>
        )}
        {isActive && (
          <View
            style={[styles.indicator, { backgroundColor: theme.colors.primary }]}
          />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          ...shadows.md,
        },
      ]}
    >
      {tabItems.map((tab) => renderTab(tab))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    height: 60,
    borderTopWidth: 1,
    ...Platform.select({
      ios: {
        paddingBottom: 20, // Home indicator space
        height: 80,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0 -2px 10px rgba(0,0,0,0.1)',
      },
    }),
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    position: 'relative',
  },
  iconContainer: {
    position: 'relative',
    marginBottom: 4,
  },
  label: {
    fontSize: 11,
    marginTop: 2,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -10,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  indicator: {
    position: 'absolute',
    top: 0,
    left: '50%',
    marginLeft: -20,
    width: 40,
    height: 3,
    borderRadius: 2,
  },
});

export default BottomTabBar;
