/**
 * MedicalRecordsScreen.test.js
 * Comprehensive test suite for medical records functionality
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import MedicalRecordsScreen from '../records/MedicalRecordsScreen';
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

// Mock NetInfo for offline detection
jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(),
  fetch: jest.fn(),
}));

// Mock expo-document-picker for file uploads
jest.mock('expo-document-picker', () => ({
  getDocumentAsync: jest.fn(),
}));

// Mock expo-sharing for document sharing
jest.mock('expo-sharing', () => ({
  shareAsync: jest.fn(),
}));

describe('MedicalRecordsScreen', () => {
  const mockMedicalRecords = {
    visits: [
      {
        id: 'visit-1',
        date: '2024-01-15',
        provider: 'Dr. Smith',
        type: 'Annual Checkup',
        notes: 'Patient in good health',
        diagnosis: ['Z00.00 - Encounter for general adult medical examination'],
      },
    ],
    testResults: [
      {
        id: 'test-1',
        date: '2024-01-15',
        type: 'Blood Panel',
        status: 'completed',
        results: [
          { name: 'Glucose', value: '95', unit: 'mg/dL', normalRange: '70-100' },
          { name: 'Cholesterol', value: '180', unit: 'mg/dL', normalRange: '<200' },
        ],
      },
    ],
    prescriptions: [
      {
        id: 'rx-1',
        medication: 'Lisinopril',
        dosage: '10mg',
        frequency: 'Once daily',
        startDate: '2024-01-15',
        endDate: '2024-07-15',
        prescribingProvider: 'Dr. Smith',
        status: 'active',
      },
    ],
    documents: [
      {
        id: 'doc-1',
        name: 'Lab Results - Jan 2024',
        type: 'lab_result',
        uploadDate: '2024-01-15',
        fileUrl: 'https://example.com/lab-results.pdf',
        fileSize: '2.5 MB',
      },
    ],
    imaging: [
      {
        id: 'img-1',
        type: 'X-Ray',
        bodyPart: 'Chest',
        date: '2024-01-10',
        findings: 'Normal chest X-ray',
        imageUrl: 'https://example.com/xray.jpg',
      },
    ],
    vaccinations: [
      {
        id: 'vac-1',
        vaccine: 'COVID-19',
        date: '2023-12-01',
        dose: '2nd dose',
        provider: 'CVS Pharmacy',
      },
    ],
    allergies: [
      {
        id: 'allergy-1',
        allergen: 'Penicillin',
        reaction: 'Rash',
        severity: 'Moderate',
        dateIdentified: '2020-05-10',
        status: 'active',
      },
    ],
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.records = {
      getMedicalRecords: jest.fn().mockResolvedValue(mockMedicalRecords),
      uploadDocument: jest.fn(),
      downloadDocument: jest.fn(),
      shareDocument: jest.fn(),
      searchRecords: jest.fn(),
    };
  });

  describe('Initial Render and Data Loading', () => {
    it('renders medical records interface with tabs', () => {
      render(<MedicalRecordsScreen />);

      expect(screen.getByText('Medical Records')).toBeTruthy();
      expect(screen.getByText('Overview')).toBeTruthy();
      expect(screen.getByText('Visits')).toBeTruthy();
      expect(screen.getByText('Test Results')).toBeTruthy();
      expect(screen.getByText('Prescriptions')).toBeTruthy();
      expect(screen.getByText('Documents')).toBeTruthy();
    });

    it('loads medical records data on mount', () => {
      render(<MedicalRecordsScreen />);

      expect(CoreLibrary.records.getMedicalRecords).toHaveBeenCalled();
    });

    it('displays loading state initially', () => {
      render(<MedicalRecordsScreen />);

      expect(screen.getByText('Loading medical records...')).toBeTruthy();
    });

    it('displays records overview by default', async () => {
      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        expect(screen.getByText('Recent Visits')).toBeTruthy();
        expect(screen.getByText('Active Prescriptions')).toBeTruthy();
        expect(screen.getByText('Pending Test Results')).toBeTruthy();
      });
    });
  });

  describe('Tab Navigation', () => {
    it('switches between record categories', async () => {
      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Visits'));
      });

      expect(screen.getByText('Visit History')).toBeTruthy();
      expect(screen.getByText('Annual Checkup')).toBeTruthy();
    });

    it('maintains tab state when switching', async () => {
      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        // Switch to prescriptions tab
        fireEvent.press(screen.getByText('Prescriptions'));
        expect(screen.getByText('Current Medications')).toBeTruthy();

        // Switch back to overview
        fireEvent.press(screen.getByText('Overview'));
        expect(screen.getByText('Medical Records Overview')).toBeTruthy();
      });
    });
  });

  describe('Visits Tab', () => {
    it('displays visit history with details', async () => {
      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Visits'));
      });

      expect(screen.getByText('Annual Checkup')).toBeTruthy();
      expect(screen.getByText('Dr. Smith')).toBeTruthy();
      expect(screen.getByText('Jan 15, 2024')).toBeTruthy();
    });

    it('shows visit details in expandable format', async () => {
      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Visits'));
      });

      const visitItem = screen.getByText('Annual Checkup');
      fireEvent.press(visitItem);

      expect(screen.getByText('Patient in good health')).toBeTruthy();
      expect(screen.getByText('Z00.00 - Encounter for general adult medical examination')).toBeTruthy();
    });

    it('allows filtering visits by date range', async () => {
      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Visits'));
      });

      fireEvent.press(screen.getByText('Filter'));
      fireEvent.press(screen.getByText('Last 3 Months'));

      expect(CoreLibrary.records.getMedicalRecords).toHaveBeenCalledWith(
        expect.objectContaining({
          dateRange: 'last3Months',
        })
      );
    });
  });

  describe('Test Results Tab', () => {
    it('displays test results with status indicators', async () => {
      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Results'));
      });

      expect(screen.getByText('Blood Panel')).toBeTruthy();
      expect(screen.getByText('Completed')).toBeTruthy();
    });

    it('shows detailed test results', async () => {
      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Results'));
      });

      const testItem = screen.getByText('Blood Panel');
      fireEvent.press(testItem);

      expect(screen.getByText('Glucose: 95 mg/dL')).toBeTruthy();
      expect(screen.getByText('Cholesterol: 180 mg/dL')).toBeTruthy();
      expect(screen.getByText('Normal Range: 70-100')).toBeTruthy();
    });

    it('highlights abnormal results', async () => {
      const abnormalResults = {
        ...mockMedicalRecords,
        testResults: [
          {
            id: 'test-2',
            type: 'Liver Function',
            status: 'completed',
            results: [
              { name: 'ALT', value: '150', unit: 'U/L', normalRange: '7-56', abnormal: true },
            ],
          },
        ],
      };

      CoreLibrary.records.getMedicalRecords.mockResolvedValue(abnormalResults);

      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Results'));
      });

      expect(screen.getByText('ALT: 150 U/L')).toHaveStyle({ color: 'red' });
      expect(screen.getByText('⚠️ Abnormal')).toBeTruthy();
    });
  });

  describe('Prescriptions Tab', () => {
    it('displays active prescriptions', async () => {
      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Prescriptions'));
      });

      expect(screen.getByText('Lisinopril')).toBeTruthy();
      expect(screen.getByText('10mg')).toBeTruthy();
      expect(screen.getByText('Once daily')).toBeTruthy();
    });

    it('shows prescription status indicators', async () => {
      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Prescriptions'));
      });

      expect(screen.getByText('Active')).toBeTruthy();
    });

    it('allows requesting prescription refill', async () => {
      CoreLibrary.records.requestRefill = jest.fn().mockResolvedValue({ success: true });

      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Prescriptions'));
      });

      const refillButton = screen.getByText('Request Refill');
      fireEvent.press(refillButton);

      await waitFor(() => {
        expect(CoreLibrary.records.requestRefill).toHaveBeenCalledWith('rx-1');
        expect(screen.getByText('Refill request sent successfully')).toBeTruthy();
      });
    });
  });

  describe('Documents Tab', () => {
    it('displays uploaded documents with metadata', async () => {
      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Documents'));
      });

      expect(screen.getByText('Lab Results - Jan 2024')).toBeTruthy();
      expect(screen.getByText('2.5 MB')).toBeTruthy();
      expect(screen.getByText('Jan 15, 2024')).toBeTruthy();
    });

    it('allows downloading documents', async () => {
      CoreLibrary.records.downloadDocument.mockResolvedValue({
        success: true,
        filePath: '/downloads/lab-results.pdf',
      });

      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Documents'));
      });

      const downloadButton = screen.getByText('Download');
      fireEvent.press(downloadButton);

      await waitFor(() => {
        expect(CoreLibrary.records.downloadDocument).toHaveBeenCalledWith('doc-1');
      });
    });

    it('allows sharing documents', async () => {
      const { shareAsync } = require('expo-sharing');
      shareAsync.mockResolvedValue();

      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Documents'));
      });

      const shareButton = screen.getByText('Share');
      fireEvent.press(shareButton);

      await waitFor(() => {
        expect(shareAsync).toHaveBeenCalled();
      });
    });
  });

  describe('Document Upload', () => {
    it('allows uploading new documents', async () => {
      const { getDocumentAsync } = require('expo-document-picker');
      getDocumentAsync.mockResolvedValue({
        type: 'success',
        name: 'new-lab-results.pdf',
        size: 1024000,
        uri: 'file://new-lab-results.pdf',
      });

      CoreLibrary.records.uploadDocument.mockResolvedValue({
        success: true,
        document: { id: 'doc-2', name: 'new-lab-results.pdf' },
      });

      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Documents'));
      });

      const uploadButton = screen.getByText('Upload Document');
      fireEvent.press(uploadButton);

      await waitFor(() => {
        expect(getDocumentAsync).toHaveBeenCalled();
        expect(CoreLibrary.records.uploadDocument).toHaveBeenCalled();
        expect(screen.getByText('Document uploaded successfully')).toBeTruthy();
      });
    });

    it('validates file size limits', async () => {
      const { getDocumentAsync } = require('expo-document-picker');
      getDocumentAsync.mockResolvedValue({
        type: 'success',
        name: 'large-file.pdf',
        size: 100000000, // 100MB - over limit
        uri: 'file://large-file.pdf',
      });

      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Documents'));
      });

      fireEvent.press(screen.getByText('Upload Document'));

      await waitFor(() => {
        expect(screen.getByText('File size exceeds 10MB limit')).toBeTruthy();
      });
    });
  });

  describe('Search Functionality', () => {
    it('allows searching across all records', async () => {
      CoreLibrary.records.searchRecords.mockResolvedValue({
        visits: [],
        testResults: [mockMedicalRecords.testResults[0]],
        prescriptions: [],
        documents: [],
      });

      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText('Search medical records...');
        fireEvent.changeText(searchInput, 'blood panel');
      });

      await waitFor(() => {
        expect(CoreLibrary.records.searchRecords).toHaveBeenCalledWith('blood panel');
        expect(screen.getByText('Blood Panel')).toBeTruthy();
      });
    });

    it('filters results by category', async () => {
      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText('Search medical records...');
        fireEvent.changeText(searchInput, 'lisinopril');

        fireEvent.press(screen.getByText('Prescriptions Only'));
      });

      await waitFor(() => {
        expect(CoreLibrary.records.searchRecords).toHaveBeenCalledWith(
          'lisinopril',
          expect.objectContaining({ category: 'prescriptions' })
        );
      });
    });
  });

  describe('Offline Mode', () => {
    it('shows offline indicator when not connected', () => {
      const { fetch } = require('@react-native-community/netinfo');
      fetch.mockResolvedValue({ isConnected: false });

      render(<MedicalRecordsScreen />);

      expect(screen.getByText('Offline Mode')).toBeTruthy();
      expect(screen.getByText('Some features may be limited')).toBeTruthy();
    });

    it('queues uploads when offline', async () => {
      const { fetch } = require('@react-native-community/netinfo');
      fetch.mockResolvedValue({ isConnected: false });

      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Documents'));
      });

      fireEvent.press(screen.getByText('Upload Document'));

      expect(screen.getByText('Upload queued for when online')).toBeTruthy();
    });

    it('syncs queued changes when back online', () => {
      const { addEventListener } = require('@react-native-community/netinfo');

      render(<MedicalRecordsScreen />);

      // Simulate coming back online
      const netInfoCallback = addEventListener.mock.calls[0][0];
      netInfoCallback({ isConnected: true });

      expect(screen.getByText('Syncing changes...')).toBeTruthy();
    });
  });

  describe('Allergies and Vaccinations', () => {
    it('displays allergies with severity indicators', async () => {
      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Allergies'));
      });

      expect(screen.getByText('Penicillin')).toBeTruthy();
      expect(screen.getByText('Rash')).toBeTruthy();
      expect(screen.getByText('Moderate')).toBeTruthy();
    });

    it('displays vaccination history', async () => {
      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Vaccinations'));
      });

      expect(screen.getByText('COVID-19')).toBeTruthy();
      expect(screen.getByText('2nd dose')).toBeTruthy();
      expect(screen.getByText('CVS Pharmacy')).toBeTruthy();
    });
  });

  describe('Imaging Records', () => {
    it('displays imaging studies with thumbnails', async () => {
      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Imaging'));
      });

      expect(screen.getByText('Chest X-Ray')).toBeTruthy();
      expect(screen.getByText('Normal chest X-ray')).toBeTruthy();

      const imageThumbnail = screen.getByTestId('imaging-thumbnail-1');
      expect(imageThumbnail.props.source.uri).toBe('https://example.com/xray.jpg');
    });

    it('allows viewing full-size images', async () => {
      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Imaging'));
      });

      const viewButton = screen.getByText('View Image');
      fireEvent.press(viewButton);

      expect(screen.getByTestId('full-size-image-modal')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles failed data loading', async () => {
      CoreLibrary.records.getMedicalRecords.mockRejectedValue(
        new Error('Failed to load records')
      );

      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load medical records')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });

    it('handles document download errors', async () => {
      CoreLibrary.records.downloadDocument.mockRejectedValue(
        new Error('Download failed')
      );

      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Documents'));
      });

      fireEvent.press(screen.getByText('Download'));

      await waitFor(() => {
        expect(screen.getByText('Failed to download document')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('includes record access logging', async () => {
      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        // Access should be logged for HIPAA compliance
        expect(CoreLibrary.audit).toHaveBeenCalledWith({
          action: 'medical_records_access',
          userId: expect.any(String),
          timestamp: expect.any(Date),
          recordType: 'overview',
        });
      });
    });

    it('shows data privacy notice', () => {
      render(<MedicalRecordsScreen />);

      expect(screen.getByText('Protected Health Information')).toBeTruthy();
      expect(screen.getByText('Your medical records are protected under HIPAA')).toBeTruthy();
    });

    it('requires authentication for sensitive operations', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Documents'));
      });

      fireEvent.press(screen.getByText('View Sensitive Document'));

      await waitFor(() => {
        expect(CoreLibrary.auth.requireReauth).toHaveBeenCalled();
      });
    });
  });

  describe('Accessibility', () => {
    it('provides accessible tab navigation', () => {
      render(<MedicalRecordsScreen />);

      const visitsTab = screen.getByText('Visits');
      expect(visitsTab.props.accessible).toBe(true);
      expect(visitsTab.props.accessibilityRole).toBe('tab');
    });

    it('supports screen reader for record details', async () => {
      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Visits'));
      });

      const visitItem = screen.getByText('Annual Checkup');
      expect(visitItem.props.accessibilityLabel).toBe('Visit with Dr. Smith on January 15, 2024');
    });

    it('announces loading states', () => {
      render(<MedicalRecordsScreen />);

      expect(screen.getByText('Loading medical records...')).toBeTruthy();
      expect(screen.getByTestId('loading-indicator')).toHaveProp('accessible', true);
    });
  });

  describe('Performance', () => {
    it('implements pagination for large record sets', async () => {
      const largeRecordSet = {
        ...mockMedicalRecords,
        visits: Array(100).fill().map((_, i) => ({
          id: `visit-${i}`,
          date: '2024-01-15',
          provider: 'Dr. Smith',
          type: 'Checkup',
          notes: `Visit ${i}`,
        })),
      };

      CoreLibrary.records.getMedicalRecords.mockResolvedValue(largeRecordSet);

      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Visits'));
      });

      expect(screen.getByText('1-20 of 100')).toBeTruthy();
      expect(screen.getByText('Next')).toBeTruthy();
    });

    it('caches frequently accessed records', async () => {
      render(<MedicalRecordsScreen />);

      await waitFor(() => {
        // First load
        expect(CoreLibrary.records.getMedicalRecords).toHaveBeenCalledTimes(1);
      });

      // Navigate away and back
      fireEvent.press(screen.getByText('Test Results'));
      fireEvent.press(screen.getByText('Overview'));

      // Should use cached data
      expect(CoreLibrary.records.getMedicalRecords).toHaveBeenCalledTimes(1);
    });
  });
});