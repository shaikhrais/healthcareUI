import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export default function ProfileScreen({ navigation }) {
  const { theme } = useTheme();

  const profileSections = [
    { icon: 'account', title: 'Personal Information', screen: 'EditProfile' },
    { icon: 'card-account-details', title: 'Insurance Details', screen: 'Insurance' },
    { icon: 'account-multiple', title: 'Emergency Contacts', screen: 'EmergencyContacts' },
    { icon: 'shield-check', title: 'Privacy & Security', screen: 'Privacy' },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Profile Header */}
      <View style={[styles.header, { backgroundColor: theme.card }]}>
        <View style={styles.avatarContainer}>
          <View style={[styles.avatar, { backgroundColor: theme.primaryLight }]}>
            <Icon name="account" size={64} color={theme.primary} />
          </View>
          <TouchableOpacity style={[styles.editButton, { backgroundColor: theme.primary }]}>
            <Icon name="camera" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        <Text style={[styles.name, { color: theme.text }]}>John Doe</Text>
        <Text style={[styles.email, { color: theme.textSecondary }]}>john.doe@email.com</Text>
        <Text style={[styles.phone, { color: theme.textSecondary }]}>+1 (555) 123-4567</Text>
      </View>

      {/* Profile Sections */}
      <View style={styles.sections}>
        {profileSections.map((section, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.sectionItem, { backgroundColor: theme.card, borderBottomColor: theme.border }]}
            onPress={() => console.log('Navigate to:', section.screen)}
          >
            <View style={[styles.iconContainer, { backgroundColor: theme.primaryLight }]}>
              <Icon name={section.icon} size={24} color={theme.primary} />
            </View>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>{section.title}</Text>
            <Icon name="chevron-right" size={24} color={theme.textSecondary} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Medical Information */}
      <View style={styles.section}>
        <Text style={[styles.sectionHeader, { color: theme.text }]}>Medical Information</Text>
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Blood Type</Text>
            <Text style={[styles.value, { color: theme.text }]}>O+</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Height</Text>
            <Text style={[styles.value, { color: theme.text }]}>5'10"</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Weight</Text>
            <Text style={[styles.value, { color: theme.text }]}>165 lbs</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Allergies</Text>
            <Text style={[styles.value, { color: theme.text }]}>Penicillin, Peanuts</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    padding: 24,
    marginBottom: 16,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButton: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  email: {
    fontSize: 14,
    marginTop: 4,
  },
  phone: {
    fontSize: 14,
    marginTop: 2,
  },
  sections: {
    marginBottom: 16,
  },
  sectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sectionTitle: {
    flex: 1,
    fontSize: 16,
  },
  section: {
    padding: 16,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  card: {
    padding: 16,
    borderRadius: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  label: {
    fontSize: 14,
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
  },
});
