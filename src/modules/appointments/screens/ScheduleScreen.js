import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
  Platform
} from 'react-native';
import { Text, ActivityIndicator, Chip, FAB } from 'react-native-paper';
import { Calendar } from 'react-native-calendars';
import { format } from 'date-fns';
import { getSchedule } from '../services/api';
import { spacing } from '../theme';
import { getRoleDisplayName, getRoleIcon, getRoleColor } from '../utils/roleHelpers';
import AppointmentModal from '../components/AppointmentModal';
import NavigationHeader from '../components/NavigationHeader';
import DatePickerCard from '../components/DatePickerCard';
import EmptyState from '../components/ui/EmptyState';

export default function ScheduleScreen() {
  const { width } = useWindowDimensions();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [activeTab, setActiveTab] = useState('schedule');
  const [showDatePicker, setShowDatePicker] = useState(false);

  const isLargeScreen = width >= 768;
  const isTV = Platform.isTV;

  useEffect(() => {
    loadSchedule();
  }, [selectedDate]);

  const loadSchedule = async () => {
    setLoading(true);
    try {
      const data = await getSchedule(selectedDate);
      setSchedule(data.schedule || []);
    } catch (error) {
      console.error('Error loading schedule:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = () => {
    setSelectedAppointment(null);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedAppointment(null);
  };

  const handleSaveAppointment = () => {
    loadSchedule(); // Reload schedule after saving
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    // Handle navigation to different sections
    if (tab === 'day') {
      setShowDatePicker(true);
    }
  };

  const handleDateChange = (date) => {
    setSelectedDate(format(date, 'yyyy-MM-dd'));
    setShowDatePicker(false);
  };

  return (
    <View style={styles.container}>
      {/* Navigation Header */}
      <NavigationHeader
        activeTab={activeTab}
        onTabChange={handleTabChange}
        clinicName="ExpoJane Clinic"
        userName="Dr. Smith"
        userInitials="DS"
        onHelpPress={() => console.log('Help pressed')}
        onProfilePress={() => console.log('Profile pressed')}
        onLogout={() => console.log('Logout pressed')}
      />

      {/* Date Picker Card Modal */}
      {showDatePicker && (
        <DatePickerCard
          selectedDate={new Date(selectedDate)}
          onDateChange={handleDateChange}
          onClose={() => setShowDatePicker(false)}
          title="Select Schedule Date"
          subtitle="Choose a date to view appointments"
        />
      )}

      <View style={[styles.calendarContainer, isTV && styles.calendarTV]}>
        <Calendar
          onDayPress={(day) => setSelectedDate(day.dateString)}
          markedDates={{
            [selectedDate]: {
              selected: true,
              selectedColor: '#667eea'
            }
          }}
          theme={{
            todayTextColor: '#667eea',
            selectedDayBackgroundColor: '#667eea',
            arrowColor: '#667eea',
            textDayFontSize: isTV ? 24 : 16,
            textMonthFontSize: isTV ? 28 : 18,
          }}
        />
      </View>

      <ScrollView style={styles.scheduleList}>
        <Text style={[styles.dateHeader, isTV && styles.dateHeaderTV]}>
          {format(new Date(selectedDate), 'EEEE, MMMM d, yyyy')}
        </Text>

        {loading ? (
          <ActivityIndicator size="large" color="#667eea" style={styles.loader} />
        ) : schedule.length === 0 ? (
          <EmptyState
            icon="📅"
            title="No Appointments"
            message={`No appointments scheduled for ${format(new Date(selectedDate), 'MMMM d, yyyy')}`}
            actionLabel="Add Appointment"
            onAction={handleOpenModal}
            style={styles.emptyStateContainer}
          />
        ) : (
          schedule.map((practSchedule) => (
            <View key={practSchedule.practitioner._id} style={styles.practitionerSection}>
              <View style={styles.practitionerHeader}>
                <View style={styles.practitionerTitleRow}>
                  <Text style={[styles.practitionerName, isTV && styles.practitionerNameTV]}>
                    {getRoleIcon(practSchedule.practitioner.role)} {practSchedule.practitioner.firstName} {practSchedule.practitioner.lastName}
                  </Text>
                  {practSchedule.practitioner.role && (
                    <Chip
                      mode="flat"
                      style={[styles.roleChip, { backgroundColor: getRoleColor(practSchedule.practitioner.role) + '20' }]}
                      textStyle={[styles.roleChipText, { color: getRoleColor(practSchedule.practitioner.role) }]}
                    >
                      {getRoleDisplayName(practSchedule.practitioner.role)}
                    </Chip>
                  )}
                </View>
                {practSchedule.practitioner.services && practSchedule.practitioner.services.length > 0 && (
                  <View style={styles.servicesContainer}>
                    {practSchedule.practitioner.services.map((service, idx) => (
                      <Chip key={idx} mode="outlined" style={styles.serviceChip} textStyle={styles.serviceChipText}>
                        {service}
                      </Chip>
                    ))}
                  </View>
                )}
              </View>

              {practSchedule.appointments.map((apt) => (
                <View key={apt._id} style={[styles.appointmentItem, isTV && styles.appointmentItemTV]}>
                  <View style={styles.appointmentTime}>
                    <Text style={[styles.timeText, isTV && styles.timeTextTV]}>
                      {format(new Date(apt.startTime), 'h:mm a')}
                    </Text>
                    <Chip mode="flat" style={styles.statusChip} textStyle={isTV && styles.chipTextTV}>
                      {apt.status}
                    </Chip>
                  </View>

                  <Text style={[styles.patientText, isTV && styles.patientTextTV]}>
                    {apt.patient.firstName} {apt.patient.lastName}
                  </Text>

                  <View style={styles.appointmentDetails}>
                    <Text style={[styles.typeText, isTV && styles.typeTextTV]}>
                      {apt.appointmentType}
                    </Text>
                    {apt.serviceType && (
                      <Chip mode="flat" style={styles.serviceTypeChip} textStyle={styles.serviceTypeText}>
                        {apt.serviceType}
                      </Chip>
                    )}
                  </View>
                </View>
              ))}
            </View>
          ))
        )}
      </ScrollView>

      {/* Floating Action Button */}
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={handleOpenModal}
        label="New Appointment"
      />

      {/* Appointment Modal */}
      <AppointmentModal
        visible={modalVisible}
        onDismiss={handleCloseModal}
        onSave={handleSaveAppointment}
        appointment={selectedAppointment}
        defaultDate={selectedDate}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  calendarContainer: {
    backgroundColor: 'white',
    padding: spacing.md,
  },
  calendarTV: {
    padding: spacing.xl,
  },
  scheduleList: {
    flex: 1,
    padding: spacing.lg,
  },
  dateHeader: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: spacing.lg,
    color: '#333',
  },
  dateHeaderTV: {
    fontSize: 32,
  },
  loader: {
    marginTop: spacing.xl,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 16,
    marginTop: spacing.xl,
  },
  emptyTextTV: {
    fontSize: 24,
  },
  emptyStateContainer: {
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  practitionerSection: {
    marginBottom: spacing.xl,
  },
  practitionerHeader: {
    marginBottom: spacing.md,
  },
  practitionerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
    flexWrap: 'wrap',
  },
  practitionerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#667eea',
    flex: 1,
  },
  practitionerNameTV: {
    fontSize: 28,
  },
  roleChip: {
    height: 26,
    marginLeft: spacing.sm,
  },
  roleChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  servicesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  serviceChip: {
    height: 24,
    borderColor: '#667eea',
  },
  serviceChipText: {
    fontSize: 11,
    color: '#667eea',
  },
  appointmentItem: {
    backgroundColor: 'white',
    padding: spacing.md,
    borderRadius: 8,
    marginBottom: spacing.md,
  },
  appointmentItemTV: {
    padding: spacing.lg,
  },
  appointmentTime: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  timeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#667eea',
  },
  timeTextTV: {
    fontSize: 24,
  },
  statusChip: {
    backgroundColor: '#e7f3ff',
  },
  chipTextTV: {
    fontSize: 18,
  },
  patientText: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: spacing.xs,
  },
  patientTextTV: {
    fontSize: 28,
  },
  appointmentDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  typeText: {
    fontSize: 14,
    color: '#666',
  },
  typeTextTV: {
    fontSize: 20,
  },
  serviceTypeChip: {
    height: 24,
    backgroundColor: '#f0f7ff',
  },
  serviceTypeText: {
    fontSize: 11,
    color: '#667eea',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#667eea',
  },
});
