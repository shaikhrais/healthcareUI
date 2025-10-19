/**
 * CalendarViewScreen.test.js
 * Comprehensive test suite for calendar view and appointment management
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import CalendarViewScreen from '../scheduling/CalendarViewScreen';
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

// Mock expo-calendar
jest.mock('expo-calendar', () => ({
  requestCalendarPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
  getCalendarsAsync: jest.fn(),
  createEventAsync: jest.fn(),
  updateEventAsync: jest.fn(),
  deleteEventAsync: jest.fn(),
}));

// Mock react-native-calendars
jest.mock('react-native-calendars', () => ({
  Calendar: 'Calendar',
  Agenda: 'Agenda',
  CalendarList: 'CalendarList',
}));

describe('CalendarViewScreen', () => {
  const mockAppointments = [
    {
      id: 'appt-1',
      title: 'Annual Physical',
      start: '2024-01-15T10:00:00Z',
      end: '2024-01-15T10:30:00Z',
      patient: {
        id: 'pat-1',
        name: 'John Doe',
        phone: '(555) 123-4567',
      },
      provider: {
        id: 'prov-1',
        name: 'Dr. Sarah Johnson',
      },
      type: 'physical',
      status: 'confirmed',
      location: 'Room 101',
      notes: 'Bring insurance card',
    },
    {
      id: 'appt-2',
      title: 'Follow-up Visit',
      start: '2024-01-15T14:00:00Z',
      end: '2024-01-15T14:15:00Z',
      patient: {
        id: 'pat-2',
        name: 'Jane Smith',
        phone: '(555) 234-5678',
      },
      provider: {
        id: 'prov-1',
        name: 'Dr. Sarah Johnson',
      },
      type: 'followup',
      status: 'confirmed',
      location: 'Room 102',
    },
    {
      id: 'appt-3',
      title: 'Cardiology Consultation',
      start: '2024-01-16T09:00:00Z',
      end: '2024-01-16T09:45:00Z',
      patient: {
        id: 'pat-3',
        name: 'Bob Johnson',
        phone: '(555) 345-6789',
      },
      provider: {
        id: 'prov-2',
        name: 'Dr. Michael Chen',
      },
      type: 'consultation',
      status: 'pending',
      location: 'Heart Center',
    },
  ];

  const mockProviders = [
    { id: 'prov-1', name: 'Dr. Sarah Johnson', specialty: 'Family Medicine' },
    { id: 'prov-2', name: 'Dr. Michael Chen', specialty: 'Cardiology' },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.scheduling = {
      getAppointments: jest.fn().mockResolvedValue(mockAppointments),
      getProviders: jest.fn().mockResolvedValue(mockProviders),
      updateAppointment: jest.fn(),
      cancelAppointment: jest.fn(),
      rescheduleAppointment: jest.fn(),
      getAppointmentDetails: jest.fn(),
    };
  });

  describe('Initial Render and Calendar Display', () => {
    it('renders calendar view interface', () => {
      render(<CalendarViewScreen />);

      expect(screen.getByText('Appointment Calendar')).toBeTruthy();
      expect(screen.getByText('Month')).toBeTruthy();
      expect(screen.getByText('Week')).toBeTruthy();
      expect(screen.getByText('Day')).toBeTruthy();
      expect(screen.getByText('Agenda')).toBeTruthy();
    });

    it('loads appointments on mount', () => {
      render(<CalendarViewScreen />);

      expect(CoreLibrary.scheduling.getAppointments).toHaveBeenCalled();
    });

    it('displays loading state initially', () => {
      render(<CalendarViewScreen />);

      expect(screen.getByText('Loading appointments...')).toBeTruthy();
    });

    it('displays calendar with appointments', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        expect(screen.getByText('Annual Physical')).toBeTruthy();
        expect(screen.getByText('Follow-up Visit')).toBeTruthy();
        expect(screen.getByText('Cardiology Consultation')).toBeTruthy();
      });
    });
  });

  describe('View Modes', () => {
    it('switches to month view', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Month'));
      });

      expect(screen.getByTestId('month-view')).toBeTruthy();
      expect(screen.getByText('15')).toBeTruthy(); // Day with appointments
    });

    it('switches to week view', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Week'));
      });

      expect(screen.getByTestId('week-view')).toBeTruthy();
      expect(screen.getByText('Mon')).toBeTruthy();
      expect(screen.getByText('Tue')).toBeTruthy();
    });

    it('switches to day view', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Day'));
      });

      expect(screen.getByTestId('day-view')).toBeTruthy();
      expect(screen.getByText('10:00 AM')).toBeTruthy();
      expect(screen.getByText('2:00 PM')).toBeTruthy();
    });

    it('switches to agenda view', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Agenda'));
      });

      expect(screen.getByTestId('agenda-view')).toBeTruthy();
      expect(screen.getByText('January 15, 2024')).toBeTruthy();
      expect(screen.getByText('January 16, 2024')).toBeTruthy();
    });
  });

  describe('Appointment Display', () => {
    it('shows appointment details in calendar', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Day'));
      });

      expect(screen.getByText('Annual Physical')).toBeTruthy();
      expect(screen.getByText('John Doe')).toBeTruthy();
      expect(screen.getByText('Room 101')).toBeTruthy();
    });

    it('displays appointment status indicators', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        expect(screen.getByText('Confirmed')).toBeTruthy();
        expect(screen.getByText('Pending')).toBeTruthy();
      });
    });

    it('shows appointment duration', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Day'));
      });

      expect(screen.getByText('10:00 - 10:30 AM')).toBeTruthy();
      expect(screen.getByText('2:00 - 2:15 PM')).toBeTruthy();
    });

    it('highlights current time', async () => {
      // Mock current time
      jest.spyOn(Date, 'now').mockReturnValue(new Date('2024-01-15T10:15:00Z').getTime());

      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Day'));
      });

      expect(screen.getByTestId('current-time-indicator')).toBeTruthy();
    });
  });

  describe('Appointment Interaction', () => {
    it('opens appointment details on tap', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
      });

      expect(screen.getByText('Appointment Details')).toBeTruthy();
      expect(screen.getByText('Dr. Sarah Johnson')).toBeTruthy();
      expect(screen.getByText('Bring insurance card')).toBeTruthy();
    });

    it('allows calling patient from appointment details', async () => {
      const mockLinking = jest.spyOn(require('expo-linking'), 'openURL');

      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Call Patient'));
      });

      expect(mockLinking).toHaveBeenCalledWith('tel:(555) 123-4567');
    });

    it('allows sending message to patient', async () => {
      const mockLinking = jest.spyOn(require('expo-linking'), 'openURL');

      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Send Message'));
      });

      expect(mockLinking).toHaveBeenCalledWith('sms:(555) 123-4567');
    });
  });

  describe('Appointment Management', () => {
    it('allows rescheduling appointments', async () => {
      CoreLibrary.scheduling.rescheduleAppointment.mockResolvedValue({ success: true });

      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Reschedule'));
      });

      // Select new date/time
      fireEvent.press(screen.getByText('Jan 16, 2024'));
      fireEvent.press(screen.getByText('11:00 AM'));
      fireEvent.press(screen.getByText('Confirm Reschedule'));

      await waitFor(() => {
        expect(CoreLibrary.scheduling.rescheduleAppointment).toHaveBeenCalledWith(
          'appt-1',
          expect.objectContaining({
            date: '2024-01-16',
            time: '11:00',
          })
        );
      });
    });

    it('allows canceling appointments', async () => {
      CoreLibrary.scheduling.cancelAppointment.mockResolvedValue({ success: true });

      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Cancel Appointment'));
        fireEvent.press(screen.getByText('Confirm Cancellation'));
      });

      await waitFor(() => {
        expect(CoreLibrary.scheduling.cancelAppointment).toHaveBeenCalledWith('appt-1');
        expect(screen.getByText('Appointment cancelled successfully')).toBeTruthy();
      });
    });

    it('allows updating appointment status', async () => {
      CoreLibrary.scheduling.updateAppointment.mockResolvedValue({ success: true });

      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Cardiology Consultation'));
        fireEvent.press(screen.getByText('Mark as Confirmed'));
      });

      await waitFor(() => {
        expect(CoreLibrary.scheduling.updateAppointment).toHaveBeenCalledWith(
          'appt-3',
          expect.objectContaining({ status: 'confirmed' })
        );
      });
    });

    it('allows adding appointment notes', async () => {
      CoreLibrary.scheduling.updateAppointment.mockResolvedValue({ success: true });

      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Add Notes'));
      });

      const notesInput = screen.getByPlaceholderText('Add appointment notes...');
      fireEvent.changeText(notesInput, 'Patient arrived 10 minutes early');

      fireEvent.press(screen.getByText('Save Notes'));

      await waitFor(() => {
        expect(CoreLibrary.scheduling.updateAppointment).toHaveBeenCalledWith(
          'appt-1',
          expect.objectContaining({
            notes: 'Patient arrived 10 minutes early',
          })
        );
      });
    });
  });

  describe('Provider Filtering', () => {
    it('filters appointments by provider', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Filter by Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
      });

      expect(screen.getByText('Annual Physical')).toBeTruthy();
      expect(screen.getByText('Follow-up Visit')).toBeTruthy();
      expect(screen.queryByText('Cardiology Consultation')).toBeNull();
    });

    it('shows all providers option', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Filter by Provider'));
        fireEvent.press(screen.getByText('All Providers'));
      });

      expect(screen.getByText('Annual Physical')).toBeTruthy();
      expect(screen.getByText('Follow-up Visit')).toBeTruthy();
      expect(screen.getByText('Cardiology Consultation')).toBeTruthy();
    });

    it('displays provider workload summary', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Provider Workload'));
      });

      expect(screen.getByText('Dr. Sarah Johnson: 2 appointments')).toBeTruthy();
      expect(screen.getByText('Dr. Michael Chen: 1 appointment')).toBeTruthy();
    });
  });

  describe('Date Navigation', () => {
    it('navigates to previous/next month', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Month'));
        fireEvent.press(screen.getByTestId('prev-month'));
      });

      expect(screen.getByText('December 2023')).toBeTruthy();

      fireEvent.press(screen.getByTestId('next-month'));
      expect(screen.getByText('January 2024')).toBeTruthy();
    });

    it('navigates to previous/next week', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Week'));
        fireEvent.press(screen.getByTestId('prev-week'));
      });

      expect(screen.getByText('Jan 8-14, 2024')).toBeTruthy();

      fireEvent.press(screen.getByTestId('next-week'));
      expect(screen.getByText('Jan 15-21, 2024')).toBeTruthy();
    });

    it('navigates to previous/next day', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Day'));
        fireEvent.press(screen.getByTestId('prev-day'));
      });

      expect(screen.getByText('January 14, 2024')).toBeTruthy();

      fireEvent.press(screen.getByTestId('next-day'));
      expect(screen.getByText('January 15, 2024')).toBeTruthy();
    });

    it('jumps to today', async () => {
      // Mock current date as January 20, 2024
      jest.spyOn(Date, 'now').mockReturnValue(new Date('2024-01-20').getTime());

      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Today'));
      });

      expect(screen.getByText('January 20, 2024')).toBeTruthy();
    });
  });

  describe('Calendar Integration', () => {
    it('syncs appointments with device calendar', async () => {
      const { createEventAsync } = require('expo-calendar');

      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync with Calendar'));
      });

      await waitFor(() => {
        expect(createEventAsync).toHaveBeenCalledTimes(3); // One for each appointment
      });
    });

    it('updates device calendar when appointments change', async () => {
      const { updateEventAsync } = require('expo-calendar');

      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Reschedule'));
        fireEvent.press(screen.getByText('Jan 16, 2024'));
        fireEvent.press(screen.getByText('11:00 AM'));
        fireEvent.press(screen.getByText('Confirm Reschedule'));
      });

      await waitFor(() => {
        expect(updateEventAsync).toHaveBeenCalled();
      });
    });

    it('removes appointments from device calendar when cancelled', async () => {
      const { deleteEventAsync } = require('expo-calendar');

      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Cancel Appointment'));
        fireEvent.press(screen.getByText('Confirm Cancellation'));
      });

      await waitFor(() => {
        expect(deleteEventAsync).toHaveBeenCalled();
      });
    });
  });

  describe('Search and Filtering', () => {
    it('searches appointments by patient name', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText('Search appointments...');
        fireEvent.changeText(searchInput, 'John');
      });

      expect(screen.getByText('Annual Physical')).toBeTruthy();
      expect(screen.getByText('Cardiology Consultation')).toBeTruthy();
      expect(screen.queryByText('Follow-up Visit')).toBeNull();
    });

    it('filters by appointment type', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Filter by Type'));
        fireEvent.press(screen.getByText('Follow-up'));
      });

      expect(screen.getByText('Follow-up Visit')).toBeTruthy();
      expect(screen.queryByText('Annual Physical')).toBeNull();
    });

    it('filters by appointment status', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Filter by Status'));
        fireEvent.press(screen.getByText('Pending'));
      });

      expect(screen.getByText('Cardiology Consultation')).toBeTruthy();
      expect(screen.queryByText('Annual Physical')).toBeNull();
    });

    it('combines multiple filters', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Filter by Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));

        fireEvent.press(screen.getByText('Filter by Status'));
        fireEvent.press(screen.getByText('Confirmed'));
      });

      expect(screen.getByText('Annual Physical')).toBeTruthy();
      expect(screen.getByText('Follow-up Visit')).toBeTruthy();
      expect(screen.queryByText('Cardiology Consultation')).toBeNull();
    });
  });

  describe('Appointment Creation', () => {
    it('allows creating new appointments from calendar', async () => {
      const mockRouter = require('expo-router').useRouter();

      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Day'));
        fireEvent.press(screen.getByTestId('time-slot-11-00'));
        fireEvent.press(screen.getByText('New Appointment'));
      });

      expect(mockRouter.push).toHaveBeenCalledWith('/scheduling/book?date=2024-01-15&time=11:00');
    });

    it('pre-fills appointment details when created from calendar', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Month'));
        fireEvent.press(screen.getByText('15')); // Day with appointments
        fireEvent.press(screen.getByText('New Appointment'));
      });

      expect(screen.getByText('Suggested time: 11:00 AM')).toBeTruthy();
    });
  });

  describe('Conflict Detection', () => {
    it('highlights scheduling conflicts', async () => {
      const conflictingAppointments = [
        ...mockAppointments,
        {
          id: 'appt-4',
          title: 'Overlapping Appointment',
          start: '2024-01-15T10:15:00Z',
          end: '2024-01-15T10:45:00Z',
          patient: { id: 'pat-4', name: 'Alice Brown' },
          provider: { id: 'prov-1', name: 'Dr. Sarah Johnson' },
          status: 'confirmed',
        },
      ];

      CoreLibrary.scheduling.getAppointments.mockResolvedValue(conflictingAppointments);

      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Day'));
      });

      expect(screen.getByText('⚠️ Scheduling Conflict')).toBeTruthy();
      expect(screen.getByTestId('conflict-indicator')).toBeTruthy();
    });

    it('shows conflict details', async () => {
      // Same setup as above
      const conflictingAppointments = [
        ...mockAppointments,
        {
          id: 'appt-4',
          title: 'Overlapping Appointment',
          start: '2024-01-15T10:15:00Z',
          end: '2024-01-15T10:45:00Z',
          patient: { id: 'pat-4', name: 'Alice Brown' },
          provider: { id: 'prov-1', name: 'Dr. Sarah Johnson' },
          status: 'confirmed',
        },
      ];

      CoreLibrary.scheduling.getAppointments.mockResolvedValue(conflictingAppointments);

      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByTestId('conflict-indicator'));
      });

      expect(screen.getByText('Conflicting Appointments')).toBeTruthy();
      expect(screen.getByText('Annual Physical (10:00-10:30)')).toBeTruthy();
      expect(screen.getByText('Overlapping Appointment (10:15-10:45)')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles appointment loading failures', async () => {
      CoreLibrary.scheduling.getAppointments.mockRejectedValue(
        new Error('Failed to load appointments')
      );

      render(<CalendarViewScreen />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load appointments')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });

    it('handles appointment update failures', async () => {
      CoreLibrary.scheduling.updateAppointment.mockRejectedValue(
        new Error('Failed to update appointment')
      );

      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Mark as Completed'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to update appointment')).toBeTruthy();
      });
    });

    it('handles calendar sync failures', async () => {
      const { createEventAsync } = require('expo-calendar');
      createEventAsync.mockRejectedValue(new Error('Calendar sync failed'));

      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync with Calendar'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to sync with calendar')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs calendar access activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'calendar_appointment_access',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        appointmentId: 'appt-1',
        patientId: 'pat-1',
      });
    });

    it('masks sensitive information in calendar view', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        // Patient phone numbers should not be visible in calendar overview
        expect(screen.queryByText('(555) 123-4567')).toBeNull();
        expect(screen.queryByText('(555) 234-5678')).toBeNull();
      });
    });

    it('requires authentication for sensitive operations', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('View Full Details'));
      });

      expect(CoreLibrary.auth.requireReauth).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible calendar navigation', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        const prevButton = screen.getByTestId('prev-month');
        expect(prevButton.props.accessible).toBe(true);
        expect(prevButton.props.accessibilityLabel).toBe('Previous month');
      });
    });

    it('announces appointment details for screen readers', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        const appointmentItem = screen.getByText('Annual Physical');
        expect(appointmentItem.props.accessibilityLabel).toBe(
          'Annual Physical with John Doe at 10:00 AM in Room 101, status confirmed'
        );
      });
    });

    it('supports keyboard navigation through appointments', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        const firstAppointment = screen.getByText('Annual Physical');
        firstAppointment.focus();

        expect(firstAppointment).toHaveFocus();
      });
    });
  });

  describe('Performance', () => {
    it('lazy loads appointment details', async () => {
      const manyAppointments = Array(100).fill().map((_, i) => ({
        ...mockAppointments[0],
        id: `appt-${i}`,
        title: `Appointment ${i}`,
        start: `2024-01-15T${String(i % 24).padStart(2, '0')}:00:00Z`,
      }));

      CoreLibrary.scheduling.getAppointments.mockResolvedValue(manyAppointments);

      render(<CalendarViewScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Day'));
      });

      // Initially shows basic info
      expect(screen.getAllByText(/Appointment \d+/)).toHaveLength(24); // One per hour

      // Details load on demand
      fireEvent.press(screen.getByText('Appointment 5'));
      expect(CoreLibrary.scheduling.getAppointmentDetails).toHaveBeenCalledWith('appt-5');
    });

    it('caches calendar data', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        // First load
        expect(CoreLibrary.scheduling.getAppointments).toHaveBeenCalledTimes(1);
      });

      // Switch views
      fireEvent.press(screen.getByText('Week'));
      fireEvent.press(screen.getByText('Month'));
      fireEvent.press(screen.getByText('Day'));

      // Should use cached data
      expect(CoreLibrary.scheduling.getAppointments).toHaveBeenCalledTimes(1);
    });

    it('debounces search input', async () => {
      render(<CalendarViewScreen />);

      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText('Search appointments...');

        // Rapid typing
        fireEvent.changeText(searchInput, 'J');
        fireEvent.changeText(searchInput, 'Jo');
        fireEvent.changeText(searchInput, 'Joh');
        fireEvent.changeText(searchInput, 'John');
      });

      // Should only trigger search once after debounce
      await waitFor(() => {
        expect(CoreLibrary.scheduling.getAppointments).toHaveBeenCalledTimes(2); // Initial + final search
      });
    });
  });
});