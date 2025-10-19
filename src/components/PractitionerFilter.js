/**
 * Practitioner Filter Component
 * Sidebar filter showing practitioners with avatar, name, and appointment count
 * Matches Jane App's practitioner selection interface
 */

import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Avatar, Badge, Checkbox } from 'react-native-paper';
import { colors, spacing, borderRadius, getInitials } from '../theme/janeTheme';
import { withMetrics } from '../core/registry';

const PractitionerFilter = ({
  practitioners = [],
  selectedPractitioners = [],
  onPractitionerToggle,
  appointmentCounts = {},
  showAllOption = true,
}) => {
  const isAllSelected =
    selectedPractitioners.length === 0 ||
    selectedPractitioners.length === practitioners.length;

  const handleToggleAll = () => {
    if (isAllSelected) {
      onPractitionerToggle?.([]); // Deselect all
    } else {
      onPractitionerToggle?.(practitioners.map((p) => p._id)); // Select all
    }
  };

  const handleTogglePractitioner = (practitionerId) => {
    const isSelected = selectedPractitioners.includes(practitionerId);

    if (isSelected) {
      // Remove from selection
      onPractitionerToggle?.(
        selectedPractitioners.filter((id) => id !== practitionerId)
      );
    } else {
      // Add to selection
      onPractitionerToggle?.([...selectedPractitioners, practitionerId]);
    }
  };

  const isPractitionerSelected = (practitionerId) => {
    return (
      isAllSelected || selectedPractitioners.includes(practitionerId)
    );
  };

  const getAppointmentCount = (practitionerId) => {
    return appointmentCounts[practitionerId] || 0;
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* "All Practitioners" Option */}
        {showAllOption && (
          <TouchableOpacity
            style={[
              styles.practitionerItem,
              isAllSelected && styles.practitionerItemSelected,
            ]}
            onPress={handleToggleAll}
          >
            <Avatar.Icon
              size={36}
              icon="account-group"
              style={styles.allAvatar}
              color={colors.primary}
            />
            <View style={styles.practitionerInfo}>
              <Text
                style={[
                  styles.practitionerName,
                  isAllSelected && styles.practitionerNameSelected,
                ]}
              >
                All Practitioners
              </Text>
            </View>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>
                {Object.values(appointmentCounts).reduce((a, b) => a + b, 0)}
              </Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Individual Practitioners */}
        {practitioners.map((practitioner) => {
          const initials = getInitials(
            practitioner.firstName,
            practitioner.lastName
          );
          const appointmentCount = getAppointmentCount(practitioner._id);
          const isSelected = isPractitionerSelected(practitioner._id);

          return (
            <TouchableOpacity
              key={practitioner._id}
              style={[
                styles.practitionerItem,
                isSelected && styles.practitionerItemSelected,
              ]}
              onPress={() => handleTogglePractitioner(practitioner._id)}
            >
              {/* Avatar */}
              {practitioner.avatar ? (
                <Avatar.Image
                  size={36}
                  source={{ uri: practitioner.avatar }}
                  style={styles.avatar}
                />
              ) : (
                <Avatar.Text
                  size={36}
                  label={initials}
                  style={[
                    styles.avatar,
                    isSelected && styles.avatarSelected,
                  ]}
                  labelStyle={styles.avatarLabel}
                />
              )}

              {/* Name & Role */}
              <View style={styles.practitionerInfo}>
                <Text
                  style={[
                    styles.practitionerName,
                    isSelected && styles.practitionerNameSelected,
                  ]}
                  numberOfLines={1}
                >
                  {practitioner.firstName} {practitioner.lastName}
                </Text>
                {practitioner.role && (
                  <Text style={styles.practitionerRole} numberOfLines={1}>
                    {formatRole(practitioner.role)}
                  </Text>
                )}
              </View>

              {/* Appointment Count Badge */}
              <View
                style={[
                  styles.countBadge,
                  appointmentCount > 0 && styles.countBadgeActive,
                ]}
              >
                <Text
                  style={[
                    styles.countText,
                    appointmentCount > 0 && styles.countTextActive,
                  ]}
                >
                  {appointmentCount}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

// Helper function to format role
const formatRole = (role) => {
  const roleMap = {
    practitioner: 'Practitioner',
    practitioner_limited: 'Practitioner',
    associate: 'Associate',
    admin: 'Admin',
    staff: 'Staff',
  };
  return roleMap[role] || role;
};

const styles = StyleSheet.create({
  container: {
    width: spacing.sidebarWidth,
    backgroundColor: colors.white,
    borderRightWidth: 1,
    borderRightColor: colors.gray300,
  },
  scrollView: {
    flex: 1,
  },

  // Practitioner Item
  practitionerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
    backgroundColor: colors.white,
  },
  practitionerItemSelected: {
    backgroundColor: colors.lightCyan,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },

  // Avatar
  allAvatar: {
    backgroundColor: colors.lightCyan,
  },
  avatar: {
    backgroundColor: colors.gray400,
  },
  avatarSelected: {
    backgroundColor: colors.primary,
  },
  avatarLabel: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
  },

  // Practitioner Info
  practitionerInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  practitionerName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.gray900,
    marginBottom: 2,
  },
  practitionerNameSelected: {
    fontWeight: '600',
    color: colors.primary,
  },
  practitionerRole: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.gray600,
  },

  // Count Badge
  countBadge: {
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.gray200,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  countBadgeActive: {
    backgroundColor: colors.accent,
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.gray600,
  },
  countTextActive: {
    color: colors.white,
  },
});

export default withMetrics(PractitionerFilter, 'PractitionerFilter', {
  category: 'UI Components',
  type: 'filter',
  description: 'Sidebar filter for practitioner selection with appointment counts',
  version: '1.0.0',
  props: ['practitioners', 'selectedPractitioners', 'onPractitionerToggle', 'appointmentCounts', 'showAllOption']
});
