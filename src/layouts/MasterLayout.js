import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, TouchableWithoutFeedback } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import UserProfileMenu from '../components/UserProfileMenu';
import GlobalSearchResults from '../components/GlobalSearchResults';
import { getAllowedNavItems } from '../utils/permissions';

const JANE_CYAN = '#00C1CA';
const JANE_DARK_CYAN = '#00a8b0';

/**
 * MasterLayout - Main layout wrapper for all Jane.app pages
 *
 * Structure:
 * - Top Navigation Bar (cyan, with menu items)
 * - Main Content Area (with optional left/right sidebars)
 *
 * Props:
 * - children: Main content
 * - currentPage: Current active page name for highlighting nav
 * - leftSidebar: Left sidebar content (optional)
 * - rightSidebar: Right sidebar content (optional)
 * - showLeftSidebar: Boolean to show left sidebar
 * - showRightSidebar: Boolean to show right sidebar
 */
export default function MasterLayout({
  children,
  currentPage = '',
  leftSidebar = null,
  rightSidebar = null,
  showLeftSidebar = false,
  showRightSidebar = false,
}) {
  const navigation = useNavigation();
  const { user, logout } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);

  const getInitials = () => {
    if (!user) return 'U';
    const first = user.firstName?.[0] || '';
    const last = user.lastName?.[0] || '';
    return `${first}${last}`.toUpperCase() || 'U';
  };

  // Filter navigation items based on user permissions
  const allNavItems = [
    { name: 'Day', route: 'Day', permission: 'canViewDay' },
    { name: 'Schedule', route: 'Schedule', permission: 'canViewSchedule' },
    { name: 'Patients', route: 'Patients', permission: 'canViewPatients' },
    { name: 'Staff', route: 'Staff', permission: 'canViewStaff' },
    { name: 'Reports', route: 'Reports', permission: 'canViewReports' },
    { name: 'Settings', route: 'Settings', permission: 'canViewSettings' },
  ];

  const navItems = getAllowedNavItems(user).map(item => {
    const fullItem = allNavItems.find(nav => nav.name === item.name);
    return fullItem || item;
  });

  return (
    <View style={styles.container}>
      {/* Top Navigation Bar */}
      <View style={styles.topBar}>
        {/* Left: Navigation Menu */}
        <View style={styles.navMenu}>
          {navItems.map((item) => (
            <TouchableOpacity
              key={item.name}
              style={[
                styles.navItem,
                currentPage === item.name && styles.navItemActive,
              ]}
              onPress={() => navigation.navigate(item.route)}
            >
              <Text
                style={[
                  styles.navText,
                  currentPage === item.name && styles.navTextActive,
                ]}
              >
                {item.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Center: Global Search */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search patients, appointments, staff..."
            placeholderTextColor="rgba(255, 255, 255, 0.6)"
            value={globalSearch}
            onChangeText={(text) => {
              setGlobalSearch(text);
              setShowSearchResults(text.length >= 2);
            }}
            onFocus={() => setShowSearchResults(globalSearch.length >= 2)}
          />
          {globalSearch.length > 0 && (
            <TouchableOpacity onPress={() => {
              setGlobalSearch('');
              setShowSearchResults(false);
            }}>
              <Text style={styles.clearSearch}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Right: Help & User */}
        <View style={styles.userSection}>
          <TouchableOpacity style={styles.helpButton}>
            <Text style={styles.helpText}>Need Help ?</Text>
          </TouchableOpacity>

          <View style={styles.userBadge}>
            <Text style={styles.userInitials}>{getInitials()}</Text>
          </View>

          <TouchableOpacity onPress={() => setShowProfileMenu(true)}>
            <Text style={styles.userName}>
              {user?.firstName} {user?.lastName} ▼
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content Area */}
      <View style={styles.mainArea}>
        {/* Left Sidebar */}
        {showLeftSidebar && leftSidebar && (
          <View style={styles.leftSidebar}>{leftSidebar}</View>
        )}

        {/* Main Content */}
        <View style={styles.content}>{children}</View>

        {/* Right Sidebar */}
        {showRightSidebar && rightSidebar && (
          <View style={styles.rightSidebar}>{rightSidebar}</View>
        )}
      </View>

      {/* Global Search Results */}
      {showSearchResults && (
        <TouchableWithoutFeedback onPress={() => setShowSearchResults(false)}>
          <View style={styles.searchOverlay}>
            <TouchableWithoutFeedback>
              <View>
                <GlobalSearchResults
                  query={globalSearch}
                  onClose={() => {
                    setShowSearchResults(false);
                    setGlobalSearch('');
                  }}
                  onNavigate={(route, params) => {
                    navigation.navigate(route, params);
                  }}
                />
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      )}

      {/* User Profile Menu Modal */}
      <UserProfileMenu
        visible={showProfileMenu}
        onClose={() => setShowProfileMenu(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },

  // Top Navigation Bar
  topBar: {
    height: 60,
    backgroundColor: JANE_CYAN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  // Navigation Menu (Left)
  navMenu: {
    flexDirection: 'row',
    gap: 5,
  },
  navItem: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 4,
  },
  navItemActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  navText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  navTextActive: {
    fontWeight: '600',
  },

  // Global Search (Center)
  searchContainer: {
    flex: 1,
    maxWidth: 500,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 6,
    marginHorizontal: 20,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: 'white',
    padding: 0,
  },
  clearSearch: {
    color: 'white',
    fontSize: 18,
    paddingLeft: 8,
  },

  // User Section (Right)
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  helpButton: {
    paddingHorizontal: 10,
  },
  helpText: {
    color: 'white',
    fontSize: 13,
  },
  userBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#667eea',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInitials: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  userName: {
    color: 'white',
    fontSize: 13,
  },

  // Main Content Area
  mainArea: {
    flex: 1,
    flexDirection: 'row',
  },

  // Left Sidebar
  leftSidebar: {
    width: 240,
    backgroundColor: '#f9f9f9',
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
  },

  // Main Content
  content: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },

  // Right Sidebar
  rightSidebar: {
    width: 280,
    backgroundColor: 'white',
    borderLeftWidth: 1,
    borderLeftColor: '#e0e0e0',
  },

  // Search Overlay
  searchOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    zIndex: 999,
  },
});
