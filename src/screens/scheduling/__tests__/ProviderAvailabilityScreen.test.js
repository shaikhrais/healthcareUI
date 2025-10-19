/**
 * ProviderAvailabilityScreen.test.js
 * Comprehensive test suite for provider availability management
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import ProviderAvailabilityScreen from '../scheduling/ProviderAvailabilityScreen';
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

describe('ProviderAvailabilityScreen', () => {
  const mockProviders = [
    {
      id: 'prov-1',
      name: 'Dr. Sarah Johnson',
      specialty: 'Family Medicine',
      availability: {
        monday: [
          { start: '09:00', end: '12:00' },
          { start: '13:00', end: '17:00' },
        ],
        tuesday: [
          { start: '09:00', end: '12:00' },
          { start: '13:00', end: '17:00' },
        ],
        wednesday: [
          { start: '09:00', end: '12:00' },
          { start: '13:00', end: '17:00' },
        ],
        thursday: [
          { start: '09:00', end: '12:00' },
          { start: '13:00', end: '17:00' },
        ],
        friday: [
          { start: '09:00', end: '12:00' },
          { start: '13:00', end: '17:00' },
        ],
        saturday: [],
        sunday: [],
      },
      appointmentTypes: ['physical', 'followup', 'consultation'],
      averageAppointmentDuration: 15,
    },
    {
      id: 'prov-2',
      name: 'Dr. Michael Chen',
      specialty: 'Cardiology',
      availability: {
        monday: [
          { start: '08:00', end: '12:00' },
          { start: '13:00', end: '16:00' },
        ],
        tuesday: [
          { start: '08:00', end: '12:00' },
          { start: '13:00', end: '16:00' },
        ],
        wednesday: [
          { start: '08:00', end: '12:00' },
          { start: '13:00', end: '16:00' },
        ],
        thursday: [
          { start: '08:00', end: '12:00' },
          { start: '13:00', end: '16:00' },
        ],
        friday: [
          { start: '08:00', end: '12:00' },
          { start: '13:00', end: '16:00' },
        ],
        saturday: [],
        sunday: [],
      },
      appointmentTypes: ['consultation', 'followup'],
      averageAppointmentDuration: 30,
    },
  ];

  const mockAppointments = [
    {
      id: 'appt-1',
      providerId: 'prov-1',
      start: '2024-01-15T10:00:00Z',
      end: '2024-01-15T10:15:00Z',
      status: 'confirmed',
    },
    {
      id: 'appt-2',
      providerId: 'prov-1',
      start: '2024-01-15T14:00:00Z',
      end: '2024-01-15T14:15:00Z',
      status: 'confirmed',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.scheduling = {
      getProviders: jest.fn().mockResolvedValue(mockProviders),
      getProviderAvailability: jest.fn().mockResolvedValue(mockProviders[0].availability),
      updateProviderAvailability: jest.fn(),
      getProviderAppointments: jest.fn().mockResolvedValue(mockAppointments),
      checkAvailability: jest.fn(),
      blockTimeSlot: jest.fn(),
      unblockTimeSlot: jest.fn(),
    };
  });

  describe('Initial Render and Provider Selection', () => {
    it('renders provider availability interface', () => {
      render(<ProviderAvailabilityScreen />);

      expect(screen.getByText('Provider Availability')).toBeTruthy();
      expect(screen.getByText('Select Provider')).toBeTruthy();
      expect(screen.getByText('View Schedule')).toBeTruthy();
      expect(screen.getByText('Edit Availability')).toBeTruthy();
    });

    it('loads providers on mount', () => {
      render(<ProviderAvailabilityScreen />);

      expect(CoreLibrary.scheduling.getProviders).toHaveBeenCalled();
    });

    it('displays provider list', async () => {
      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        expect(screen.getByText('Dr. Sarah Johnson')).toBeTruthy();
        expect(screen.getByText('Family Medicine')).toBeTruthy();
        expect(screen.getByText('Dr. Michael Chen')).toBeTruthy();
        expect(screen.getByText('Cardiology')).toBeTruthy();
      });
    });

    it('shows loading state while fetching providers', () => {
      render(<ProviderAvailabilityScreen />);

      expect(screen.getByText('Loading providers...')).toBeTruthy();
    });
  });

  describe('Provider Selection', () => {
    it('allows selecting a provider', async () => {
      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
      });

      expect(screen.getByText('Selected: Dr. Sarah Johnson')).toBeTruthy();
    });

    it('loads provider availability when selected', async () => {
      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
      });

      expect(CoreLibrary.scheduling.getProviderAvailability).toHaveBeenCalledWith('prov-1');
    });

    it('displays provider schedule after selection', async () => {
      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
      });

      expect(screen.getByText('Monday')).toBeTruthy();
      expect(screen.getByText('9:00 AM - 12:00 PM')).toBeTruthy();
      expect(screen.getByText('1:00 PM - 5:00 PM')).toBeTruthy();
    });

    it('shows provider appointment types', async () => {
      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
      });

      expect(screen.getByText('Physical')).toBeTruthy();
      expect(screen.getByText('Follow-up')).toBeTruthy();
      expect(screen.getByText('Consultation')).toBeTruthy();
    });
  });

  describe('Schedule View', () => {
    it('displays weekly schedule grid', async () => {
      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Schedule'));
      });

      expect(screen.getByTestId('weekly-schedule-grid')).toBeTruthy();
      expect(screen.getByText('Mon')).toBeTruthy();
      expect(screen.getByText('Tue')).toBeTruthy();
      expect(screen.getByText('Wed')).toBeTruthy();
      expect(screen.getByText('Thu')).toBeTruthy();
      expect(screen.getByText('Fri')).toBeTruthy();
    });

    it('shows available time slots', async () => {
      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Schedule'));
      });

      expect(screen.getByText('9:00')).toBeTruthy();
      expect(screen.getByText('9:15')).toBeTruthy();
      expect(screen.getByText('9:30')).toBeTruthy();
      expect(screen.getByText('9:45')).toBeTruthy();
    });

    it('displays booked appointments', async () => {
      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Schedule'));
      });

      expect(screen.getByText('10:00 - 10:15')).toBeTruthy();
      expect(screen.getByText('2:00 - 2:15')).toBeTruthy();
    });

    it('highlights available slots', async () => {
      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Schedule'));
      });

      const availableSlot = screen.getByTestId('slot-9-15');
      expect(availableSlot.props.style.backgroundColor).toBe('#e8f5e8'); // Light green
    });

    it('shows blocked/unavailable slots', async () => {
      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Schedule'));
      });

      const bookedSlot = screen.getByTestId('slot-10-00');
      expect(bookedSlot.props.style.backgroundColor).toBe('#ffebee'); // Light red
    });
  });

  describe('Availability Editing', () => {
    it('allows editing provider availability', async () => {
      CoreLibrary.scheduling.updateProviderAvailability.mockResolvedValue({ success: true });

      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Edit Availability'));
      });

      expect(screen.getByText('Edit Schedule')).toBeTruthy();
      expect(screen.getByText('Add Time Block')).toBeTruthy();
      expect(screen.getByText('Remove Time Block')).toBeTruthy();
    });

    it('adds new time block', async () => {
      CoreLibrary.scheduling.updateProviderAvailability.mockResolvedValue({ success: true });

      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Edit Availability'));
        fireEvent.press(screen.getByText('Add Time Block'));
      });

      // Select day
      fireEvent.press(screen.getByText('Saturday'));

      // Set time
      fireEvent.press(screen.getByText('Start Time'));
      fireEvent.press(screen.getByText('9:00 AM'));

      fireEvent.press(screen.getByText('End Time'));
      fireEvent.press(screen.getByText('12:00 PM'));

      fireEvent.press(screen.getByText('Save Time Block'));

      await waitFor(() => {
        expect(CoreLibrary.scheduling.updateProviderAvailability).toHaveBeenCalledWith(
          'prov-1',
          expect.objectContaining({
            saturday: [{ start: '09:00', end: '12:00' }],
          })
        );
      });
    });

    it('removes existing time block', async () => {
      CoreLibrary.scheduling.updateProviderAvailability.mockResolvedValue({ success: true });

      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Edit Availability'));
        fireEvent.press(screen.getByText('Monday'));
        fireEvent.press(screen.getByText('9:00 AM - 12:00 PM'));
        fireEvent.press(screen.getByText('Remove Block'));
      });

      await waitFor(() => {
        expect(CoreLibrary.scheduling.updateProviderAvailability).toHaveBeenCalledWith(
          'prov-1',
          expect.objectContaining({
            monday: [{ start: '13:00', end: '17:00' }],
          })
        );
      });
    });

    it('validates time block inputs', async () => {
      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Edit Availability'));
        fireEvent.press(screen.getByText('Add Time Block'));
      });

      // Try to set end time before start time
      fireEvent.press(screen.getByText('Start Time'));
      fireEvent.press(screen.getByText('2:00 PM'));

      fireEvent.press(screen.getByText('End Time'));
      fireEvent.press(screen.getByText('9:00 AM'));

      fireEvent.press(screen.getByText('Save Time Block'));

      expect(screen.getByText('End time must be after start time')).toBeTruthy();
    });

    it('prevents overlapping time blocks', async () => {
      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Edit Availability'));
        fireEvent.press(screen.getByText('Add Time Block'));
        fireEvent.press(screen.getByText('Monday'));
      });

      // Try to add overlapping block
      fireEvent.press(screen.getByText('Start Time'));
      fireEvent.press(screen.getByText('10:00 AM'));

      fireEvent.press(screen.getByText('End Time'));
      fireEvent.press(screen.getByText('11:00 AM'));

      fireEvent.press(screen.getByText('Save Time Block'));

      expect(screen.getByText('Time block overlaps with existing schedule')).toBeTruthy();
    });
  });

  describe('Time Slot Management', () => {
    it('allows blocking specific time slots', async () => {
      CoreLibrary.scheduling.blockTimeSlot.mockResolvedValue({ success: true });

      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Schedule'));
        fireEvent.press(screen.getByTestId('slot-9-15'));
        fireEvent.press(screen.getByText('Block This Slot'));
      });

      await waitFor(() => {
        expect(CoreLibrary.scheduling.blockTimeSlot).toHaveBeenCalledWith(
          'prov-1',
          '2024-01-15',
          '09:15',
          '09:30'
        );
      });
    });

    it('allows unblocking time slots', async () => {
      CoreLibrary.scheduling.unblockTimeSlot.mockResolvedValue({ success: true });

      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Schedule'));
        fireEvent.press(screen.getByTestId('blocked-slot-10-30'));
        fireEvent.press(screen.getByText('Unblock This Slot'));
      });

      await waitFor(() => {
        expect(CoreLibrary.scheduling.unblockTimeSlot).toHaveBeenCalledWith(
          'prov-1',
          '2024-01-15',
          '10:30',
          '10:45'
        );
      });
    });

    it('shows reason for blocking slots', async () => {
      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Schedule'));
        fireEvent.press(screen.getByTestId('blocked-slot-10-30'));
      });

      expect(screen.getByText('Blocked: Personal time')).toBeTruthy();
    });
  });

  describe('Availability Checking', () => {
    it('checks provider availability for specific date/time', async () => {
      CoreLibrary.scheduling.checkAvailability.mockResolvedValue({
        available: true,
        nextAvailable: null,
      });

      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Check Availability'));
      });

      const dateInput = screen.getByPlaceholderText('Select date');
      const timeInput = screen.getByPlaceholderText('Select time');

      fireEvent.press(dateInput);
      fireEvent.press(screen.getByText('Jan 16, 2024'));

      fireEvent.press(timeInput);
      fireEvent.press(screen.getByText('2:00 PM'));

      fireEvent.press(screen.getByText('Check'));

      await waitFor(() => {
        expect(CoreLibrary.scheduling.checkAvailability).toHaveBeenCalledWith(
          'prov-1',
          '2024-01-16',
          '14:00',
          15
        );
        expect(screen.getByText('Provider is available at this time')).toBeTruthy();
      });
    });

    it('shows next available time when requested time is unavailable', async () => {
      CoreLibrary.scheduling.checkAvailability.mockResolvedValue({
        available: false,
        nextAvailable: '2024-01-15T15:00:00Z',
      });

      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Check Availability'));
      });

      const dateInput = screen.getByPlaceholderText('Select date');
      const timeInput = screen.getByPlaceholderText('Select time');

      fireEvent.press(dateInput);
      fireEvent.press(screen.getByText('Jan 15, 2024'));

      fireEvent.press(timeInput);
      fireEvent.press(screen.getByText('2:30 PM'));

      fireEvent.press(screen.getByText('Check'));

      await waitFor(() => {
        expect(screen.getByText('Not available. Next available: 3:00 PM')).toBeTruthy();
      });
    });

    it('suggests alternative providers when primary is unavailable', async () => {
      CoreLibrary.scheduling.checkAvailability.mockResolvedValue({
        available: false,
        alternatives: [
          { providerId: 'prov-2', name: 'Dr. Michael Chen', nextAvailable: '2024-01-15T14:00:00Z' },
        ],
      });

      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Check Availability'));
      });

      const dateInput = screen.getByPlaceholderText('Select date');
      const timeInput = screen.getByPlaceholderText('Select time');

      fireEvent.press(dateInput);
      fireEvent.press(screen.getByText('Jan 15, 2024'));

      fireEvent.press(timeInput);
      fireEvent.press(screen.getByText('2:30 PM'));

      fireEvent.press(screen.getByText('Check'));

      await waitFor(() => {
        expect(screen.getByText('Alternative providers available:')).toBeTruthy();
        expect(screen.getByText('Dr. Michael Chen - Next available: 2:00 PM')).toBeTruthy();
      });
    });
  });

  describe('Bulk Availability Updates', () => {
    it('allows copying schedule to multiple days', async () => {
      CoreLibrary.scheduling.updateProviderAvailability.mockResolvedValue({ success: true });

      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Edit Availability'));
        fireEvent.press(screen.getByText('Copy Schedule'));
      });

      // Select source day
      fireEvent.press(screen.getByText('From: Monday'));

      // Select target days
      fireEvent.press(screen.getByText('Tuesday'));
      fireEvent.press(screen.getByText('Wednesday'));
      fireEvent.press(screen.getByText('Thursday'));

      fireEvent.press(screen.getByText('Apply to Selected Days'));

      await waitFor(() => {
        expect(CoreLibrary.scheduling.updateProviderAvailability).toHaveBeenCalledWith(
          'prov-1',
          expect.objectContaining({
            tuesday: [
              { start: '09:00', end: '12:00' },
              { start: '13:00', end: '17:00' },
            ],
            wednesday: [
              { start: '09:00', end: '12:00' },
              { start: '13:00', end: '17:00' },
            ],
            thursday: [
              { start: '09:00', end: '12:00' },
              { start: '13:00', end: '17:00' },
            ],
          })
        );
      });
    });

    it('allows setting recurring availability patterns', async () => {
      CoreLibrary.scheduling.updateProviderAvailability.mockResolvedValue({ success: true });

      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Edit Availability'));
        fireEvent.press(screen.getByText('Set Recurring Pattern'));
      });

      // Select pattern
      fireEvent.press(screen.getByText('Weekdays (Mon-Fri)'));

      // Set time range
      fireEvent.press(screen.getByText('Start Time'));
      fireEvent.press(screen.getByText('8:00 AM'));

      fireEvent.press(screen.getByText('End Time'));
      fireEvent.press(screen.getByText('6:00 PM'));

      fireEvent.press(screen.getByText('Apply Pattern'));

      await waitFor(() => {
        expect(CoreLibrary.scheduling.updateProviderAvailability).toHaveBeenCalledWith(
          'prov-1',
          expect.objectContaining({
            monday: [{ start: '08:00', end: '18:00' }],
            tuesday: [{ start: '08:00', end: '18:00' }],
            wednesday: [{ start: '08:00', end: '18:00' }],
            thursday: [{ start: '08:00', end: '18:00' }],
            friday: [{ start: '08:00', end: '18:00' }],
          })
        );
      });
    });
  });

  describe('Calendar Integration', () => {
    it('syncs availability with device calendar', async () => {
      const { createEventAsync } = require('expo-calendar');

      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Sync with Calendar'));
      });

      await waitFor(() => {
        expect(createEventAsync).toHaveBeenCalledTimes(5); // One for each weekday
      });
    });

    it('updates calendar when availability changes', async () => {
      const { updateEventAsync } = require('expo-calendar');

      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Edit Availability'));
        fireEvent.press(screen.getByText('Add Time Block'));
        fireEvent.press(screen.getByText('Saturday'));
        fireEvent.press(screen.getByText('Start Time'));
        fireEvent.press(screen.getByText('9:00 AM'));
        fireEvent.press(screen.getByText('End Time'));
        fireEvent.press(screen.getByText('12:00 PM'));
        fireEvent.press(screen.getByText('Save Time Block'));
      });

      await waitFor(() => {
        expect(updateEventAsync).toHaveBeenCalled();
      });
    });
  });

  describe('Error Handling', () => {
    it('handles provider loading failures', async () => {
      CoreLibrary.scheduling.getProviders.mockRejectedValue(
        new Error('Failed to load providers')
      );

      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load providers')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });

    it('handles availability update failures', async () => {
      CoreLibrary.scheduling.updateProviderAvailability.mockRejectedValue(
        new Error('Failed to update availability')
      );

      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Edit Availability'));
        fireEvent.press(screen.getByText('Add Time Block'));
        fireEvent.press(screen.getByText('Saturday'));
        fireEvent.press(screen.getByText('Start Time'));
        fireEvent.press(screen.getByText('9:00 AM'));
        fireEvent.press(screen.getByText('End Time'));
        fireEvent.press(screen.getByText('12:00 PM'));
        fireEvent.press(screen.getByText('Save Time Block'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to update availability')).toBeTruthy();
      });
    });

    it('handles calendar permission denials', async () => {
      const { requestCalendarPermissionsAsync } = require('expo-calendar');
      requestCalendarPermissionsAsync.mockResolvedValue({ granted: false });

      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Sync with Calendar'));
      });

      await waitFor(() => {
        expect(screen.getByText('Calendar permissions required')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs availability access activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'provider_availability_access',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        providerId: 'prov-1',
      });
    });

    it('requires authentication for availability modifications', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Edit Availability'));
      });

      expect(CoreLibrary.auth.requireReauth).toHaveBeenCalled();
    });

    it('encrypts availability data', async () => {
      CoreLibrary.encryption = {
        encrypt: jest.fn().mockReturnValue('encrypted-data'),
        decrypt: jest.fn().mockReturnValue(mockProviders[0].availability),
      };

      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
      });

      expect(CoreLibrary.encryption.encrypt).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible time slot selection', async () => {
      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Schedule'));
      });

      const timeSlot = screen.getByTestId('slot-9-15');
      expect(timeSlot.props.accessible).toBe(true);
      expect(timeSlot.props.accessibilityLabel).toBe('9:15 AM slot, available');
    });

    it('announces availability changes for screen readers', async () => {
      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Edit Availability'));
        fireEvent.press(screen.getByText('Add Time Block'));
        fireEvent.press(screen.getByText('Saturday'));
        fireEvent.press(screen.getByText('Start Time'));
        fireEvent.press(screen.getByText('9:00 AM'));
        fireEvent.press(screen.getByText('End Time'));
        fireEvent.press(screen.getByText('12:00 PM'));
        fireEvent.press(screen.getByText('Save Time Block'));
      });

      expect(screen.getByText('Availability updated successfully')).toBeTruthy();
    });

    it('supports keyboard navigation for time selection', async () => {
      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Edit Availability'));
      });

      const startTimeInput = screen.getByText('Start Time');
      startTimeInput.focus();

      expect(startTimeInput).toHaveFocus();
    });
  });

  describe('Performance', () => {
    it('lazy loads detailed availability data', async () => {
      const manyProviders = Array(50).fill().map((_, i) => ({
        ...mockProviders[0],
        id: `prov-${i}`,
        name: `Dr. Provider ${i}`,
      }));

      CoreLibrary.scheduling.getProviders.mockResolvedValue(manyProviders);

      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        // Initially shows basic provider list
        expect(screen.getAllByText(/Dr\. Provider \d+/)).toHaveLength(20); // First page
      });

      // Load more on scroll
      fireEvent.scroll(screen.getByTestId('provider-list'), {
        nativeEvent: { contentOffset: { y: 1000 } },
      });

      await waitFor(() => {
        expect(screen.getAllByText(/Dr\. Provider \d+/)).toHaveLength(40);
      });
    });

    it('caches availability data', async () => {
      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        expect(CoreLibrary.scheduling.getProviderAvailability).toHaveBeenCalledTimes(1);
      });

      // Switch to different view and back
      fireEvent.press(screen.getByText('View Schedule'));
      fireEvent.press(screen.getByText('Edit Availability'));

      // Should use cached data
      expect(CoreLibrary.scheduling.getProviderAvailability).toHaveBeenCalledTimes(1);
    });

    it('debounces availability updates', async () => {
      render(<ProviderAvailabilityScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Edit Availability'));
      });

      // Rapid changes
      const startTimeInput = screen.getByText('Start Time');
      fireEvent.press(startTimeInput);
      fireEvent.press(screen.getByText('8:00 AM'));
      fireEvent.press(screen.getByText('9:00 AM'));
      fireEvent.press(screen.getByText('10:00 AM'));

      // Should only trigger update once after debounce
      await waitFor(() => {
        expect(CoreLibrary.scheduling.updateProviderAvailability).toHaveBeenCalledTimes(1);
      });
    });
  });
});