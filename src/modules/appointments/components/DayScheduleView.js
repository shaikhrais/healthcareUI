/**
 * Day Schedule View Component
 * Vertical timeline showing appointments for a single day
 * Matches Jane App's schedule interface
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { colors, spacing, borderRadius, getStatusColor } from '../theme/janeTheme';

const DayScheduleView = ({
  date = new Date(),
  appointments = [],
  practitioners = [],
  selectedPractitioner = null,
  startHour = 6,  // 6 AM
  endHour = 22,   // 10 PM
  slotHeight = 60, // Height for 30-minute slot
  onAppointmentPress,
  onTimeSlotPress,
  onAddAppointment,
}) => {
  const scrollViewRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // Scroll to current time on mount
  useEffect(() => {
    const currentHour = currentTime.getHours();
    if (currentHour >= startHour && currentHour <= endHour) {
      const scrollPosition = (currentHour - startHour) * slotHeight * 2;
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({
          y: scrollPosition - 100,
          animated: true,
        });
      }, 100);
    }
  }, []);

  // Generate time slots
  const timeSlots = [];
  for (let hour = startHour; hour <= endHour; hour++) {
    timeSlots.push({
      hour,
      label: formatHour(hour),
      time: `${hour}:00`,
    });
  }

  // Calculate appointment position and height
  const getAppointmentStyle = (appointment) => {
    const startTime = new Date(appointment.startTime);
    const endTime = new Date(appointment.endTime);

    const startHourFloat = startTime.getHours() + startTime.getMinutes() / 60;
    const endHourFloat = endTime.getHours() + endTime.getMinutes() / 60;

    const top = (startHourFloat - startHour) * slotHeight * 2;
    const height = (endHourFloat - startHourFloat) * slotHeight * 2;

    return { top, height };
  };

  // Check if time slot is current time
  const isCurrentTimeSlot = (hour) => {
    const now = currentTime;
    return (
      now.getHours() === hour &&
      now.toDateString() === date.toDateString()
    );
  };

  // Get current time indicator position
  const getCurrentTimePosition = () => {
    const now = new Date();
    if (now.toDateString() !== date.toDateString()) return null;

    const currentHourFloat = now.getHours() + now.getMinutes() / 60;
    if (currentHourFloat < startHour || currentHourFloat > endHour) return null;

    return (currentHourFloat - startHour) * slotHeight * 2;
  };

  const currentTimePosition = getCurrentTimePosition();

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        showsVerticalScrollIndicator={true}
      >
        <View style={styles.scheduleContainer}>
          {/* Time Column */}
          <View style={styles.timeColumn}>
            {timeSlots.map((slot, index) => (
              <View key={index} style={styles.timeSlot}>
                <Text style={styles.timeHour}>{slot.hour % 12 || 12}</Text>
                <Text style={styles.timePeriod}>
                  {slot.hour < 12 ? 'AM' : 'PM'}
                </Text>
              </View>
            ))}
          </View>

          {/* Appointment Column */}
          <View style={styles.appointmentColumn}>
            {/* Background Grid */}
            {timeSlots.map((slot, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.gridSlot,
                  isCurrentTimeSlot(slot.hour) && styles.currentTimeSlot,
                ]}
                onPress={() => onTimeSlotPress?.({ hour: slot.hour, date })}
              >
                <View style={styles.halfHourLine} />
              </TouchableOpacity>
            ))}

            {/* Current Time Indicator */}
            {currentTimePosition !== null && (
              <View
                style={[
                  styles.currentTimeIndicator,
                  { top: currentTimePosition },
                ]}
              >
                <View style={styles.currentTimeDot} />
                <View style={styles.currentTimeLine} />
              </View>
            )}

            {/* Appointment Blocks */}
            {appointments.map((appointment) => {
              const style = getAppointmentStyle(appointment);
              const statusColor = getStatusColor(appointment.status);

              return (
                <TouchableOpacity
                  key={appointment._id}
                  style={[
                    styles.appointmentBlock,
                    {
                      top: style.top,
                      height: style.height,
                      backgroundColor: statusColor,
                      borderLeftColor: statusColor,
                    },
                  ]}
                  onPress={() => onAppointmentPress?.(appointment)}
                >
                  <View style={styles.appointmentContent}>
                    <Text style={styles.appointmentTime}>
                      {formatTime(appointment.startTime)}
                    </Text>
                    <Text
                      style={styles.appointmentPatient}
                      numberOfLines={1}
                    >
                      {appointment.patient?.firstName}{' '}
                      {appointment.patient?.lastName}
                    </Text>
                    <Text
                      style={styles.appointmentTreatment}
                      numberOfLines={1}
                    >
                      {appointment.treatment?.name}
                    </Text>
                    {appointment.notes && (
                      <Text
                        style={styles.appointmentNotes}
                        numberOfLines={1}
                      >
                        {appointment.notes}
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Empty State */}
      {appointments.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateTitle}>No Appointments Scheduled</Text>
          <Text style={styles.emptyStateText}>
            Tap on a time slot to add an appointment
          </Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={onAddAppointment}
          >
            <Text style={styles.addButtonText}>+ Add Appointment</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

// Helper Functions
const formatHour = (hour) => {
  return hour % 12 || 12;
};

const formatTime = (date) => {
  const d = new Date(date);
  const hours = d.getHours();
  const minutes = d.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  const displayMinutes = minutes.toString().padStart(2, '0');
  return `${displayHours}:${displayMinutes} ${ampm}`;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  scrollView: {
    flex: 1,
  },
  scheduleContainer: {
    flexDirection: 'row',
    minHeight: Dimensions.get('window').height * 2,
  },

  // Time Column
  timeColumn: {
    width: spacing.timeColumnWidth,
    backgroundColor: colors.white,
    borderRightWidth: 1,
    borderRightColor: colors.gray300,
  },
  timeSlot: {
    height: 120, // 60 * 2 for full hour
    paddingTop: spacing.sm,
    paddingRight: spacing.sm,
    alignItems: 'flex-end',
  },
  timeHour: {
    fontSize: 18,
    fontWeight: '400',
    color: colors.gray700,
    lineHeight: 22,
  },
  timePeriod: {
    fontSize: 11,
    fontWeight: '400',
    color: colors.gray500,
    lineHeight: 14,
  },

  // Appointment Column
  appointmentColumn: {
    flex: 1,
    position: 'relative',
    backgroundColor: colors.gray50,
  },
  gridSlot: {
    height: 120,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
    position: 'relative',
  },
  currentTimeSlot: {
    backgroundColor: colors.lightCyan,
  },
  halfHourLine: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: colors.gray200,
  },

  // Current Time Indicator
  currentTimeIndicator: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
  },
  currentTimeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.error,
    marginLeft: -5,
  },
  currentTimeLine: {
    flex: 1,
    height: 2,
    backgroundColor: colors.error,
  },

  // Appointment Block
  appointmentBlock: {
    position: 'absolute',
    left: spacing.sm,
    right: spacing.sm,
    backgroundColor: colors.scheduled,
    borderLeftWidth: 4,
    borderRadius: borderRadius.small,
    padding: spacing.sm,
    ...{
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
  },
  appointmentContent: {
    flex: 1,
  },
  appointmentTime: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.white,
    marginBottom: 2,
  },
  appointmentPatient: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
    marginBottom: 2,
  },
  appointmentTreatment: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.white,
    opacity: 0.9,
    marginBottom: 2,
  },
  appointmentNotes: {
    fontSize: 11,
    fontWeight: '400',
    color: colors.white,
    opacity: 0.8,
    fontStyle: 'italic',
  },

  // Empty State
  emptyState: {
    position: 'absolute',
    top: '40%',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.gray700,
    marginBottom: spacing.sm,
  },
  emptyStateText: {
    fontSize: 14,
    fontWeight: '400',
    color: colors.gray500,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  addButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.small,
  },
  addButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
});

export default DayScheduleView;
