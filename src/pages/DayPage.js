import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { format, addDays, subDays, startOfDay } from 'date-fns';
import MasterLayout from '../layouts/MasterLayout';
import { AuthContext } from '../context/AuthContext';
import { getAppointments, getStaff } from '../services/api';

const JANE_CYAN = '#00C1CA';

export default function DayPage() {
  const { user } = useContext(AuthContext);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [appointments, setAppointments] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Generate time slots from 8:00 AM to 11:00 PM
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 8; hour <= 23; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        const period = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
        const displayMinute = minute.toString().padStart(2, '0');
        slots.push({
          time: `${displayHour}:${displayMinute} ${period}`,
          hour,
          minute,
          fullTime: `${hour.toString().padStart(2, '0')}:${displayMinute}`
        });
      }
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [appointmentsData, staffData] = await Promise.all([
        getAppointments({
          date: format(selectedDate, 'yyyy-MM-dd'),
          populate: 'patient,practitioner,treatment'
        }),
        getStaff()
      ]);
      setAppointments(appointmentsData);
      setStaff(staffData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const goToPreviousDay = () => {
    setSelectedDate(subDays(selectedDate, 1));
  };

  const goToToday = () => {
    setSelectedDate(new Date());
  };

  const goToNextDay = () => {
    setSelectedDate(addDays(selectedDate, 1));
  };

  const isToday = format(selectedDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');

  const getAppointmentsForTimeSlot = (slot) => {
    return appointments.filter(apt => {
      const aptStart = new Date(apt.startTime);
      const aptHour = aptStart.getHours();
      const aptMinute = aptStart.getMinutes();
      return aptHour === slot.hour && aptMinute === slot.minute;
    });
  };

  const leftSidebar = (
    <View style={styles.sidebar}>
      {/* Today Header */}
      <View style={[styles.todayHeader, isToday && styles.todayHeaderActive]}>
        <Text style={styles.todayLabel}>{isToday ? 'Today' : 'Selected Date'}</Text>
        <Text style={styles.todayDate}>{format(selectedDate, 'MMM d, yyyy')}</Text>
      </View>

      {/* Staff Badge */}
      {user && (
        <View style={styles.staffCard}>
          <View style={styles.staffBadge}>
            <Text style={styles.staffInitials}>
              {user.firstName?.[0]}{user.lastName?.[0]}
            </Text>
          </View>
          <View style={styles.staffInfo}>
            <Text style={styles.staffName}>{user.firstName} {user.lastName}</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{appointments.length}</Text>
            </View>
          </View>
        </View>
      )}

      {/* Mini Schedule */}
      <Text style={styles.sidebarTitle}>Schedule</Text>
      <ScrollView style={styles.miniSchedule}>
        {loading ? (
          <View style={styles.loadingMini}>
            <ActivityIndicator size="small" color={JANE_CYAN} />
          </View>
        ) : (
          timeSlots.map((slot, index) => {
            const slotAppointments = getAppointmentsForTimeSlot(slot);
            return (
              <View key={index} style={[
                styles.timeSlot,
                slotAppointments.length > 0 && styles.timeSlotBooked
              ]}>
                <Text style={styles.timeText}>{slot.time}</Text>
                {slotAppointments.length > 0 && (
                  <View style={styles.appointmentIndicator}>
                    <Text style={styles.appointmentCount}>{slotAppointments.length}</Text>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navButton} onPress={goToPreviousDay}>
          <Text style={styles.navButtonText}>‹</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.navButton, styles.navButtonToday]}
          onPress={goToToday}
        >
          <Text style={[styles.navButtonText, styles.navButtonTodayText]}>Today</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton} onPress={goToNextDay}>
          <Text style={styles.navButtonText}>›</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <MasterLayout currentPage="Day" showLeftSidebar={true} leftSidebar={leftSidebar}>
      <View style={styles.mainContent}>
        {/* Date Header */}
        <View style={styles.dateHeader}>
          <Text style={styles.dateText}>{format(selectedDate, 'EEEE, MMMM d, yyyy')}</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerButton} onPress={onRefresh}>
              <Text style={styles.headerButtonText}>Refresh</Text>
            </TouchableOpacity>
          </View>
        </View>

        {loading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="large" color={JANE_CYAN} />
            <Text style={styles.loadingText}>Loading appointments...</Text>
          </View>
        ) : appointments.length === 0 ? (
          <ScrollView
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          >
            <View style={styles.emptyState}>
              <View style={styles.illustration}>
                <Text style={styles.illustrationEmoji}>📅</Text>
                <View style={styles.illustrationBox}>
                  <View style={styles.illustrationLine} />
                  <View style={styles.illustrationGrid}>
                    <View style={styles.gridCell} />
                    <View style={styles.gridCell} />
                    <View style={styles.gridCell} />
                  </View>
                </View>
                <Text style={styles.illustrationCursor}>🖱️</Text>
              </View>
              <Text style={styles.emptyTitle}>No Appointments Today</Text>
              <Text style={styles.emptySubtitle}>
                You have no appointments scheduled for {format(selectedDate, 'MMMM d, yyyy')}
              </Text>
            </View>
          </ScrollView>
        ) : (
          <ScrollView
            style={styles.appointmentsList}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          >
            {appointments.map((appointment) => {
              const startTime = new Date(appointment.startTime);
              const endTime = new Date(appointment.endTime);
              return (
                <TouchableOpacity key={appointment._id} style={styles.appointmentCard}>
                  <View style={styles.appointmentTime}>
                    <Text style={styles.appointmentTimeText}>
                      {format(startTime, 'h:mm a')}
                    </Text>
                    <Text style={styles.appointmentDuration}>
                      {appointment.duration} min
                    </Text>
                  </View>
                  <View style={styles.appointmentContent}>
                    <Text style={styles.appointmentPatient}>
                      {appointment.patient?.firstName} {appointment.patient?.lastName}
                    </Text>
                    <Text style={styles.appointmentType}>
                      {appointment.appointmentType || 'Appointment'}
                    </Text>
                    {appointment.treatment && (
                      <Text style={styles.appointmentTreatment}>
                        {appointment.treatment.name}
                      </Text>
                    )}
                    <Text style={styles.appointmentPractitioner}>
                      with {appointment.practitioner?.firstName} {appointment.practitioner?.lastName}
                    </Text>
                  </View>
                  <View style={styles.appointmentStatus}>
                    <View style={[
                      styles.statusBadge,
                      appointment.status === 'scheduled' && styles.statusScheduled,
                      appointment.status === 'confirmed' && styles.statusConfirmed,
                      appointment.status === 'cancelled' && styles.statusCancelled,
                      appointment.status === 'completed' && styles.statusCompleted,
                    ]}>
                      <Text style={styles.statusText}>{appointment.status}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}
      </View>
    </MasterLayout>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    flex: 1,
    backgroundColor: 'white',
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
  },
  todayHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  todayHeaderActive: {
    backgroundColor: '#FFF9F0',
  },
  todayLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f39c12',
  },
  todayDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f39c12',
    marginTop: 4,
  },
  staffCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  staffBadge: {
    width: 40,
    height: 40,
    borderRadius: 4,
    backgroundColor: JANE_CYAN,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  staffInitials: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  staffInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  staffName: {
    fontSize: 13,
    color: '#333',
    flex: 1,
  },
  countBadge: {
    backgroundColor: JANE_CYAN,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 24,
    alignItems: 'center',
  },
  countText: {
    fontSize: 11,
    color: 'white',
    fontWeight: '600',
  },
  sidebarTitle: {
    padding: 12,
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
    backgroundColor: '#f5f5f5',
  },
  miniSchedule: {
    flex: 1,
  },
  loadingMini: {
    padding: 40,
    alignItems: 'center',
  },
  timeSlot: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeSlotBooked: {
    backgroundColor: '#f0f9ff',
  },
  timeText: {
    fontSize: 12,
    color: '#666',
  },
  appointmentIndicator: {
    backgroundColor: JANE_CYAN,
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appointmentCount: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  bottomNav: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    padding: 8,
    justifyContent: 'space-around',
  },
  navButton: {
    padding: 8,
    borderRadius: 4,
  },
  navButtonToday: {
    backgroundColor: JANE_CYAN,
  },
  navButtonText: {
    fontSize: 13,
    color: '#666',
  },
  navButtonTodayText: {
    color: 'white',
    fontWeight: '600',
  },
  mainContent: {
    flex: 1,
    backgroundColor: '#f9f9f9',
  },
  dateHeader: {
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 24,
    color: '#333',
    fontWeight: '300',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  headerButtonText: {
    fontSize: 13,
    color: '#666',
  },
  loadingState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  illustration: {
    position: 'relative',
    width: 300,
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },
  illustrationEmoji: {
    fontSize: 80,
    marginBottom: 20,
  },
  illustrationBox: {
    width: 200,
    height: 150,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  illustrationLine: {
    height: 8,
    backgroundColor: '#ddd',
    borderRadius: 4,
    marginBottom: 12,
  },
  illustrationGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  gridCell: {
    flex: 1,
    height: 60,
    backgroundColor: '#e8e8e8',
    borderRadius: 4,
  },
  illustrationCursor: {
    position: 'absolute',
    bottom: 40,
    right: 60,
    fontSize: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 20,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  appointmentsList: {
    flex: 1,
    padding: 16,
  },
  appointmentCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  appointmentTime: {
    width: 80,
    paddingRight: 16,
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
  },
  appointmentTimeText: {
    fontSize: 16,
    fontWeight: '600',
    color: JANE_CYAN,
    marginBottom: 4,
  },
  appointmentDuration: {
    fontSize: 12,
    color: '#999',
  },
  appointmentContent: {
    flex: 1,
    paddingHorizontal: 16,
  },
  appointmentPatient: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  appointmentType: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  appointmentTreatment: {
    fontSize: 13,
    color: '#999',
    marginBottom: 2,
  },
  appointmentPractitioner: {
    fontSize: 12,
    color: '#999',
  },
  appointmentStatus: {
    justifyContent: 'center',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  statusScheduled: {
    backgroundColor: '#E8F5E9',
  },
  statusConfirmed: {
    backgroundColor: '#E3F2FD',
  },
  statusCancelled: {
    backgroundColor: '#FFEBEE',
  },
  statusCompleted: {
    backgroundColor: '#F3E5F5',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    textTransform: 'capitalize',
  },
});
