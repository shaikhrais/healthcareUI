import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export default function DashboardScreen({ navigation }) {
  const { theme, spacing } = useTheme();

  const stats = [
    { icon: 'calendar-check', label: 'Appointments', value: '3', color: theme.primary },
    { icon: 'pill', label: 'Prescriptions', value: '5', color: theme.info },
    { icon: 'file-document', label: 'Records', value: '12', color: theme.success },
    { icon: 'clock-alert', label: 'Pending', value: '2', color: theme.warning },
  ];

  const upcomingAppointments = [
    {
      id: 1,
      doctor: 'Dr. Sarah Johnson',
      specialty: 'Cardiologist',
      date: '2025-10-25',
      time: '10:00 AM',
    },
    {
      id: 2,
      doctor: 'Dr. Michael Chen',
      specialty: 'General Practitioner',
      date: '2025-10-28',
      time: '2:30 PM',
    },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: theme.textSecondary }]}>Welcome back,</Text>
          <Text style={[styles.name, { color: theme.text }]}>John Doe</Text>
        </View>
        <TouchableOpacity style={[styles.iconButton, { backgroundColor: theme.card }]}>
          <Icon name="bell-outline" size={24} color={theme.text} />
        </TouchableOpacity>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        {stats.map((stat, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.statCard, { backgroundColor: theme.card }]}
          >
            <Icon name={stat.icon} size={32} color={stat.color} />
            <Text style={[styles.statValue, { color: theme.text }]}>{stat.value}</Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>{stat.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Upcoming Appointments */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Upcoming Appointments</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Appointments')}>
            <Text style={[styles.seeAll, { color: theme.primary }]}>See All</Text>
          </TouchableOpacity>
        </View>

        {upcomingAppointments.map((appointment) => (
          <TouchableOpacity
            key={appointment.id}
            style={[styles.appointmentCard, { backgroundColor: theme.card }]}
          >
            <View style={[styles.appointmentIcon, { backgroundColor: theme.primaryLight }]}>
              <Icon name="doctor" size={24} color={theme.primary} />
            </View>
            <View style={styles.appointmentInfo}>
              <Text style={[styles.doctorName, { color: theme.text }]}>
                {appointment.doctor}
              </Text>
              <Text style={[styles.specialty, { color: theme.textSecondary }]}>
                {appointment.specialty}
              </Text>
              <View style={styles.appointmentTime}>
                <Icon name="calendar" size={16} color={theme.textSecondary} />
                <Text style={[styles.timeText, { color: theme.textSecondary }]}>
                  {appointment.date} at {appointment.time}
                </Text>
              </View>
            </View>
            <Icon name="chevron-right" size={24} color={theme.textSecondary} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={[styles.actionCard, { backgroundColor: theme.card }]}>
            <Icon name="calendar-plus" size={28} color={theme.primary} />
            <Text style={[styles.actionLabel, { color: theme.text }]}>Book Appointment</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionCard, { backgroundColor: theme.card }]}>
            <Icon name="message-text" size={28} color={theme.primary} />
            <Text style={[styles.actionLabel, { color: theme.text }]}>Messages</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionCard, { backgroundColor: theme.card }]}>
            <Icon name="file-document" size={28} color={theme.primary} />
            <Text style={[styles.actionLabel, { color: theme.text }]}>Records</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionCard, { backgroundColor: theme.card }]}>
            <Icon name="credit-card" size={28} color={theme.primary} />
            <Text style={[styles.actionLabel, { color: theme.text }]}>Billing</Text>
          </TouchableOpacity>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  greeting: {
    fontSize: 14,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: 150,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  section: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
  },
  appointmentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  appointmentIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appointmentInfo: {
    flex: 1,
    marginLeft: 12,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '600',
  },
  specialty: {
    fontSize: 14,
    marginTop: 2,
  },
  appointmentTime: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  timeText: {
    fontSize: 12,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 12,
  },
  actionCard: {
    flex: 1,
    minWidth: 150,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
});
