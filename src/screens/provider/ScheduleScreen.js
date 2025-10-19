import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Platform, Alert } from 'react-native';
import { Text, Card, Title, Button, Chip, FAB, Portal, Modal, TextInput, Calendar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import ProviderController from '../../controllers/provider/ProviderController';
import BaseView from '../../views/BaseView';
import { MaterialCommunityIcons } from '@expo/vector-icons';

class ScheduleScreen extends BaseView {
  constructor(props) {
    super(props);
    this.controller = new ProviderController();
    this.state = {
      ...this.state,
      selectedDate: new Date().toISOString().split('T')[0],
      appointments: [],
      availability: [],
      loading: false,
      showAddAppointmentModal: false,
      showSetAvailabilityModal: false,
      // New appointment form
      newAppointment: {
        patientId: '',
        patientName: '',
        date: '',
        time: '',
        type: 'consultation',
        notes: '',
      },
      // Availability form
      availability: {
        date: '',
        startTime: '',
        endTime: '',
        isAvailable: true,
      },
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.setupController();
    this.loadScheduleData();
  }

  setupController() {
    this.controller.on('loading', (loading) => this.setState({ loading }));
    this.controller.on('appointmentsLoaded', (appointments) => {
      this.setState({ appointments });
    });
    this.controller.on('availabilityLoaded', (availability) => {
      this.setState({ availability });
    });
    this.controller.on('appointmentScheduled', (data) => {
      this.showMessage('Appointment scheduled successfully', 'success');
      this.setState({ showAddAppointmentModal: false });
      this.resetNewAppointmentForm();
      this.loadScheduleData();
    });
    this.controller.on('availabilityUpdated', (data) => {
      this.showMessage('Availability updated successfully', 'success');
      this.setState({ showSetAvailabilityModal: false });
      this.resetAvailabilityForm();
      this.loadScheduleData();
    });
    this.controller.on('appointmentCancelled', (data) => {
      this.showMessage('Appointment cancelled successfully', 'success');
      this.loadScheduleData();
    });
    this.controller.on('showMessage', (message) => this.showMessage(message.message, message.type));
  }

  async loadScheduleData() {
    try {
      await this.controller.loadProviderAppointments();
      await this.controller.loadProviderAvailability();
    } catch (error) {
      this.showMessage('Failed to load schedule data', 'error');
    }
  }

  handleDateChange = (date) => {
    this.setState({ selectedDate: date });
  };

  handleAddAppointment = () => {
    this.resetNewAppointmentForm();
    this.setState({
      showAddAppointmentModal: true,
      newAppointment: {
        ...this.state.newAppointment,
        date: this.state.selectedDate,
      }
    });
  };

  resetNewAppointmentForm() {
    this.setState({
      newAppointment: {
        patientId: '',
        patientName: '',
        date: '',
        time: '',
        type: 'consultation',
        notes: '',
      }
    });
  }

  handleSaveNewAppointment = async () => {
    const { newAppointment } = this.state;

    if (!newAppointment.patientId || !newAppointment.date || !newAppointment.time) {
      this.showMessage('Please fill in required fields', 'warning');
      return;
    }

    try {
      await this.controller.scheduleAppointment(newAppointment.patientId, {
        date: newAppointment.date,
        time: newAppointment.time,
        type: newAppointment.type,
        notes: newAppointment.notes,
      });
    } catch (error) {
      this.showMessage('Failed to schedule appointment', 'error');
    }
  };

  handleSetAvailability = () => {
    this.resetAvailabilityForm();
    this.setState({
      showSetAvailabilityModal: true,
      availability: {
        ...this.state.availability,
        date: this.state.selectedDate,
      }
    });
  };

  resetAvailabilityForm() {
    this.setState({
      availability: {
        date: '',
        startTime: '',
        endTime: '',
        isAvailable: true,
      }
    });
  }

  handleSaveAvailability = async () => {
    const { availability } = this.state;

    if (!availability.date || !availability.startTime || !availability.endTime) {
      this.showMessage('Please fill in all time fields', 'warning');
      return;
    }

    try {
      await this.controller.setProviderAvailability(availability);
    } catch (error) {
      this.showMessage('Failed to update availability', 'error');
    }
  };

  handleCancelAppointment = async (appointmentId) => {
    Alert.alert(
      'Cancel Appointment',
      'Are you sure you want to cancel this appointment?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          style: 'destructive',
          onPress: async () => {
            try {
              await this.controller.cancelAppointment(appointmentId);
            } catch (error) {
              this.showMessage('Failed to cancel appointment', 'error');
            }
          }
        }
      ]
    );
  };

  getAppointmentsForDate = (date) => {
    return this.state.appointments.filter(apt => apt.date === date);
  };

  getAvailabilityForDate = (date) => {
    return this.state.availability.find(avail => avail.date === date);
  };

  renderCalendar() {
    const { selectedDate } = this.state;

    return (
      <Card style={styles.calendarCard}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Calendar</Title>
          <Calendar
            onDayPress={(day) => this.handleDateChange(day.dateString)}
            markedDates={{
              [selectedDate]: { selected: true, selectedColor: '#2196F3' },
              ...this.getMarkedDates(),
            }}
            theme={{
              selectedDayBackgroundColor: '#2196F3',
              todayTextColor: '#2196F3',
              arrowColor: '#2196F3',
            }}
          />
        </Card.Content>
      </Card>
    );
  }

  getMarkedDates = () => {
    const marked = {};
    const { appointments, availability } = this.state;

    // Mark dates with appointments
    appointments.forEach(apt => {
      if (!marked[apt.date]) {
        marked[apt.date] = { marked: true, dotColor: '#4CAF50' };
      }
    });

    // Mark availability
    availability.forEach(avail => {
      if (avail.isAvailable) {
        if (!marked[avail.date]) {
          marked[avail.date] = { marked: true, dotColor: '#2196F3' };
        }
      }
    });

    return marked;
  };

  renderDaySchedule() {
    const { selectedDate } = this.state;
    const dayAppointments = this.getAppointmentsForDate(selectedDate);
    const dayAvailability = this.getAvailabilityForDate(selectedDate);

    return (
      <Card style={styles.scheduleCard}>
        <Card.Content>
          <View style={styles.scheduleHeader}>
            <Title style={styles.sectionTitle}>
              {new Date(selectedDate).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </Title>
            <View style={styles.scheduleActions}>
              <Button
                mode="outlined"
                icon="calendar-plus"
                onPress={this.handleAddAppointment}
                style={styles.actionButton}
              >
                Add
              </Button>
              <Button
                mode="outlined"
                icon="clock"
                onPress={this.handleSetAvailability}
                style={styles.actionButton}
              >
                Availability
              </Button>
            </View>
          </View>

          {/* Availability Info */}
          {dayAvailability && (
            <View style={styles.availabilityInfo}>
              <MaterialCommunityIcons
                name={dayAvailability.isAvailable ? "clock-check" : "clock-remove"}
                size={20}
                color={dayAvailability.isAvailable ? "#4CAF50" : "#F44336"}
              />
              <Text style={styles.availabilityText}>
                {dayAvailability.isAvailable
                  ? `Available: ${dayAvailability.startTime} - ${dayAvailability.endTime}`
                  : 'Not available'
                }
              </Text>
            </View>
          )}

          {/* Appointments List */}
          <View style={styles.appointmentsList}>
            {dayAppointments.length === 0 ? (
              <View style={styles.emptyDay}>
                <MaterialCommunityIcons name="calendar-blank" size={48} color="#BDBDBD" />
                <Text style={styles.emptyDayText}>No appointments scheduled</Text>
              </View>
            ) : (
              dayAppointments
                .sort((a, b) => a.time.localeCompare(b.time))
                .map((appointment, index) => (
                  <View key={index} style={styles.appointmentItem}>
                    <View style={styles.appointmentTime}>
                      <Text style={styles.timeText}>{appointment.time}</Text>
                    </View>

                    <View style={styles.appointmentDetails}>
                      <Text style={styles.patientName}>
                        {appointment.patientName}
                      </Text>
                      <Text style={styles.appointmentType}>
                        {appointment.type}
                      </Text>
                      {appointment.notes && (
                        <Text style={styles.appointmentNotes} numberOfLines={2}>
                          {appointment.notes}
                        </Text>
                      )}
                    </View>

                    <View style={styles.appointmentActions}>
                      <Button
                        mode="text"
                        icon="pencil"
                        onPress={() => this.props.navigation?.navigate('PatientDetails', {
                          patientId: appointment.patientId
                        })}
                        compact
                      >
                        View
                      </Button>
                      <Button
                        mode="text"
                        icon="close"
                        onPress={() => this.handleCancelAppointment(appointment.id)}
                        compact
                        textColor="#F44336"
                      >
                        Cancel
                      </Button>
                    </View>
                  </View>
                ))
            )}
          </View>
        </Card.Content>
      </Card>
    );
  }

  renderUpcomingAppointments() {
    const { appointments } = this.state;
    const today = new Date().toISOString().split('T')[0];

    const upcoming = appointments
      .filter(apt => apt.date >= today)
      .sort((a, b) => {
        const dateCompare = a.date.localeCompare(b.date);
        if (dateCompare === 0) {
          return a.time.localeCompare(b.time);
        }
        return dateCompare;
      })
      .slice(0, 5);

    if (upcoming.length === 0) return null;

    return (
      <Card style={styles.upcomingCard}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Upcoming Appointments</Title>
          {upcoming.map((appointment, index) => (
            <View key={index} style={styles.upcomingItem}>
              <View style={styles.upcomingInfo}>
                <Text style={styles.upcomingPatient}>
                  {appointment.patientName}
                </Text>
                <Text style={styles.upcomingDetails}>
                  {appointment.type} - {appointment.date} at {appointment.time}
                </Text>
              </View>
              <Chip size="small" style={styles.upcomingChip}>
                {appointment.date === today ? 'Today' : 'Upcoming'}
              </Chip>
            </View>
          ))}
        </Card.Content>
      </Card>
    );
  }

  renderAddAppointmentModal() {
    const { showAddAppointmentModal, newAppointment } = this.state;

    return (
      <Portal>
        <Modal
          visible={showAddAppointmentModal}
          onDismiss={() => this.setState({ showAddAppointmentModal: false })}
          contentContainerStyle={styles.modalContainer}
        >
          <Title style={styles.modalTitle}>Schedule Appointment</Title>

          <ScrollView style={styles.modalScrollView}>
            <TextInput
              label="Patient Name *"
              value={newAppointment.patientName}
              onChangeText={(text) => this.setState({
                newAppointment: { ...newAppointment, patientName: text }
              })}
              placeholder="Search for patient..."
              style={styles.input}
            />

            <TextInput
              label="Patient ID *"
              value={newAppointment.patientId}
              onChangeText={(text) => this.setState({
                newAppointment: { ...newAppointment, patientId: text }
              })}
              placeholder="Enter patient ID"
              style={styles.input}
            />

            <TextInput
              label="Date *"
              value={newAppointment.date}
              onChangeText={(text) => this.setState({
                newAppointment: { ...newAppointment, date: text }
              })}
              placeholder="YYYY-MM-DD"
              style={styles.input}
            />

            <TextInput
              label="Time *"
              value={newAppointment.time}
              onChangeText={(text) => this.setState({
                newAppointment: { ...newAppointment, time: text }
              })}
              placeholder="HH:MM"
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
              onPress={() => this.setState({ showAddAppointmentModal: false })}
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

  renderSetAvailabilityModal() {
    const { showSetAvailabilityModal, availability } = this.state;

    return (
      <Portal>
        <Modal
          visible={showSetAvailabilityModal}
          onDismiss={() => this.setState({ showSetAvailabilityModal: false })}
          contentContainerStyle={styles.modalContainer}
        >
          <Title style={styles.modalTitle}>Set Availability</Title>

          <ScrollView style={styles.modalScrollView}>
            <TextInput
              label="Date *"
              value={availability.date}
              onChangeText={(text) => this.setState({
                availability: { ...availability, date: text }
              })}
              placeholder="YYYY-MM-DD"
              style={styles.input}
            />

            <TextInput
              label="Start Time *"
              value={availability.startTime}
              onChangeText={(text) => this.setState({
                availability: { ...availability, startTime: text }
              })}
              placeholder="09:00"
              style={styles.input}
            />

            <TextInput
              label="End Time *"
              value={availability.endTime}
              onChangeText={(text) => this.setState({
                availability: { ...availability, endTime: text }
              })}
              placeholder="17:00"
              style={styles.input}
            />

            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>Available</Text>
              <Switch
                value={availability.isAvailable}
                onValueChange={(value) => this.setState({
                  availability: { ...availability, isAvailable: value }
                })}
              />
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <Button
              onPress={() => this.setState({ showSetAvailabilityModal: false })}
              style={styles.cancelButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={this.handleSaveAvailability}
              style={styles.saveButton}
            >
              Save
            </Button>
          </View>
        </Modal>
      </Portal>
    );
  }

  render() {
    const { loading } = this.state;

    return (
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Title style={styles.headerTitle}>Schedule</Title>
        </View>

        <ScrollView style={styles.scrollContainer}>
          {/* Calendar */}
          {this.renderCalendar()}

          {/* Day Schedule */}
          {this.renderDaySchedule()}

          {/* Upcoming Appointments */}
          {this.renderUpcomingAppointments()}
        </ScrollView>

        {/* Add Appointment FAB */}
        <FAB
          icon="plus"
          onPress={this.handleAddAppointment}
          style={styles.fab}
        />

        {/* Modals */}
        {this.renderAddAppointmentModal()}
        {this.renderSetAvailabilityModal()}

        {/* Loading Overlay */}
        {loading && (
          <View style={styles.loadingOverlay}>
            <Text>Loading schedule...</Text>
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
    fontSize: 24,
    fontWeight: 'bold',
  },
  scrollContainer: {
    flex: 1,
    padding: 16,
  },
  calendarCard: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 16,
  },
  scheduleCard: {
    marginBottom: 16,
  },
  scheduleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  scheduleActions: {
    flexDirection: 'row',
  },
  actionButton: {
    marginLeft: 8,
  },
  availabilityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    marginBottom: 16,
  },
  availabilityText: {
    fontSize: 14,
    marginLeft: 8,
    color: '#333',
  },
  appointmentsList: {
    minHeight: 200,
  },
  emptyDay: {
    alignItems: 'center',
    padding: 32,
  },
  emptyDayText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
  appointmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    marginBottom: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  appointmentTime: {
    width: 60,
    alignItems: 'center',
  },
  timeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2196F3',
  },
  appointmentDetails: {
    flex: 1,
    marginLeft: 16,
  },
  patientName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  appointmentType: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  appointmentNotes: {
    fontSize: 14,
    color: '#333',
  },
  appointmentActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  upcomingCard: {
    marginBottom: 16,
  },
  upcomingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  upcomingInfo: {
    flex: 1,
  },
  upcomingPatient: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  upcomingDetails: {
    fontSize: 14,
    color: '#666',
  },
  upcomingChip: {
    backgroundColor: '#E8F5E8',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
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
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    marginBottom: 12,
  },
  switchLabel: {
    fontSize: 16,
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

export default ScheduleScreen;