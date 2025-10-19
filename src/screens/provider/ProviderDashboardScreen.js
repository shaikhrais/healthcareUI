import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Platform, Alert } from 'react-native';
import { Text, Card, Title, Paragraph, Chip, Avatar, Button, FAB, Portal, Modal } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import ProviderController from '../../controllers/provider/ProviderController';
import BaseView from '../../views/BaseView';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import NetInfo from '@react-native-community/netinfo';

class ProviderDashboardScreen extends BaseView {
  constructor(props) {
    super(props);
    this.controller = new ProviderController();
    this.state = {
      ...this.state,
      provider: null,
      todaysAppointments: [],
      upcomingAppointments: [],
      recentPatients: [],
      notifications: [],
      stats: null,
      loading: false,
      refreshing: false,
      isOnline: true,
      syncing: false,
      showQuickActions: false,
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.setupController();
    this.checkNetworkStatus();
    this.loadDashboardData();
  }

  setupController() {
    this.controller.on('loading', (loading) => this.setState({ loading }));
    this.controller.on('providerInitialized', (data) => this.setState({ provider: data.profile }));
    this.controller.on('scheduleLoaded', (schedule) => this.processScheduleData(schedule));
    this.controller.on('patientsLoaded', (patients) => this.processPatientsData(patients));
    this.controller.on('notificationsLoaded', (notifications) => this.setState({ notifications }));
    this.controller.on('syncComplete', (count) => {
      this.setState({ syncing: false });
      this.showMessage(`${count} items synced`, 'success');
    });
    this.controller.on('syncFailed', (error) => {
      this.setState({ syncing: false });
      this.showMessage(`Sync failed: ${error}`, 'error');
    });
    this.controller.on('showMessage', (message) => this.showMessage(message.message, message.type));
  }

  async checkNetworkStatus() {
    const networkState = await NetInfo.fetch();
    this.setState({ isOnline: networkState.isConnected });

    this.unsubscribe = NetInfo.addEventListener(state => {
      this.setState({ isOnline: state.isConnected });
      if (state.isConnected && !this.state.syncing) {
        this.syncOfflineData();
      }
    });
  }

  async loadDashboardData() {
    try {
      await this.controller.initializeProvider();
    } catch (error) {
      this.showMessage('Failed to load dashboard data', 'error');
    }
  }

  processScheduleData(schedule) {
    const today = new Date().toISOString().split('T')[0];
    const todaysAppointments = schedule.filter(apt => apt.date === today);
    const upcomingAppointments = schedule.filter(apt => apt.date > today).slice(0, 5);

    this.setState({
      todaysAppointments,
      upcomingAppointments,
      stats: {
        todaysCount: todaysAppointments.length,
        upcomingCount: upcomingAppointments.length,
        totalAppointments: schedule.length
      }
    });
  }

  processPatientsData(patients) {
    // Get recent patients (last seen within 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentPatients = patients
      .filter(patient => new Date(patient.lastVisit) > thirtyDaysAgo)
      .sort((a, b) => new Date(b.lastVisit) - new Date(a.lastVisit))
      .slice(0, 5);

    this.setState({ recentPatients });
  }

  handleRefresh = async () => {
    this.setState({ refreshing: true });
    await this.loadDashboardData();
    this.setState({ refreshing: false });
  };

  handleAppointmentPress = (appointment) => {
    this.props.navigation?.navigate('AppointmentDetails', {
      appointmentId: appointment.id,
      patientId: appointment.patientId
    });
  };

  handlePatientPress = (patient) => {
    this.props.navigation?.navigate('PatientDetails', {
      patientId: patient.id
    });
  };

  handleNotificationPress = (notification) => {
    // Handle different notification types
    switch (notification.type) {
      case 'appointment_reminder':
        this.props.navigation?.navigate('AppointmentDetails', {
          appointmentId: notification.appointmentId
        });
        break;
      case 'message':
        this.props.navigation?.navigate('Chat', {
          patientId: notification.patientId
        });
        break;
      case 'urgent':
        // Handle urgent notifications
        Alert.alert('Urgent', notification.message);
        break;
    }

    // Mark as read
    this.controller.markNotificationRead(notification.id);
  };

  syncOfflineData = async () => {
    this.setState({ syncing: true });
    await this.controller.syncOfflineData();
  };

  handleQuickAction = (action) => {
    this.setState({ showQuickActions: false });

    switch (action) {
      case 'new_appointment':
        this.props.navigation?.navigate('Schedule');
        break;
      case 'new_patient':
        this.props.navigation?.navigate('PatientList');
        break;
      case 'messages':
        this.props.navigation?.navigate('Messages');
        break;
      case 'charting':
        this.props.navigation?.navigate('Charting');
        break;
    }
  };

  renderHeader() {
    const { provider, isOnline } = this.state;

    if (!provider) return null;

    return (
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Avatar.Text
            size={60}
            label={`${provider.firstName?.[0] || ''}${provider.lastName?.[0] || ''}`}
            style={styles.avatar}
          />
          <View style={styles.headerText}>
            <Title style={styles.greeting}>
              Good {this.getTimeOfDay()}, Dr. {provider.lastName}
            </Title>
            <Paragraph style={styles.specialty}>{provider.specialty}</Paragraph>
          </View>
        </View>

        {!isOnline && (
          <Chip icon="wifi-off" style={styles.offlineChip}>
            Offline Mode
          </Chip>
        )}
      </View>
    );
  }

  getTimeOfDay() {
    const hour = new Date().getHours();
    if (hour < 12) return 'morning';
    if (hour < 17) return 'afternoon';
    return 'evening';
  }

  renderStats() {
    const { stats } = this.state;

    if (!stats) return null;

    return (
      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <MaterialCommunityIcons name="calendar-today" size={24} color="#2196F3" />
            <View style={styles.statText}>
              <Text style={styles.statNumber}>{stats.todaysCount}</Text>
              <Text style={styles.statLabel}>Today's Appointments</Text>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <MaterialCommunityIcons name="calendar-clock" size={24} color="#4CAF50" />
            <View style={styles.statText}>
              <Text style={styles.statNumber}>{stats.upcomingCount}</Text>
              <Text style={styles.statLabel}>Upcoming</Text>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content style={styles.statContent}>
            <MaterialCommunityIcons name="account-group" size={24} color="#FF9800" />
            <View style={styles.statText}>
              <Text style={styles.statNumber}>{this.state.recentPatients.length}</Text>
              <Text style={styles.statLabel}>Recent Patients</Text>
            </View>
          </Card.Content>
        </Card>
      </View>
    );
  }

  renderTodaysAppointments() {
    const { todaysAppointments } = this.state;

    return (
      <Card style={styles.sectionCard}>
        <Card.Title
          title="Today's Appointments"
          right={(props) => (
            <Button
              mode="text"
              onPress={() => this.props.navigation?.navigate('Schedule')}
              {...props}
            >
              View All
            </Button>
          )}
        />
        <Card.Content>
          {todaysAppointments.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="calendar-blank" size={48} color="#BDBDBD" />
              <Text style={styles.emptyText}>No appointments today</Text>
            </View>
          ) : (
            todaysAppointments.slice(0, 3).map((appointment, index) => (
              <View key={index} style={styles.appointmentItem}>
                <View style={styles.appointmentTime}>
                  <Text style={styles.timeText}>{appointment.formattedTime}</Text>
                  <View
                    style={[
                      styles.statusIndicator,
                      { backgroundColor: appointment.statusColor }
                    ]}
                  />
                </View>
                <View style={styles.appointmentInfo}>
                  <Text style={styles.patientName}>{appointment.patientName}</Text>
                  <Text style={styles.appointmentType}>{appointment.type}</Text>
                </View>
                <Button
                  mode="text"
                  onPress={() => this.handleAppointmentPress(appointment)}
                  style={styles.viewButton}
                >
                  View
                </Button>
              </View>
            ))
          )}
        </Card.Content>
      </Card>
    );
  }

  renderUpcomingAppointments() {
    const { upcomingAppointments } = this.state;

    if (upcomingAppointments.length === 0) return null;

    return (
      <Card style={styles.sectionCard}>
        <Card.Title title="Upcoming Appointments" />
        <Card.Content>
          {upcomingAppointments.map((appointment, index) => (
            <View key={index} style={styles.upcomingItem}>
              <View style={styles.upcomingInfo}>
                <Text style={styles.upcomingPatient}>{appointment.patientName}</Text>
                <Text style={styles.upcomingDetails}>
                  {appointment.formattedDate} at {appointment.formattedTime}
                </Text>
              </View>
              <Chip
                size="small"
                style={{ backgroundColor: appointment.statusColor }}
              >
                {appointment.status}
              </Chip>
            </View>
          ))}
        </Card.Content>
      </Card>
    );
  }

  renderRecentPatients() {
    const { recentPatients } = this.state;

    return (
      <Card style={styles.sectionCard}>
        <Card.Title
          title="Recent Patients"
          right={(props) => (
            <Button
              mode="text"
              onPress={() => this.props.navigation?.navigate('PatientList')}
              {...props}
            >
              View All
            </Button>
          )}
        />
        <Card.Content>
          {recentPatients.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="account-group" size={48} color="#BDBDBD" />
              <Text style={styles.emptyText}>No recent patients</Text>
            </View>
          ) : (
            recentPatients.map((patient, index) => (
              <View key={index} style={styles.patientItem}>
                <Avatar.Text
                  size={40}
                  label={`${patient.firstName?.[0] || ''}${patient.lastName?.[0] || ''}`}
                  style={styles.patientAvatar}
                />
                <View style={styles.patientInfo}>
                  <Text style={styles.patientName}>
                    {patient.firstName} {patient.lastName}
                  </Text>
                  <Text style={styles.patientLastVisit}>
                    Last visit: {new Date(patient.lastVisit).toLocaleDateString()}
                  </Text>
                </View>
                <Button
                  mode="text"
                  onPress={() => this.handlePatientPress(patient)}
                  style={styles.viewButton}
                >
                  View
                </Button>
              </View>
            ))
          )}
        </Card.Content>
      </Card>
    );
  }

  renderNotifications() {
    const { notifications } = this.state;

    if (notifications.length === 0) return null;

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
      <Card style={styles.sectionCard}>
        <Card.Title
          title={`Notifications ${unreadCount > 0 ? `(${unreadCount})` : ''}`}
          right={(props) => (
            <Button
              mode="text"
              onPress={() => this.props.navigation?.navigate('Notifications')}
              {...props}
            >
              View All
            </Button>
          )}
        />
        <Card.Content>
          {notifications.slice(0, 3).map((notification, index) => (
            <View key={index} style={styles.notificationItem}>
              <MaterialCommunityIcons
                name={this.getNotificationIcon(notification.type)}
                size={24}
                color={notification.read ? '#666' : '#2196F3'}
              />
              <View style={styles.notificationContent}>
                <Text
                  style={[
                    styles.notificationTitle,
                    { color: notification.read ? '#666' : '#000' }
                  ]}
                >
                  {notification.title}
                </Text>
                <Text style={styles.notificationTime}>
                  {this.formatNotificationTime(notification.createdAt)}
                </Text>
              </View>
              {!notification.read && (
                <View style={styles.unreadIndicator} />
              )}
            </View>
          ))}
        </Card.Content>
      </Card>
    );
  }

  getNotificationIcon(type) {
    const icons = {
      appointment_reminder: 'calendar-clock',
      message: 'message',
      urgent: 'alert-circle',
      system: 'information'
    };
    return icons[type] || 'bell';
  }

  formatNotificationTime(timestamp) {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMs = now - time;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  }

  renderQuickActionsModal() {
    const { showQuickActions } = this.state;

    const actions = [
      { key: 'new_appointment', label: 'New Appointment', icon: 'calendar-plus' },
      { key: 'new_patient', label: 'Add Patient', icon: 'account-plus' },
      { key: 'messages', label: 'Messages', icon: 'message' },
      { key: 'charting', label: 'Quick Chart', icon: 'clipboard-text' },
    ];

    return (
      <Portal>
        <Modal
          visible={showQuickActions}
          onDismiss={() => this.setState({ showQuickActions: false })}
          contentContainerStyle={styles.quickActionsModal}
        >
          <Title style={styles.modalTitle}>Quick Actions</Title>
          <View style={styles.actionsGrid}>
            {actions.map((action) => (
              <Button
                key={action.key}
                mode="outlined"
                onPress={() => this.handleQuickAction(action.key)}
                style={styles.actionButton}
                icon={action.icon}
              >
                {action.label}
              </Button>
            ))}
          </View>
        </Modal>
      </Portal>
    );
  }

  render() {
    const { loading, refreshing, isOnline, syncing } = this.state;

    return (
      <SafeAreaView style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={this.handleRefresh} />
          }
        >
          {this.renderHeader()}
          {this.renderStats()}
          {this.renderTodaysAppointments()}
          {this.renderUpcomingAppointments()}
          {this.renderRecentPatients()}
          {this.renderNotifications()}
        </ScrollView>

        {/* Quick Actions FAB */}
        <FAB
          icon="plus"
          onPress={() => this.setState({ showQuickActions: true })}
          style={styles.fab}
        />

        {/* Sync FAB for offline mode */}
        {!isOnline && (
          <FAB
            icon="sync"
            onPress={this.syncOfflineData}
            loading={syncing}
            style={styles.syncFab}
          />
        )}

        {/* Quick Actions Modal */}
        {this.renderQuickActionsModal()}

        {/* Loading Overlay */}
        {loading && (
          <View style={styles.loadingOverlay}>
            <Text>Loading dashboard...</Text>
          </View>
        )}
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    marginRight: 16,
  },
  headerText: {
    flex: 1,
  },
  greeting: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  specialty: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  offlineChip: {
    marginTop: 12,
    backgroundColor: '#FFF3E0',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    marginLeft: 12,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1976D2',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  sectionCard: {
    marginBottom: 16,
    marginHorizontal: 16,
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 8,
  },
  appointmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  appointmentTime: {
    alignItems: 'center',
    marginRight: 12,
  },
  timeText: {
    fontSize: 14,
    fontWeight: '500',
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 4,
  },
  appointmentInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 16,
    fontWeight: '500',
  },
  appointmentType: {
    fontSize: 14,
    color: '#666',
  },
  viewButton: {
    marginVertical: 0,
  },
  upcomingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  upcomingInfo: {
    flex: 1,
  },
  upcomingPatient: {
    fontSize: 16,
    fontWeight: '500',
  },
  upcomingDetails: {
    fontSize: 14,
    color: '#666',
  },
  patientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  patientAvatar: {
    marginRight: 12,
  },
  patientInfo: {
    flex: 1,
  },
  patientLastVisit: {
    fontSize: 14,
    color: '#666',
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  notificationContent: {
    flex: 1,
    marginLeft: 12,
  },
  notificationTitle: {
    fontSize: 16,
  },
  notificationTime: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  unreadIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2196F3',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  syncFab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 80,
  },
  quickActionsModal: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 12,
    padding: 20,
  },
  modalTitle: {
    textAlign: 'center',
    marginBottom: 20,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    width: '48%',
    marginBottom: 12,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ProviderDashboardScreen;