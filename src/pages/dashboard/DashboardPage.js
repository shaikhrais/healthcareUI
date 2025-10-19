import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { AuthContext } from '../../context/AuthContext';
import { getAppointments, getPatients, getStaff, getTasks } from '../../services/api';
import LoadingScreen from '../../components/ui/LoadingScreen';
import EmptyState from '../../components/ui/EmptyState';
import PermissionGate from '../../components/PermissionGate';
import { format } from 'date-fns';

/**
 * Dashboard Page
 * Main home screen showing overview stats and quick actions
 */
export default function DashboardPage({ navigation }) {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    todayAppointments: 0,
    totalPatients: 0,
    pendingTasks: 0,
    activeStaff: 0,
  });
  const [todayAppointments, setTodayAppointments] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Get today's date
      const today = format(new Date(), 'yyyy-MM-dd');

      // Fetch data in parallel
      const [appointments, patients, staff, tasks] = await Promise.all([
        getAppointments({ date: today, populate: 'patient,practitioner' }).catch(() => []),
        getPatients().catch(() => []),
        getStaff().catch(() => []),
        getTasks({ status: 'pending' }).catch(() => []),
      ]);

      setStats({
        todayAppointments: appointments.length,
        totalPatients: patients.length,
        pendingTasks: tasks.length,
        activeStaff: staff.filter(s => s.status === 'active').length,
      });

      // Get next 3 appointments
      setTodayAppointments(appointments.slice(0, 3));
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (loading) {
    return <LoadingScreen message="Loading dashboard..." />;
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#00C1CA']} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{getGreeting()}</Text>
          <Text style={styles.userName}>{user?.firstName} {user?.lastName}</Text>
        </View>
        <Text style={styles.dateText}>{format(new Date(), 'MMMM d, yyyy')}</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <PermissionGate permission="canViewSchedule">
          <TouchableOpacity
            style={[styles.statCard, styles.statCardPrimary]}
            onPress={() => navigation.navigate('Day')}
          >
            <Text style={styles.statIcon}>📅</Text>
            <Text style={styles.statValue}>{stats.todayAppointments}</Text>
            <Text style={styles.statLabel}>Today's Appointments</Text>
          </TouchableOpacity>
        </PermissionGate>

        <PermissionGate permission="canViewPatients">
          <TouchableOpacity
            style={[styles.statCard, styles.statCardSuccess]}
            onPress={() => navigation.navigate('Patients')}
          >
            <Text style={styles.statIcon}>👥</Text>
            <Text style={styles.statValue}>{stats.totalPatients}</Text>
            <Text style={styles.statLabel}>Total Patients</Text>
          </TouchableOpacity>
        </PermissionGate>

        <PermissionGate permission="canViewStaff">
          <TouchableOpacity
            style={[styles.statCard, styles.statCardInfo]}
            onPress={() => navigation.navigate('Staff')}
          >
            <Text style={styles.statIcon}>👨‍⚕️</Text>
            <Text style={styles.statValue}>{stats.activeStaff}</Text>
            <Text style={styles.statLabel}>Active Staff</Text>
          </TouchableOpacity>
        </PermissionGate>

        <TouchableOpacity
          style={[styles.statCard, styles.statCardWarning]}
          onPress={() => navigation.navigate('Staff')}
        >
          <Text style={styles.statIcon}>✓</Text>
          <Text style={styles.statValue}>{stats.pendingTasks}</Text>
          <Text style={styles.statLabel}>Pending Tasks</Text>
        </TouchableOpacity>
      </View>

      {/* Today's Appointments */}
      <PermissionGate permission="canViewSchedule">
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Appointments</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Day')}>
              <Text style={styles.sectionLink}>View All →</Text>
            </TouchableOpacity>
          </View>

          {todayAppointments.length === 0 ? (
            <EmptyState
              icon="📅"
              title="No appointments today"
              message="You have no appointments scheduled for today"
              style={styles.emptyState}
            />
          ) : (
            <View style={styles.appointmentsList}>
              {todayAppointments.map((appointment) => (
                <TouchableOpacity
                  key={appointment._id}
                  style={styles.appointmentCard}
                  onPress={() => navigation.navigate('AppointmentDetails', { id: appointment._id })}
                >
                  <View style={styles.appointmentTime}>
                    <Text style={styles.appointmentTimeText}>
                      {format(new Date(appointment.startTime), 'h:mm a')}
                    </Text>
                  </View>
                  <View style={styles.appointmentDetails}>
                    <Text style={styles.appointmentPatient}>
                      {appointment.patient?.firstName} {appointment.patient?.lastName}
                    </Text>
                    <Text style={styles.appointmentPractitioner}>
                      with {appointment.practitioner?.firstName} {appointment.practitioner?.lastName}
                    </Text>
                    <Text style={styles.appointmentType}>{appointment.type}</Text>
                  </View>
                  <View style={[styles.statusBadge, styles[`status${appointment.status}`]]}>
                    <Text style={styles.statusText}>{appointment.status}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </PermissionGate>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActions}>
          <PermissionGate permission="canCreateAppointment">
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('Schedule')}
            >
              <Text style={styles.actionIcon}>📅</Text>
              <Text style={styles.actionText}>New Appointment</Text>
            </TouchableOpacity>
          </PermissionGate>

          <PermissionGate permission="canCreatePatient">
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('Patients')}
            >
              <Text style={styles.actionIcon}>👤</Text>
              <Text style={styles.actionText}>Add Patient</Text>
            </TouchableOpacity>
          </PermissionGate>

          <PermissionGate permission="canViewReports">
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('Reports')}
            >
              <Text style={styles.actionIcon}>📊</Text>
              <Text style={styles.actionText}>View Reports</Text>
            </TouchableOpacity>
          </PermissionGate>

          <PermissionGate permission="canViewSettings">
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('Settings')}
            >
              <Text style={styles.actionIcon}>⚙️</Text>
              <Text style={styles.actionText}>Settings</Text>
            </TouchableOpacity>
          </PermissionGate>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#00C1CA',
    padding: 24,
    paddingTop: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 4,
  },
  dateText: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statCardPrimary: {
    borderLeftWidth: 4,
    borderLeftColor: '#00C1CA',
  },
  statCardSuccess: {
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  statCardInfo: {
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  statCardWarning: {
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  statIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#757575',
    textAlign: 'center',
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
    fontWeight: '600',
    color: '#212121',
  },
  sectionLink: {
    fontSize: 14,
    color: '#00C1CA',
    fontWeight: '600',
  },
  appointmentsList: {
    gap: 12,
  },
  appointmentCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  appointmentTime: {
    width: 70,
    marginRight: 16,
  },
  appointmentTimeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#00C1CA',
  },
  appointmentDetails: {
    flex: 1,
  },
  appointmentPatient: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 2,
  },
  appointmentPractitioner: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 2,
  },
  appointmentType: {
    fontSize: 12,
    color: '#9E9E9E',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusscheduled: {
    backgroundColor: '#E3F2FD',
  },
  statusconfirmed: {
    backgroundColor: '#E8F5E9',
  },
  statuscompleted: {
    backgroundColor: '#F5F5F5',
  },
  statuscancelled: {
    backgroundColor: '#FFEBEE',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  emptyState: {
    minHeight: 200,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212121',
    textAlign: 'center',
  },
});
