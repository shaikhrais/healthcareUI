import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  useWindowDimensions,
  Platform
} from 'react-native';
import { Text, Card, Chip, ActivityIndicator, FAB } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { format } from 'date-fns';
import { getAppointments } from '../services/api';
import { gradientColors, spacing } from '../theme';

export default function DashboardScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const isLargeScreen = width >= 768;
  const columns = isLargeScreen ? 2 : 1;
  const isTV = Platform.isTV;

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const today = format(new Date(), 'yyyy-MM-dd');
      const data = await getAppointments({ date: today, status: 'scheduled' });
      setAppointments(data);
    } catch (error) {
      console.error('Error loading appointments:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadAppointments();
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#667eea" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={gradientColors}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Today's Schedule</Text>
        <Text style={styles.headerSubtitle}>
          {format(new Date(), 'EEEE, MMMM d, yyyy')}
        </Text>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        contentContainerStyle={[
          styles.scrollContent,
          isLargeScreen && styles.scrollContentLarge
        ]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.stats}>
          <Card style={[styles.statCard, isTV && styles.statCardTV]}>
            <Card.Content>
              <Text style={[styles.statNumber, isTV && styles.statNumberTV]}>
                {appointments.length}
              </Text>
              <Text style={styles.statLabel}>Appointments Today</Text>
            </Card.Content>
          </Card>
        </View>

        <Text style={styles.sectionTitle}>Upcoming Appointments</Text>

        {appointments.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content>
              <Text style={styles.emptyText}>
                No appointments scheduled for today
              </Text>
            </Card.Content>
          </Card>
        ) : (
          <View style={[
            styles.appointmentsList,
            isLargeScreen && styles.appointmentsGrid
          ]}>
            {appointments.map((apt) => (
              <Card key={apt._id} style={[
                styles.appointmentCard,
                isLargeScreen && styles.appointmentCardLarge,
                isTV && styles.appointmentCardTV
              ]}>
                <Card.Content>
                  <View style={styles.appointmentHeader}>
                    <Text style={[styles.time, isTV && styles.timeTV]}>
                      {format(new Date(apt.startTime), 'h:mm a')}
                    </Text>
                    <Chip
                      mode="flat"
                      style={styles.statusChip}
                      textStyle={isTV && styles.chipTextTV}
                    >
                      {apt.status}
                    </Chip>
                  </View>

                  <Text style={[styles.patientName, isTV && styles.patientNameTV]}>
                    {apt.patient?.firstName} {apt.patient?.lastName}
                  </Text>

                  <Text style={[styles.appointmentType, isTV && styles.textTV]}>
                    {apt.appointmentType}
                  </Text>

                  <Text style={[styles.practitioner, isTV && styles.textTV]}>
                    with {apt.practitioner?.firstName} {apt.practitioner?.lastName}
                  </Text>

                  {apt.notes && (
                    <Text style={[styles.notes, isTV && styles.textTV]} numberOfLines={2}>
                      {apt.notes}
                    </Text>
                  )}
                </Card.Content>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      {!isTV && (
        <FAB
          icon="plus"
          style={styles.fab}
          onPress={() => navigation.navigate('Schedule')}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: spacing.xl,
    paddingTop: spacing.xxl,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  scrollContentLarge: {
    maxWidth: 1200,
    alignSelf: 'center',
    width: '100%',
  },
  stats: {
    marginBottom: spacing.lg,
  },
  statCard: {
    backgroundColor: 'white',
  },
  statCardTV: {
    padding: spacing.lg,
  },
  statNumber: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#667eea',
    textAlign: 'center',
  },
  statNumberTV: {
    fontSize: 72,
  },
  statLabel: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: spacing.md,
    color: '#333',
  },
  emptyCard: {
    marginBottom: spacing.md,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 16,
  },
  appointmentsList: {
    gap: spacing.md,
  },
  appointmentsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  appointmentCard: {
    marginBottom: spacing.md,
  },
  appointmentCardLarge: {
    width: 'calc(50% - 8px)',
  },
  appointmentCardTV: {
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  time: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#667eea',
  },
  timeTV: {
    fontSize: 28,
  },
  statusChip: {
    backgroundColor: '#e7f3ff',
  },
  chipTextTV: {
    fontSize: 18,
  },
  patientName: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  patientNameTV: {
    fontSize: 32,
  },
  appointmentType: {
    fontSize: 16,
    color: '#666',
    marginBottom: spacing.xs,
  },
  practitioner: {
    fontSize: 14,
    color: '#999',
    marginBottom: spacing.xs,
  },
  notes: {
    fontSize: 14,
    color: '#666',
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
  textTV: {
    fontSize: 20,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: '#667eea',
  },
});
