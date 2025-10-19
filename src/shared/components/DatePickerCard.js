/**
 * Date Picker Card Component
 * Matches Jane App's date picker design with "Today" label and navigation arrows
 */

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { IconButton } from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import { colors, spacing, borderRadius, shadows } from '../theme/janeTheme';

const DatePickerCard = ({
  selectedDate = new Date(),
  onDateChange,
  showTodayLabel = true,
}) => {
  const [showPicker, setShowPicker] = useState(false);

  const isToday = (date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const goToPreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    onDateChange?.(newDate);
  };

  const goToNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    onDateChange?.(newDate);
  };

  const goToToday = () => {
    onDateChange?.(new Date());
  };

  const formatDateLong = (date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatDateShort = (date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handlePickerChange = (event, date) => {
    setShowPicker(Platform.OS === 'ios');
    if (date) {
      onDateChange?.(date);
    }
  };

  return (
    <View style={styles.container}>
      {/* Large Date Display */}
      <View style={styles.dateTitleContainer}>
        <Text style={styles.dateTitle}>{formatDateLong(selectedDate)}</Text>
      </View>

      {/* Compact Control Row */}
      <View style={styles.controlsRow}>
        {/* Today Card */}
        {showTodayLabel && isToday(selectedDate) && (
          <View style={styles.todayCard}>
            <Text style={styles.todayLabel}>Today</Text>
            <Text style={styles.todayDate}>{formatDateShort(selectedDate)}</Text>
          </View>
        )}

        {/* Navigation Controls */}
        <View style={styles.navigationContainer}>
          {/* Previous Day */}
          <TouchableOpacity
            style={styles.navButton}
            onPress={goToPreviousDay}
          >
            <IconButton
              icon="chevron-left"
              size={20}
              iconColor={colors.gray700}
            />
          </TouchableOpacity>

          {/* Today Button (when not on today) */}
          {!isToday(selectedDate) && (
            <TouchableOpacity style={styles.todayButton} onPress={goToToday}>
              <Text style={styles.todayButtonText}>Today</Text>
            </TouchableOpacity>
          )}

          {/* Next Day */}
          <TouchableOpacity style={styles.navButton} onPress={goToNextDay}>
            <IconButton
              icon="chevron-right"
              size={20}
              iconColor={colors.gray700}
            />
          </TouchableOpacity>

          {/* Calendar Picker Button */}
          <TouchableOpacity
            style={styles.calendarButton}
            onPress={() => setShowPicker(true)}
          >
            <IconButton
              icon="calendar"
              size={20}
              iconColor={colors.gray700}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Date Picker Modal (iOS/Android) */}
      {showPicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handlePickerChange}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.gray100,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray300,
  },

  // Large Date Title
  dateTitleContainer: {
    marginBottom: spacing.sm,
  },
  dateTitle: {
    fontSize: 24,
    fontWeight: '400',
    color: colors.gray900,
    letterSpacing: 0.5,
  },

  // Controls Row
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  // Today Card (Jane's orange accent card)
  todayCard: {
    backgroundColor: colors.white,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.small,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    ...shadows.small,
  },
  todayLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.accent,
    marginBottom: 2,
  },
  todayDate: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.gray700,
  },

  // Navigation Container
  navigationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.small,
    ...shadows.small,
  },
  navButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.gray200,
  },
  todayButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.primary,
  },
  calendarButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderLeftWidth: 1,
    borderColor: colors.gray200,
  },
});

export default DatePickerCard;
