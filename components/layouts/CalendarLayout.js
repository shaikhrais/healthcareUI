import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useLayout } from '../Layout';

/**
 * CalendarHeader Component - Month/Year selector with navigation
 */
export const CalendarHeader = ({ date, onPreviousMonth, onNextMonth, onToday, viewMode = 'month', onViewModeChange }) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const monthName = monthNames[date.getMonth()];
  const year = date.getFullYear();

  return (
    <View
      style={[
        styles.calendarHeader,
        {
          backgroundColor: theme.colors.surface,
          paddingHorizontal: spacing[4],
          paddingVertical: spacing[3],
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          ...shadows.sm,
        },
      ]}
    >
      {/* Navigation */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
        <TouchableOpacity onPress={onPreviousMonth} style={{ padding: spacing[2] }}>
          <MaterialCommunityIcons name="chevron-left" size={24} color={theme.colors.text} />
        </TouchableOpacity>

        <Text style={{ fontFamily: fonts.bold, color: theme.colors.text, fontSize: 18, minWidth: 180, textAlign: 'center' }}>
          {monthName} {year}
        </Text>

        <TouchableOpacity onPress={onNextMonth} style={{ padding: spacing[2] }}>
          <MaterialCommunityIcons name="chevron-right" size={24} color={theme.colors.text} />
        </TouchableOpacity>
      </View>

      {/* View Mode & Today */}
      <View style={{ flexDirection: 'row', gap: spacing[2] }}>
        {onToday && (
          <TouchableOpacity
            onPress={onToday}
            style={{
              paddingHorizontal: spacing[3],
              paddingVertical: spacing[2],
              borderRadius: spacing[2],
              backgroundColor: theme.colors.background,
            }}
          >
            <Text style={{ fontFamily: fonts.medium, color: theme.colors.primary, fontSize: 14 }}>Today</Text>
          </TouchableOpacity>
        )}

        {onViewModeChange && (
          <View style={{ flexDirection: 'row', backgroundColor: theme.colors.background, borderRadius: spacing[2], padding: 2 }}>
            <TouchableOpacity
              onPress={() => onViewModeChange('month')}
              style={{
                paddingHorizontal: spacing[3],
                paddingVertical: spacing[1],
                borderRadius: spacing[1],
                backgroundColor: viewMode === 'month' ? theme.colors.primary : 'transparent',
              }}
            >
              <Text style={{ fontFamily: fonts.medium, color: viewMode === 'month' ? '#FFFFFF' : theme.colors.text, fontSize: 13 }}>
                Month
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => onViewModeChange('week')}
              style={{
                paddingHorizontal: spacing[3],
                paddingVertical: spacing[1],
                borderRadius: spacing[1],
                backgroundColor: viewMode === 'week' ? theme.colors.primary : 'transparent',
              }}
            >
              <Text style={{ fontFamily: fonts.medium, color: viewMode === 'week' ? '#FFFFFF' : theme.colors.text, fontSize: 13 }}>
                Week
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => onViewModeChange('day')}
              style={{
                paddingHorizontal: spacing[3],
                paddingVertical: spacing[1],
                borderRadius: spacing[1],
                backgroundColor: viewMode === 'day' ? theme.colors.primary : 'transparent',
              }}
            >
              <Text style={{ fontFamily: fonts.medium, color: viewMode === 'day' ? '#FFFFFF' : theme.colors.text, fontSize: 13 }}>
                Day
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

/**
 * DayCell Component - Single day in calendar
 */
export const DayCell = ({ date, isToday, isSelected, isOtherMonth, events = [], onPress }) => {
  const { theme, fonts, spacing } = useTheme();

  const hasEvents = events.length > 0;

  return (
    <TouchableOpacity
      style={[
        styles.dayCell,
        {
          aspectRatio: 1,
          padding: spacing[1],
          borderWidth: 1,
          borderColor: theme.colors.border,
          backgroundColor: isSelected
            ? theme.colors.primary + '20'
            : isToday
            ? theme.colors.primaryLight + '10'
            : theme.colors.surface,
          opacity: isOtherMonth ? 0.4 : 1,
        },
      ]}
      onPress={() => onPress?.(date)}
    >
      <Text
        style={[
          styles.dayNumber,
          {
            fontFamily: isToday || isSelected ? fonts.bold : fonts.regular,
            color: isToday ? theme.colors.primary : theme.colors.text,
            fontSize: 14,
            textAlign: 'center',
          },
        ]}
      >
        {date.getDate()}
      </Text>

      {hasEvents && (
        <View style={{ marginTop: spacing[1], alignItems: 'center' }}>
          {events.slice(0, 2).map((event, index) => (
            <View
              key={index}
              style={{
                width: '90%',
                height: 3,
                borderRadius: 2,
                backgroundColor: event.color || theme.colors.primary,
                marginBottom: 2,
              }}
            />
          ))}
          {events.length > 2 && (
            <Text style={{ fontSize: 9, color: theme.colors.textTertiary }}>+{events.length - 2}</Text>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

/**
 * AppointmentCard Component - Single appointment/event card
 */
export const AppointmentCard = ({ title, subtitle, time, duration, status, color, icon, onPress, onEdit, onDelete }) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  const statusColors = {
    scheduled: theme.colors.primary,
    confirmed: theme.colors.success,
    pending: theme.colors.warning,
    cancelled: theme.colors.error,
    completed: theme.colors.textSecondary,
  };

  return (
    <TouchableOpacity
      style={[
        styles.appointmentCard,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: spacing[2],
          padding: spacing[4],
          marginBottom: spacing[3],
          borderLeftWidth: 4,
          borderLeftColor: color || statusColors[status] || theme.colors.primary,
          ...shadows.sm,
        },
      ]}
      onPress={onPress}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          {/* Time */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing[2] }}>
            <MaterialCommunityIcons name="clock-outline" size={16} color={theme.colors.textSecondary} />
            <Text
              style={{
                fontFamily: fonts.semiBold,
                color: theme.colors.text,
                fontSize: 14,
                marginLeft: spacing[1],
              }}
            >
              {time}
              {duration && <Text style={{ fontFamily: fonts.regular, color: theme.colors.textSecondary }}> ({duration})</Text>}
            </Text>
          </View>

          {/* Title & Subtitle */}
          <Text style={{ fontFamily: fonts.semiBold, color: theme.colors.text, fontSize: 16, marginBottom: spacing[1] }}>
            {icon && <MaterialCommunityIcons name={icon} size={16} color={theme.colors.text} />} {title}
          </Text>

          {subtitle && (
            <Text style={{ fontFamily: fonts.regular, color: theme.colors.textSecondary, fontSize: 14 }}>
              {subtitle}
            </Text>
          )}

          {/* Status Badge */}
          {status && (
            <View
              style={{
                alignSelf: 'flex-start',
                backgroundColor: statusColors[status] + '20',
                paddingHorizontal: spacing[2],
                paddingVertical: spacing[1],
                borderRadius: spacing[3],
                marginTop: spacing[2],
              }}
            >
              <Text style={{ fontFamily: fonts.semiBold, color: statusColors[status], fontSize: 11, textTransform: 'capitalize' }}>
                {status}
              </Text>
            </View>
          )}
        </View>

        {/* Actions */}
        {(onEdit || onDelete) && (
          <View style={{ flexDirection: 'row', gap: spacing[2] }}>
            {onEdit && (
              <TouchableOpacity onPress={onEdit} style={{ padding: spacing[1] }}>
                <MaterialCommunityIcons name="pencil" size={18} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            )}
            {onDelete && (
              <TouchableOpacity onPress={onDelete} style={{ padding: spacing[1] }}>
                <MaterialCommunityIcons name="delete" size={18} color={theme.colors.error} />
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

/**
 * CalendarLayout Component - Main calendar layout
 */
const CalendarLayout = ({
  initialDate = new Date(),
  events = {},
  onDateSelect,
  onEventPress,
  viewMode: initialViewMode = 'month',
  showAppointmentsList = true,
  headerRight,
}) => {
  const { theme, spacing } = useTheme();
  const layout = useLayout();
  const [currentDate, setCurrentDate] = useState(initialDate);
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [viewMode, setViewMode] = useState(initialViewMode);

  // Calendar helpers
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month, 1).getDay();
  };

  const generateCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];

    // Previous month days
    const prevMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
    const daysInPrevMonth = getDaysInMonth(prevMonth);
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({
        date: new Date(prevMonth.getFullYear(), prevMonth.getMonth(), daysInPrevMonth - i),
        isOtherMonth: true,
      });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        date: new Date(currentDate.getFullYear(), currentDate.getMonth(), i),
        isOtherMonth: false,
      });
    }

    // Next month days
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        date: new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, i),
        isOtherMonth: true,
      });
    }

    return days;
  };

  const handlePreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  const handleDatePress = (date) => {
    setSelectedDate(date);
    onDateSelect?.(date);
  };

  const isToday = (date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const isSelected = (date) => {
    return (
      date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    );
  };

  const getEventsForDate = (date) => {
    const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return events[dateKey] || [];
  };

  const calendarDays = generateCalendarDays();
  const selectedDateEvents = getEventsForDate(selectedDate);

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, flex: 1 }]}>
      {/* Header */}
      <CalendarHeader
        date={currentDate}
        onPreviousMonth={handlePreviousMonth}
        onNextMonth={handleNextMonth}
        onToday={handleToday}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      <View style={{ flex: 1, flexDirection: layout.isPhone ? 'column' : 'row' }}>
        {/* Calendar Grid */}
        <View style={{ flex: layout.isPhone ? 0 : 1, padding: spacing[4] }}>
          {/* Week Day Headers */}
          <View style={[styles.weekDaysHeader, { flexDirection: 'row', marginBottom: spacing[2] }]}>
            {weekDays.map((day) => (
              <View key={day} style={{ flex: 1, alignItems: 'center' }}>
                <Text style={{ fontFamily: fonts.semiBold, color: theme.colors.textSecondary, fontSize: 12 }}>
                  {day}
                </Text>
              </View>
            ))}
          </View>

          {/* Calendar Grid */}
          <View style={styles.calendarGrid}>
            {Array.from({ length: 6 }).map((_, weekIndex) => (
              <View key={weekIndex} style={{ flexDirection: 'row' }}>
                {calendarDays.slice(weekIndex * 7, weekIndex * 7 + 7).map((day, dayIndex) => (
                  <View key={dayIndex} style={{ flex: 1 }}>
                    <DayCell
                      date={day.date}
                      isToday={isToday(day.date)}
                      isSelected={isSelected(day.date)}
                      isOtherMonth={day.isOtherMonth}
                      events={getEventsForDate(day.date)}
                      onPress={handleDatePress}
                    />
                  </View>
                ))}
              </View>
            ))}
          </View>
        </View>

        {/* Appointments List */}
        {showAppointmentsList && (
          <View
            style={{
              flex: layout.isPhone ? 1 : 0,
              width: layout.isPhone ? '100%' : 350,
              backgroundColor: theme.colors.surface,
              borderLeftWidth: layout.isPhone ? 0 : 1,
              borderTopWidth: layout.isPhone ? 1 : 0,
              borderColor: theme.colors.border,
              padding: spacing[4],
            }}
          >
            <Text style={{ fontFamily: fonts.semiBold, color: theme.colors.text, fontSize: 16, marginBottom: spacing[4] }}>
              {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              {selectedDateEvents.length > 0 ? (
                selectedDateEvents.map((event, index) => (
                  <AppointmentCard
                    key={index}
                    {...event}
                    onPress={() => onEventPress?.(event)}
                  />
                ))
              ) : (
                <View style={{ alignItems: 'center', paddingVertical: spacing[8] }}>
                  <MaterialCommunityIcons name="calendar-blank" size={48} color={theme.colors.textTertiary} />
                  <Text style={{ fontFamily: fonts.regular, color: theme.colors.textSecondary, fontSize: 14, marginTop: spacing[2] }}>
                    No appointments
                  </Text>
                </View>
              )}
            </ScrollView>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // CalendarHeader Styles
  calendarHeader: {},

  // Calendar Grid
  weekDaysHeader: {},
  calendarGrid: {},

  // DayCell Styles
  dayCell: {},
  dayNumber: {},

  // AppointmentCard Styles
  appointmentCard: {},
});

export default CalendarLayout;
