/**
 * PatientSearchScreen.test.js
 * Comprehensive test suite for patient search and filtering functionality
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import PatientSearchScreen from '../records/PatientSearchScreen';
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

// Mock expo-haptics for feedback
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
}));

describe('PatientSearchScreen', () => {
  const mockPatients = [
    {
      id: 'pat-1',
      firstName: 'John',
      lastName: 'Doe',
      dateOfBirth: '1985-03-15',
      gender: 'male',
      phone: '(555) 123-4567',
      email: 'john.doe@email.com',
      address: {
        street: '123 Main St',
        city: 'Anytown',
        state: 'CA',
        zipCode: '12345',
      },
      emergencyContact: {
        name: 'Jane Doe',
        relationship: 'wife',
        phone: '(555) 987-6543',
      },
      insurance: {
        provider: 'Blue Cross',
        memberId: 'BC123456',
      },
      lastVisit: '2024-01-15',
      nextAppointment: '2024-02-01',
      medicalRecordNumber: 'MRN123456',
      status: 'active',
    },
    {
      id: 'pat-2',
      firstName: 'Jane',
      lastName: 'Smith',
      dateOfBirth: '1990-07-22',
      gender: 'female',
      phone: '(555) 234-5678',
      email: 'jane.smith@email.com',
      address: {
        street: '456 Oak Ave',
        city: 'Somewhere',
        state: 'NY',
        zipCode: '67890',
      },
      emergencyContact: {
        name: 'Bob Smith',
        relationship: 'husband',
        phone: '(555) 876-5432',
      },
      insurance: {
        provider: 'Aetna',
        memberId: 'AE789012',
      },
      lastVisit: '2024-01-10',
      nextAppointment: null,
      medicalRecordNumber: 'MRN789012',
      status: 'active',
    },
    {
      id: 'pat-3',
      firstName: 'Bob',
      lastName: 'Johnson',
      dateOfBirth: '1975-11-08',
      gender: 'male',
      phone: '(555) 345-6789',
      email: 'bob.johnson@email.com',
      address: {
        street: '789 Pine St',
        city: 'Elsewhere',
        state: 'TX',
        zipCode: '45678',
      },
      emergencyContact: {
        name: 'Alice Johnson',
        relationship: 'wife',
        phone: '(555) 765-4321',
      },
      insurance: {
        provider: 'United Healthcare',
        memberId: 'UH345678',
      },
      lastVisit: '2023-12-20',
      nextAppointment: '2024-01-25',
      medicalRecordNumber: 'MRN345678',
      status: 'inactive',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.patients = {
      searchPatients: jest.fn().mockResolvedValue(mockPatients),
      getPatientDetails: jest.fn(),
      getRecentPatients: jest.fn().mockResolvedValue(mockPatients.slice(0, 5)),
      getPatientsByProvider: jest.fn(),
      getPatientsByStatus: jest.fn(),
    };
  });

  describe('Initial Render and Search Interface', () => {
    it('renders patient search interface', () => {
      render(<PatientSearchScreen />);

      expect(screen.getByText('Patient Search')).toBeTruthy();
      expect(screen.getByPlaceholderText('Search by name, phone, email, or MRN...')).toBeTruthy();
      expect(screen.getByText('Recent Patients')).toBeTruthy();
      expect(screen.getByText('Advanced Filters')).toBeTruthy();
    });

    it('loads recent patients on mount', () => {
      render(<PatientSearchScreen />);

      expect(CoreLibrary.patients.getRecentPatients).toHaveBeenCalled();
    });

    it('displays loading state initially', () => {
      render(<PatientSearchScreen />);

      expect(screen.getByText('Loading recent patients...')).toBeTruthy();
    });

    it('displays recent patients list', async () => {
      render(<PatientSearchScreen />);

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeTruthy();
        expect(screen.getByText('Jane Smith')).toBeTruthy();
        expect(screen.getByText('Bob Johnson')).toBeTruthy();
      });
    });
  });

  describe('Basic Search Functionality', () => {
    it('performs search by name', async () => {
      CoreLibrary.patients.searchPatients.mockResolvedValue([mockPatients[0]]);

      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');
      fireEvent.changeText(searchInput, 'John Doe');

      await waitFor(() => {
        expect(CoreLibrary.patients.searchPatients).toHaveBeenCalledWith(
          'John Doe',
          expect.any(Object)
        );
        expect(screen.getByText('John Doe')).toBeTruthy();
        expect(screen.queryByText('Jane Smith')).toBeNull();
      });
    });

    it('searches by phone number', async () => {
      CoreLibrary.patients.searchPatients.mockResolvedValue([mockPatients[0]]);

      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');
      fireEvent.changeText(searchInput, '(555) 123-4567');

      await waitFor(() => {
        expect(CoreLibrary.patients.searchPatients).toHaveBeenCalledWith(
          '(555) 123-4567',
          expect.any(Object)
        );
      });
    });

    it('searches by email', async () => {
      CoreLibrary.patients.searchPatients.mockResolvedValue([mockPatients[1]]);

      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');
      fireEvent.changeText(searchInput, 'jane.smith@email.com');

      await waitFor(() => {
        expect(screen.getByText('Jane Smith')).toBeTruthy();
      });
    });

    it('searches by medical record number', async () => {
      CoreLibrary.patients.searchPatients.mockResolvedValue([mockPatients[0]]);

      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');
      fireEvent.changeText(searchInput, 'MRN123456');

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeTruthy();
      });
    });

    it('handles empty search results', async () => {
      CoreLibrary.patients.searchPatients.mockResolvedValue([]);

      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');
      fireEvent.changeText(searchInput, 'nonexistent patient');

      await waitFor(() => {
        expect(screen.getByText('No patients found')).toBeTruthy();
        expect(screen.getByText('Try adjusting your search criteria')).toBeTruthy();
      });
    });

    it('shows search suggestions', async () => {
      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');
      fireEvent.changeText(searchInput, 'Jo');

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeTruthy();
        expect(screen.getByText('Bob Johnson')).toBeTruthy();
      });
    });
  });

  describe('Advanced Filters', () => {
    it('opens advanced filters modal', async () => {
      render(<PatientSearchScreen />);

      fireEvent.press(screen.getByText('Advanced Filters'));

      expect(screen.getByText('Advanced Search Filters')).toBeTruthy();
      expect(screen.getByText('Age Range')).toBeTruthy();
      expect(screen.getByText('Gender')).toBeTruthy();
      expect(screen.getByText('Insurance Provider')).toBeTruthy();
    });

    it('filters by age range', async () => {
      CoreLibrary.patients.searchPatients.mockResolvedValue([mockPatients[1]]); // Jane Smith, age ~34

      render(<PatientSearchScreen />);

      fireEvent.press(screen.getByText('Advanced Filters'));

      const minAgeInput = screen.getByTestId('min-age-input');
      const maxAgeInput = screen.getByTestId('max-age-input');
      fireEvent.changeText(minAgeInput, '30');
      fireEvent.changeText(maxAgeInput, '40');

      fireEvent.press(screen.getByText('Apply Filters'));

      await waitFor(() => {
        expect(CoreLibrary.patients.searchPatients).toHaveBeenCalledWith(
          '',
          expect.objectContaining({
            ageRange: { min: 30, max: 40 },
          })
        );
      });
    });

    it('filters by gender', async () => {
      CoreLibrary.patients.searchPatients.mockResolvedValue([mockPatients[0], mockPatients[2]]);

      render(<PatientSearchScreen />);

      fireEvent.press(screen.getByText('Advanced Filters'));

      fireEvent.press(screen.getByText('Gender'));
      fireEvent.press(screen.getByText('Male'));

      fireEvent.press(screen.getByText('Apply Filters'));

      await waitFor(() => {
        expect(CoreLibrary.patients.searchPatients).toHaveBeenCalledWith(
          '',
          expect.objectContaining({
            gender: 'male',
          })
        );
      });
    });

    it('filters by insurance provider', async () => {
      CoreLibrary.patients.searchPatients.mockResolvedValue([mockPatients[0]]);

      render(<PatientSearchScreen />);

      fireEvent.press(screen.getByText('Advanced Filters'));

      const insuranceInput = screen.getByTestId('insurance-input');
      fireEvent.changeText(insuranceInput, 'Blue Cross');

      fireEvent.press(screen.getByText('Apply Filters'));

      await waitFor(() => {
        expect(CoreLibrary.patients.searchPatients).toHaveBeenCalledWith(
          '',
          expect.objectContaining({
            insuranceProvider: 'Blue Cross',
          })
        );
      });
    });

    it('filters by appointment status', async () => {
      CoreLibrary.patients.searchPatients.mockResolvedValue([mockPatients[0], mockPatients[2]]);

      render(<PatientSearchScreen />);

      fireEvent.press(screen.getByText('Advanced Filters'));

      fireEvent.press(screen.getByText('Has Upcoming Appointment'));
      fireEvent.press(screen.getByText('Apply Filters'));

      await waitFor(() => {
        expect(CoreLibrary.patients.searchPatients).toHaveBeenCalledWith(
          '',
          expect.objectContaining({
            hasUpcomingAppointment: true,
          })
        );
      });
    });

    it('filters by last visit date range', async () => {
      CoreLibrary.patients.searchPatients.mockResolvedValue([mockPatients[0], mockPatients[1]]);

      render(<PatientSearchScreen />);

      fireEvent.press(screen.getByText('Advanced Filters'));

      fireEvent.press(screen.getByText('Last Visit'));
      fireEvent.press(screen.getByText('Last 30 Days'));

      fireEvent.press(screen.getByText('Apply Filters'));

      await waitFor(() => {
        expect(CoreLibrary.patients.searchPatients).toHaveBeenCalledWith(
          '',
          expect.objectContaining({
            lastVisitRange: 'last30Days',
          })
        );
      });
    });

    it('combines multiple filters', async () => {
      CoreLibrary.patients.searchPatients.mockResolvedValue([mockPatients[0]]);

      render(<PatientSearchScreen />);

      fireEvent.press(screen.getByText('Advanced Filters'));

      // Set multiple filters
      fireEvent.press(screen.getByText('Gender'));
      fireEvent.press(screen.getByText('Male'));

      const minAgeInput = screen.getByTestId('min-age-input');
      fireEvent.changeText(minAgeInput, '30');

      const insuranceInput = screen.getByTestId('insurance-input');
      fireEvent.changeText(insuranceInput, 'Blue Cross');

      fireEvent.press(screen.getByText('Apply Filters'));

      await waitFor(() => {
        expect(CoreLibrary.patients.searchPatients).toHaveBeenCalledWith(
          '',
          expect.objectContaining({
            gender: 'male',
            ageRange: { min: 30, max: undefined },
            insuranceProvider: 'Blue Cross',
          })
        );
      });
    });

    it('clears all filters', async () => {
      render(<PatientSearchScreen />);

      fireEvent.press(screen.getByText('Advanced Filters'));

      // Set some filters
      const minAgeInput = screen.getByTestId('min-age-input');
      fireEvent.changeText(minAgeInput, '30');

      fireEvent.press(screen.getByText('Clear All'));

      expect(minAgeInput.props.value).toBe('');
    });
  });

  describe('Patient List Display', () => {
    it('displays patient information cards', async () => {
      render(<PatientSearchScreen />);

      await waitFor(() => {
        // Check patient card content
        expect(screen.getByText('John Doe')).toBeTruthy();
        expect(screen.getByText('Mar 15, 1985 (39 years old)')).toBeTruthy();
        expect(screen.getByText('(555) 123-4567')).toBeTruthy();
        expect(screen.getByText('Blue Cross')).toBeTruthy();
      });
    });

    it('shows patient status indicators', async () => {
      render(<PatientSearchScreen />);

      await waitFor(() => {
        expect(screen.getByText('Active')).toBeTruthy();
        expect(screen.getByText('Inactive')).toBeTruthy();
      });
    });

    it('displays next appointment information', async () => {
      render(<PatientSearchScreen />);

      await waitFor(() => {
        expect(screen.getByText('Next: Feb 1, 2024')).toBeTruthy();
        expect(screen.getByText('No upcoming appointment')).toBeTruthy();
      });
    });

    it('shows last visit date', async () => {
      render(<PatientSearchScreen />);

      await waitFor(() => {
        expect(screen.getByText('Last Visit: Jan 15, 2024')).toBeTruthy();
        expect(screen.getByText('Last Visit: Dec 20, 2023')).toBeTruthy();
      });
    });
  });

  describe('Patient Selection and Navigation', () => {
    it('navigates to patient details on selection', async () => {
      const mockRouter = require('expo-router').useRouter();

      render(<PatientSearchScreen />);

      await waitFor(() => {
        const patientCard = screen.getByText('John Doe');
        fireEvent.press(patientCard);
      });

      expect(mockRouter.push).toHaveBeenCalledWith('/patient/pat-1');
    });

    it('provides quick actions menu', async () => {
      render(<PatientSearchScreen />);

      await waitFor(() => {
        const menuButton = screen.getByTestId('patient-menu-1');
        fireEvent.press(menuButton);
      });

      expect(screen.getByText('View Details')).toBeTruthy();
      expect(screen.getByText('Schedule Appointment')).toBeTruthy();
      expect(screen.getByText('Call Patient')).toBeTruthy();
      expect(screen.getByText('Send Message')).toBeTruthy();
    });

    it('handles call patient action', async () => {
      const mockLinking = jest.spyOn(require('expo-linking'), 'openURL');

      render(<PatientSearchScreen />);

      await waitFor(() => {
        const menuButton = screen.getByTestId('patient-menu-1');
        fireEvent.press(menuButton);
        fireEvent.press(screen.getByText('Call Patient'));
      });

      expect(mockLinking).toHaveBeenCalledWith('tel:(555) 123-4567');
    });

    it('handles schedule appointment action', async () => {
      const mockRouter = require('expo-router').useRouter();

      render(<PatientSearchScreen />);

      await waitFor(() => {
        const menuButton = screen.getByTestId('patient-menu-1');
        fireEvent.press(menuButton);
        fireEvent.press(screen.getByText('Schedule Appointment'));
      });

      expect(mockRouter.push).toHaveBeenCalledWith('/schedule/new?patientId=pat-1');
    });
  });

  describe('Search Results Management', () => {
    it('sorts results by relevance', async () => {
      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');
      fireEvent.changeText(searchInput, 'John');

      await waitFor(() => {
        const patientCards = screen.getAllByTestId(/patient-card-/);
        // John Doe should appear first (exact match)
        expect(patientCards[0]).toHaveTextContent('John Doe');
      });
    });

    it('sorts by last name alphabetically', async () => {
      render(<PatientSearchScreen />);

      fireEvent.press(screen.getByText('Sort by Name'));

      await waitFor(() => {
        const patientCards = screen.getAllByTestId(/patient-card-/);
        expect(patientCards[0]).toHaveTextContent('John Doe');
        expect(patientCards[1]).toHaveTextContent('Bob Johnson');
        expect(patientCards[2]).toHaveTextContent('Jane Smith');
      });
    });

    it('sorts by last visit date', async () => {
      render(<PatientSearchScreen />);

      fireEvent.press(screen.getByText('Sort by Last Visit'));

      await waitFor(() => {
        const patientCards = screen.getAllByTestId(/patient-card-/);
        // Most recent first
        expect(patientCards[0]).toHaveTextContent('John Doe');
        expect(patientCards[1]).toHaveTextContent('Jane Smith');
        expect(patientCards[2]).toHaveTextContent('Bob Johnson');
      });
    });

    it('sorts by next appointment date', async () => {
      render(<PatientSearchScreen />);

      fireEvent.press(screen.getByText('Sort by Next Appointment'));

      await waitFor(() => {
        const patientCards = screen.getAllByTestId(/patient-card-/);
        // Soonest appointment first
        expect(patientCards[0]).toHaveTextContent('Bob Johnson');
        expect(patientCards[1]).toHaveTextContent('John Doe');
      });
    });
  });

  describe('Pagination and Performance', () => {
    it('implements pagination for large result sets', async () => {
      const manyPatients = Array(150).fill().map((_, i) => ({
        ...mockPatients[0],
        id: `pat-${i}`,
        firstName: `Patient${i}`,
        lastName: 'Test',
      }));

      CoreLibrary.patients.searchPatients.mockResolvedValue(manyPatients);

      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');
      fireEvent.changeText(searchInput, 'Patient');

      await waitFor(() => {
        // Shows first 20 results
        expect(screen.getAllByTestId(/patient-card-/)).toHaveLength(20);
        expect(screen.getByText('1-20 of 150')).toBeTruthy();
        expect(screen.getByText('Next')).toBeTruthy();
      });

      fireEvent.press(screen.getByText('Next'));

      await waitFor(() => {
        expect(screen.getByText('21-40 of 150')).toBeTruthy();
      });
    });

    it('shows loading indicator during search', async () => {
      // Delay the search response
      CoreLibrary.patients.searchPatients.mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve(mockPatients), 1000))
      );

      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');
      fireEvent.changeText(searchInput, 'test search');

      expect(screen.getByText('Searching...')).toBeTruthy();
    });

    it('caches recent searches', async () => {
      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');

      // First search
      fireEvent.changeText(searchInput, 'John');
      await waitFor(() => {
        expect(CoreLibrary.patients.searchPatients).toHaveBeenCalledTimes(1);
      });

      // Second search for same term
      fireEvent.changeText(searchInput, '');
      fireEvent.changeText(searchInput, 'John');

      // Should use cached results (same call count)
      expect(CoreLibrary.patients.searchPatients).toHaveBeenCalledTimes(1);
    });
  });

  describe('Error Handling', () => {
    it('handles search failures', async () => {
      CoreLibrary.patients.searchPatients.mockRejectedValue(
        new Error('Search service unavailable')
      );

      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');
      fireEvent.changeText(searchInput, 'test');

      await waitFor(() => {
        expect(screen.getByText('Search failed')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });

    it('handles network errors gracefully', async () => {
      CoreLibrary.patients.searchPatients.mockRejectedValue(
        new Error('Network error')
      );

      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');
      fireEvent.changeText(searchInput, 'test');

      await waitFor(() => {
        expect(screen.getByText('No internet connection')).toBeTruthy();
        expect(screen.getByText('Try again when online')).toBeTruthy();
      });
    });

    it('shows timeout message for slow searches', async () => {
      CoreLibrary.patients.searchPatients.mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve([]), 30000))
      );

      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');
      fireEvent.changeText(searchInput, 'slow search');

      await waitFor(() => {
        expect(screen.getByText('Search is taking longer than expected')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs search activities for audit', async () => {
      CoreLibrary.audit = jest.fn();

      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');
      fireEvent.changeText(searchInput, 'John');

      await waitFor(() => {
        expect(CoreLibrary.audit).toHaveBeenCalledWith({
          action: 'patient_search',
          userId: expect.any(String),
          timestamp: expect.any(Date),
          searchTerm: 'John',
          resultsCount: expect.any(Number),
        });
      });
    });

    it('masks sensitive information in search results', async () => {
      const sensitivePatient = {
        ...mockPatients[0],
        ssn: '123-45-6789',
        creditCard: '4111111111111111',
      };

      CoreLibrary.patients.searchPatients.mockResolvedValue([sensitivePatient]);

      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');
      fireEvent.changeText(searchInput, 'John');

      await waitFor(() => {
        // Sensitive data should not appear in search results
        expect(screen.queryByText('123-45-6789')).toBeNull();
        expect(screen.queryByText('4111111111111111')).toBeNull();
      });
    });

    it('requires authentication for search', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');
      fireEvent.changeText(searchInput, 'test');

      await waitFor(() => {
        expect(CoreLibrary.auth.requireReauth).toHaveBeenCalled();
      });
    });
  });

  describe('Accessibility', () => {
    it('provides accessible search input', () => {
      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');
      expect(searchInput.props.accessible).toBe(true);
      expect(searchInput.props.accessibilityLabel).toBe('Search patients');
      expect(searchInput.props.accessibilityHint).toBe('Enter patient name, phone, email, or medical record number');
    });

    it('announces search results count', async () => {
      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');
      fireEvent.changeText(searchInput, 'John');

      await waitFor(() => {
        expect(screen.getByTestId('results-announcer')).toHaveProp('accessible', true);
        expect(screen.getByTestId('results-announcer')).toHaveText('3 patients found');
      });
    });

    it('supports keyboard navigation', async () => {
      render(<PatientSearchScreen />);

      await waitFor(() => {
        const firstPatientCard = screen.getByTestId('patient-card-1');
        firstPatientCard.focus();

        expect(firstPatientCard).toHaveFocus();
      });
    });

    it('provides haptic feedback for interactions', async () => {
      const { impactAsync } = require('expo-haptics');

      render(<PatientSearchScreen />);

      await waitFor(() => {
        const patientCard = screen.getByText('John Doe');
        fireEvent.press(patientCard);
      });

      expect(impactAsync).toHaveBeenCalled();
    });
  });

  describe('Offline Mode', () => {
    it('shows offline indicator', () => {
      // Mock offline state
      CoreLibrary.network = { isOnline: false };

      render(<PatientSearchScreen />);

      expect(screen.getByText('Offline Mode')).toBeTruthy();
      expect(screen.getByText('Search limited to cached patients')).toBeTruthy();
    });

    it('searches cached patients when offline', async () => {
      CoreLibrary.network = { isOnline: false };
      CoreLibrary.patients.searchCachedPatients = jest.fn().mockResolvedValue([mockPatients[0]]);

      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');
      fireEvent.changeText(searchInput, 'John');

      await waitFor(() => {
        expect(CoreLibrary.patients.searchCachedPatients).toHaveBeenCalledWith('John');
      });
    });

    it('queues searches for when back online', async () => {
      CoreLibrary.network = { isOnline: false };

      render(<PatientSearchScreen />);

      const searchInput = screen.getByPlaceholderText('Search by name, phone, email, or MRN...');
      fireEvent.changeText(searchInput, 'test search');

      expect(screen.getByText('Search queued for when online')).toBeTruthy();
    });
  });
});