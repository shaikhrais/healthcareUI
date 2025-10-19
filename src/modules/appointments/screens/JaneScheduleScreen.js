import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, Alert } from 'react-native';
import { format, addDays, startOfWeek, addWeeks, subWeeks, isSameDay, parseISO } from 'date-fns';
import { useNavigation } from '@react-navigation/native';
import api from '../services/api';

const JANE_CYAN = '#00C1CA';
const JANE_DARK_CYAN = '#00a8b0';

export default function JaneScheduleScreen() {
  const navigation = useNavigation();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('day'); // 'day' or 'week'
  const [appointments, setAppointments] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState('all');

  // Time slots (8 AM to 6 PM)
  const timeSlots = Array.from({ length: 11 }, (_, i) => i + 8);

  useEffect(() => {
    fetchAppointments();
  }, [currentDate, viewMode]);

  const fetchAppointments = async () => {
    try {
      const response = await api.get('/appointments');
      setAppointments(response.data || []);
      console.log('✅ Loaded appointments:', response.data?.length || 0);
    } catch (error) {
      console.log('❌ Error fetching appointments:', error);
    }
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    console.log('📅 Go to Today clicked');
  };

  const goToPrevious = () => {
    if (viewMode === 'day') {
      setCurrentDate(addDays(currentDate, -1));
      console.log('⬅️ Previous Day clicked');
    } else {
      setCurrentDate(subWeeks(currentDate, 1));
      console.log('⬅️ Previous Week clicked');
    }
  };

  const goToNext = () => {
    if (viewMode === 'day') {
      setCurrentDate(addDays(currentDate, 1));
      console.log('➡️ Next Day clicked');
    } else {
      setCurrentDate(addWeeks(currentDate, 1));
      console.log('➡️ Next Week clicked');
    }
  };

  const switchToDay = () => {
    setViewMode('day');
    console.log('📅 Switched to Day view');
  };

  const switchToWeek = () => {
    setViewMode('week');
    console.log('📅 Switched to Week view');
  };

  const getWeekDays = () => {
    const start = startOfWeek(currentDate, { weekStartsOn: 1 }); // Monday
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  };

  const getAppointmentsForTimeSlot = (hour, date) => {
    return appointments.filter(apt => {
      try {
        const aptDate = parseISO(apt.startTime);
        const aptHour = aptDate.getHours();
        return isSameDay(aptDate, date) && aptHour === hour;
      } catch (e) {
        return false;
      }
    });
  };

  const renderAppointment = (apt) => {
    const patient = apt.patient;
    const patientName = patient ? `${patient.firstName} ${patient.lastName}` : 'Unknown Patient';

    return (
      <TouchableOpacity
        key={apt._id}
        style={styles.appointmentBlock}
        onPress={() => Alert.alert('Appointment', patientName)}
      >
        <Text style={styles.appointmentTime}>
          {format(parseISO(apt.startTime), 'h:mm a')}
        </Text>
        <Text style={styles.appointmentPatient} numberOfLines={1}>
          {patientName}
        </Text>
        <Text style={styles.appointmentType} numberOfLines={1}>
          {apt.appointmentType}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderDayColumn = (date, isWeekView = false) => {
    return (
      <View key={date.toISOString()} style={[styles.dayColumn, isWeekView && styles.weekDayColumn]}>
        <View style={styles.dayHeader}>
          <Text style={styles.dayHeaderDay}>{format(date, 'EEEE')}</Text>
          <Text style={styles.dayHeaderDate}>{format(date, 'MMM d, yyyy')}</Text>
        </View>

        <View style={styles.timeGrid}>
          {timeSlots.map(hour => {
            const slotAppointments = getAppointmentsForTimeSlot(hour, date);

            return (
              <View key={hour} style={styles.gridRow}>
                <View style={styles.gridTimeCell}>
                  <Text style={styles.gridTimeText}>
                    {hour > 12 ? hour - 12 : hour}:00 {hour >= 12 ? 'PM' : 'AM'}
                  </Text>
                </View>
                <View style={styles.gridAppointmentCell}>
                  {slotAppointments.map(apt => renderAppointment(apt))}
                </View>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  if (Platform.OS !== 'web') {
    return (
      <View style={styles.container}>
        <View style={styles.janeHeader}>
          <Text style={styles.janeHeaderText}>Schedule</Text>
        </View>
        <View style={styles.mobileMessage}>
          <Text style={styles.mobileMessageText}>
            Full calendar view is best viewed on web or tablet
          </Text>
          <Text style={styles.mobileMessageSubtext}>
            Use the Appointments tab to manage your schedule on mobile
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Jane.app Style Top Bar */}
      <View style={styles.janeTopBar}>
        <View style={styles.janeNav}>
          <TouchableOpacity
            style={styles.janeNavItem}
            onPress={() => navigation.navigate('Dashboard')}
          >
            <Text style={styles.janeNavText}>Day</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.janeNavItem, styles.janeNavItemActive]}>
            <Text style={[styles.janeNavText, styles.janeNavTextActive]}>Schedule</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.janeNavItem}
            onPress={() => navigation.navigate('Patients')}
          >
            <Text style={styles.janeNavText}>Patients</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.janeNavItem}
            onPress={() => Alert.alert('Staff', 'Staff management coming soon')}
          >
            <Text style={styles.janeNavText}>Staff</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.janeNavItem}
            onPress={() => Alert.alert('Reports', 'Reports coming soon')}
          >
            <Text style={styles.janeNavText}>Reports</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.janeNavItem}
            onPress={() => navigation.navigate('Settings')}
          >
            <Text style={styles.janeNavText}>Settings</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.janeBranding}>
          <Text style={styles.janeLogo}>jane</Text>
          <Text style={styles.janeClinicName}>Oxford College- Burlington Student Clinic</Text>
        </View>

        <View style={styles.janeUserSection}>
          <Text style={styles.janeHelpText}>Need Help ?</Text>
          <View style={styles.janeUserBadge}>
            <Text style={styles.janeUserInitials}>MS</Text>
          </View>
          <Text style={styles.janeUserName}>Mohammedrais Shaikh ▼</Text>
        </View>
      </View>

      {/* Date Header */}
      <View style={styles.dateHeader}>
        <Text style={styles.dateTitle}>
          {viewMode === 'day'
            ? format(currentDate, 'MMMM do yyyy')
            : `Week of ${format(startOfWeek(currentDate, { weekStartsOn: 1 }), 'MMMM do, yyyy')}`
          }
        </Text>
        <View style={styles.dateHeaderRight}>
          <TouchableOpacity style={styles.headerButton} onPress={() => Alert.alert('Reminders', 'Reminders feature')}>
            <Text style={styles.headerButtonText}>Reminders</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton} onPress={() => Alert.alert('Wait List', 'Wait list feature')}>
            <Text style={styles.headerButtonText}>Wait List</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton} onPress={() => Alert.alert('Menu', 'Menu options')}>
            <Text style={styles.headerButtonText}>☰</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Schedule Grid */}
      <View style={styles.scheduleContainer}>
        {/* Left Sidebar - Staff */}
        <View style={styles.staffSidebar}>
          <View style={styles.searchBox}>
            <Text style={styles.searchText}>🔍 Patient Search...</Text>
          </View>

          <TouchableOpacity
            style={styles.staffDropdown}
            onPress={() => Alert.alert('Staff Filter', 'Filter by staff member')}
          >
            <Text style={styles.staffDropdownText}>All Staff ▼</Text>
          </TouchableOpacity>

          <View style={styles.staffMember}>
            <View style={styles.staffBadge}>
              <Text style={styles.staffInitials}>M.S.</Text>
            </View>
            <Text style={styles.staffName}>Mohammedrais Shaikh</Text>
          </View>

          <TouchableOpacity
            style={styles.breakButton}
            onPress={() => Alert.alert('Break', 'Schedule a break')}
          >
            <Text style={styles.breakButtonText}>☕ Break</Text>
          </TouchableOpacity>
        </View>

        {/* Main Calendar Area */}
        <ScrollView style={styles.calendarArea} horizontal={viewMode === 'week'}>
          {viewMode === 'day' ? (
            renderDayColumn(currentDate, false)
          ) : (
            <View style={styles.weekContainer}>
              {getWeekDays().map(day => renderDayColumn(day, true))}
            </View>
          )}
        </ScrollView>
      </View>

      {/* Bottom Controls */}
      <View style={styles.bottomControls}>
        <View style={styles.bottomLeft}>
          <TouchableOpacity style={styles.navButton} onPress={goToPrevious}>
            <Text style={styles.navButtonText}>‹</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.todayButton} onPress={goToToday}>
            <Text style={styles.todayButtonText}>Today</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navButton} onPress={goToNext}>
            <Text style={styles.navButtonText}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomCenter}>
          <TouchableOpacity
            style={[styles.viewButton, viewMode === 'day' && styles.viewButtonActive]}
            onPress={switchToDay}
          >
            <Text style={[styles.viewButtonText, viewMode === 'day' && styles.viewButtonTextActive]}>
              Day
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewButton, viewMode === 'week' && styles.viewButtonActive]}
            onPress={switchToWeek}
          >
            <Text style={[styles.viewButtonText, viewMode === 'week' && styles.viewButtonTextActive]}>
              Week
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.viewButton}
            onPress={() => Alert.alert('Staff Today', 'View staff schedule for today')}
          >
            <Text style={styles.viewButtonText}>👤 Staff Today</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomRight}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => Alert.alert('Go To Date', 'Pick a specific date')}
          >
            <Text style={styles.iconButtonText}>📅 Go To Date</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => Alert.alert('Settings', 'Schedule settings')}
          >
            <Text style={styles.iconButtonText}>⚙</Text>
          </TouchableOpacity>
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
  dateHeader: {
    height: 80,
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 30,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  dateTitle: {
    fontSize: 32,
    fontWeight: '300',
    color: '#888',
  },
  dateHeaderRight: {
    flexDirection: 'row',
    gap: 10,
  },
  headerButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: 'white',
  },
  headerButtonText: {
    fontSize: 14,
    color: '#666',
  },
  scheduleContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  staffSidebar: {
    width: 240,
    backgroundColor: '#f9f9f9',
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
    padding: 15,
  },
  searchBox: {
    backgroundColor: 'white',
    borderRadius: 4,
    padding: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  searchText: {
    color: '#999',
    fontSize: 13,
  },
  staffDropdown: {
    backgroundColor: 'white',
    borderRadius: 4,
    padding: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  staffDropdownText: {
    fontSize: 14,
    color: '#333',
  },
  staffMember: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    backgroundColor: 'white',
    borderRadius: 4,
    marginBottom: 10,
  },
  staffBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#667eea',
    justifyContent: 'center',
    alignItems: 'center',
  },
  staffInitials: {
    color: 'white',
    fontSize: 13,
    fontWeight: 'bold',
  },
  staffName: {
    fontSize: 14,
    color: '#333',
  },
  breakButton: {
    marginTop: 'auto',
    padding: 12,
    backgroundColor: 'white',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  breakButtonText: {
    fontSize: 14,
    color: '#666',
  },
  calendarArea: {
    flex: 1,
    backgroundColor: 'white',
  },
  weekContainer: {
    flexDirection: 'row',
  },
  dayColumn: {
    minWidth: '100%',
  },
  weekDayColumn: {
    minWidth: 300,
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
  },
  dayHeader: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#fafafa',
  },
  dayHeaderDay: {
    fontSize: 14,
    color: JANE_CYAN,
    fontWeight: '600',
  },
  dayHeaderDate: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  timeGrid: {
    paddingBottom: 50,
  },
  gridRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    minHeight: 80,
  },
  gridTimeCell: {
    width: 80,
    padding: 10,
    borderRightWidth: 1,
    borderRightColor: '#f0f0f0',
  },
  gridTimeText: {
    fontSize: 12,
    color: '#888',
  },
  gridAppointmentCell: {
    flex: 1,
    padding: 5,
  },
  appointmentBlock: {
    backgroundColor: '#e3f2fd',
    borderLeftWidth: 3,
    borderLeftColor: '#2196f3',
    borderRadius: 4,
    padding: 8,
    marginBottom: 5,
  },
  appointmentTime: {
    fontSize: 11,
    color: '#666',
    marginBottom: 2,
  },
  appointmentPatient: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  appointmentType: {
    fontSize: 11,
    color: '#888',
  },
  bottomControls: {
    height: 60,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  bottomLeft: {
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
  },
  navButton: {
    width: 36,
    height: 36,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  navButtonText: {
    fontSize: 20,
    color: '#666',
  },
  todayButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: 'white',
  },
  todayButtonText: {
    fontSize: 14,
    color: '#666',
  },
  bottomCenter: {
    flexDirection: 'row',
    gap: 5,
  },
  viewButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: 'white',
  },
  viewButtonActive: {
    backgroundColor: JANE_CYAN,
    borderColor: JANE_CYAN,
  },
  viewButtonText: {
    fontSize: 14,
    color: '#666',
  },
  viewButtonTextActive: {
    color: 'white',
    fontWeight: '600',
  },
  bottomRight: {
    flexDirection: 'row',
    gap: 10,
  },
  iconButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: 'white',
  },
  iconButtonText: {
    fontSize: 14,
    color: '#666',
  },
  mobileMessage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  mobileMessageText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 10,
  },
  mobileMessageSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  janeHeader: {
    backgroundColor: JANE_CYAN,
    padding: 20,
    alignItems: 'center',
  },
  janeHeaderText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
});
