import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Platform, Alert } from 'react-native';
import { Text, Card, Title, Button, Avatar, Chip, Divider, List, FAB, Portal, Modal, TextInput, Switch } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import ProviderController from '../../controllers/provider/ProviderController';
import BaseView from '../../views/BaseView';
import { MaterialCommunityIcons } from '@expo/vector-icons';

class PatientDetailsScreen extends BaseView {
  constructor(props) {
    super(props);
    this.controller = new ProviderController();
    this.patientId = this.props.route?.params?.patientId;
    this.state = {
      ...this.state,
      patient: null,
      medicalRecords: [],
      appointments: [],
      messages: [],
      loading: false,
      activeTab: 'overview',
      showEditModal: false,
      showAddNoteModal: false,
      showScheduleAppointmentModal: false,
      // Edit patient form
      editPatient: {
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        dateOfBirth: '',
        gender: '',
        address: '',
        emergencyContact: '',
        insuranceProvider: '',
        insurancePolicyNumber: '',
      },
      // New note form
      newNote: {
        title: '',
        content: '',
        category: 'general',
      },
      // New appointment form
      newAppointment: {
        date: '',
        time: '',
        type: 'consultation',
        notes: '',
      },
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.setupController();
    if (this.patientId) {
      this.loadPatientDetails();
    }
  }

  setupController() {
    this.controller.on('loading', (loading) => this.setState({ loading }));
    this.controller.on('patientLoaded', (patient) => {
      this.setState({ patient });
      this.setState({ editPatient: { ...patient } }); // Initialize edit form
    });
    this.controller.on('medicalRecordsLoaded', (records) => {
      this.setState({ medicalRecords: records });
    });
    this.controller.on('appointmentsLoaded', (appointments) => {
      this.setState({ appointments });
    });
    this.controller.on('messagesLoaded', (messages) => {
      this.setState({ messages });
    });
    this.controller.on('patientUpdated', (data) => {
      this.showMessage('Patient updated successfully', 'success');
      this.loadPatientDetails(); // Refresh data
    });
    this.controller.on('noteAdded', (data) => {
      this.showMessage('Note added successfully', 'success');
      this.setState({ showAddNoteModal: false });
      this.resetNewNoteForm();
      this.loadPatientDetails();
    });
    this.controller.on('appointmentScheduled', (data) => {
      this.showMessage('Appointment scheduled successfully', 'success');
      this.setState({ showScheduleAppointmentModal: false });
      this.resetNewAppointmentForm();
      this.loadPatientDetails();
    });
    this.controller.on('showMessage', (message) => this.showMessage(message.message, message.type));
  }

  async loadPatientDetails() {
    try {
      await this.controller.loadPatientDetails(this.patientId);
      await this.controller.loadPatientMedicalRecords(this.patientId);
      await this.controller.loadPatientAppointments(this.patientId);
      await this.controller.loadPatientMessages(this.patientId);
    } catch (error) {
      this.showMessage('Failed to load patient details', 'error');
    }
  }

  handleTabChange = (tab) => {
    this.setState({ activeTab: tab });
  };

  handleEditPatient = () => {
    this.setState({ showEditModal: true });
  };

  handleSaveEditPatient = async () => {
    const { editPatient } = this.state;

    // Basic validation
    if (!editPatient.firstName || !editPatient.lastName || !editPatient.email) {
      this.showMessage('Please fill in required fields', 'warning');
      return;
    }

    try {
      await this.controller.updatePatient(this.patientId, editPatient);
      this.setState({ showEditModal: false });
    } catch (error) {
      this.showMessage('Failed to update patient', 'error');
    }
  };

  handleAddNote = () => {
    this.resetNewNoteForm();
    this.setState({ showAddNoteModal: true });
  };

  resetNewNoteForm() {
    this.setState({
      newNote: {
        title: '',
        content: '',
        category: 'general',
      }
    });
  }

  handleSaveNewNote = async () => {
    const { newNote } = this.state;

    if (!newNote.title || !newNote.content) {
      this.showMessage('Please fill in title and content', 'warning');
      return;
    }

    try {
      await this.controller.addPatientNote(this.patientId, newNote);
    } catch (error) {
      this.showMessage('Failed to add note', 'error');
    }
  };

  handleScheduleAppointment = () => {
    this.resetNewAppointmentForm();
    this.setState({ showScheduleAppointmentModal: true });
  };

  resetNewAppointmentForm() {
    this.setState({
      newAppointment: {
        date: '',
        time: '',
        type: 'consultation',
        notes: '',
      }
    });
  }

  handleSaveNewAppointment = async () => {
    const { newAppointment } = this.state;

    if (!newAppointment.date || !newAppointment.time) {
      this.showMessage('Please select date and time', 'warning');
      return;
    }

    try {
      await this.controller.scheduleAppointment(this.patientId, newAppointment);
    } catch (error) {
      this.showMessage('Failed to schedule appointment', 'error');
    }
  };

  handleStartChat = () => {
    this.props.navigation?.navigate('Chat', {
      patientId: this.patientId,
      patientName: `${this.state.patient?.firstName} ${this.state.patient?.lastName}`
    });
  };

  handleViewMedicalRecords = () => {
    this.props.navigation?.navigate('MedicalRecords', {
      patientId: this.patientId
    });
  };

  renderOverviewTab() {
    const { patient, medicalRecords, appointments, messages } = this.state;

    if (!patient) return null;

    const recentRecords = medicalRecords.slice(0, 3);
    const upcomingAppointments = appointments.filter(apt =>
      new Date(apt.date + ' ' + apt.time) > new Date()
    ).slice(0, 3);
    const recentMessages = messages.slice(0, 3);

    return (
      <ScrollView style={styles.tabContent}>
        {/* Patient Info Card */}
        <Card style={styles.infoCard}>
          <Card.Content>
            <View style={styles.patientHeader}>
              <Avatar.Text
                size={60}
                label={`${patient.firstName?.[0] || ''}${patient.lastName?.[0] || ''}`}
                style={styles.patientAvatar}
              />
              <View style={styles.patientBasicInfo}>
                <Title>{patient.firstName} {patient.lastName}</Title>
                <Text style={styles.patientEmail}>{patient.email}</Text>
                <Text style={styles.patientPhone}>{patient.phone}</Text>
                {patient.dateOfBirth && (
                  <Text style={styles.patientDob}>
                    DOB: {new Date(patient.dateOfBirth).toLocaleDateString()}
                  </Text>
                )}
              </View>
            </View>

            <Divider style={styles.divider} />

            <View style={styles.patientDetails}>
              {patient.address && (
                <View style={styles.detailRow}>
                  <MaterialCommunityIcons name="map-marker" size={16} color="#666" />
                  <Text style={styles.detailText}>{patient.address}</Text>
                </View>
              )}

              {patient.emergencyContact && (
                <View style={styles.detailRow}>
                  <MaterialCommunityIcons name="phone" size={16} color="#666" />
                  <Text style={styles.detailText}>Emergency: {patient.emergencyContact}</Text>
                </View>
              )}

              {patient.insuranceProvider && (
                <View style={styles.detailRow}>
                  <MaterialCommunityIcons name="shield-check" size={16} color="#666" />
                  <Text style={styles.detailText}>
                    {patient.insuranceProvider}
                    {patient.insurancePolicyNumber && ` (${patient.insurancePolicyNumber})`}
                  </Text>
                </View>
              )}
            </View>
          </Card.Content>
        </Card>

        {/* Quick Actions */}
        <Card style={styles.actionsCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Quick Actions</Title>
            <View style={styles.actionButtons}>
              <Button
                mode="outlined"
                icon="message"
                onPress={this.handleStartChat}
                style={styles.actionButton}
              >
                Message
              </Button>
              <Button
                mode="outlined"
                icon="calendar-plus"
                onPress={this.handleScheduleAppointment}
                style={styles.actionButton}
              >
                Schedule
              </Button>
              <Button
                mode="outlined"
                icon="file-document"
                onPress={this.handleViewMedicalRecords}
                style={styles.actionButton}
              >
                Records
              </Button>
            </View>
          </Card.Content>
        </Card>

        {/* Recent Activity */}
        <Card style={styles.activityCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Recent Activity</Title>

            {recentRecords.length > 0 && (
              <View style={styles.activitySection}>
                <Text style={styles.activityTitle}>Recent Records</Text>
                {recentRecords.map((record, index) => (
                  <List.Item
                    key={index}
                    title={record.type}
                    description={new Date(record.date).toLocaleDateString()}
                    left={props => <List.Icon {...props} icon="file-document" />}
                  />
                ))}
              </View>
            )}

            {upcomingAppointments.length > 0 && (
              <View style={styles.activitySection}>
                <Text style={styles.activityTitle}>Upcoming Appointments</Text>
                {upcomingAppointments.map((apt, index) => (
                  <List.Item
                    key={index}
                    title={`${apt.type} - ${apt.date} ${apt.time}`}
                    description={apt.notes}
                    left={props => <List.Icon {...props} icon="calendar" />}
                  />
                ))}
              </View>
            )}

            {recentMessages.length > 0 && (
              <View style={styles.activitySection}>
                <Text style={styles.activityTitle}>Recent Messages</Text>
                {recentMessages.map((msg, index) => (
                  <List.Item
                    key={index}
                    title={msg.subject}
                    description={new Date(msg.timestamp).toLocaleDateString()}
                    left={props => <List.Icon {...props} icon="message" />}
                  />
                ))}
              </View>
            )}
          </Card.Content>
        </Card>
      </ScrollView>
    );
  }

  renderRecordsTab() {
    const { medicalRecords } = this.state;

    return (
      <ScrollView style={styles.tabContent}>
        <Card style={styles.recordsCard}>
          <Card.Content>
            <View style={styles.recordsHeader}>
              <Title>Medical Records</Title>
              <Button
                mode="contained"
                icon="plus"
                onPress={this.handleAddNote}
                style={styles.addNoteButton}
              >
                Add Note
              </Button>
            </View>

            {medicalRecords.length === 0 ? (
              <View style={styles.emptyState}>
                <MaterialCommunityIcons name="file-document-outline" size={48} color="#BDBDBD" />
                <Text style={styles.emptyText}>No medical records yet</Text>
              </View>
            ) : (
              medicalRecords.map((record, index) => (
                <View key={index} style={styles.recordItem}>
                  <View style={styles.recordHeader}>
                    <Text style={styles.recordType}>{record.type}</Text>
                    <Text style={styles.recordDate}>
                      {new Date(record.date).toLocaleDateString()}
                    </Text>
                  </View>
                  {record.notes && (
                    <Text style={styles.recordNotes}>{record.notes}</Text>
                  )}
                  <Divider style={styles.recordDivider} />
                </View>
              ))
            )}
          </Card.Content>
        </Card>
      </ScrollView>
    );
  }

  renderAppointmentsTab() {
    const { appointments } = this.state;

    const upcoming = appointments.filter(apt =>
      new Date(apt.date + ' ' + apt.time) > new Date()
    );
    const past = appointments.filter(apt =>
      new Date(apt.date + ' ' + apt.time) <= new Date()
    );

    return (
      <ScrollView style={styles.tabContent}>
        <Card style={styles.appointmentsCard}>
          <Card.Content>
            <View style={styles.appointmentsHeader}>
              <Title>Appointments</Title>
              <Button
                mode="contained"
                icon="calendar-plus"
                onPress={this.handleScheduleAppointment}
                style={styles.scheduleButton}
              >
                Schedule
              </Button>
            </View>

            {upcoming.length > 0 && (
              <View style={styles.appointmentSection}>
                <Text style={styles.sectionTitle}>Upcoming</Text>
                {upcoming.map((apt, index) => (
                  <View key={index} style={styles.appointmentItem}>
                    <View style={styles.appointmentInfo}>
                      <Text style={styles.appointmentType}>{apt.type}</Text>
                      <Text style={styles.appointmentDateTime}>
                        {apt.date} at {apt.time}
                      </Text>
                      {apt.notes && (
                        <Text style={styles.appointmentNotes}>{apt.notes}</Text>
                      )}
                    </View>
                    <Chip size="small" style={styles.upcomingChip}>Upcoming</Chip>
                  </View>
                ))}
              </View>
            )}

            {past.length > 0 && (
              <View style={styles.appointmentSection}>
                <Text style={styles.sectionTitle}>Past Appointments</Text>
                {past.map((apt, index) => (
                  <View key={index} style={styles.appointmentItem}>
                    <View style={styles.appointmentInfo}>
                      <Text style={styles.appointmentType}>{apt.type}</Text>
                      <Text style={styles.appointmentDateTime}>
                        {apt.date} at {apt.time}
                      </Text>
                      {apt.notes && (
                        <Text style={styles.appointmentNotes}>{apt.notes}</Text>
                      )}
                    </View>
                    <Chip size="small" style={styles.pastChip}>Completed</Chip>
                  </View>
                ))}
              </View>
            )}

            {appointments.length === 0 && (
              <View style={styles.emptyState}>
                <MaterialCommunityIcons name="calendar-blank" size={48} color="#BDBDBD" />
                <Text style={styles.emptyText}>No appointments scheduled</Text>
              </View>
            )}
          </Card.Content>
        </Card>
      </ScrollView>
    );
  }

  renderMessagesTab() {
    const { messages } = this.state;

    return (
      <ScrollView style={styles.tabContent}>
        <Card style={styles.messagesCard}>
          <Card.Content>
            <View style={styles.messagesHeader}>
              <Title>Messages</Title>
              <Button
                mode="contained"
                icon="message-plus"
                onPress={this.handleStartChat}
                style={styles.newMessageButton}
              >
                New Message
              </Button>
            </View>

            {messages.length === 0 ? (
              <View style={styles.emptyState}>
                <MaterialCommunityIcons name="message-outline" size={48} color="#BDBDBD" />
                <Text style={styles.emptyText}>No messages yet</Text>
              </View>
            ) : (
              messages.map((message, index) => (
                <View key={index} style={styles.messageItem}>
                  <View style={styles.messageHeader}>
                    <Text style={styles.messageSubject}>{message.subject}</Text>
                    <Text style={styles.messageDate}>
                      {new Date(message.timestamp).toLocaleDateString()}
                    </Text>
                  </View>
                  <Text style={styles.messagePreview} numberOfLines={2}>
                    {message.content}
                  </Text>
                  <Divider style={styles.messageDivider} />
                </View>
              ))
            )}
          </Card.Content>
        </Card>
      </ScrollView>
    );
  }

  renderTabs() {
    const { activeTab } = this.state;
    const tabs = [
      { key: 'overview', label: 'Overview', icon: 'account' },
      { key: 'records', label: 'Records', icon: 'file-document' },
      { key: 'appointments', label: 'Appointments', icon: 'calendar' },
      { key: 'messages', label: 'Messages', icon: 'message' },
    ];

    return (
      <View style={styles.tabsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {tabs.map((tab) => (
            <Button
              key={tab.key}
              mode={activeTab === tab.key ? 'contained' : 'outlined'}
              onPress={() => this.handleTabChange(tab.key)}
              icon={tab.icon}
              style={styles.tabButton}
            >
              {tab.label}
            </Button>
          ))}
        </ScrollView>
      </View>
    );
  }

  renderEditPatientModal() {
    const { showEditModal, editPatient } = this.state;

    return (
      <Portal>
        <Modal
          visible={showEditModal}
          onDismiss={() => this.setState({ showEditModal: false })}
          contentContainerStyle={styles.modalContainer}
        >
          <Title style={styles.modalTitle}>Edit Patient Information</Title>

          <ScrollView style={styles.modalScrollView}>
            <TextInput
              label="First Name *"
              value={editPatient.firstName || ''}
              onChangeText={(text) => this.setState({
                editPatient: { ...editPatient, firstName: text }
              })}
              style={styles.input}
            />

            <TextInput
              label="Last Name *"
              value={editPatient.lastName || ''}
              onChangeText={(text) => this.setState({
                editPatient: { ...editPatient, lastName: text }
              })}
              style={styles.input}
            />

            <TextInput
              label="Email *"
              value={editPatient.email || ''}
              onChangeText={(text) => this.setState({
                editPatient: { ...editPatient, email: text }
              })}
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />

            <TextInput
              label="Phone"
              value={editPatient.phone || ''}
              onChangeText={(text) => this.setState({
                editPatient: { ...editPatient, phone: text }
              })}
              keyboardType="phone-pad"
              style={styles.input}
            />

            <TextInput
              label="Date of Birth (YYYY-MM-DD)"
              value={editPatient.dateOfBirth || ''}
              onChangeText={(text) => this.setState({
                editPatient: { ...editPatient, dateOfBirth: text }
              })}
              placeholder="1990-01-01"
              style={styles.input}
            />

            <TextInput
              label="Gender"
              value={editPatient.gender || ''}
              onChangeText={(text) => this.setState({
                editPatient: { ...editPatient, gender: text }
              })}
              placeholder="Male, Female, Other"
              style={styles.input}
            />

            <TextInput
              label="Address"
              value={editPatient.address || ''}
              onChangeText={(text) => this.setState({
                editPatient: { ...editPatient, address: text }
              })}
              multiline
              numberOfLines={3}
              style={styles.input}
            />

            <TextInput
              label="Emergency Contact"
              value={editPatient.emergencyContact || ''}
              onChangeText={(text) => this.setState({
                editPatient: { ...editPatient, emergencyContact: text }
              })}
              style={styles.input}
            />

            <TextInput
              label="Insurance Provider"
              value={editPatient.insuranceProvider || ''}
              onChangeText={(text) => this.setState({
                editPatient: { ...editPatient, insuranceProvider: text }
              })}
              style={styles.input}
            />

            <TextInput
              label="Insurance Policy Number"
              value={editPatient.insurancePolicyNumber || ''}
              onChangeText={(text) => this.setState({
                editPatient: { ...editPatient, insurancePolicyNumber: text }
              })}
              style={styles.input}
            />
          </ScrollView>

          <View style={styles.modalActions}>
            <Button
              onPress={() => this.setState({ showEditModal: false })}
              style={styles.cancelButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={this.handleSaveEditPatient}
              style={styles.saveButton}
            >
              Save Changes
            </Button>
          </View>
        </Modal>
      </Portal>
    );
  }

  renderAddNoteModal() {
    const { showAddNoteModal, newNote } = this.state;

    return (
      <Portal>
        <Modal
          visible={showAddNoteModal}
          onDismiss={() => this.setState({ showAddNoteModal: false })}
          contentContainerStyle={styles.modalContainer}
        >
          <Title style={styles.modalTitle}>Add Medical Note</Title>

          <ScrollView style={styles.modalScrollView}>
            <TextInput
              label="Title *"
              value={newNote.title}
              onChangeText={(text) => this.setState({
                newNote: { ...newNote, title: text }
              })}
              style={styles.input}
            />

            <TextInput
              label="Category"
              value={newNote.category}
              onChangeText={(text) => this.setState({
                newNote: { ...newNote, category: text }
              })}
              placeholder="general, consultation, treatment, etc."
              style={styles.input}
            />

            <TextInput
              label="Content *"
              value={newNote.content}
              onChangeText={(text) => this.setState({
                newNote: { ...newNote, content: text }
              })}
              multiline
              numberOfLines={6}
              style={styles.input}
            />
          </ScrollView>

          <View style={styles.modalActions}>
            <Button
              onPress={() => this.setState({ showAddNoteModal: false })}
              style={styles.cancelButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={this.handleSaveNewNote}
              style={styles.saveButton}
            >
              Add Note
            </Button>
          </View>
        </Modal>
      </Portal>
    );
  }

  renderScheduleAppointmentModal() {
    const { showScheduleAppointmentModal, newAppointment } = this.state;

    return (
      <Portal>
        <Modal
          visible={showScheduleAppointmentModal}
          onDismiss={() => this.setState({ showScheduleAppointmentModal: false })}
          contentContainerStyle={styles.modalContainer}
        >
          <Title style={styles.modalTitle}>Schedule Appointment</Title>

          <ScrollView style={styles.modalScrollView}>
            <TextInput
              label="Date (YYYY-MM-DD) *"
              value={newAppointment.date}
              onChangeText={(text) => this.setState({
                newAppointment: { ...newAppointment, date: text }
              })}
              placeholder="2024-01-15"
              style={styles.input}
            />

            <TextInput
              label="Time (HH:MM) *"
              value={newAppointment.time}
              onChangeText={(text) => this.setState({
                newAppointment: { ...newAppointment, time: text }
              })}
              placeholder="14:30"
              style={styles.input}
            />

            <TextInput
              label="Appointment Type"
              value={newAppointment.type}
              onChangeText={(text) => this.setState({
                newAppointment: { ...newAppointment, type: text }
              })}
              placeholder="consultation, follow-up, procedure, etc."
              style={styles.input}
            />

            <TextInput
              label="Notes"
              value={newAppointment.notes}
              onChangeText={(text) => this.setState({
                newAppointment: { ...newAppointment, notes: text }
              })}
              multiline
              numberOfLines={3}
              style={styles.input}
            />
          </ScrollView>

          <View style={styles.modalActions}>
            <Button
              onPress={() => this.setState({ showScheduleAppointmentModal: false })}
              style={styles.cancelButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={this.handleSaveNewAppointment}
              style={styles.saveButton}
            >
              Schedule
            </Button>
          </View>
        </Modal>
      </Portal>
    );
  }

  render() {
    const { patient, loading, activeTab } = this.state;

    if (!patient) {
      return (
        <SafeAreaView style={styles.container}>
          <View style={styles.loadingContainer}>
            <Text>Loading patient details...</Text>
          </View>
        </SafeAreaView>
      );
    }

    return (
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Button
            mode="text"
            onPress={() => this.props.navigation?.goBack()}
            icon="arrow-left"
            style={styles.backButton}
          >
            Back
          </Button>
          <Title style={styles.headerTitle}>
            {patient.firstName} {patient.lastName}
          </Title>
          <Button
            mode="text"
            onPress={this.handleEditPatient}
            icon="pencil"
            style={styles.editButton}
          >
            Edit
          </Button>
        </View>

        {/* Tabs */}
        {this.renderTabs()}

        {/* Tab Content */}
        {activeTab === 'overview' && this.renderOverviewTab()}
        {activeTab === 'records' && this.renderRecordsTab()}
        {activeTab === 'appointments' && this.renderAppointmentsTab()}
        {activeTab === 'messages' && this.renderMessagesTab()}

        {/* Modals */}
        {this.renderEditPatientModal()}
        {this.renderAddNoteModal()}
        {this.renderScheduleAppointmentModal()}

        {/* Loading Overlay */}
        {loading && (
          <View style={styles.loadingOverlay}>
            <Text>Loading...</Text>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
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
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  backButton: {
    marginRight: 8,
  },
  editButton: {
    marginLeft: 8,
  },
  tabsContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  tabButton: {
    marginRight: 8,
    marginBottom: 8,
  },
  tabContent: {
    flex: 1,
    padding: 16,
  },
  infoCard: {
    marginBottom: 16,
  },
  patientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  patientAvatar: {
    marginRight: 16,
  },
  patientBasicInfo: {
    flex: 1,
  },
  patientEmail: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  patientPhone: {
    fontSize: 14,
    color: '#666',
  },
  patientDob: {
    fontSize: 14,
    color: '#666',
  },
  divider: {
    marginVertical: 16,
  },
  patientDetails: {
    marginTop: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
    flex: 1,
  },
  actionsCard: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  activityCard: {
    marginBottom: 16,
  },
  activitySection: {
    marginBottom: 16,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
    color: '#666',
  },
  recordsCard: {
    marginBottom: 16,
  },
  recordsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  addNoteButton: {
    marginLeft: 16,
  },
  recordItem: {
    marginBottom: 16,
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  recordType: {
    fontSize: 16,
    fontWeight: '500',
  },
  recordDate: {
    fontSize: 14,
    color: '#666',
  },
  recordNotes: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  recordDivider: {
    marginTop: 16,
  },
  appointmentsCard: {
    marginBottom: 16,
  },
  appointmentsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  scheduleButton: {
    marginLeft: 16,
  },
  appointmentSection: {
    marginBottom: 24,
  },
  appointmentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    marginBottom: 8,
  },
  appointmentInfo: {
    flex: 1,
  },
  appointmentType: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  appointmentDateTime: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  appointmentNotes: {
    fontSize: 14,
    color: '#333',
  },
  upcomingChip: {
    backgroundColor: '#E8F5E8',
  },
  pastChip: {
    backgroundColor: '#F5F5F5',
  },
  messagesCard: {
    marginBottom: 16,
  },
  messagesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  newMessageButton: {
    marginLeft: 16,
  },
  messageItem: {
    marginBottom: 16,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  messageSubject: {
    fontSize: 16,
    fontWeight: '500',
  },
  messageDate: {
    fontSize: 14,
    color: '#666',
  },
  messagePreview: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  messageDivider: {
    marginTop: 16,
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
    textAlign: 'center',
  },
  modalContainer: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 12,
    maxHeight: '90%',
  },
  modalTitle: {
    textAlign: 'center',
    marginBottom: 16,
    padding: 16,
    paddingBottom: 0,
  },
  modalScrollView: {
    paddingHorizontal: 16,
  },
  input: {
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  cancelButton: {
    flex: 1,
    marginRight: 8,
  },
  saveButton: {
    flex: 1,
    marginLeft: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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

export default PatientDetailsScreen;