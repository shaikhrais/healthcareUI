import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, TextInput, ScrollView, Platform } from 'react-native';
import { AuthContext } from '../context/AuthContext';

const JANE_CYAN = '#00C1CA';

export default function UserProfileMenu({ visible, onClose }) {
  const { user, logout } = useContext(AuthContext);
  const [searchQuery, setSearchQuery] = useState('');

  const menuSections = [
    {
      title: 'Your Profile',
      items: [
        { icon: '👤', label: 'My Profile', action: 'profile' },
        { icon: '📅', label: 'My Schedule', action: 'schedule' },
        { icon: '⏰', label: 'My Availability', action: 'availability' },
        { icon: '📊', label: 'My Performance', action: 'performance' },
      ]
    },
    {
      title: 'Quick Actions',
      items: [
        { icon: '➕', label: 'New Appointment', action: 'new-appointment' },
        { icon: '👥', label: 'New Patient', action: 'new-patient' },
        { icon: '📝', label: 'New Task', action: 'new-task' },
        { icon: '💰', label: 'Record Payment', action: 'new-payment' },
      ]
    },
    {
      title: 'Navigation',
      items: [
        { icon: '📅', label: 'Schedule', action: 'goto-schedule' },
        { icon: '🏠', label: 'Day View', action: 'goto-day' },
        { icon: '👥', label: 'Patients', action: 'goto-patients' },
        { icon: '👨‍⚕️', label: 'Staff', action: 'goto-staff' },
        { icon: '📊', label: 'Reports', action: 'goto-reports' },
        { icon: '⚙️', label: 'Settings', action: 'goto-settings' },
      ]
    },
    {
      title: 'Search & Find',
      items: [
        { icon: '🔍', label: 'Find Patient', action: 'search-patient' },
        { icon: '🔍', label: 'Find Appointment', action: 'search-appointment' },
        { icon: '🔍', label: 'Find Staff', action: 'search-staff' },
        { icon: '🔍', label: 'Find Treatment', action: 'search-treatment' },
      ]
    },
    {
      title: 'Tools',
      items: [
        { icon: '💳', label: 'Billing & Payments', action: 'billing' },
        { icon: '📋', label: 'Forms & Templates', action: 'forms' },
        { icon: '📧', label: 'Messages', action: 'messages' },
        { icon: '🔔', label: 'Notifications', action: 'notifications' },
        { icon: '📱', label: 'Mobile Apps', action: 'mobile' },
      ]
    },
    {
      title: 'Help & Support',
      items: [
        { icon: '❓', label: 'Help Center', action: 'help' },
        { icon: '📖', label: 'Documentation', action: 'docs' },
        { icon: '🎓', label: 'Training Videos', action: 'training' },
        { icon: '💬', label: 'Contact Support', action: 'support' },
        { icon: '🐛', label: 'Report Issue', action: 'report-issue' },
      ]
    },
    {
      title: 'Account',
      items: [
        { icon: '⚙️', label: 'Account Settings', action: 'account-settings' },
        { icon: '🔒', label: 'Privacy & Security', action: 'privacy' },
        { icon: '🔔', label: 'Notification Preferences', action: 'notification-prefs' },
        { icon: '🎨', label: 'Appearance', action: 'appearance' },
        { icon: '🚪', label: 'Logout', action: 'logout', danger: true },
      ]
    },
  ];

  const filteredSections = searchQuery.trim() === ''
    ? menuSections
    : menuSections.map(section => ({
        ...section,
        items: section.items.filter(item =>
          item.label.toLowerCase().includes(searchQuery.toLowerCase())
        )
      })).filter(section => section.items.length > 0);

  const handleAction = (action) => {
    if (action === 'logout') {
      logout();
      onClose();
    } else {
      // Handle other actions
      console.log('Action:', action);
      onClose();
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.menuContainer} onStartShouldSetResponder={() => true}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.userInfo}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </Text>
              </View>
              <View style={styles.userDetails}>
                <Text style={styles.userName}>
                  {user?.firstName} {user?.lastName}
                </Text>
                <Text style={styles.userEmail}>{user?.email}</Text>
                <View style={styles.roleBadge}>
                  <Text style={styles.roleText}>{user?.role}</Text>
                </View>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Search Box */}
          <View style={styles.searchContainer}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search everything..."
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus={false}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Text style={styles.clearButton}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Menu Items */}
          <ScrollView style={styles.menuScroll}>
            {filteredSections.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>🔍</Text>
                <Text style={styles.emptyText}>No results found for "{searchQuery}"</Text>
              </View>
            ) : (
              filteredSections.map((section, sectionIndex) => (
                <View key={sectionIndex} style={styles.section}>
                  <Text style={styles.sectionTitle}>{section.title}</Text>
                  {section.items.map((item, itemIndex) => (
                    <TouchableOpacity
                      key={itemIndex}
                      style={[
                        styles.menuItem,
                        item.danger && styles.menuItemDanger
                      ]}
                      onPress={() => handleAction(item.action)}
                    >
                      <Text style={styles.menuItemIcon}>{item.icon}</Text>
                      <Text style={[
                        styles.menuItemText,
                        item.danger && styles.menuItemTextDanger
                      ]}>
                        {item.label}
                      </Text>
                      <Text style={styles.menuItemArrow}>›</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ))
            )}
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>ExpoJane v1.0.0</Text>
            <Text style={styles.footerText}>•</Text>
            <TouchableOpacity>
              <Text style={styles.footerLink}>Privacy</Text>
            </TouchableOpacity>
            <Text style={styles.footerText}>•</Text>
            <TouchableOpacity>
              <Text style={styles.footerLink}>Terms</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    width: Platform.OS === 'web' ? 420 : '90%',
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: JANE_CYAN,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
  },
  roleText: {
    fontSize: 11,
    color: '#666',
    textTransform: 'capitalize',
  },
  closeButton: {
    padding: 4,
  },
  closeButtonText: {
    fontSize: 24,
    color: '#666',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#f9f9f9',
  },
  searchIcon: {
    marginRight: 8,
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    padding: 0,
  },
  clearButton: {
    fontSize: 18,
    color: '#999',
    padding: 4,
  },
  menuScroll: {
    maxHeight: 400,
  },
  section: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
    textTransform: 'uppercase',
    paddingHorizontal: 20,
    paddingVertical: 8,
    letterSpacing: 0.5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  menuItemDanger: {
    backgroundColor: '#fff5f5',
  },
  menuItemIcon: {
    fontSize: 18,
    marginRight: 12,
    width: 24,
  },
  menuItemText: {
    flex: 1,
    fontSize: 15,
    color: '#333',
  },
  menuItemTextDanger: {
    color: '#dc3545',
    fontWeight: '500',
  },
  menuItemArrow: {
    fontSize: 20,
    color: '#ccc',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 15,
    color: '#999',
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    gap: 8,
  },
  footerText: {
    fontSize: 12,
    color: '#999',
  },
  footerLink: {
    fontSize: 12,
    color: JANE_CYAN,
  },
});
