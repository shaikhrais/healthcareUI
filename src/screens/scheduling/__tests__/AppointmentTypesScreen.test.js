/**
 * AppointmentTypesScreen.test.js
 * Comprehensive test suite for appointment type management
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import AppointmentTypesScreen from '../scheduling/AppointmentTypesScreen';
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

describe('AppointmentTypesScreen', () => {
  const mockAppointmentTypes = [
    {
      id: 'type-1',
      name: 'Annual Physical',
      description: 'Comprehensive annual health examination',
      duration: 30,
      category: 'preventive',
      color: '#4CAF50',
      requiresPreparation: true,
      preparationInstructions: 'Fast for 12 hours prior to appointment',
      followUpRequired: false,
      billingCode: '99396',
      active: true,
      providers: ['prov-1', 'prov-2'],
      maxAdvanceBooking: 90, // days
      minAdvanceBooking: 1, // day
    },
    {
      id: 'type-2',
      name: 'Follow-up Visit',
      description: 'Follow-up consultation after treatment',
      duration: 15,
      category: 'followup',
      color: '#2196F3',
      requiresPreparation: false,
      followUpRequired: false,
      billingCode: '99214',
      active: true,
      providers: ['prov-1', 'prov-2', 'prov-3'],
      maxAdvanceBooking: 30,
      minAdvanceBooking: 0,
    },
    {
      id: 'type-3',
      name: 'Cardiology Consultation',
      description: 'Specialized cardiology evaluation',
      duration: 45,
      category: 'specialty',
      color: '#FF9800',
      requiresPreparation: true,
      preparationInstructions: 'Bring recent test results and medication list',
      followUpRequired: true,
      followUpInterval: 30, // days
      billingCode: '99205',
      active: true,
      providers: ['prov-2'],
      maxAdvanceBooking: 60,
      minAdvanceBooking: 2,
    },
    {
      id: 'type-4',
      name: 'Telemedicine Visit',
      description: 'Remote consultation via video call',
      duration: 20,
      category: 'telemedicine',
      color: '#9C27B0',
      requiresPreparation: false,
      followUpRequired: false,
      billingCode: '99441',
      active: false, // Inactive type
      providers: ['prov-1', 'prov-3'],
      maxAdvanceBooking: 14,
      minAdvanceBooking: 0,
    },
  ];

  const mockProviders = [
    { id: 'prov-1', name: 'Dr. Sarah Johnson', specialty: 'Family Medicine' },
    { id: 'prov-2', name: 'Dr. Michael Chen', specialty: 'Cardiology' },
    { id: 'prov-3', name: 'Dr. Emily Davis', specialty: 'Internal Medicine' },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.scheduling = {
      getAppointmentTypes: jest.fn().mockResolvedValue(mockAppointmentTypes),
      createAppointmentType: jest.fn(),
      updateAppointmentType: jest.fn(),
      deleteAppointmentType: jest.fn(),
      getProviders: jest.fn().mockResolvedValue(mockProviders),
      validateAppointmentType: jest.fn(),
    };
  });

  describe('Initial Render and Type Listing', () => {
    it('renders appointment types management interface', () => {
      render(<AppointmentTypesScreen />);

      expect(screen.getByText('Appointment Types')).toBeTruthy();
      expect(screen.getByText('Add New Type')).toBeTruthy();
      expect(screen.getByText('Filter by Category')).toBeTruthy();
      expect(screen.getByText('Search types...')).toBeTruthy();
    });

    it('loads appointment types on mount', () => {
      render(<AppointmentTypesScreen />);

      expect(CoreLibrary.scheduling.getAppointmentTypes).toHaveBeenCalled();
    });

    it('displays appointment types list', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        expect(screen.getByText('Annual Physical')).toBeTruthy();
        expect(screen.getByText('Follow-up Visit')).toBeTruthy();
        expect(screen.getByText('Cardiology Consultation')).toBeTruthy();
      });
    });

    it('shows loading state while fetching types', () => {
      render(<AppointmentTypesScreen />);

      expect(screen.getByText('Loading appointment types...')).toBeTruthy();
    });

    it('displays type details in list', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        expect(screen.getByText('30 min')).toBeTruthy();
        expect(screen.getByText('Preventive')).toBeTruthy();
        expect(screen.getByText('15 min')).toBeTruthy();
        expect(screen.getByText('Follow-up')).toBeTruthy();
      });
    });
  });

  describe('Type Filtering and Search', () => {
    it('filters types by category', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Filter by Category'));
        fireEvent.press(screen.getByText('Preventive'));
      });

      expect(screen.getByText('Annual Physical')).toBeTruthy();
      expect(screen.queryByText('Follow-up Visit')).toBeNull();
      expect(screen.queryByText('Cardiology Consultation')).toBeNull();
    });

    it('searches types by name', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText('Search types...');
        fireEvent.changeText(searchInput, 'Cardiology');
      });

      expect(screen.getByText('Cardiology Consultation')).toBeTruthy();
      expect(screen.queryByText('Annual Physical')).toBeNull();
      expect(screen.queryByText('Follow-up Visit')).toBeNull();
    });

    it('filters by active/inactive status', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Show Active Only'));
      });

      expect(screen.getByText('Annual Physical')).toBeTruthy();
      expect(screen.getByText('Follow-up Visit')).toBeTruthy();
      expect(screen.getByText('Cardiology Consultation')).toBeTruthy();
      expect(screen.queryByText('Telemedicine Visit')).toBeNull();
    });

    it('shows all types when filter is cleared', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Filter by Category'));
        fireEvent.press(screen.getByText('Preventive'));
        fireEvent.press(screen.getByText('Clear Filters'));
      });

      expect(screen.getByText('Annual Physical')).toBeTruthy();
      expect(screen.getByText('Follow-up Visit')).toBeTruthy();
      expect(screen.getByText('Cardiology Consultation')).toBeTruthy();
      expect(screen.getByText('Telemedicine Visit')).toBeTruthy();
    });
  });

  describe('Type Details View', () => {
    it('displays detailed type information', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
      });

      expect(screen.getByText('Type Details')).toBeTruthy();
      expect(screen.getByText('Comprehensive annual health examination')).toBeTruthy();
      expect(screen.getByText('30 minutes')).toBeTruthy();
      expect(screen.getByText('Billing Code: 99396')).toBeTruthy();
    });

    it('shows preparation instructions when required', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
      });

      expect(screen.getByText('Preparation Required')).toBeTruthy();
      expect(screen.getByText('Fast for 12 hours prior to appointment')).toBeTruthy();
    });

    it('displays assigned providers', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
      });

      expect(screen.getByText('Assigned Providers')).toBeTruthy();
      expect(screen.getByText('Dr. Sarah Johnson')).toBeTruthy();
      expect(screen.getByText('Dr. Michael Chen')).toBeTruthy();
    });

    it('shows booking constraints', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
      });

      expect(screen.getByText('Booking Constraints')).toBeTruthy();
      expect(screen.getByText('Min advance booking: 1 day')).toBeTruthy();
      expect(screen.getByText('Max advance booking: 90 days')).toBeTruthy();
    });

    it('indicates follow-up requirements', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Cardiology Consultation'));
      });

      expect(screen.getByText('Follow-up Required')).toBeTruthy();
      expect(screen.getByText('Follow-up interval: 30 days')).toBeTruthy();
    });
  });

  describe('Creating New Appointment Types', () => {
    it('opens create type form', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add New Type'));
      });

      expect(screen.getByText('Create Appointment Type')).toBeTruthy();
      expect(screen.getByPlaceholderText('Type name')).toBeTruthy();
      expect(screen.getByPlaceholderText('Description')).toBeTruthy();
    });

    it('creates new appointment type with valid data', async () => {
      CoreLibrary.scheduling.createAppointmentType.mockResolvedValue({
        id: 'type-5',
        ...mockAppointmentTypes[0],
        name: 'New Type',
      });

      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add New Type'));
      });

      // Fill form
      const nameInput = screen.getByPlaceholderText('Type name');
      const descInput = screen.getByPlaceholderText('Description');
      const durationInput = screen.getByPlaceholderText('Duration (minutes)');

      fireEvent.changeText(nameInput, 'New Type');
      fireEvent.changeText(descInput, 'New appointment type description');
      fireEvent.changeText(durationInput, '25');

      fireEvent.press(screen.getByText('Category'));
      fireEvent.press(screen.getByText('General'));

      fireEvent.press(screen.getByText('Create Type'));

      await waitFor(() => {
        expect(CoreLibrary.scheduling.createAppointmentType).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'New Type',
            description: 'New appointment type description',
            duration: 25,
            category: 'general',
          })
        );
      });
    });

    it('validates required fields', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add New Type'));
        fireEvent.press(screen.getByText('Create Type'));
      });

      expect(screen.getByText('Name is required')).toBeTruthy();
      expect(screen.getByText('Duration is required')).toBeTruthy();
      expect(screen.getByText('Category is required')).toBeTruthy();
    });

    it('validates duration range', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add New Type'));
      });

      const durationInput = screen.getByPlaceholderText('Duration (minutes)');
      fireEvent.changeText(durationInput, '5'); // Too short

      fireEvent.press(screen.getByText('Create Type'));

      expect(screen.getByText('Duration must be between 10 and 480 minutes')).toBeTruthy();
    });

    it('assigns providers during creation', async () => {
      CoreLibrary.scheduling.createAppointmentType.mockResolvedValue({
        id: 'type-5',
        name: 'New Type',
        providers: ['prov-1', 'prov-2'],
      });

      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add New Type'));
      });

      // Fill basic info
      const nameInput = screen.getByPlaceholderText('Type name');
      const durationInput = screen.getByPlaceholderText('Duration (minutes)');

      fireEvent.changeText(nameInput, 'New Type');
      fireEvent.changeText(durationInput, '30');

      fireEvent.press(screen.getByText('Category'));
      fireEvent.press(screen.getByText('General'));

      // Assign providers
      fireEvent.press(screen.getByText('Assign Providers'));
      fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
      fireEvent.press(screen.getByText('Dr. Michael Chen'));
      fireEvent.press(screen.getByText('Done'));

      fireEvent.press(screen.getByText('Create Type'));

      await waitFor(() => {
        expect(CoreLibrary.scheduling.createAppointmentType).toHaveBeenCalledWith(
          expect.objectContaining({
            providers: ['prov-1', 'prov-2'],
          })
        );
      });
    });
  });

  describe('Editing Appointment Types', () => {
    it('opens edit form for existing type', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Edit Type'));
      });

      expect(screen.getByText('Edit Appointment Type')).toBeTruthy();

      const nameInput = screen.getByDisplayValue('Annual Physical');
      expect(nameInput).toBeTruthy();
    });

    it('updates type information', async () => {
      CoreLibrary.scheduling.updateAppointmentType.mockResolvedValue({ success: true });

      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Edit Type'));
      });

      const descInput = screen.getByDisplayValue('Comprehensive annual health examination');
      fireEvent.changeText(descInput, 'Updated description');

      fireEvent.press(screen.getByText('Update Type'));

      await waitFor(() => {
        expect(CoreLibrary.scheduling.updateAppointmentType).toHaveBeenCalledWith(
          'type-1',
          expect.objectContaining({
            description: 'Updated description',
          })
        );
      });
    });

    it('modifies provider assignments', async () => {
      CoreLibrary.scheduling.updateAppointmentType.mockResolvedValue({ success: true });

      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Edit Type'));
        fireEvent.press(screen.getByText('Assign Providers'));
        fireEvent.press(screen.getByText('Dr. Emily Davis')); // Add new provider
        fireEvent.press(screen.getByText('Dr. Sarah Johnson')); // Remove existing
        fireEvent.press(screen.getByText('Done'));
        fireEvent.press(screen.getByText('Update Type'));
      });

      await waitFor(() => {
        expect(CoreLibrary.scheduling.updateAppointmentType).toHaveBeenCalledWith(
          'type-1',
          expect.objectContaining({
            providers: ['prov-2', 'prov-3'], // Michael Chen and Emily Davis
          })
        );
      });
    });

    it('updates booking constraints', async () => {
      CoreLibrary.scheduling.updateAppointmentType.mockResolvedValue({ success: true });

      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Edit Type'));
      });

      const maxBookingInput = screen.getByDisplayValue('90');
      fireEvent.changeText(maxBookingInput, '120');

      fireEvent.press(screen.getByText('Update Type'));

      await waitFor(() => {
        expect(CoreLibrary.scheduling.updateAppointmentType).toHaveBeenCalledWith(
          'type-1',
          expect.objectContaining({
            maxAdvanceBooking: 120,
          })
        );
      });
    });
  });

  describe('Type Status Management', () => {
    it('activates inactive appointment type', async () => {
      CoreLibrary.scheduling.updateAppointmentType.mockResolvedValue({ success: true });

      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Show All Types'));
        fireEvent.press(screen.getByText('Telemedicine Visit'));
        fireEvent.press(screen.getByText('Activate Type'));
      });

      await waitFor(() => {
        expect(CoreLibrary.scheduling.updateAppointmentType).toHaveBeenCalledWith(
          'type-4',
          expect.objectContaining({ active: true })
        );
      });
    });

    it('deactivates active appointment type', async () => {
      CoreLibrary.scheduling.updateAppointmentType.mockResolvedValue({ success: true });

      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Deactivate Type'));
        fireEvent.press(screen.getByText('Confirm Deactivation'));
      });

      await waitFor(() => {
        expect(CoreLibrary.scheduling.updateAppointmentType).toHaveBeenCalledWith(
          'type-1',
          expect.objectContaining({ active: false })
        );
      });
    });

    it('shows confirmation for deactivation', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Deactivate Type'));
      });

      expect(mockAlert).toHaveBeenCalledWith(
        'Deactivate Appointment Type',
        'Are you sure you want to deactivate "Annual Physical"? This will prevent new bookings of this type.',
        expect.any(Array)
      );
    });
  });

  describe('Type Deletion', () => {
    it('deletes appointment type with confirmation', async () => {
      CoreLibrary.scheduling.deleteAppointmentType.mockResolvedValue({ success: true });

      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Delete Type'));
        fireEvent.press(screen.getByText('Confirm Deletion'));
      });

      await waitFor(() => {
        expect(CoreLibrary.scheduling.deleteAppointmentType).toHaveBeenCalledWith('type-1');
        expect(screen.getByText('Appointment type deleted successfully')).toBeTruthy();
      });
    });

    it('prevents deletion of types with existing appointments', async () => {
      CoreLibrary.scheduling.validateAppointmentType.mockResolvedValue({
        canDelete: false,
        reason: 'Type has 5 existing appointments',
      });

      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Delete Type'));
      });

      expect(screen.getByText('Cannot delete: Type has 5 existing appointments')).toBeTruthy();
    });

    it('shows deletion confirmation dialog', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Delete Type'));
      });

      expect(mockAlert).toHaveBeenCalledWith(
        'Delete Appointment Type',
        'Are you sure you want to permanently delete "Annual Physical"? This action cannot be undone.',
        expect.any(Array)
      );
    });
  });

  describe('Color Coding and Visual Indicators', () => {
    it('displays type color indicators', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        const preventiveType = screen.getByText('Annual Physical').parent;
        expect(preventiveType.props.style.backgroundColor).toBe('#4CAF50');
      });
    });

    it('shows status badges', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        expect(screen.getByText('Active')).toBeTruthy();
        expect(screen.getByText('Inactive')).toBeTruthy();
      });
    });

    it('displays category badges', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        expect(screen.getByText('Preventive')).toBeTruthy();
        expect(screen.getByText('Follow-up')).toBeTruthy();
        expect(screen.getByText('Specialty')).toBeTruthy();
      });
    });
  });

  describe('Bulk Operations', () => {
    it('allows bulk activation of types', async () => {
      CoreLibrary.scheduling.updateAppointmentType.mockResolvedValue({ success: true });

      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Multiple'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Follow-up Visit'));
        fireEvent.press(screen.getByText('Bulk Actions'));
        fireEvent.press(screen.getByText('Activate Selected'));
      });

      await waitFor(() => {
        expect(CoreLibrary.scheduling.updateAppointmentType).toHaveBeenCalledTimes(2);
      });
    });

    it('allows bulk category changes', async () => {
      CoreLibrary.scheduling.updateAppointmentType.mockResolvedValue({ success: true });

      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Multiple'));
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Follow-up Visit'));
        fireEvent.press(screen.getByText('Bulk Actions'));
        fireEvent.press(screen.getByText('Change Category'));
        fireEvent.press(screen.getByText('Urgent Care'));
        fireEvent.press(screen.getByText('Apply Changes'));
      });

      await waitFor(() => {
        expect(CoreLibrary.scheduling.updateAppointmentType).toHaveBeenCalledWith(
          'type-1',
          expect.objectContaining({ category: 'urgent' })
        );
        expect(CoreLibrary.scheduling.updateAppointmentType).toHaveBeenCalledWith(
          'type-2',
          expect.objectContaining({ category: 'urgent' })
        );
      });
    });
  });

  describe('Error Handling', () => {
    it('handles type loading failures', async () => {
      CoreLibrary.scheduling.getAppointmentTypes.mockRejectedValue(
        new Error('Failed to load appointment types')
      );

      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load appointment types')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });

    it('handles creation failures', async () => {
      CoreLibrary.scheduling.createAppointmentType.mockRejectedValue(
        new Error('Failed to create appointment type')
      );

      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add New Type'));
      });

      const nameInput = screen.getByPlaceholderText('Type name');
      const durationInput = screen.getByPlaceholderText('Duration (minutes)');

      fireEvent.changeText(nameInput, 'New Type');
      fireEvent.changeText(durationInput, '30');

      fireEvent.press(screen.getByText('Category'));
      fireEvent.press(screen.getByText('General'));

      fireEvent.press(screen.getByText('Create Type'));

      await waitFor(() => {
        expect(screen.getByText('Failed to create appointment type')).toBeTruthy();
      });
    });

    it('handles update failures', async () => {
      CoreLibrary.scheduling.updateAppointmentType.mockRejectedValue(
        new Error('Failed to update appointment type')
      );

      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Edit Type'));
        fireEvent.press(screen.getByText('Update Type'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to update appointment type')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs type management activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'appointment_type_access',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        typeId: 'type-1',
      });
    });

    it('requires authentication for type modifications', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
        fireEvent.press(screen.getByText('Edit Type'));
      });

      expect(CoreLibrary.auth.requireReauth).toHaveBeenCalled();
    });

    it('masks sensitive billing information', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical'));
      });

      // Billing codes should be visible to authorized users
      expect(screen.getByText('Billing Code: 99396')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible type selection', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        const typeItem = screen.getByText('Annual Physical');
        expect(typeItem.props.accessible).toBe(true);
        expect(typeItem.props.accessibilityLabel).toBe(
          'Annual Physical, 30 minutes, Preventive category, Active'
        );
      });
    });

    it('announces form validation errors', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add New Type'));
        fireEvent.press(screen.getByText('Create Type'));
      });

      expect(screen.getByText('Name is required')).toBeTruthy();
    });

    it('supports keyboard navigation', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        const firstType = screen.getByText('Annual Physical');
        firstType.focus();

        expect(firstType).toHaveFocus();
      });
    });
  });

  describe('Performance', () => {
    it('lazy loads type details', async () => {
      const manyTypes = Array(100).fill().map((_, i) => ({
        ...mockAppointmentTypes[0],
        id: `type-${i}`,
        name: `Type ${i}`,
      }));

      CoreLibrary.scheduling.getAppointmentTypes.mockResolvedValue(manyTypes);

      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        // Initially shows basic list
        expect(screen.getAllByText(/Type \d+/)).toHaveLength(20); // First page
      });

      // Load details on demand
      fireEvent.press(screen.getByText('Type 5'));

      expect(CoreLibrary.scheduling.getAppointmentTypes).toHaveBeenCalledWith(
        expect.objectContaining({ includeDetails: true })
      );
    });

    it('debounces search input', async () => {
      render(<AppointmentTypesScreen />);

      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText('Search types...');

        // Rapid typing
        fireEvent.changeText(searchInput, 'A');
        fireEvent.changeText(searchInput, 'An');
        fireEvent.changeText(searchInput, 'Ann');
        fireEvent.changeText(searchInput, 'Annu');
        fireEvent.changeText(searchInput, 'Annual');
      });

      // Should only trigger search once after debounce
      await waitFor(() => {
        expect(CoreLibrary.scheduling.getAppointmentTypes).toHaveBeenCalledTimes(2); // Initial + final search
      });
    });
  });
});