import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  FlatList,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  ActivityIndicator,
  Surface,
  Avatar,
  Chip,
  Badge,
  Searchbar,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { spacing, colors } from '../../theme/janeTheme';
import NavigationHeader from '../../components/NavigationHeader';
import { errorHandler } from '../../shared/utilities/errorHandler';

export default function FrontDeskDashboardScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('today');
  
  const [dashboardData, setDashboardData] = useState({
    todayStats: {
      totalAppointments: 0,
      checkedIn: 0,
      waitingRoom: 0,
      completed: 0,
      cancelled: 0,
      noShows: 0,
    },
    upcomingAppointments: [],
    waitingPatients: [],
    recentActivities: [],
    quickActions: [],
    alerts: [],
    providerSchedules: [],
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Mock front desk data - replace with actual API call
      const mockData = {
        todayStats: {
          totalAppointments: 47,
          checkedIn: 12,
          waitingRoom: 8,
          completed: 23,
          cancelled: 3,
          noShows: 1,
        },
        upcomingAppointments: [
          {
            id: 'APT-001',
            patientName: 'Sarah Johnson',
            patientId: 'PAT-001',
            time: '10:00 AM',
            provider: 'Dr. Michael Chen',
            type: 'Follow-up',
            status: 'scheduled',
            phone: '(555) 123-4567',
            insurance: 'Blue Cross Blue Shield',
            copay: 25,
          },
          {
            id: 'APT-002',
            patientName: 'Robert Martinez',
            patientId: 'PAT-002',
            time: '10:15 AM',
            provider: 'Dr. Sarah Johnson',
            type: 'Annual Physical',
            status: 'confirmed',
            phone: '(555) 234-5678',
            insurance: 'Aetna',
            copay: 30,
          },
          {
            id: 'APT-003',
            patientName: 'Emma Davis',
            patientId: 'PAT-003',
            time: '10:30 AM',
            provider: 'Dr. Emily Rodriguez',
            type: 'Consultation',
            status: 'checked-in',
            phone: '(555) 345-6789',
            insurance: 'UnitedHealth',
            copay: 40,
          },
          {
            id: 'APT-004',
            patientName: 'Michael Brown',
            patientId: 'PAT-004',
            time: '11:00 AM',
            provider: 'Dr. Michael Chen',
            type: 'Lab Review',
            status: 'scheduled',
            phone: '(555) 456-7890',
            insurance: 'Medicare',
            copay: 0,
          },
          {
            id: 'APT-005',
            patientName: 'Lisa Wilson',
            patientId: 'PAT-005',
            time: '11:15 AM',
            provider: 'Dr. David Kim',
            type: 'Pediatric Check-up',
            status: 'confirmed',
            phone: '(555) 567-8901',
            insurance: 'Medicaid',
            copay: 0,
          },
        ],
        waitingPatients: [
          {
            id: 'PAT-003',
            name: 'Emma Davis',
            provider: 'Dr. Emily Rodriguez',
            checkedInTime: '10:25 AM',
            appointmentTime: '10:30 AM',
            waitTime: 15,
            status: 'waiting',
            priority: 'normal',
          },
          {
            id: 'PAT-006',
            name: 'James Anderson',
            provider: 'Dr. Michael Chen',
            checkedInTime: '09:45 AM',
            appointmentTime: '10:00 AM',
            waitTime: 45,
            status: 'waiting',
            priority: 'urgent',
          },
          {
            id: 'PAT-007',
            name: 'Maria Garcia',
            provider: 'Dr. Sarah Johnson',
            checkedInTime: '10:10 AM',
            appointmentTime: '10:15 AM',
            waitTime: 20,
            status: 'called-back',
            priority: 'normal',
          },
        ],
        recentActivities: [
          {
            id: 1,
            type: 'check-in',
            message: 'Emma Davis checked in for 10:30 AM appointment',
            time: '2 minutes ago',
            icon: 'checkmark-circle',
            color: colors.success,
          },
          {
            id: 2,
            type: 'appointment',
            message: 'New appointment scheduled: Robert Martinez - Tomorrow 2:00 PM',
            time: '5 minutes ago',
            icon: 'calendar',
            color: colors.primary,
          },
          {
            id: 3,
            type: 'payment',
            message: 'Payment collected: Sarah Johnson - $25 copay',
            time: '8 minutes ago',
            icon: 'card',
            color: colors.success,
          },
          {
            id: 4,
            type: 'cancellation',
            message: 'Appointment cancelled: John Smith - 11:30 AM',
            time: '12 minutes ago',
            icon: 'close-circle',
            color: colors.error,
          },
          {
            id: 5,
            type: 'insurance',
            message: 'Insurance verified: Lisa Wilson - Medicaid active',
            time: '15 minutes ago',
            icon: 'shield-checkmark',
            color: colors.primary,
          },
        ],
        quickActions: [
          { id: 1, title: 'Schedule Appointment', icon: 'calendar-outline', screen: 'ScheduleAppointment', color: colors.primary },
          { id: 2, title: 'Patient Check-in', icon: 'person-add-outline', screen: 'PatientCheckin', color: colors.success },
          { id: 3, title: 'Verify Insurance', icon: 'shield-outline', screen: 'InsuranceVerification', color: colors.warning },
          { id: 4, title: 'Collect Payment', icon: 'card-outline', screen: 'PaymentCollection', color: colors.secondary },
          { id: 5, title: 'Update Patient Info', icon: 'create-outline', screen: 'PatientUpdate', color: colors.primary },
          { id: 6, title: 'Print Documents', icon: 'print-outline', screen: 'PrintCenter', color: colors.textSecondary },
        ],
        alerts: [
          {
            id: 1,
            type: 'urgent',
            title: 'Long Wait Time Alert',
            message: 'James Anderson has been waiting for 45 minutes',
            action: 'Notify Provider',
            priority: 'high',
          },
          {
            id: 2,
            type: 'insurance',
            title: 'Insurance Verification Required',
            message: '3 patients need insurance verification before appointments',
            action: 'Verify Now',
            priority: 'medium',
          },
          {
            id: 3,
            type: 'schedule',
            title: 'Schedule Conflict',
            message: 'Dr. Chen has overlapping appointments at 2:00 PM',
            action: 'Resolve Conflict',
            priority: 'high',
          },
        ],
        providerSchedules: [
          {
            id: 'PROV-001',
            name: 'Dr. Sarah Johnson',
            specialty: 'Family Medicine',
            status: 'available',
            nextPatient: 'Robert Martinez',
            nextTime: '10:15 AM',
            todayAppointments: 12,
            avgDelay: 5,
          },
          {
            id: 'PROV-002',
            name: 'Dr. Michael Chen',
            specialty: 'Internal Medicine',
            status: 'with-patient',
            currentPatient: 'David Lee',
            nextPatient: 'Michael Brown',
            nextTime: '11:00 AM',
            todayAppointments: 14,
            avgDelay: 15,
          },
          {
            id: 'PROV-003',
            name: 'Dr. Emily Rodriguez',
            specialty: 'Cardiology',
            status: 'with-patient',
            currentPatient: 'Emma Davis',
            nextPatient: 'Jennifer White',
            nextTime: '11:15 AM',
            todayAppointments: 9,
            avgDelay: 8,
          },
          {
            id: 'PROV-004',
            name: 'Dr. David Kim',
            specialty: 'Pediatrics',
            status: 'break',
            nextPatient: 'Lisa Wilson',
            nextTime: '11:15 AM',
            todayAppointments: 8,
            avgDelay: 3,
          },
        ],
      };
      
      setDashboardData(mockData);
    } catch (error) {
      errorHandler.logError(error, { operation: 'load dashboard data', screen: 'FrontDeskDashboard' });
      Alert.alert('Error', 'Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const handleQuickAction = (action) => {
    navigation.navigate(action.screen);
  };

  const handlePatientCheckIn = (appointment) => {
    Alert.alert(
      'Check In Patient',
      `Check in ${appointment.patientName} for ${appointment.time} appointment?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Check In', 
          onPress: () => {
            // Mock check-in process
            console.log('Checking in patient:', appointment.patientName);
            Alert.alert('Success', `${appointment.patientName} has been checked in`);
          }
        },
      ]
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled': return colors.textSecondary;
      case 'confirmed': return colors.primary;
      case 'checked-in': return colors.success;
      case 'completed': return colors.success;
      case 'cancelled': return colors.error;
      case 'no-show': return colors.error;
      default: return colors.textSecondary;
    }
  };

  const getProviderStatusColor = (status) => {
    switch (status) {
      case 'available': return colors.success;
      case 'with-patient': return colors.primary;
      case 'break': return colors.warning;
      case 'unavailable': return colors.error;
      default: return colors.textSecondary;
    }
  };

  const filteredAppointments = dashboardData.upcomingAppointments.filter(apt =>
    apt.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    apt.provider.toLowerCase().includes(searchQuery.toLowerCase()) ||
    apt.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading front desk dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Navigation Header */}
      <NavigationHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        clinicName="ExpoJane Clinic"
        userName="Front Desk Staff"
        userInitials="FD"
        onHelpPress={() => console.log('Help pressed')}
        onProfilePress={() => console.log('Profile pressed')}
        onLogout={() => console.log('Logout pressed')}
      />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Front Desk Dashboard</Text>
          <Text style={styles.subtitle}>Patient management and operations</Text>
        </View>
        
        <TouchableOpacity
          style={styles.notificationButton}
          onPress={() => console.log('Notifications pressed')}
        >
          <Ionicons name="notifications-outline" size={24} color={colors.primary} />
          {dashboardData.alerts.length > 0 && (
            <Badge style={styles.notificationBadge}>{dashboardData.alerts.length}</Badge>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Today's Stats */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Today's Overview</Text>
          
          <View style={styles.statsGrid}>
            <Card style={styles.statCard}>
              <Card.Content style={styles.statContent}>
                <Ionicons name="calendar" size={24} color={colors.primary} />
                <Text style={styles.statValue}>{dashboardData.todayStats.totalAppointments}</Text>
                <Text style={styles.statLabel}>Total Appointments</Text>
              </Card.Content>
            </Card>
            
            <Card style={styles.statCard}>
              <Card.Content style={styles.statContent}>
                <Ionicons name="checkmark-circle" size={24} color={colors.success} />
                <Text style={styles.statValue}>{dashboardData.todayStats.checkedIn}</Text>
                <Text style={styles.statLabel}>Checked In</Text>
              </Card.Content>
            </Card>
            
            <Card style={styles.statCard}>
              <Card.Content style={styles.statContent}>
                <Ionicons name="time" size={24} color={colors.warning} />
                <Text style={styles.statValue}>{dashboardData.todayStats.waitingRoom}</Text>
                <Text style={styles.statLabel}>Waiting Room</Text>
              </Card.Content>
            </Card>
            
            <Card style={styles.statCard}>
              <Card.Content style={styles.statContent}>
                <Ionicons name="checkmark-done" size={24} color={colors.success} />
                <Text style={styles.statValue}>{dashboardData.todayStats.completed}</Text>
                <Text style={styles.statLabel}>Completed</Text>
              </Card.Content>
            </Card>
          </View>
        </View>

        {/* Quick Actions */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            
            <View style={styles.quickActionsGrid}>
              {dashboardData.quickActions.map((action) => (
                <TouchableOpacity
                  key={action.id}
                  style={styles.quickActionItem}
                  onPress={() => handleQuickAction(action)}
                >
                  <View style={[styles.quickActionIcon, { backgroundColor: action.color + '20' }]}>
                    <Ionicons name={action.icon} size={24} color={action.color} />
                  </View>
                  <Text style={styles.quickActionText}>{action.title}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Card.Content>
        </Card>

        {/* Alerts */}
        {dashboardData.alerts.length > 0 && (
          <Card style={styles.sectionCard}>
            <Card.Content>
              <Text style={styles.sectionTitle}>Alerts & Notifications</Text>
              
              {dashboardData.alerts.map((alert) => (
                <Surface key={alert.id} style={[
                  styles.alertItem,
                  {
                    borderLeftColor: alert.priority === 'high' ? colors.error :
                                    alert.priority === 'medium' ? colors.warning : colors.primary,
                  }
                ]}>
                  <View style={styles.alertContent}>
                    <View style={styles.alertHeader}>
                      <Text style={styles.alertTitle}>{alert.title}</Text>
                      <Chip
                        mode="flat"
                        style={[
                          styles.alertChip,
                          {
                            backgroundColor: alert.priority === 'high' ? colors.error + '20' :
                                            alert.priority === 'medium' ? colors.warning + '20' :
                                            colors.primary + '20'
                          }
                        ]}
                        textStyle={[
                          styles.alertChipText,
                          {
                            color: alert.priority === 'high' ? colors.error :
                                   alert.priority === 'medium' ? colors.warning : colors.primary
                          }
                        ]}
                      >
                        {alert.priority.toUpperCase()}
                      </Chip>
                    </View>
                    
                    <Text style={styles.alertMessage}>{alert.message}</Text>
                    
                    <TouchableOpacity style={styles.alertAction}>
                      <Text style={styles.alertActionText}>{alert.action}</Text>
                      <Ionicons name="arrow-forward" size={16} color={colors.primary} />
                    </TouchableOpacity>
                  </View>
                </Surface>
              ))}
            </Card.Content>
          </Card>
        )}

        {/* Waiting Patients */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Waiting Room</Text>
              <Chip
                mode="flat"
                style={styles.waitingCountChip}
                textStyle={styles.waitingCountText}
              >
                {dashboardData.waitingPatients.length} patients
              </Chip>
            </View>
            
            {dashboardData.waitingPatients.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="checkmark-circle" size={48} color={colors.success} />
                <Text style={styles.emptyStateText}>No patients waiting</Text>
              </View>
            ) : (
              dashboardData.waitingPatients.map((patient) => (
                <Surface key={patient.id} style={styles.waitingPatientItem}>
                  <Avatar.Text
                    size={48}
                    label={patient.name.split(' ').map(n => n[0]).join('')}
                    style={styles.patientAvatar}
                  />
                  
                  <View style={styles.waitingPatientInfo}>
                    <View style={styles.waitingPatientHeader}>
                      <Text style={styles.waitingPatientName}>{patient.name}</Text>
                      {patient.priority === 'urgent' && (
                        <Chip
                          mode="flat"
                          style={styles.urgentChip}
                          textStyle={styles.urgentChipText}
                        >
                          URGENT
                        </Chip>
                      )}
                    </View>
                    
                    <Text style={styles.waitingPatientProvider}>
                      Provider: {patient.provider}
                    </Text>
                    
                    <View style={styles.waitingPatientTimes}>
                      <Text style={styles.waitingPatientTime}>
                        Appointment: {patient.appointmentTime}
                      </Text>
                      <Text style={styles.waitingPatientTime}>
                        Checked In: {patient.checkedInTime}
                      </Text>
                    </View>
                    
                    <View style={styles.waitingPatientFooter}>
                      <Text style={[
                        styles.waitTime,
                        { color: patient.waitTime > 30 ? colors.error : 
                                 patient.waitTime > 15 ? colors.warning : colors.success }
                      ]}>
                        Wait time: {patient.waitTime} minutes
                      </Text>
                      
                      <Chip
                        mode="flat"
                        style={[
                          styles.statusChip,
                          { backgroundColor: getStatusColor(patient.status) + '20' }
                        ]}
                        textStyle={[
                          styles.statusChipText,
                          { color: getStatusColor(patient.status) }
                        ]}
                      >
                        {patient.status.replace('-', ' ').toUpperCase()}
                      </Chip>
                    </View>
                  </View>
                </Surface>
              ))
            )}
          </Card.Content>
        </Card>

        {/* Upcoming Appointments */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Upcoming Appointments</Text>
            
            <Searchbar
              placeholder="Search appointments..."
              onChangeText={setSearchQuery}
              value={searchQuery}
              style={styles.searchBar}
            />
            
            {filteredAppointments.map((appointment) => (
              <Surface key={appointment.id} style={styles.appointmentItem}>
                <View style={styles.appointmentHeader}>
                  <View style={styles.appointmentTime}>
                    <Text style={styles.appointmentTimeText}>{appointment.time}</Text>
                  </View>
                  
                  <View style={styles.appointmentDetails}>
                    <Text style={styles.appointmentPatientName}>
                      {appointment.patientName}
                    </Text>
                    <Text style={styles.appointmentProvider}>
                      {appointment.provider} • {appointment.type}
                    </Text>
                    <Text style={styles.appointmentInsurance}>
                      {appointment.insurance} • Copay: ${appointment.copay}
                    </Text>
                  </View>
                  
                  <View style={styles.appointmentActions}>
                    <Chip
                      mode="flat"
                      style={[
                        styles.appointmentStatus,
                        { backgroundColor: getStatusColor(appointment.status) + '20' }
                      ]}
                      textStyle={[
                        styles.appointmentStatusText,
                        { color: getStatusColor(appointment.status) }
                      ]}
                    >
                      {appointment.status.replace('-', ' ').toUpperCase()}
                    </Chip>
                    
                    {appointment.status === 'scheduled' || appointment.status === 'confirmed' ? (
                      <TouchableOpacity
                        style={styles.checkInButton}
                        onPress={() => handlePatientCheckIn(appointment)}
                      >
                        <Ionicons name="checkmark" size={16} color="white" />
                        <Text style={styles.checkInButtonText}>Check In</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
                
                <View style={styles.appointmentFooter}>
                  <TouchableOpacity style={styles.appointmentAction}>
                    <Ionicons name="call" size={16} color={colors.primary} />
                    <Text style={styles.appointmentActionText}>{appointment.phone}</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={styles.appointmentAction}>
                    <Ionicons name="create" size={16} color={colors.primary} />
                    <Text style={styles.appointmentActionText}>Edit</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={styles.appointmentAction}>
                    <Ionicons name="card" size={16} color={colors.primary} />
                    <Text style={styles.appointmentActionText}>Payment</Text>
                  </TouchableOpacity>
                </View>
              </Surface>
            ))}
          </Card.Content>
        </Card>

        {/* Provider Status */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Provider Status</Text>
            
            {dashboardData.providerSchedules.map((provider) => (
              <Surface key={provider.id} style={styles.providerItem}>
                <View style={styles.providerHeader}>
                  <Avatar.Icon
                    size={48}
                    icon="doctor"
                    style={styles.providerAvatar}
                  />
                  
                  <View style={styles.providerInfo}>
                    <Text style={styles.providerName}>{provider.name}</Text>
                    <Text style={styles.providerSpecialty}>{provider.specialty}</Text>
                  </View>
                  
                  <Chip
                    mode="flat"
                    style={[
                      styles.providerStatusChip,
                      { backgroundColor: getProviderStatusColor(provider.status) + '20' }
                    ]}
                    textStyle={[
                      styles.providerStatusText,
                      { color: getProviderStatusColor(provider.status) }
                    ]}
                  >
                    {provider.status.replace('-', ' ').toUpperCase()}
                  </Chip>
                </View>
                
                <View style={styles.providerSchedule}>
                  {provider.currentPatient && (
                    <Text style={styles.providerCurrentPatient}>
                      Current: {provider.currentPatient}
                    </Text>
                  )}
                  
                  <Text style={styles.providerNextPatient}>
                    Next: {provider.nextPatient} at {provider.nextTime}
                  </Text>
                  
                  <View style={styles.providerStats}>
                    <Text style={styles.providerStat}>
                      {provider.todayAppointments} appointments today
                    </Text>
                    <Text style={[
                      styles.providerStat,
                      { color: provider.avgDelay > 10 ? colors.error : 
                               provider.avgDelay > 5 ? colors.warning : colors.success }
                    ]}>
                      Avg delay: {provider.avgDelay} min
                    </Text>
                  </View>
                </View>
              </Surface>
            ))}
          </Card.Content>
        </Card>

        {/* Recent Activities */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Recent Activities</Text>
            
            {dashboardData.recentActivities.map((activity) => (
              <View key={activity.id} style={styles.activityItem}>
                <View style={[styles.activityIcon, { backgroundColor: activity.color + '20' }]}>
                  <Ionicons name={activity.icon} size={20} color={activity.color} />
                </View>
                
                <View style={styles.activityContent}>
                  <Text style={styles.activityMessage}>{activity.message}</Text>
                  <Text style={styles.activityTime}>{activity.time}</Text>
                </View>
              </View>
            ))}
          </Card.Content>
        </Card>

        <View style={{ height: 50 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: 16,
    color: colors.textSecondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  notificationButton: {
    padding: spacing.sm,
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: colors.error,
  },
  content: {
    flex: 1,
  },
  statsSection: {
    padding: spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  statCard: {
    width: '47%',
  },
  statContent: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  sectionCard: {
    margin: spacing.md,
    marginTop: 0,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  quickActionItem: {
    width: '30%',
    alignItems: 'center',
    gap: spacing.sm,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionText: {
    fontSize: 12,
    textAlign: 'center',
    color: colors.text,
    fontWeight: '500',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  waitingCountChip: {
    backgroundColor: colors.primary + '20',
    height: 28,
  },
  waitingCountText: {
    fontSize: 12,
    color: colors.primary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  emptyStateText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  waitingPatientItem: {
    flexDirection: 'row',
    padding: spacing.md,
    marginBottom: spacing.md,
    borderRadius: 8,
    elevation: 1,
    gap: spacing.md,
  },
  patientAvatar: {
    backgroundColor: colors.primary + '20',
  },
  waitingPatientInfo: {
    flex: 1,
  },
  waitingPatientHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  waitingPatientName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  urgentChip: {
    backgroundColor: colors.error + '20',
    height: 24,
  },
  urgentChipText: {
    fontSize: 10,
    color: colors.error,
    fontWeight: '600',
  },
  waitingPatientProvider: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  waitingPatientTimes: {
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  waitingPatientTime: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  waitingPatientFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  waitTime: {
    fontSize: 12,
    fontWeight: '500',
  },
  statusChip: {
    height: 24,
  },
  statusChipText: {
    fontSize: 10,
    fontWeight: '500',
  },
  searchBar: {
    marginBottom: spacing.md,
    elevation: 0,
    backgroundColor: '#f8f9fa',
  },
  appointmentItem: {
    padding: spacing.md,
    marginBottom: spacing.md,
    borderRadius: 8,
    elevation: 1,
  },
  appointmentHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  appointmentTime: {
    backgroundColor: colors.primary + '20',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 6,
  },
  appointmentTimeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  appointmentDetails: {
    flex: 1,
  },
  appointmentPatientName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  appointmentProvider: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  appointmentInsurance: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  appointmentActions: {
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  appointmentStatus: {
    height: 24,
  },
  appointmentStatusText: {
    fontSize: 10,
    fontWeight: '500',
  },
  checkInButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.success,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 6,
    gap: spacing.xs,
  },
  checkInButtonText: {
    fontSize: 11,
    color: 'white',
    fontWeight: '500',
  },
  appointmentFooter: {
    flexDirection: 'row',
    gap: spacing.lg,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  appointmentAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  appointmentActionText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '500',
  },
  providerItem: {
    padding: spacing.md,
    marginBottom: spacing.md,
    borderRadius: 8,
    elevation: 1,
  },
  providerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  providerAvatar: {
    backgroundColor: colors.primary + '20',
  },
  providerInfo: {
    flex: 1,
  },
  providerName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  providerSpecialty: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  providerStatusChip: {
    height: 28,
  },
  providerStatusText: {
    fontSize: 11,
    fontWeight: '500',
  },
  providerSchedule: {
    gap: spacing.sm,
  },
  providerCurrentPatient: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '500',
  },
  providerNextPatient: {
    fontSize: 12,
    color: colors.text,
  },
  providerStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  providerStat: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  alertItem: {
    padding: spacing.md,
    marginBottom: spacing.md,
    borderRadius: 8,
    borderLeftWidth: 4,
    elevation: 1,
  },
  alertContent: {
    gap: spacing.sm,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
    marginRight: spacing.md,
  },
  alertChip: {
    height: 24,
  },
  alertChipText: {
    fontSize: 10,
    fontWeight: '500',
  },
  alertMessage: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  alertAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
  alertActionText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '500',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    gap: spacing.md,
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityContent: {
    flex: 1,
  },
  activityMessage: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 18,
  },
  activityTime: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
});