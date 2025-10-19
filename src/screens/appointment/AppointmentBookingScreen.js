/**
 * Appointment Booking Screen - Multi-step appointment booking process
 */
import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, FlatList } from 'react-native';
import { 
  ResponsiveContainer, 
  ResponsiveText, 
  ResponsiveButton,
  ResponsiveGrid 
} from '../../shared/components/ResponsiveComponents';
import { TVNavigationWrapper, TVFocusable } from '../../shared/components/TVNavigationComponents';
import BaseView from '../../views/BaseView';
import AppointmentController from '../../controllers/appointment/AppointmentController';
import PlatformUtils from '../../shared/utils/PlatformUtils';
import CrossPlatformFixes from '../../shared/utils/CrossPlatformFixes';
import { 
  TextInput, 
  Button, 
  Card, 
  Title, 
  Paragraph,
  Chip,
  Avatar,
  Searchbar,
  RadioButton,
  Divider,
  List,
  FAB
} from 'react-native-paper';

export class AppointmentBookingScreen extends BaseView {
  constructor(props) {
    super(props);
    this.state = {
      ...this.state,
      step: 1,
      totalSteps: 5,
      searchQuery: '',
      selectedFilters: {
        specialty: '',
        location: '',
        insurance: '',
        date: '',
      },
      providers: [],
      appointmentTypes: [],
      availableSlots: [],
      selectedProvider: null,
      selectedAppointmentType: null,
      selectedDate: null,
      selectedTimeSlot: null,
      appointmentDetails: {
        reasonForVisit: '',
        symptoms: '',
        isTelehealth: false,
        reminderPreferences: {
          email: true,
          sms: true,
          push: true,
        },
      },
    };
  }

  setupController() {
    this.controller = new AppointmentController(this);
    
    // Listen for controller events
    this.controller.on('providersUpdated', this.handleProvidersUpdated);
    this.controller.on('appointmentTypesUpdated', this.handleAppointmentTypesUpdated);
    this.controller.on('availabilityUpdated', this.handleAvailabilityUpdated);
    this.controller.on('appointmentBooked', this.handleAppointmentBooked);
  }

  componentDidMount() {
    super.componentDidMount();
    // Load initial data
    this.searchProviders();
  }

  handleProvidersUpdated = (providers) => {
    this.setState({ providers });
  };

  handleAppointmentTypesUpdated = (appointmentTypes) => {
    this.setState({ appointmentTypes });
  };

  handleAvailabilityUpdated = (availableSlots) => {
    this.setState({ availableSlots });
  };

  handleAppointmentBooked = (appointment) => {
    this.props.navigation.navigate('AppointmentConfirmation', { appointment });
  };

  searchProviders = async () => {
    await this.controller.searchProviders(this.state.selectedFilters);
  };

  handleProviderSelect = (provider) => {
    this.setState({ selectedProvider: provider });
    this.controller.selectProvider(provider);
    this.nextStep();
  };

  handleAppointmentTypeSelect = (appointmentType) => {
    this.setState({ selectedAppointmentType: appointmentType });
    this.controller.selectAppointmentType(appointmentType);
    this.nextStep();
  };

  handleDateSelect = (date) => {
    this.setState({ selectedDate: date });
    this.controller.selectDate(date);
    // Auto-advance to time selection
    setTimeout(() => {
      if (this.state.availableSlots.length > 0) {
        this.nextStep();
      }
    }, 500);
  };

  handleTimeSlotSelect = (timeSlot) => {
    this.setState({ selectedTimeSlot: timeSlot });
    this.controller.selectTimeSlot(timeSlot);
    this.nextStep();
  };

  handleBookAppointment = async () => {
    const appointmentData = {
      ...this.state.appointmentDetails,
      providerId: this.state.selectedProvider?.id,
      appointmentTypeId: this.state.selectedAppointmentType?.id,
      appointmentDate: this.state.selectedDate,
      startTime: this.state.selectedTimeSlot?.startTime,
      endTime: this.state.selectedTimeSlot?.endTime,
    };

    await this.controller.bookAppointment(appointmentData);
  };

  nextStep = () => {
    if (this.state.step < this.state.totalSteps) {
      this.setState(prevState => ({ step: prevState.step + 1 }));
    }
  };

  prevStep = () => {
    if (this.state.step > 1) {
      this.setState(prevState => ({ step: prevState.step - 1 }));
    }
  };

  renderStepIndicator() {
    const { step, totalSteps } = this.state;
    const steps = ['Provider', 'Type', 'Date', 'Time', 'Details'];
    
    return (
      <View style={styles.stepIndicator}>
        {steps.map((stepName, index) => (
          <View key={index} style={styles.stepItem}>
            <View
              style={[
                styles.stepDot,
                index + 1 <= step && styles.stepDotActive,
              ]}
            >
              <ResponsiveText style={[
                styles.stepNumber,
                index + 1 <= step && styles.stepNumberActive,
              ]}>
                {index + 1}
              </ResponsiveText>
            </View>
            <ResponsiveText style={styles.stepLabel}>{stepName}</ResponsiveText>
          </View>
        ))}
      </View>
    );
  }

  renderProviderSelection() {
    const { providers, searchQuery } = this.state;
    
    return (
      <Card style={styles.card}>
        <Card.Content>
          <Title>Select a Provider</Title>
          <Paragraph>Find and select your healthcare provider</Paragraph>
          
          <Searchbar
            placeholder="Search providers..."
            onChangeText={(query) => this.setState({ searchQuery: query })}
            value={searchQuery}
            style={styles.searchBar}
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
            <Chip
              selected={this.state.selectedFilters.specialty === 'cardiology'}
              onPress={() => this.setState(prev => ({
                selectedFilters: { ...prev.selectedFilters, specialty: 'cardiology' }
              }))}
              style={styles.filterChip}
            >
              Cardiology
            </Chip>
            <Chip
              selected={this.state.selectedFilters.specialty === 'dermatology'}
              onPress={() => this.setState(prev => ({
                selectedFilters: { ...prev.selectedFilters, specialty: 'dermatology' }
              }))}
              style={styles.filterChip}
            >
              Dermatology
            </Chip>
            <Chip
              selected={this.state.selectedFilters.specialty === 'family'}
              onPress={() => this.setState(prev => ({
                selectedFilters: { ...prev.selectedFilters, specialty: 'family' }
              }))}
              style={styles.filterChip}
            >
              Family Medicine
            </Chip>
          </ScrollView>

          <ResponsiveGrid columns={{ mobile: 1, tablet: 2, tv: 2 }}>
            {providers.map((provider) => (
              <TVFocusable
                key={provider.id}
                onPress={() => this.handleProviderSelect(provider)}
                style={styles.providerCard}
              >
                <Card style={styles.providerCardInner}>
                  <Card.Content>
                    <View style={styles.providerHeader}>
                      <Avatar.Image
                        size={50}
                        source={{ uri: provider.photo || 'https://via.placeholder.com/50' }}
                      />
                      <View style={styles.providerInfo}>
                        <ResponsiveText variant="subtitle" style={styles.providerName}>
                          {provider.title} {provider.name}
                        </ResponsiveText>
                        <ResponsiveText variant="caption" style={styles.providerSpecialty}>
                          {provider.specialty}
                        </ResponsiveText>
                        <View style={styles.ratingContainer}>
                          <ResponsiveText variant="caption">★ {provider.rating}</ResponsiveText>
                        </View>
                      </View>
                    </View>
                    <Paragraph>{provider.bio}</Paragraph>
                  </Card.Content>
                </Card>
              </TVFocusable>
            ))}
          </ResponsiveGrid>
        </Card.Content>
      </Card>
    );
  }

  renderAppointmentTypeSelection() {
    const { appointmentTypes } = this.state;
    
    return (
      <Card style={styles.card}>
        <Card.Content>
          <Title>Appointment Type</Title>
          <Paragraph>Select the type of appointment you need</Paragraph>
          
          {appointmentTypes.map((type) => (
            <TVFocusable
              key={type.id}
              onPress={() => this.handleAppointmentTypeSelect(type)}
              style={styles.appointmentTypeCard}
            >
              <List.Item
                title={type.name}
                description={`${type.duration} minutes • $${type.price}`}
                left={props => <List.Icon {...props} icon="calendar" />}
                right={props => <List.Icon {...props} icon="chevron-right" />}
                style={styles.listItem}
              />
            </TVFocusable>
          ))}
        </Card.Content>
      </Card>
    );
  }

  renderDateSelection() {
    // This would integrate with a calendar component
    const availableDates = [
      '2024-10-18',
      '2024-10-19',
      '2024-10-20',
      '2024-10-21',
      '2024-10-22',
    ];
    
    return (
      <Card style={styles.card}>
        <Card.Content>
          <Title>Select Date</Title>
          <Paragraph>Choose your preferred appointment date</Paragraph>
          
          <ResponsiveGrid columns={{ mobile: 2, tablet: 3, tv: 5 }}>
            {availableDates.map((date) => (
              <TVFocusable
                key={date}
                onPress={() => this.handleDateSelect(date)}
                style={styles.dateCard}
              >
                <Card style={[
                  styles.dateCardInner,
                  this.state.selectedDate === date && styles.selectedCard
                ]}>
                  <Card.Content style={styles.dateCardContent}>
                    <ResponsiveText variant="subtitle">
                      {new Date(date).toLocaleDateString('en-US', { weekday: 'short' })}
                    </ResponsiveText>
                    <ResponsiveText variant="title">
                      {new Date(date).getDate()}
                    </ResponsiveText>
                  </Card.Content>
                </Card>
              </TVFocusable>
            ))}
          </ResponsiveGrid>
        </Card.Content>
      </Card>
    );
  }

  renderTimeSlotSelection() {
    const { availableSlots } = this.state;
    
    return (
      <Card style={styles.card}>
        <Card.Content>
          <Title>Select Time</Title>
          <Paragraph>Choose your preferred appointment time</Paragraph>
          
          <ResponsiveGrid columns={{ mobile: 2, tablet: 3, tv: 4 }}>
            {availableSlots.map((slot) => (
              <TVFocusable
                key={slot.startTime}
                onPress={() => this.handleTimeSlotSelect(slot)}
                style={styles.timeSlotCard}
              >
                <Card style={[
                  styles.timeSlotCardInner,
                  this.state.selectedTimeSlot?.startTime === slot.startTime && styles.selectedCard
                ]}>
                  <Card.Content style={styles.timeSlotContent}>
                    <ResponsiveText variant="subtitle">
                      {slot.startTime}
                    </ResponsiveText>
                  </Card.Content>
                </Card>
              </TVFocusable>
            ))}
          </ResponsiveGrid>
        </Card.Content>
      </Card>
    );
  }

  renderAppointmentDetails() {
    const { appointmentDetails } = this.state;
    const textInputProps = CrossPlatformFixes.getTextInputProps();
    
    return (
      <Card style={styles.card}>
        <Card.Content>
          <Title>Appointment Details</Title>
          <Paragraph>Provide additional information for your visit</Paragraph>
          
          <TextInput
            label="Reason for Visit *"
            value={appointmentDetails.reasonForVisit}
            onChangeText={(text) => this.setState(prev => ({
              appointmentDetails: { ...prev.appointmentDetails, reasonForVisit: text }
            }))}
            multiline
            numberOfLines={3}
            style={styles.input}
            {...textInputProps}
          />

          <TextInput
            label="Symptoms (Optional)"
            value={appointmentDetails.symptoms}
            onChangeText={(text) => this.setState(prev => ({
              appointmentDetails: { ...prev.appointmentDetails, symptoms: text }
            }))}
            multiline
            numberOfLines={3}
            style={styles.input}
            {...textInputProps}
          />

          <Divider style={styles.divider} />

          <ResponsiveText style={styles.sectionTitle}>Appointment Type</ResponsiveText>
          <RadioButton.Group
            onValueChange={(value) => this.setState(prev => ({
              appointmentDetails: { ...prev.appointmentDetails, isTelehealth: value === 'telehealth' }
            }))}
            value={appointmentDetails.isTelehealth ? 'telehealth' : 'in-person'}
          >
            <RadioButton.Item label="In-Person Visit" value="in-person" />
            <RadioButton.Item label="Telehealth Visit" value="telehealth" />
          </RadioButton.Group>

          <Divider style={styles.divider} />

          <ResponsiveText style={styles.sectionTitle}>Reminder Preferences</ResponsiveText>
          <View style={styles.reminderContainer}>
            <Chip
              selected={appointmentDetails.reminderPreferences.email}
              onPress={() => this.setState(prev => ({
                appointmentDetails: {
                  ...prev.appointmentDetails,
                  reminderPreferences: {
                    ...prev.appointmentDetails.reminderPreferences,
                    email: !prev.appointmentDetails.reminderPreferences.email
                  }
                }
              }))}
              style={styles.reminderChip}
            >
              Email
            </Chip>
            <Chip
              selected={appointmentDetails.reminderPreferences.sms}
              onPress={() => this.setState(prev => ({
                appointmentDetails: {
                  ...prev.appointmentDetails,
                  reminderPreferences: {
                    ...prev.appointmentDetails.reminderPreferences,
                    sms: !prev.appointmentDetails.reminderPreferences.sms
                  }
                }
              }))}
              style={styles.reminderChip}
            >
              SMS
            </Chip>
            <Chip
              selected={appointmentDetails.reminderPreferences.push}
              onPress={() => this.setState(prev => ({
                appointmentDetails: {
                  ...prev.appointmentDetails,
                  reminderPreferences: {
                    ...prev.appointmentDetails.reminderPreferences,
                    push: !prev.appointmentDetails.reminderPreferences.push
                  }
                }
              }))}
              style={styles.reminderChip}
            >
              Push Notification
            </Chip>
          </View>
        </Card.Content>
      </Card>
    );
  }

  renderNavigationButtons() {
    const { step, totalSteps } = this.state;
    const buttonProps = CrossPlatformFixes.getTouchableProps();
    
    return (
      <View style={styles.navigationContainer}>
        {step > 1 && (
          <TVFocusable style={buttonProps}>
            <ResponsiveButton
              onPress={this.prevStep}
              variant="secondary"
              style={styles.navButton}
            >
              <ResponsiveText>Previous</ResponsiveText>
            </ResponsiveButton>
          </TVFocusable>
        )}
        
        <TVFocusable style={buttonProps}>
          <ResponsiveButton
            onPress={step === totalSteps ? this.handleBookAppointment : this.nextStep}
            variant="primary"
            disabled={this.state.isLoading || !this.canProceedToNextStep()}
            style={styles.navButton}
          >
            <ResponsiveText style={{ color: 'white' }}>
              {step === totalSteps ? 'Book Appointment' : 'Next'}
            </ResponsiveText>
          </ResponsiveButton>
        </TVFocusable>
      </View>
    );
  }

  canProceedToNextStep() {
    const { step, selectedProvider, selectedAppointmentType, selectedDate, selectedTimeSlot, appointmentDetails } = this.state;
    
    switch (step) {
      case 1: return !!selectedProvider;
      case 2: return !!selectedAppointmentType;
      case 3: return !!selectedDate;
      case 4: return !!selectedTimeSlot;
      case 5: return !!appointmentDetails.reasonForVisit;
      default: return false;
    }
  }

  render() {
    const { step } = this.state;
    const scrollProps = CrossPlatformFixes.getScrollViewProps();
    
    if (this.state.isLoading) {
      return this.renderLoading();
    }

    return this.renderWithWrapper(
      <View style={this.getCommonStyles().container}>
        <View style={this.getCommonStyles().header}>
          <ResponsiveText style={this.getCommonStyles().headerTitle}>
            Book Appointment
          </ResponsiveText>
          {this.renderStepIndicator()}
        </View>

        <ScrollView style={styles.content} {...scrollProps}>
          {step === 1 && this.renderProviderSelection()}
          {step === 2 && this.renderAppointmentTypeSelection()}
          {step === 3 && this.renderDateSelection()}
          {step === 4 && this.renderTimeSlotSelection()}
          {step === 5 && this.renderAppointmentDetails()}
        </ScrollView>

        {this.renderNavigationButtons()}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    padding: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  stepItem: {
    alignItems: 'center',
    flex: 1,
  },
  stepDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  stepDotActive: {
    backgroundColor: '#667eea',
  },
  stepNumber: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  stepNumberActive: {
    color: '#fff',
  },
  stepLabel: {
    fontSize: 12,
    textAlign: 'center',
    color: '#666',
  },
  searchBar: {
    marginBottom: 16,
  },
  filterContainer: {
    marginBottom: 16,
  },
  filterChip: {
    marginRight: 8,
  },
  providerCard: {
    marginBottom: 12,
  },
  providerCardInner: {
    elevation: 1,
  },
  providerHeader: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  providerInfo: {
    marginLeft: 12,
    flex: 1,
  },
  providerName: {
    fontWeight: '600',
  },
  providerSpecialty: {
    color: '#666',
    marginTop: 2,
  },
  ratingContainer: {
    marginTop: 4,
  },
  appointmentTypeCard: {
    marginBottom: 8,
  },
  listItem: {
    backgroundColor: '#f8f9fa',
    marginBottom: 4,
    borderRadius: 8,
  },
  dateCard: {
    marginBottom: 8,
  },
  dateCardInner: {
    elevation: 1,
  },
  dateCardContent: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  timeSlotCard: {
    marginBottom: 8,
  },
  timeSlotCardInner: {
    elevation: 1,
  },
  timeSlotContent: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  selectedCard: {
    backgroundColor: '#e8f2ff',
    borderWidth: 2,
    borderColor: '#667eea',
  },
  input: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 8,
  },
  divider: {
    marginVertical: 16,
  },
  reminderContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  reminderChip: {
    marginRight: 8,
    marginBottom: 8,
  },
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  navButton: {
    flex: 1,
    marginHorizontal: 8,
  },
});

export default AppointmentBookingScreen;