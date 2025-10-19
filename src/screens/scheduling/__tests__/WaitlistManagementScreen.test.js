/**
 * WaitlistManagementScreen.test.js
 * Comprehensive test suite for waitlist management and notifications
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import WaitlistManagementScreen from '../scheduling/WaitlistManagementScreen';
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

// Mock expo-notifications
jest.mock('expo-notifications', () => ({
  scheduleNotificationAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
  getAllScheduledNotificationsAsync: jest.fn(),
}));

describe('WaitlistManagementScreen', () => {
  const mockWaitlistEntries = [
    {
      id: 'wait-1',
      patient: {
        id: 'pat-1',
        name: 'John Doe',
        phone: '(555) 123-4567',
        email: 'john.doe@email.com',
      },
      appointmentType: {
        id: 'type-1',
        name: 'Annual Physical',
        duration: 30,
      },
      preferredProvider: {
        id: 'prov-1',
        name: 'Dr. Sarah Johnson',
      },
      requestedDate: '2024-01-20',
      requestedTime: '10:00',
      urgency: 'routine',
      reason: 'Regular checkup',
      addedDate: '2024-01-10T09:00:00Z',
      status: 'active',
      notificationsSent: 2,
      lastNotification: '2024-01-15T14:00:00Z',
      preferredContactMethod: 'phone',
    },
    {
      id: 'wait-2',
      patient: {
        id: 'pat-2',
        name: 'Jane Smith',
        phone: '(555) 234-5678',
        email: 'jane.smith@email.com',
      },
      appointmentType: {
        id: 'type-2',
        name: 'Follow-up Visit',
        duration: 15,
      },
      preferredProvider: {
        id: 'prov-2',
        name: 'Dr. Michael Chen',
      },
      requestedDate: '2024-01-18',
      requestedTime: '14:00',
      urgency: 'urgent',
      reason: 'Post-surgery follow-up',
      addedDate: '2024-01-12T11:30:00Z',
      status: 'active',
      notificationsSent: 0,
      preferredContactMethod: 'email',
    },
    {
      id: 'wait-3',
      patient: {
        id: 'pat-3',
        name: 'Bob Johnson',
        phone: '(555) 345-6789',
        email: 'bob.johnson@email.com',
      },
      appointmentType: {
        id: 'type-1',
        name: 'Annual Physical',
        duration: 30,
      },
      preferredProvider: {
        id: 'prov-1',
        name: 'Dr. Sarah Johnson',
      },
      requestedDate: null, // No specific date preference
      requestedTime: null,
      urgency: 'routine',
      reason: 'New patient',
      addedDate: '2024-01-08T16:45:00Z',
      status: 'fulfilled', // Already got appointment
      notificationsSent: 1,
      lastNotification: '2024-01-14T10:00:00Z',
      preferredContactMethod: 'phone',
    },
  ];

  const mockProviders = [
    { id: 'prov-1', name: 'Dr. Sarah Johnson', specialty: 'Family Medicine' },
    { id: 'prov-2', name: 'Dr. Michael Chen', specialty: 'Cardiology' },
  ];

  const mockAppointmentTypes = [
    { id: 'type-1', name: 'Annual Physical', duration: 30 },
    { id: 'type-2', name: 'Follow-up Visit', duration: 15 },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.scheduling = {
      getWaitlist: jest.fn().mockResolvedValue(mockWaitlistEntries),
      addToWaitlist: jest.fn(),
      removeFromWaitlist: jest.fn(),
      updateWaitlistEntry: jest.fn(),
      fulfillWaitlistEntry: jest.fn(),
      getProviders: jest.fn().mockResolvedValue(mockProviders),
      getAppointmentTypes: jest.fn().mockResolvedValue(mockAppointmentTypes),
      checkAvailability: jest.fn(),
      createAppointment: jest.fn(),
    };
    CoreLibrary.notifications = {
      scheduleWaitlistNotification: jest.fn(),
      cancelWaitlistNotification: jest.fn(),
      getScheduledNotifications: jest.fn(),
    };
  });

  describe('Initial Render and Waitlist Display', () => {
    it('renders waitlist management interface', () => {
      render(<WaitlistManagementScreen />);

      expect(screen.getByText('Waitlist Management')).toBeTruthy();
      expect(screen.getByText('Active Entries')).toBeTruthy();
      expect(screen.getByText('Fulfilled')).toBeTruthy();
      expect(screen.getByText('Add to Waitlist')).toBeTruthy();
    });

    it('loads waitlist entries on mount', () => {
      render(<WaitlistManagementScreen />);

      expect(CoreLibrary.scheduling.getWaitlist).toHaveBeenCalled();
    });

    it('displays waitlist entries', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeTruthy();
        expect(screen.getByText('Jane Smith')).toBeTruthy();
        expect(screen.getByText('Bob Johnson')).toBeTruthy();
      });
    });

    it('shows loading state while fetching waitlist', () => {
      render(<WaitlistManagementScreen />);

      expect(screen.getByText('Loading waitlist...')).toBeTruthy();
    });

    it('displays entry details', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        expect(screen.getByText('Annual Physical')).toBeTruthy();
        expect(screen.getByText('Dr. Sarah Johnson')).toBeTruthy();
        expect(screen.getByText('January 20, 2024')).toBeTruthy();
        expect(screen.getByText('Urgent')).toBeTruthy();
      });
    });
  });

  describe('Waitlist Filtering and Search', () => {
    it('filters by status', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Active Entries'));
      });

      expect(screen.getByText('John Doe')).toBeTruthy();
      expect(screen.getByText('Jane Smith')).toBeTruthy();
      expect(screen.queryByText('Bob Johnson')).toBeNull();
    });

    it('filters by provider', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Filter by Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
      });

      expect(screen.getByText('John Doe')).toBeTruthy();
      expect(screen.getByText('Bob Johnson')).toBeTruthy();
      expect(screen.queryByText('Jane Smith')).toBeNull();
    });

    it('filters by urgency', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Filter by Urgency'));
        fireEvent.press(screen.getByText('Urgent'));
      });

      expect(screen.getByText('Jane Smith')).toBeTruthy();
      expect(screen.queryByText('John Doe')).toBeNull();
    });

    it('searches by patient name', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText('Search waitlist...');
        fireEvent.changeText(searchInput, 'Jane');
      });

      expect(screen.getByText('Jane Smith')).toBeTruthy();
      expect(screen.queryByText('John Doe')).toBeNull();
    });

    it('shows wait time for each entry', async () => {
      // Mock current date as January 16, 2024
      jest.spyOn(Date, 'now').mockReturnValue(new Date('2024-01-16').getTime());

      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        expect(screen.getByText('6 days')).toBeTruthy(); // John Doe: 10th to 16th = 6 days
        expect(screen.getByText('4 days')).toBeTruthy(); // Jane Smith: 12th to 16th = 4 days
        expect(screen.getByText('8 days')).toBeTruthy(); // Bob Johnson: 8th to 16th = 8 days
      });
    });
  });

  describe('Adding to Waitlist', () => {
    it('opens add to waitlist form', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add to Waitlist'));
      });

      expect(screen.getByText('Add Patient to Waitlist')).toBeTruthy();
      expect(screen.getByPlaceholderText('Patient name')).toBeTruthy();
      expect(screen.getByText('Select Appointment Type')).toBeTruthy();
    });

    it('adds patient to waitlist with valid data', async () => {
      CoreLibrary.scheduling.addToWaitlist.mockResolvedValue({
        id: 'wait-4',
        status: 'active',
      });

      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add to Waitlist'));
      });

      // Fill form
      const nameInput = screen.getByPlaceholderText('Patient name');
      const phoneInput = screen.getByPlaceholderText('Phone number');
      const reasonInput = screen.getByPlaceholderText('Reason for visit');

      fireEvent.changeText(nameInput, 'Alice Brown');
      fireEvent.changeText(phoneInput, '(555) 456-7890');
      fireEvent.changeText(reasonInput, 'New patient consultation');

      fireEvent.press(screen.getByText('Select Appointment Type'));
      fireEvent.press(screen.getByText('Annual Physical'));

      fireEvent.press(screen.getByText('Select Provider'));
      fireEvent.press(screen.getByText('Dr. Sarah Johnson'));

      fireEvent.press(screen.getByText('Urgency Level'));
      fireEvent.press(screen.getByText('Routine'));

      fireEvent.press(screen.getByText('Add to Waitlist'));

      await waitFor(() => {
        expect(CoreLibrary.scheduling.addToWaitlist).toHaveBeenCalledWith(
          expect.objectContaining({
            patient: expect.objectContaining({
              name: 'Alice Brown',
              phone: '(555) 456-7890',
            }),
            appointmentTypeId: 'type-1',
            providerId: 'prov-1',
            urgency: 'routine',
            reason: 'New patient consultation',
          })
        );
      });
    });

    it('validates required fields', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add to Waitlist'));
        fireEvent.press(screen.getByText('Add to Waitlist'));
      });

      expect(screen.getByText('Patient name is required')).toBeTruthy();
      expect(screen.getByText('Appointment type is required')).toBeTruthy();
    });

    it('allows flexible date/time preferences', async () => {
      CoreLibrary.scheduling.addToWaitlist.mockResolvedValue({
        id: 'wait-4',
        status: 'active',
      });

      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add to Waitlist'));
      });

      // Fill basic info
      const nameInput = screen.getByPlaceholderText('Patient name');
      fireEvent.changeText(nameInput, 'Alice Brown');

      fireEvent.press(screen.getByText('Select Appointment Type'));
      fireEvent.press(screen.getByText('Annual Physical'));

      // Leave date/time flexible
      fireEvent.press(screen.getByText('Flexible date/time'));

      fireEvent.press(screen.getByText('Add to Waitlist'));

      await waitFor(() => {
        expect(CoreLibrary.scheduling.addToWaitlist).toHaveBeenCalledWith(
          expect.objectContaining({
            requestedDate: null,
            requestedTime: null,
            flexible: true,
          })
        );
      });
    });
  });

  describe('Waitlist Entry Management', () => {
    it('displays detailed entry information', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('John Doe'));
      });

      expect(screen.getByText('Waitlist Entry Details')).toBeTruthy();
      expect(screen.getByText('Regular checkup')).toBeTruthy();
      expect(screen.getByText('Added: January 10, 2024')).toBeTruthy();
      expect(screen.getByText('Notifications sent: 2')).toBeTruthy();
    });

    it('allows editing entry details', async () => {
      CoreLibrary.scheduling.updateWaitlistEntry.mockResolvedValue({ success: true });

      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Edit Entry'));
      });

      const reasonInput = screen.getByDisplayValue('Regular checkup');
      fireEvent.changeText(reasonInput, 'Updated reason');

      fireEvent.press(screen.getByText('Save Changes'));

      await waitFor(() => {
        expect(CoreLibrary.scheduling.updateWaitlistEntry).toHaveBeenCalledWith(
          'wait-1',
          expect.objectContaining({
            reason: 'Updated reason',
          })
        );
      });
    });

    it('allows changing urgency level', async () => {
      CoreLibrary.scheduling.updateWaitlistEntry.mockResolvedValue({ success: true });

      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Jane Smith'));
        fireEvent.press(screen.getByText('Change Urgency'));
        fireEvent.press(screen.getByText('ASAP'));
        fireEvent.press(screen.getByText('Update Urgency'));
      });

      await waitFor(() => {
        expect(CoreLibrary.scheduling.updateWaitlistEntry).toHaveBeenCalledWith(
          'wait-2',
          expect.objectContaining({ urgency: 'asap' })
        );
      });
    });

    it('removes entry from waitlist', async () => {
      CoreLibrary.scheduling.removeFromWaitlist.mockResolvedValue({ success: true });

      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Remove from Waitlist'));
        fireEvent.press(screen.getByText('Confirm Removal'));
      });

      await waitFor(() => {
        expect(CoreLibrary.scheduling.removeFromWaitlist).toHaveBeenCalledWith('wait-1');
        expect(screen.getByText('Patient removed from waitlist')).toBeTruthy();
      });
    });
  });

  describe('Appointment Fulfillment', () => {
    it('creates appointment from waitlist entry', async () => {
      CoreLibrary.scheduling.checkAvailability.mockResolvedValue({ available: true });
      CoreLibrary.scheduling.createAppointment.mockResolvedValue({
        id: 'appt-new',
        status: 'confirmed',
      });
      CoreLibrary.scheduling.fulfillWaitlistEntry.mockResolvedValue({ success: true });

      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Schedule Appointment'));
      });

      // Select available slot
      fireEvent.press(screen.getByText('Jan 18, 2024'));
      fireEvent.press(screen.getByText('11:00 AM'));
      fireEvent.press(screen.getByText('Book Appointment'));

      await waitFor(() => {
        expect(CoreLibrary.scheduling.createAppointment).toHaveBeenCalledWith(
          expect.objectContaining({
            patientId: 'pat-1',
            providerId: 'prov-1',
            typeId: 'type-1',
            date: '2024-01-18',
            time: '11:00',
          })
        );
        expect(CoreLibrary.scheduling.fulfillWaitlistEntry).toHaveBeenCalledWith('wait-1');
      });
    });

    it('handles unavailability gracefully', async () => {
      CoreLibrary.scheduling.checkAvailability.mockResolvedValue({
        available: false,
        nextAvailable: '2024-01-22T09:00:00Z',
      });

      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Schedule Appointment'));
        fireEvent.press(screen.getByText('Jan 18, 2024'));
        fireEvent.press(screen.getByText('11:00 AM'));
        fireEvent.press(screen.getByText('Check Availability'));
      });

      expect(screen.getByText('Requested time not available')).toBeTruthy();
      expect(screen.getByText('Next available: January 22, 2024 at 9:00 AM')).toBeTruthy();
    });

    it('offers alternative providers', async () => {
      CoreLibrary.scheduling.checkAvailability.mockResolvedValue({
        available: false,
        alternatives: [
          {
            providerId: 'prov-2',
            name: 'Dr. Michael Chen',
            nextAvailable: '2024-01-19T10:00:00Z',
          },
        ],
      });

      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Schedule Appointment'));
        fireEvent.press(screen.getByText('Jan 18, 2024'));
        fireEvent.press(screen.getByText('11:00 AM'));
        fireEvent.press(screen.getByText('Check Availability'));
        fireEvent.press(screen.getByText('Book with Dr. Michael Chen'));
      });

      await waitFor(() => {
        expect(CoreLibrary.scheduling.createAppointment).toHaveBeenCalledWith(
          expect.objectContaining({
            providerId: 'prov-2',
            date: '2024-01-19',
            time: '10:00',
          })
        );
      });
    });
  });

  describe('Automated Notifications', () => {
    it('schedules initial notification when adding to waitlist', async () => {
      CoreLibrary.scheduling.addToWaitlist.mockResolvedValue({
        id: 'wait-4',
        status: 'active',
      });

      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add to Waitlist'));
      });

      const nameInput = screen.getByPlaceholderText('Patient name');
      fireEvent.changeText(nameInput, 'Alice Brown');

      fireEvent.press(screen.getByText('Select Appointment Type'));
      fireEvent.press(screen.getByText('Annual Physical'));

      fireEvent.press(screen.getByText('Add to Waitlist'));

      await waitFor(() => {
        expect(CoreLibrary.notifications.scheduleWaitlistNotification).toHaveBeenCalledWith(
          'wait-4',
          expect.objectContaining({
            type: 'initial',
            delay: 24 * 60 * 60 * 1000, // 24 hours
          })
        );
      });
    });

    it('schedules follow-up notifications', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Send Follow-up'));
      });

      expect(CoreLibrary.notifications.scheduleWaitlistNotification).toHaveBeenCalledWith(
        'wait-1',
        expect.objectContaining({
          type: 'followup',
          delay: 3 * 24 * 60 * 60 * 1000, // 3 days
        })
      );
    });

    it('cancels notifications when entry is fulfilled', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Schedule Appointment'));
        fireEvent.press(screen.getByText('Jan 18, 2024'));
        fireEvent.press(screen.getByText('11:00 AM'));
        fireEvent.press(screen.getByText('Book Appointment'));
      });

      await waitFor(() => {
        expect(CoreLibrary.notifications.cancelWaitlistNotification).toHaveBeenCalledWith('wait-1');
      });
    });

    it('sends different notifications based on contact preference', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('John Doe')); // Phone preference
        fireEvent.press(screen.getByText('Send Follow-up'));
      });

      expect(CoreLibrary.notifications.scheduleWaitlistNotification).toHaveBeenCalledWith(
        'wait-1',
        expect.objectContaining({ method: 'phone' })
      );

      fireEvent.press(screen.getByText('Jane Smith')); // Email preference
      fireEvent.press(screen.getByText('Send Follow-up'));

      expect(CoreLibrary.notifications.scheduleWaitlistNotification).toHaveBeenCalledWith(
        'wait-2',
        expect.objectContaining({ method: 'email' })
      );
    });
  });

  describe('Waitlist Analytics', () => {
    it('displays waitlist statistics', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('View Statistics'));
      });

      expect(screen.getByText('Waitlist Statistics')).toBeTruthy();
      expect(screen.getByText('Total entries: 3')).toBeTruthy();
      expect(screen.getByText('Active entries: 2')).toBeTruthy();
      expect(screen.getByText('Fulfilled: 1')).toBeTruthy();
      expect(screen.getByText('Average wait time: 6 days')).toBeTruthy();
    });

    it('shows fulfillment rate by provider', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('View Statistics'));
      });

      expect(screen.getByText('Dr. Sarah Johnson: 1 fulfilled')).toBeTruthy();
      expect(screen.getByText('Dr. Michael Chen: 0 fulfilled')).toBeTruthy();
    });

    it('displays urgency distribution', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('View Statistics'));
      });

      expect(screen.getByText('Urgent: 1')).toBeTruthy();
      expect(screen.getByText('Routine: 2')).toBeTruthy();
    });

    it('shows notification effectiveness', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('View Statistics'));
      });

      expect(screen.getByText('Total notifications sent: 3')).toBeTruthy();
      expect(screen.getByText('Fulfillment rate after notification: 33%')).toBeTruthy();
    });
  });

  describe('Bulk Operations', () => {
    it('allows bulk notification sending', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Multiple'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Jane Smith'));
        fireEvent.press(screen.getByText('Bulk Actions'));
        fireEvent.press(screen.getByText('Send Notifications'));
      });

      expect(CoreLibrary.notifications.scheduleWaitlistNotification).toHaveBeenCalledTimes(2);
    });

    it('allows bulk status updates', async () => {
      CoreLibrary.scheduling.updateWaitlistEntry.mockResolvedValue({ success: true });

      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Multiple'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Jane Smith'));
        fireEvent.press(screen.getByText('Bulk Actions'));
        fireEvent.press(screen.getByText('Mark as Inactive'));
      });

      await waitFor(() => {
        expect(CoreLibrary.scheduling.updateWaitlistEntry).toHaveBeenCalledTimes(2);
      });
    });

    it('allows bulk removal', async () => {
      CoreLibrary.scheduling.removeFromWaitlist.mockResolvedValue({ success: true });

      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Multiple'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Bulk Actions'));
        fireEvent.press(screen.getByText('Remove Selected'));
        fireEvent.press(screen.getByText('Confirm Bulk Removal'));
      });

      await waitFor(() => {
        expect(CoreLibrary.scheduling.removeFromWaitlist).toHaveBeenCalledWith('wait-1');
      });
    });
  });

  describe('Error Handling', () => {
    it('handles waitlist loading failures', async () => {
      CoreLibrary.scheduling.getWaitlist.mockRejectedValue(
        new Error('Failed to load waitlist')
      );

      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load waitlist')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });

    it('handles add to waitlist failures', async () => {
      CoreLibrary.scheduling.addToWaitlist.mockRejectedValue(
        new Error('Failed to add to waitlist')
      );

      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add to Waitlist'));
      });

      const nameInput = screen.getByPlaceholderText('Patient name');
      fireEvent.changeText(nameInput, 'Alice Brown');

      fireEvent.press(screen.getByText('Select Appointment Type'));
      fireEvent.press(screen.getByText('Annual Physical'));

      fireEvent.press(screen.getByText('Add to Waitlist'));

      await waitFor(() => {
        expect(screen.getByText('Failed to add to waitlist')).toBeTruthy();
      });
    });

    it('handles notification scheduling failures', async () => {
      CoreLibrary.notifications.scheduleWaitlistNotification.mockRejectedValue(
        new Error('Failed to schedule notification')
      );

      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Send Follow-up'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to schedule notification')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs waitlist access activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('John Doe'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'waitlist_entry_access',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        entryId: 'wait-1',
        patientId: 'pat-1',
      });
    });

    it('requires authentication for sensitive operations', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Remove from Waitlist'));
      });

      expect(CoreLibrary.auth.requireReauth).toHaveBeenCalled();
    });

    it('masks sensitive patient information', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        // Phone numbers should be partially masked in list view
        expect(screen.queryByText('(555) 123-4567')).toBeNull();
        expect(screen.getByText('(555) 123-****')).toBeTruthy();
      });
    });
  });

  describe('Accessibility', () => {
    it('provides accessible waitlist navigation', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        const entryItem = screen.getByText('John Doe');
        expect(entryItem.props.accessible).toBe(true);
        expect(entryItem.props.accessibilityLabel).toBe(
          'John Doe, Annual Physical, Dr. Sarah Johnson, January 20, 2024, Routine priority, 6 days waiting'
        );
      });
    });

    it('announces notification actions', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Send Follow-up'));
      });

      expect(screen.getByText('Follow-up notification scheduled')).toBeTruthy();
    });

    it('supports keyboard navigation for bulk selection', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Multiple'));
        const checkbox = screen.getByTestId('select-john-doe');
        checkbox.focus();

        expect(checkbox).toHaveFocus();
      });
    });
  });

  describe('Performance', () => {
    it('lazy loads detailed entry information', async () => {
      const manyEntries = Array(100).fill().map((_, i) => ({
        ...mockWaitlistEntries[0],
        id: `wait-${i}`,
        patient: { ...mockWaitlistEntries[0].patient, name: `Patient ${i}` },
      }));

      CoreLibrary.scheduling.getWaitlist.mockResolvedValue(manyEntries);

      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        // Initially shows basic list
        expect(screen.getAllByText(/Patient \d+/)).toHaveLength(20); // First page
      });

      // Load details on demand
      fireEvent.press(screen.getByText('Patient 5'));

      expect(CoreLibrary.scheduling.getWaitlist).toHaveBeenCalledWith(
        expect.objectContaining({ includeDetails: true })
      );
    });

    it('debounces search input', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText('Search waitlist...');

        // Rapid typing
        fireEvent.changeText(searchInput, 'J');
        fireEvent.changeText(searchInput, 'Jo');
        fireEvent.changeText(searchInput, 'Joh');
        fireEvent.changeText(searchInput, 'John');
      });

      // Should only trigger search once after debounce
      await waitFor(() => {
        expect(CoreLibrary.scheduling.getWaitlist).toHaveBeenCalledTimes(2); // Initial + final search
      });
    });

    it('caches notification schedules', async () => {
      render(<WaitlistManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('John Doe'));
        expect(CoreLibrary.notifications.getScheduledNotifications).toHaveBeenCalledTimes(1);
      });

      // Switch entries
      fireEvent.press(screen.getByText('Jane Smith'));

      // Should use cached data
      expect(CoreLibrary.notifications.getScheduledNotifications).toHaveBeenCalledTimes(1);
    });
  });
});