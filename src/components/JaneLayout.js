import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { withMetrics } from '../core/registry';

const JANE_CYAN = '#00C1CA';

function JaneLayout({ children, currentPage = 'Day', showLeftSidebar = false, leftSidebarContent = null }) {
  const navigation = useNavigation();
  const { user, logout } = useAuth();

  const getInitials = () => {
    if (!user) return 'U';
    const first = user.firstName?.[0] || '';
    const last = user.lastName?.[0] || '';
    return `${first}${last}`.toUpperCase() || 'U';
  };

  return (
    <View style={styles.container}>
      {/* Top Cyan Navigation Bar */}
      <View style={styles.janeTopBar}>
        <View style={styles.janeNav}>
          <TouchableOpacity
            style={[styles.janeNavItem, currentPage === 'Day' && styles.janeNavItemActive]}
            onPress={() => navigation.navigate('Dashboard')}
          >
            <Text style={[styles.janeNavText, currentPage === 'Day' && styles.janeNavTextActive]}>
              Day
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.janeNavItem, currentPage === 'Schedule' && styles.janeNavItemActive]}
            onPress={() => navigation.navigate('Schedule')}
          >
            <Text style={[styles.janeNavText, currentPage === 'Schedule' && styles.janeNavTextActive]}>
              Schedule
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.janeNavItem, currentPage === 'Patients' && styles.janeNavItemActive]}
            onPress={() => navigation.navigate('Patients')}
          >
            <Text style={[styles.janeNavText, currentPage === 'Patients' && styles.janeNavTextActive]}>
              Patients
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.janeNavItem, currentPage === 'Staff' && styles.janeNavItemActive]}
            onPress={() => navigation.navigate('Staff')}
          >
            <Text style={[styles.janeNavText, currentPage === 'Staff' && styles.janeNavTextActive]}>
              Staff
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.janeNavItem, currentPage === 'Reports' && styles.janeNavItemActive]}
            onPress={() => navigation.navigate('Reports')}
          >
            <Text style={[styles.janeNavText, currentPage === 'Reports' && styles.janeNavTextActive]}>
              Reports
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.janeNavItem, currentPage === 'Settings' && styles.janeNavItemActive]}
            onPress={() => navigation.navigate('Settings')}
          >
            <Text style={[styles.janeNavText, currentPage === 'Settings' && styles.janeNavTextActive]}>
              Settings
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.janeBranding}>
          <Text style={styles.janeLogo}>jane</Text>
          <Text style={styles.janeClinicName}>Oxford College- Burlington Student Clinic</Text>
        </View>

        <View style={styles.janeUserSection}>
          <Text style={styles.janeHelpText}>Need Help ?</Text>
          <View style={styles.janeUserBadge}>
            <Text style={styles.janeUserInitials}>{getInitials()}</Text>
          </View>
          <TouchableOpacity onPress={logout}>
            <Text style={styles.janeUserName}>
              {user?.firstName} {user?.lastName} ▼
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content Area */}
      <View style={styles.mainContent}>
        {showLeftSidebar && leftSidebarContent && (
          <View style={styles.leftSidebar}>
            {leftSidebarContent}
          </View>
        )}

        <View style={styles.contentArea}>
          {children}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  janeTopBar: {
    height: 60,
    backgroundColor: JANE_CYAN,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  janeNav: {
    flexDirection: 'row',
    gap: 5,
  },
  janeNavItem: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 4,
  },
  janeNavItemActive: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  janeNavText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  janeNavTextActive: {
    fontWeight: '600',
  },
  janeBranding: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  janeLogo: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    fontStyle: 'italic',
  },
  janeClinicName: {
    color: 'white',
    fontSize: 14,
  },
  janeUserSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  janeHelpText: {
    color: 'white',
    fontSize: 13,
  },
  janeUserBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#667eea',
    justifyContent: 'center',
    alignItems: 'center',
  },
  janeUserInitials: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  janeUserName: {
    color: 'white',
    fontSize: 13,
  },
  mainContent: {
    flex: 1,
    flexDirection: 'row',
  },
  leftSidebar: {
    width: 240,
    backgroundColor: '#f9f9f9',
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
  },
  contentArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
});

export default withMetrics(JaneLayout, 'JaneLayout', {
  category: 'Layout Components',
  type: 'layout',
  description: 'Main layout component with Jane-style navigation and sidebar',
  version: '1.0.0',
  props: ['children', 'currentPage', 'showLeftSidebar', 'leftSidebarContent']
});
