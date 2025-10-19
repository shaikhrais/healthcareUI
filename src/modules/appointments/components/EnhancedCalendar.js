import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const EnhancedCalendar = ({
  appointments = [],
  shifts = [],
  practitioners = [],
  onAppointmentPress,
  onTimeSlotPress,
  selectedDate = new Date(),
  onDateChange,
  viewMode = 'week', // 'day', 'week', 'month'
}) => {
  const [currentDate, setCurrentDate] = useState(selectedDate);
  const [visiblePractitioners, setVisiblePractitioners] = useState({});
  const [timeRange, setTimeRange] = useState({ start: 6, end: 22 });
  const scrollViewRef = useRef(null);

  const { width: screenWidth } = Dimensions.get('window');
  const timeSlotHeight = 60;
  const hourHeight = timeSlotHeight * 4; // 4 slots per hour (15 min each)
  const practitionerColumnWidth = viewMode === 'day' ? screenWidth * 0.8 : 150;

  useEffect(() => {
    // Initialize visible practitioners
    const initialVisible = {};
    practitioners.forEach(practitioner => {
      initialVisible[practitioner._id || practitioner.id] = true;
    });
    setVisiblePractitioners(initialVisible);
  }, [practitioners]);

  useEffect(() => {
    // Scroll to business hours (8 AM)
    setTimeout(() => {
      if (scrollViewRef.current) {
        const scrollToY = (8 - timeRange.start) * hourHeight;
        scrollViewRef.current.scrollTo({ y: scrollToY, animated: false });
      }
    }, 100);
  }, [timeRange.start]);

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = timeRange.start; hour < timeRange.end; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        slots.push({
          hour,
          minute,
          time: `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`,
          isHourStart: minute === 0,
        });
      }
    }
    return slots;
  };

  const getWeekDays = (date) => {
    const startOfWeek = new Date(date);
    const day = startOfWeek.getDay();
    startOfWeek.setDate(startOfWeek.getDate() - day);

    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const getVisibleDays = () => {
    switch (viewMode) {
      case 'day':
        return [currentDate];
      case 'week':
        return getWeekDays(currentDate);
      case 'month':
        // For month view, show current week
        return getWeekDays(currentDate);
      default:
        return [currentDate];
    }
  };

  const formatDate = (date) => {
    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();
    const isPast = date < today && !isToday;

    return {
      date,
      formatted: date.toISOString().split('T')[0],
      isToday,
      isPast,
      dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNumber: date.getDate(),
      monthName: date.toLocaleDateString('en-US', { month: 'short' }),
    };
  };

  const getAppointmentsForSlot = (practitionerId, date, timeSlot) => {
    const dateStr = date.formatted;
    return appointments.filter(apt => {
      const aptDate = new Date(apt.startTime || apt.date);
      const aptDateStr = aptDate.toISOString().split('T')[0];
      const aptHour = aptDate.getHours();
      const aptMinute = aptDate.getMinutes();

      return (
        apt.practitioner === practitionerId &&
        aptDateStr === dateStr &&
        aptHour === timeSlot.hour &&
        aptMinute === timeSlot.minute
      );
    });
  };

  const getShiftForPractitioner = (practitionerId, date) => {
    const dateStr = date.formatted;
    return shifts.find(shift => 
      shift.practitioner === practitionerId &&
      shift.date.split('T')[0] === dateStr
    );
  };

  const isInShift = (practitionerId, date, timeSlot) => {
    const shift = getShiftForPractitioner(practitionerId, date);
    if (!shift) return false;

    const slotMinutes = timeSlot.hour * 60 + timeSlot.minute;
    const [startHour, startMinute] = shift.startTime.split(':').map(Number);
    const [endHour, endMinute] = shift.endTime.split(':').map(Number);
    const shiftStart = startHour * 60 + startMinute;
    const shiftEnd = endHour * 60 + endMinute;

    // Check if in break
    if (shift.breaks) {
      for (const breakPeriod of shift.breaks) {
        const [breakStartHour, breakStartMinute] = breakPeriod.startTime.split(':').map(Number);
        const [breakEndHour, breakEndMinute] = breakPeriod.endTime.split(':').map(Number);
        const breakStart = breakStartHour * 60 + breakStartMinute;
        const breakEnd = breakEndHour * 60 + breakEndMinute;
        
        if (slotMinutes >= breakStart && slotMinutes < breakEnd) {
          return 'break';
        }
      }
    }

    return slotMinutes >= shiftStart && slotMinutes < shiftEnd ? 'shift' : false;
  };

  const getSlotBackgroundColor = (practitionerId, date, timeSlot, appointments) => {
    let baseColor = '#FFFFFF';
    
    if (date.isPast) {
      baseColor = '#FAFAFA';
    } else if (date.isToday) {
      baseColor = '#FFFBF5';
    }

    const shiftStatus = isInShift(practitionerId, date, timeSlot);
    let shiftColor = null;

    if (shiftStatus === 'shift') {
      shiftColor = 'rgba(33, 150, 243, 0.1)'; // Light blue for shifts
    } else if (shiftStatus === 'break') {
      shiftColor = 'rgba(255, 152, 0, 0.2)'; // Light orange for breaks
    }

    if (appointments.length > 0) {
      return appointments[0].status === 'confirmed' ? '#E8F5E8' : '#FFF3E0';
    }

    return shiftColor || baseColor;
  };

  const renderAppointment = (appointment) => {
    const duration = appointment.duration || 30;
    const slotsCount = Math.ceil(duration / 15);
    const height = slotsCount * timeSlotHeight - 4;

    return (
      <TouchableOpacity
        key={appointment._id || appointment.id}
        style={[
          styles.appointmentBlock,
          {
            height,
            backgroundColor: getAppointmentColor(appointment),
          }
        ]}
        onPress={() => onAppointmentPress?.(appointment)}
        activeOpacity={0.8}
      >
        <Text style={styles.appointmentPatient} numberOfLines={1}>
          {appointment.patient?.firstName} {appointment.patient?.lastName}
        </Text>
        <Text style={styles.appointmentTreatment} numberOfLines={1}>
          {appointment.treatment?.name || appointment.type}
        </Text>
        <Text style={styles.appointmentTime}>
          {duration}min
        </Text>
      </TouchableOpacity>
    );
  };

  const getAppointmentColor = (appointment) => {
    const colors = {
      confirmed: '#4CAF50',
      tentative: '#FF9800',
      cancelled: '#F44336',
      completed: '#9E9E9E',
      no_show: '#E91E63',
    };
    return colors[appointment.status] || '#2196F3';
  };

  const togglePractitionerVisibility = (practitionerId) => {
    setVisiblePractitioners(prev => ({
      ...prev,
      [practitionerId]: !prev[practitionerId]
    }));
  };

  const navigateDate = (direction) => {
    const newDate = new Date(currentDate);
    
    switch (viewMode) {
      case 'day':
        newDate.setDate(newDate.getDate() + direction);
        break;
      case 'week':
        newDate.setDate(newDate.getDate() + (direction * 7));
        break;
      case 'month':
        newDate.setMonth(newDate.getMonth() + direction);
        break;
    }
    
    setCurrentDate(newDate);
    onDateChange?.(newDate);
  };

  const timeSlots = generateTimeSlots();
  const visibleDays = getVisibleDays();
  const activePractitioners = practitioners.filter(p => visiblePractitioners[p._id || p.id]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.navigationControls}>
          <TouchableOpacity
            style={styles.navButton}
            onPress={() => navigateDate(-1)}
          >
            <Ionicons name="chevron-back" size={24} color="#2196F3" />
          </TouchableOpacity>
          
          <Text style={styles.dateHeader}>
            {viewMode === 'day' 
              ? formatDate(currentDate).date.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })
              : currentDate.toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long' 
                })
            }
          </Text>
          
          <TouchableOpacity
            style={styles.navButton}
            onPress={() => navigateDate(1)}
          >
            <Ionicons name="chevron-forward" size={24} color="#2196F3" />
          </TouchableOpacity>
        </View>

        {/* Practitioner Filter */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.practitionerFilter}
        >
          {practitioners.map((practitioner) => (
            <TouchableOpacity
              key={practitioner._id || practitioner.id}
              style={[
                styles.practitionerChip,
                visiblePractitioners[practitioner._id || practitioner.id] && styles.practitionerChipActive
              ]}
              onPress={() => togglePractitionerVisibility(practitioner._id || practitioner.id)}
            >
              <Text style={[
                styles.practitionerChipText,
                visiblePractitioners[practitioner._id || practitioner.id] && styles.practitionerChipTextActive
              ]}>
                {practitioner.firstName} {practitioner.lastName}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Calendar Grid */}
      <View style={styles.calendarContainer}>
        {/* Day Headers */}
        <View style={styles.dayHeaders}>
          <View style={styles.timeHeader} />
          {visibleDays.map((day, index) => {
            const formatted = formatDate(day);
            return (
              <View key={index} style={[styles.dayHeader, { width: practitionerColumnWidth }]}>
                <Text style={[styles.dayHeaderText, formatted.isToday && styles.todayHeader]}>
                  {formatted.dayName}
                </Text>
                <Text style={[styles.dayHeaderDate, formatted.isToday && styles.todayHeader]}>
                  {formatted.dayNumber}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Practitioner Headers */}
        <View style={styles.practitionerHeaders}>
          <View style={styles.timeHeader} />
          {visibleDays.map((day, dayIndex) => (
            <View key={dayIndex} style={[styles.dayPractitioners, { width: practitionerColumnWidth }]}>
              {activePractitioners.map((practitioner) => (
                <View 
                  key={practitioner._id || practitioner.id} 
                  style={[
                    styles.practitionerHeader,
                    { width: practitionerColumnWidth / activePractitioners.length }
                  ]}
                >
                  <Text style={styles.practitionerHeaderText} numberOfLines={1}>
                    {practitioner.firstName} {practitioner.lastName?.charAt(0)}.
                  </Text>
                </View>
              ))}
            </View>
          ))}
        </View>

        {/* Time Slots Grid */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.timeGrid}
          showsVerticalScrollIndicator={false}
        >
          {timeSlots.map((timeSlot, timeIndex) => (
            <View key={timeIndex} style={[styles.timeRow, timeSlot.isHourStart && styles.timeRowBold]}>
              {/* Time Label */}
              <View style={styles.timeLabel}>
                {timeSlot.isHourStart && (
                  <Text style={styles.timeLabelText}>{timeSlot.time}</Text>
                )}
              </View>

              {/* Day Columns */}
              {visibleDays.map((day, dayIndex) => {
                const formatted = formatDate(day);
                
                return (
                  <View key={dayIndex} style={[styles.dayColumn, { width: practitionerColumnWidth }]}>
                    {activePractitioners.map((practitioner) => {
                      const practitionerId = practitioner._id || practitioner.id;
                      const slotAppointments = getAppointmentsForSlot(practitionerId, formatted, timeSlot);
                      const backgroundColor = getSlotBackgroundColor(practitionerId, formatted, timeSlot, slotAppointments);
                      
                      return (
                        <TouchableOpacity
                          key={practitionerId}
                          style={[
                            styles.timeSlot,
                            {
                              backgroundColor,
                              width: practitionerColumnWidth / activePractitioners.length,
                              height: timeSlotHeight,
                            }
                          ]}
                          onPress={() => onTimeSlotPress?.(practitionerId, formatted.date, timeSlot)}
                          activeOpacity={0.7}
                        >
                          {slotAppointments.length > 0 && renderAppointment(slotAppointments[0])}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                );
              })}
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingTop: Platform.OS === 'ios' ? 40 : 20,
  },
  navigationControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  navButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  dateHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    flex: 1,
  },
  practitionerFilter: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  practitionerChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
  },
  practitionerChipActive: {
    backgroundColor: '#2196F3',
  },
  practitionerChipText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  practitionerChipTextActive: {
    color: '#FFFFFF',
  },
  calendarContainer: {
    flex: 1,
  },
  dayHeaders: {
    flexDirection: 'row',
    backgroundColor: '#F8F9FA',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  timeHeader: {
    width: 60,
    height: 40,
    backgroundColor: '#F8F9FA',
  },
  dayHeader: {
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#E0E0E0',
  },
  dayHeaderText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  dayHeaderDate: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
  },
  todayHeader: {
    color: '#2196F3',
  },
  practitionerHeaders: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  dayPractitioners: {
    flexDirection: 'row',
    height: 30,
    borderRightWidth: 1,
    borderRightColor: '#E0E0E0',
  },
  practitionerHeader: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 0.5,
    borderRightColor: '#F0F0F0',
    paddingHorizontal: 4,
  },
  practitionerHeaderText: {
    fontSize: 10,
    color: '#666',
    fontWeight: '600',
  },
  timeGrid: {
    flex: 1,
  },
  timeRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderBottomColor: '#F0F0F0',
  },
  timeRowBold: {
    borderBottomColor: '#E0E0E0',
    borderBottomWidth: 1,
  },
  timeLabel: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
  },
  timeLabelText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  dayColumn: {
    flexDirection: 'row',
  },
  timeSlot: {
    borderRightWidth: 0.5,
    borderRightColor: '#F0F0F0',
    justifyContent: 'flex-start',
    alignItems: 'stretch',
    padding: 2,
    position: 'relative',
  },
  appointmentBlock: {
    borderRadius: 4,
    padding: 4,
    margin: 1,
    minHeight: 56,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  appointmentPatient: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  appointmentTreatment: {
    fontSize: 10,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 2,
  },
  appointmentTime: {
    fontSize: 9,
    color: '#FFFFFF',
    opacity: 0.8,
  },
});

export default EnhancedCalendar;