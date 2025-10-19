/**
 * AppointmentBookingScreen.test.js
 * Comprehensive test suite for appointment booking and scheduling
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import AppointmentBookingScreen from '../scheduling/AppointmentBookingScreen';
import CoreLibrary from '../../../core/registry';

// Mock dependencies
jest.mock('../../../core/registry');
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
}));

// Mock Alert
const mockAlert = jest.spyOn(Alert, 'alert');

// Mock DateTimePicker
jest.mock('@react-native-community/datetimepicker', () => 'DateTimePicker');

// Mock expo-calendar
jest.mock('expo-calendar', () => ({
  requestCalendarPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
  createEventAsync: jest.fn(),
  getCalendarsAsync: jest.fn(),
}));

// Mock expo-notifications
jest.mock('expo-notifications', () => ({
  requestPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
  scheduleNotificationAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
}));

describe('AppointmentBookingScreen', () => {
  const mockPatient = {
    id: 'pat-1',
    firstName: 'John',
    lastName: 'Doe',
    dateOfBirth: '1985-03-15',
    phone: '(555) 123-4567',
    email: 'john.doe@email.com',
  };

  const mockProviders = [
    {
      id: 'prov-1',
      name: 'Dr. Sarah Johnson',
      specialty: 'Family Medicine',
      location: 'Main Clinic',
      availability: [
        { date: '2024-01-20', slots: ['09:00', '10:00', '14:00', '15:00'] },
        { date: '2024-01-21', slots: ['08:30', '11:00', '13:30', '16:00'] },
      ],
    },
    {
      id: 'prov-2',
      name: 'Dr. Michael Chen',
      specialty: 'Cardiology',
      location: 'Heart Center',
      availability: [
        { date: '2024-01-20', slots: ['10:30', '12:00', '15:30'] },
        { date: '2024-01-22', slots: ['09:30', '14:00', '16:30'] },
      ],
    },
  ];

  const mockAppointmentTypes = [
    {
      id: 'type-1',
      name: 'Annual Physical',
      duration: 30,
      description: 'Comprehensive annual health examination',
      preparation: 'Fasting required for 8 hours prior',
    },
    {
      id: 'type-2',
      name: 'Follow-up Visit',
      duration: 15,
      description: 'Routine follow-up appointment',
      preparation: 'Bring list of current medications',
    },
    {
      id: 'type-3',
      name: 'Consultation',
      duration: 45,
      description: 'Initial consultation for new patients',
      preparation: 'Complete patient intake form prior to visit',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.scheduling = {
      getProviders: jest.fn().mockResolvedValue(mockProviders),
      getProviderAvailability: jest.fn(),
      getAppointmentTypes: jest.fn().mockResolvedValue(mockAppointmentTypes),
      bookAppointment: jest.fn(),
      checkConflicts: jest.fn().mockResolvedValue({ hasConflicts: false }),
      getPatientAppointments: jest.fn().mockResolvedValue([]),
      cancelAppointment: jest.fn(),
      rescheduleAppointment: jest.fn(),
    };
  });

  describe('Initial Render and Provider Selection', () => {
    it('renders appointment booking interface', () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      expect(screen.getByText('Book Appointment')).toBeTruthy();
      expect(screen.getByText('Select Provider')).toBeTruthy();
      expect(screen.getByText('Choose Appointment Type')).toBeTruthy();
      expect(screen.getByText('Select Date & Time')).toBeTruthy();
    });

    it('loads providers and appointment types on mount', () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      expect(CoreLibrary.scheduling.getProviders).toHaveBeenCalled();
      expect(CoreLibrary.scheduling.getAppointmentTypes).toHaveBeenCalled();
    });

    it('displays loading state initially', () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      expect(screen.getByText('Loading providers...')).toBeTruthy();
    });

    it('displays provider list', async () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        expect(screen.getByText('Dr. Sarah Johnson')).toBeTruthy();
        expect(screen.getByText('Family Medicine')).toBeTruthy();
        expect(screen.getByText('Dr. Michael Chen')).toBeTruthy();
        expect(screen.getByText('Cardiology')).toBeTruthy();
      });
    });

    it('shows provider details on selection', async () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
      });

      expect(screen.getByText('Main Clinic')).toBeTruthy();
      expect(screen.getByText('Available times for Jan 20, 2024')).toBeTruthy();
    });
  });

  describe('Appointment Type Selection', () => {
    it('displays appointment types', async () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        expect(screen.getByText('Annual Physical')).toBeTruthy();
        expect(screen.getByText('Follow-up Visit')).toBeTruthy();
        expect(screen.getByText('Consultation')).toBeTruthy();
      });
    });

    it('shows appointment type details', async () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
      });

      expect(screen.getByText('30 minutes')).toBeTruthy();
      expect(screen.getByText('Comprehensive annual health examination')).toBeTruthy();
      expect(screen.getByText('Fasting required for 8 hours prior')).toBeTruthy();
    });

    it('validates appointment type selection', async () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Next: Select Date'));
      });

      expect(screen.getByText('Please select an appointment type')).toBeTruthy();
    });
  });

  describe('Date and Time Selection', () => {
    it('shows provider availability calendar', async () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Annual Physical'));
      });

      expect(screen.getByText('Available Dates')).toBeTruthy();
      expect(screen.getByText('Jan 20, 2024')).toBeTruthy();
      expect(screen.getByText('Jan 21, 2024')).toBeTruthy();
    });

    it('displays available time slots', async () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Jan 20, 2024'));
      });

      expect(screen.getByText('9:00 AM')).toBeTruthy();
      expect(screen.getByText('10:00 AM')).toBeTruthy();
      expect(screen.getByText('2:00 PM')).toBeTruthy();
      expect(screen.getByText('3:00 PM')).toBeTruthy();
    });

    it('selects date and time slot', async () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Jan 20, 2024'));
        fireEvent.press(screen.getByText('10:00 AM'));
      });

      expect(screen.getByText('Selected: Jan 20, 2024 at 10:00 AM')).toBeTruthy();
    });

    it('validates date/time selection', async () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Next: Confirm Booking'));
      });

      expect(screen.getByText('Please select a date and time')).toBeTruthy();
    });

    it('prevents booking past dates', async () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);

      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        // Past dates should not be selectable
        expect(screen.queryByText(pastDate.toLocaleDateString())).toBeNull();
      });
    });
  });

  describe('Appointment Booking', () => {
    it('books appointment successfully', async () => {
      CoreLibrary.scheduling.bookAppointment.mockResolvedValue({
        success: true,
        appointment: {
          id: 'appt-1',
          date: '2024-01-20',
          time: '10:00',
          provider: 'Dr. Sarah Johnson',
          type: 'Annual Physical',
          status: 'confirmed',
        },
      });

      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Jan 20, 2024'));
        fireEvent.press(screen.getByText('10:00 AM'));
        fireEvent.press(screen.getByText('Book Appointment'));
      });

      await waitFor(() => {
        expect(CoreLibrary.scheduling.bookAppointment).toHaveBeenCalledWith(
          expect.objectContaining({
            patientId: 'pat-1',
            providerId: 'prov-1',
            appointmentTypeId: 'type-1',
            date: '2024-01-20',
            time: '10:00',
          })
        );
        expect(screen.getByText('Appointment booked successfully!')).toBeTruthy();
      });
    });

    it('checks for scheduling conflicts', async () => {
      CoreLibrary.scheduling.checkConflicts.mockResolvedValue({
        hasConflicts: true,
        conflicts: ['Patient has another appointment at 11:00 AM'],
      });

      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Jan 20, 2024'));
        fireEvent.press(screen.getByText('10:00 AM'));
        fireEvent.press(screen.getByText('Book Appointment'));
      });

      await waitFor(() => {
        expect(screen.getByText('Scheduling Conflict')).toBeTruthy();
        expect(screen.getByText('Patient has another appointment at 11:00 AM')).toBeTruthy();
      });
    });

    it('handles booking failures', async () => {
      CoreLibrary.scheduling.bookAppointment.mockRejectedValue(
        new Error('Booking failed')
      );

      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Jan 20, 2024'));
        fireEvent.press(screen.getByText('10:00 AM'));
        fireEvent.press(screen.getByText('Book Appointment'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to book appointment')).toBeTruthy();
      });
    });
  });

  describe('Booking Confirmation and Details', () => {
    it('shows booking confirmation details', async () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Jan 20, 2024'));
        fireEvent.press(screen.getByText('10:00 AM'));
      });

      expect(screen.getByText('Appointment Details')).toBeTruthy();
      expect(screen.getByText('Patient: John Doe')).toBeTruthy();
      expect(screen.getByText('Provider: Dr. Sarah Johnson')).toBeTruthy();
      expect(screen.getByText('Type: Annual Physical')).toBeTruthy();
      expect(screen.getByText('Duration: 30 minutes')).toBeTruthy();
    });

    it('shows preparation instructions', async () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Jan 20, 2024'));
        fireEvent.press(screen.getByText('10:00 AM'));
      });

      expect(screen.getByText('Preparation Instructions')).toBeTruthy();
      expect(screen.getByText('Fasting required for 8 hours prior')).toBeTruthy();
    });

    it('allows adding notes to appointment', async () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Jan 20, 2024'));
        fireEvent.press(screen.getByText('10:00 AM'));
      });

      const notesInput = screen.getByPlaceholderText('Add any special notes or requests...');
      fireEvent.changeText(notesInput, 'Patient prefers morning appointments');

      fireEvent.press(screen.getByText('Book Appointment'));

      await waitFor(() => {
        expect(CoreLibrary.scheduling.bookAppointment).toHaveBeenCalledWith(
          expect.objectContaining({
            notes: 'Patient prefers morning appointments',
          })
        );
      });
    });
  });

  describe('Calendar Integration', () => {
    it('adds appointment to device calendar', async () => {
      const { createEventAsync } = require('expo-calendar');

      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Jan 20, 2024'));
        fireEvent.press(screen.getByText('10:00 AM'));
        fireEvent.press(screen.getByText('Add to Calendar'));
      });

      await waitFor(() => {
        expect(createEventAsync).toHaveBeenCalled();
      });
    });

    it('handles calendar permission denial', async () => {
      const { requestCalendarPermissionsAsync } = require('expo-calendar');
      requestCalendarPermissionsAsync.mockResolvedValue({ granted: false });

      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Jan 20, 2024'));
        fireEvent.press(screen.getByText('10:00 AM'));
        fireEvent.press(screen.getByText('Add to Calendar'));
      });

      expect(screen.getByText('Calendar access is required to add appointments')).toBeTruthy();
    });
  });

  describe('Notifications', () => {
    it('schedules appointment reminders', async () => {
      const { scheduleNotificationAsync } = require('expo-notifications');

      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Jan 20, 2024'));
        fireEvent.press(screen.getByText('10:00 AM'));
        fireEvent.press(screen.getByText('Book Appointment'));
      });

      await waitFor(() => {
        expect(scheduleNotificationAsync).toHaveBeenCalled();
      });
    });

    it('allows customizing reminder settings', async () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Jan 20, 2024'));
        fireEvent.press(screen.getByText('10:00 AM'));
        fireEvent.press(screen.getByText('Reminder Settings'));
      });

      expect(screen.getByText('Appointment Reminders')).toBeTruthy();
      expect(screen.getByText('24 hours before')).toBeTruthy();
      expect(screen.getByText('1 hour before')).toBeTruthy();
      expect(screen.getByText('15 minutes before')).toBeTruthy();
    });
  });

  describe('Recurring Appointments', () => {
    it('allows booking recurring appointments', async () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Follow-up Visit'));
        fireEvent.press(screen.getByText('Jan 20, 2024'));
        fireEvent.press(screen.getByText('10:00 AM'));
        fireEvent.press(screen.getByText('Make Recurring'));
      });

      expect(screen.getByText('Recurring Appointment')).toBeTruthy();
      expect(screen.getByText('Repeat every:')).toBeTruthy();
      expect(screen.getByText('Weekly')).toBeTruthy();
      expect(screen.getByText('Monthly')).toBeTruthy();
    });

    it('sets recurring appointment frequency', async () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Follow-up Visit'));
        fireEvent.press(screen.getByText('Jan 20, 2024'));
        fireEvent.press(screen.getByText('10:00 AM'));
        fireEvent.press(screen.getByText('Make Recurring'));
        fireEvent.press(screen.getByText('Weekly'));
        fireEvent.press(screen.getByText('For 4 weeks'));
        fireEvent.press(screen.getByText('Book Appointment'));
      });

      await waitFor(() => {
        expect(CoreLibrary.scheduling.bookAppointment).toHaveBeenCalledWith(
          expect.objectContaining({
            recurring: {
              frequency: 'weekly',
              count: 4,
            },
          })
        );
      });
    });
  });

  describe('Patient History Integration', () => {
    it('shows patient appointment history', async () => {
      const patientAppointments = [
        {
          id: 'appt-1',
          date: '2024-01-10',
          provider: 'Dr. Sarah Johnson',
          type: 'Follow-up Visit',
          status: 'completed',
        },
        {
          id: 'appt-2',
          date: '2024-01-15',
          provider: 'Dr. Michael Chen',
          type: 'Consultation',
          status: 'completed',
        },
      ];

      CoreLibrary.scheduling.getPatientAppointments.mockResolvedValue(patientAppointments);

      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Appointment History'));
      });

      expect(screen.getByText('Jan 10, 2024 - Follow-up Visit')).toBeTruthy();
      expect(screen.getByText('Jan 15, 2024 - Consultation')).toBeTruthy();
    });

    it('prevents double booking', async () => {
      const existingAppointment = {
        id: 'appt-1',
        date: '2024-01-20',
        time: '10:00',
        provider: 'Dr. Sarah Johnson',
        status: 'confirmed',
      };

      CoreLibrary.scheduling.getPatientAppointments.mockResolvedValue([existingAppointment]);

      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Jan 20, 2024'));
      });

      // 10:00 AM slot should be unavailable
      expect(screen.queryByText('10:00 AM')).toBeNull();
      expect(screen.getByText('10:00 AM (Booked)')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles provider loading failures', async () => {
      CoreLibrary.scheduling.getProviders.mockRejectedValue(
        new Error('Failed to load providers')
      );

      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load providers')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });

    it('handles availability loading failures', async () => {
      CoreLibrary.scheduling.getProviderAvailability.mockRejectedValue(
        new Error('Failed to load availability')
      );

      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to load availability')).toBeTruthy();
      });
    });

    it('handles booking validation errors', async () => {
      CoreLibrary.scheduling.bookAppointment.mockRejectedValue({
        validationErrors: {
          time: 'Appointment time is in the past',
          provider: 'Provider not available at this time',
        },
      });

      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Jan 20, 2024'));
        fireEvent.press(screen.getByText('10:00 AM'));
        fireEvent.press(screen.getByText('Book Appointment'));
      });

      await waitFor(() => {
        expect(screen.getByText('Appointment time is in the past')).toBeTruthy();
        expect(screen.getByText('Provider not available at this time')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs appointment booking activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Jan 20, 2024'));
        fireEvent.press(screen.getByText('10:00 AM'));
        fireEvent.press(screen.getByText('Book Appointment'));
      });

      await waitFor(() => {
        expect(CoreLibrary.audit).toHaveBeenCalledWith({
          action: 'appointment_booked',
          userId: expect.any(String),
          timestamp: expect.any(Date),
          patientId: 'pat-1',
          providerId: 'prov-1',
          appointmentType: 'Annual Physical',
          date: '2024-01-20',
          time: '10:00',
        });
      });
    });

    it('encrypts appointment data', async () => {
      CoreLibrary.encryption = {
        encryptAppointmentData: jest.fn().mockReturnValue('encrypted-data'),
      };

      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Jan 20, 2024'));
        fireEvent.press(screen.getByText('10:00 AM'));
        fireEvent.press(screen.getByText('Book Appointment'));
      });

      await waitFor(() => {
        expect(CoreLibrary.encryption.encryptAppointmentData).toHaveBeenCalled();
      });
    });

    it('shows privacy notice for appointment data', () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      expect(screen.getByText('Appointment information is protected under HIPAA')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible provider selection', async () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        const providerButton = screen.getByText('Dr. Sarah Johnson');
        expect(providerButton.props.accessible).toBe(true);
        expect(providerButton.props.accessibilityLabel).toBe(
          'Select Dr. Sarah Johnson, Family Medicine at Main Clinic'
        );
      });
    });

    it('announces time slot selection', async () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Jan 20, 2024'));
        fireEvent.press(screen.getByText('10:00 AM'));
      });

      expect(screen.getByTestId('time-selection-announcer')).toHaveProp('accessible', true);
    });

    it('supports keyboard navigation', async () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        const firstProvider = screen.getByText('Dr. Sarah Johnson');
        firstProvider.focus();

        expect(firstProvider).toHaveFocus();
      });
    });
  });

  describe('Performance', () => {
    it('caches provider availability', async () => {
      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        // First availability load
        expect(CoreLibrary.scheduling.getProviderAvailability).toHaveBeenCalledTimes(1);
      });

      // Switch to another provider and back
      fireEvent.press(screen.getByText('Dr. Michael Chen'));
      fireEvent.press(screen.getByText('Dr. Sarah Johnson'));

      // Should use cached availability
      expect(CoreLibrary.scheduling.getProviderAvailability).toHaveBeenCalledTimes(1);
    });

    it('lazy loads appointment history', async () => {
      const manyAppointments = Array(100).fill().map((_, i) => ({
        id: `appt-${i}`,
        date: `2024-01-${String(i + 1).padStart(2, '0')}`,
        provider: 'Dr. Smith',
        type: 'Checkup',
        status: 'completed',
      }));

      CoreLibrary.scheduling.getPatientAppointments.mockResolvedValue(manyAppointments);

      render(<AppointmentBookingScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Appointment History'));
      });

      // Initially shows first 20
      expect(screen.getAllByTestId(/appointment-item-/)).toHaveLength(20);
      expect(screen.getByText('Load More')).toBeTruthy();

      fireEvent.press(screen.getByText('Load More'));

      await waitFor(() => {
        expect(screen.getAllByTestId(/appointment-item-/)).toHaveLength(40);
      });
    });
  });
});