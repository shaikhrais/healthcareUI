/**
 * MainTopBar Component
 * Main navigation bar with logo, search, notifications, and profile
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useLayout } from '../Layout';

const MainTopBar = ({
  title = 'HealthCare',
  showLogo = true,
  showSearch = true,
  showNotifications = true,
  showProfile = true,
  onSearchPress,
  onNotificationPress,
  onProfilePress,
  onMenuPress,
  notificationCount = 0,
}) => {
  const { theme, fonts, spacing, isRTL } = useTheme();
  const layout = useLayout();
  const [searchExpanded, setSearchExpanded] = useState(false);

  const handleSearchToggle = () => {
    if (layout.isPhone) {
      // On phone, navigate to search screen
      onSearchPress?.();
    } else {
      // On tablet/desktop, expand inline
      setSearchExpanded(!searchExpanded);
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.primary,
          paddingHorizontal: spacing[4],
          flexDirection: isRTL ? 'row-reverse' : 'row',
        },
      ]}
    >
      {/* Left Section - Logo/Menu */}
      <View style={[styles.section, styles.leftSection]}>
        {layout.isPhone && (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={onMenuPress}
            accessibilityLabel="Menu"
          >
            <MaterialCommunityIcons name="menu" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        )}

        {showLogo && !searchExpanded && (
          <View style={styles.logoContainer}>
            <MaterialCommunityIcons
              name="hospital-building"
              size={28}
              color="#FFFFFF"
            />
            {!layout.isPhone && (
              <Text
                style={[
                  styles.logoText,
                  { fontFamily: fonts.bold, marginLeft: spacing[2] },
                ]}
              >
                {title}
              </Text>
            )}
          </View>
        )}
      </View>

      {/* Center Section - Search (Desktop/Tablet) */}
      {!layout.isPhone && showSearch && (
        <View style={[styles.section, styles.centerSection]}>
          {searchExpanded ? (
            <View
              style={[
                styles.searchBar,
                { backgroundColor: 'rgba(255, 255, 255, 0.2)' },
              ]}
            >
              <MaterialCommunityIcons
                name="magnify"
                size={20}
                color="rgba(255, 255, 255, 0.8)"
              />
              <TextInput
                style={[
                  styles.searchInput,
                  { fontFamily: fonts.regular, color: '#FFFFFF' },
                ]}
                placeholder="Search patients, appointments..."
                placeholderTextColor="rgba(255, 255, 255, 0.6)"
                autoFocus
              />
              <TouchableOpacity onPress={() => setSearchExpanded(false)}>
                <MaterialCommunityIcons
                  name="close"
                  size={20}
                  color="rgba(255, 255, 255, 0.8)"
                />
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      )}

      {/* Right Section - Actions */}
      <View
        style={[
          styles.section,
          styles.rightSection,
          { flexDirection: isRTL ? 'row-reverse' : 'row' },
        ]}
      >
        {/* Search Icon */}
        {showSearch && !searchExpanded && (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={handleSearchToggle}
            accessibilityLabel="Search"
          >
            <MaterialCommunityIcons name="magnify" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        )}

        {/* Notifications */}
        {showNotifications && (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={onNotificationPress}
            accessibilityLabel="Notifications"
          >
            <MaterialCommunityIcons name="bell" size={24} color="#FFFFFF" />
            {notificationCount > 0 && (
              <View
                style={[
                  styles.badge,
                  { backgroundColor: theme.colors.error },
                ]}
              >
                <Text style={styles.badgeText}>
                  {notificationCount > 99 ? '99+' : notificationCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        )}

        {/* Profile */}
        {showProfile && (
          <TouchableOpacity
            style={[styles.profileButton, { marginLeft: spacing[2] }]}
            onPress={onProfilePress}
            accessibilityLabel="Profile"
          >
            <View
              style={[
                styles.avatar,
                { backgroundColor: theme.colors.secondary },
              ]}
            >
              <Text
                style={[styles.avatarText, { fontFamily: fonts.semiBold }]}
              >
                JD
              </Text>
            </View>
            {!layout.isPhone && (
              <MaterialCommunityIcons
                name="chevron-down"
                size={20}
                color="#FFFFFF"
                style={{ marginLeft: 4 }}
              />
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Platform.select({
      ios: {
        paddingTop: 44, // Status bar
        height: 108,
      },
      android: {
        paddingTop: 0,
        elevation: 4,
      },
      web: {
        paddingTop: 0,
      },
    }),
  },
  section: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftSection: {
    flex: 1,
  },
  centerSection: {
    flex: 2,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  rightSection: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 20,
    color: '#FFFFFF',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    flex: 1,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    outlineStyle: 'none', // For web
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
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
  profileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 20,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 14,
  },
});

export default MainTopBar;
