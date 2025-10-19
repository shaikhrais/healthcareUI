/**
 * ClaimsManagement.test.js
 * Comprehensive test suite for insurance claims management
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import ClaimsManagement from '../billing/ClaimsManagement';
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

// Mock expo-file-system for claim attachments
jest.mock('expo-file-system', () => ({
  documentDirectory: 'file:///test/',
  readAsStringAsync: jest.fn(),
  writeAsStringAsync: jest.fn(),
  deleteAsync: jest.fn(),
}));

describe('ClaimsManagement', () => {
  const mockPatient = {
    id: 'pat-1',
    name: 'John Doe',
    dateOfBirth: '1985-03-15',
    gender: 'male',
    insurance: {
      primary: {
        provider: 'Blue Cross Blue Shield',
        policyNumber: 'BCBS123456',
        payerId: 'BCBS001',
      },
      secondary: {
        provider: 'Aetna',
        policyNumber: 'AET789012',
        payerId: 'AETNA001',
      },
    },
  };

  const mockUser = {
    id: 'prov-1',
    name: 'Dr. Sarah Johnson',
    specialty: 'family-medicine',
    role: 'physician',
    npi: '1234567890',
    taxId: '987654321',
  };

  const mockClaims = [
    {
      id: 'claim-1',
      patientId: 'pat-1',
      providerId: 'prov-1',
      claimNumber: 'CLM2024001',
      status: 'submitted',
      submitDate: '2024-03-15',
      totalAmount: 125.00,
      allowedAmount: null,
      paidAmount: null,
      patientResponsibility: null,
      payerId: 'BCBS001',
      payerName: 'Blue Cross Blue Shield',
      charges: [
        {
          id: 'charge-1',
          cptCode: '99213',
          description: 'Office visit',
          amount: 100.00,
          status: 'submitted',
        },
        {
          id: 'charge-2',
          cptCode: '83036',
          description: 'HbA1c test',
          amount: 25.00,
          status: 'submitted',
        },
      ],
      attachments: [],
      notes: [],
      followUpDate: null,
      denialReason: null,
    },
    {
      id: 'claim-2',
      patientId: 'pat-1',
      providerId: 'prov-1',
      claimNumber: 'CLM2024002',
      status: 'paid',
      submitDate: '2024-02-15',
      processDate: '2024-02-28',
      totalAmount: 75.00,
      allowedAmount: 75.00,
      paidAmount: 60.00,
      patientResponsibility: 15.00,
      payerId: 'BCBS001',
      payerName: 'Blue Cross Blue Shield',
      charges: [
        {
          id: 'charge-3',
          cptCode: '99212',
          description: 'Office visit',
          amount: 75.00,
          status: 'paid',
          allowedAmount: 75.00,
          paidAmount: 60.00,
          adjustments: [
            { type: 'coinsurance', amount: 15.00 },
          ],
        },
      ],
      attachments: [],
      notes: [
        {
          id: 'note-1',
          date: '2024-02-28',
          type: 'payment',
          content: 'Payment received: $60.00',
          author: 'system',
        },
      ],
      followUpDate: null,
      denialReason: null,
    },
    {
      id: 'claim-3',
      patientId: 'pat-1',
      providerId: 'prov-1',
      claimNumber: 'CLM2024003',
      status: 'denied',
      submitDate: '2024-01-15',
      processDate: '2024-01-30',
      totalAmount: 150.00,
      allowedAmount: 0.00,
      paidAmount: 0.00,
      patientResponsibility: 150.00,
      payerId: 'AETNA001',
      payerName: 'Aetna',
      charges: [
        {
          id: 'charge-4',
          cptCode: '99214',
          description: 'Office visit',
          amount: 150.00,
          status: 'denied',
          denialReason: 'Not medically necessary',
        },
      ],
      attachments: [],
      notes: [
        {
          id: 'note-2',
          date: '2024-01-30',
          type: 'denial',
          content: 'Claim denied: Not medically necessary per policy guidelines',
          author: 'payer',
        },
      ],
      followUpDate: '2024-04-15',
      denialReason: 'Not medically necessary',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.claims = {
      getClaims: jest.fn().mockResolvedValue(mockClaims),
      getClaim: jest.fn(),
      submitClaim: jest.fn(),
      updateClaim: jest.fn(),
      appealClaim: jest.fn(),
      getClaimStatus: jest.fn(),
      getClaimHistory: jest.fn(),
      validateClaim: jest.fn(),
      generateClaimForm: jest.fn(),
      attachDocument: jest.fn(),
      getPayerRequirements: jest.fn(),
    };
    CoreLibrary.patients = {
      getPatient: jest.fn().mockResolvedValue(mockPatient),
    };
    CoreLibrary.auth = {
      getCurrentUser: jest.fn().mockResolvedValue(mockUser),
    };
  });

  describe('Initial Render and Claims Loading', () => {
    it('renders claims management interface', () => {
      render(<ClaimsManagement />);

      expect(screen.getByText('Claims Management')).toBeTruthy();
      expect(screen.getByText('Submit New Claim')).toBeTruthy();
      expect(screen.getByText('Claims History')).toBeTruthy();
      expect(screen.getByText('Filter by Status')).toBeTruthy();
    });

    it('loads claims on mount', () => {
      render(<ClaimsManagement />);

      expect(CoreLibrary.claims.getClaims).toHaveBeenCalled();
    });

    it('displays claims list', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        expect(screen.getByText('CLM2024001')).toBeTruthy();
        expect(screen.getByText('CLM2024002')).toBeTruthy();
        expect(screen.getByText('CLM2024003')).toBeTruthy();
        expect(screen.getByText('Submitted')).toBeTruthy();
        expect(screen.getByText('Paid')).toBeTruthy();
        expect(screen.getByText('Denied')).toBeTruthy();
      });
    });

    it('shows claim amounts and status', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        expect(screen.getByText('$125.00')).toBeTruthy();
        expect(screen.getByText('$75.00')).toBeTruthy();
        expect(screen.getByText('$150.00')).toBeTruthy();
        expect(screen.getByText('Paid: $60.00')).toBeTruthy();
        expect(screen.getByText('Patient Resp: $15.00')).toBeTruthy();
      });
    });
  });

  describe('Claim Submission', () => {
    it('opens claim submission form', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Submit New Claim'));
      });

      expect(screen.getByText('Submit Insurance Claim')).toBeTruthy();
      expect(screen.getByText('Select Patient')).toBeTruthy();
      expect(screen.getByText('Select Charges')).toBeTruthy();
    });

    it('submits claim with selected charges', async () => {
      CoreLibrary.claims.submitClaim.mockResolvedValue({
        id: 'claim-new',
        claimNumber: 'CLM2024004',
        success: true,
      });

      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Submit New Claim'));
      });

      // Select patient
      fireEvent.press(screen.getByText('Select Patient'));
      fireEvent.press(screen.getByText('John Doe'));

      // Select charges
      fireEvent.press(screen.getByText('Select Charges'));
      fireEvent.press(screen.getByText('99213 - Office visit ($100.00)'));
      fireEvent.press(screen.getByText('83036 - HbA1c test ($25.00)'));

      // Select payer
      fireEvent.press(screen.getByText('Select Payer'));
      fireEvent.press(screen.getByText('Blue Cross Blue Shield'));

      fireEvent.press(screen.getByText('Submit Claim'));

      await waitFor(() => {
        expect(CoreLibrary.claims.submitClaim).toHaveBeenCalledWith(
          expect.objectContaining({
            patientId: 'pat-1',
            providerId: 'prov-1',
            payerId: 'BCBS001',
            charges: ['charge-1', 'charge-2'],
            totalAmount: 125.00,
          })
        );
        expect(screen.getByText('Claim submitted successfully')).toBeTruthy();
        expect(screen.getByText('Claim Number: CLM2024004')).toBeTruthy();
      });
    });

    it('validates claim data before submission', async () => {
      CoreLibrary.claims.validateClaim.mockResolvedValue({
        valid: false,
        errors: [
          'Missing diagnosis codes',
          'Invalid CPT modifier combination',
        ],
      });

      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Submit New Claim'));
      });

      // Select patient and charges
      fireEvent.press(screen.getByText('Select Patient'));
      fireEvent.press(screen.getByText('John Doe'));
      fireEvent.press(screen.getByText('Select Charges'));
      fireEvent.press(screen.getByText('99213 - Office visit ($100.00)'));

      fireEvent.press(screen.getByText('Submit Claim'));

      await waitFor(() => {
        expect(screen.getByText('Missing diagnosis codes')).toBeTruthy();
        expect(screen.getByText('Invalid CPT modifier combination')).toBeTruthy();
      });
    });

    it('attaches supporting documentation', async () => {
      const { readAsStringAsync } = require('expo-file-system');
      readAsStringAsync.mockResolvedValue('base64-encoded-pdf');

      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Submit New Claim'));
        fireEvent.press(screen.getByText('Attach Documents'));
      });

      // Simulate file selection
      fireEvent(screen.getByTestId('file-picker'), 'onFileSelected', {
        uri: 'file:///test/medical_records.pdf',
        name: 'medical_records.pdf',
        type: 'application/pdf',
      });

      expect(screen.getByText('medical_records.pdf')).toBeTruthy();
    });

    it('generates claim form automatically', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Submit New Claim'));
        fireEvent.press(screen.getByText('Generate Claim Form'));
      });

      expect(screen.getByText('CMS-1500 form generated')).toBeTruthy();
    });
  });

  describe('Claim Status Tracking', () => {
    it('displays detailed claim information', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('CLM2024002'));
      });

      expect(screen.getByText('Claim Details')).toBeTruthy();
      expect(screen.getByText('Status: Paid')).toBeTruthy();
      expect(screen.getByText('Submitted: February 15, 2024')).toBeTruthy();
      expect(screen.getByText('Processed: February 28, 2024')).toBeTruthy();
      expect(screen.getByText('Allowed Amount: $75.00')).toBeTruthy();
      expect(screen.getByText('Paid Amount: $60.00')).toBeTruthy();
    });

    it('shows claim processing timeline', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('CLM2024002'));
        fireEvent.press(screen.getByText('View Timeline'));
      });

      expect(screen.getByText('Claim Timeline')).toBeTruthy();
      expect(screen.getByText('February 15, 2024 - Submitted')).toBeTruthy();
      expect(screen.getByText('February 28, 2024 - Paid')).toBeTruthy();
    });

    it('displays payer communications', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('CLM2024003'));
        fireEvent.press(screen.getByText('View Notes'));
      });

      expect(screen.getByText('Claim denied: Not medically necessary per policy guidelines')).toBeTruthy();
      expect(screen.getByText('Author: payer')).toBeTruthy();
    });

    it('updates claim status automatically', async () => {
      CoreLibrary.claims.getClaimStatus.mockResolvedValue({
        status: 'paid',
        processDate: '2024-03-16',
        paidAmount: 100.00,
        patientResponsibility: 25.00,
      });

      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('CLM2024001'));
        fireEvent.press(screen.getByText('Check Status'));
      });

      await waitFor(() => {
        expect(screen.getByText('Status updated to Paid')).toBeTruthy();
        expect(screen.getByText('Paid Amount: $100.00')).toBeTruthy();
      });
    });
  });

  describe('Claim Appeals', () => {
    it('initiates appeal for denied claim', async () => {
      CoreLibrary.claims.appealClaim.mockResolvedValue({
        id: 'appeal-1',
        success: true,
      });

      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('CLM2024003'));
        fireEvent.press(screen.getByText('Appeal Claim'));
      });

      expect(screen.getByText('Appeal Denied Claim')).toBeTruthy();

      const reasonInput = screen.getByPlaceholderText('Appeal reason');
      const detailsInput = screen.getByPlaceholderText('Additional details');

      fireEvent.changeText(reasonInput, 'Medical necessity');
      fireEvent.changeText(detailsInput, 'Patient has documented diabetes requiring regular monitoring');

      fireEvent.press(screen.getByText('Submit Appeal'));

      await waitFor(() => {
        expect(CoreLibrary.claims.appealClaim).toHaveBeenCalledWith(
          'claim-3',
          expect.objectContaining({
            reason: 'Medical necessity',
            details: 'Patient has documented diabetes requiring regular monitoring',
          })
        );
        expect(screen.getByText('Appeal submitted successfully')).toBeTruthy();
      });
    });

    it('attaches evidence for appeal', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('CLM2024003'));
        fireEvent.press(screen.getByText('Appeal Claim'));
        fireEvent.press(screen.getByText('Attach Evidence'));
      });

      // Simulate file selection
      fireEvent(screen.getByTestId('file-picker'), 'onFileSelected', {
        uri: 'file:///test/diabetes_records.pdf',
        name: 'diabetes_records.pdf',
      });

      expect(screen.getByText('diabetes_records.pdf attached')).toBeTruthy();
    });

    it('tracks appeal status', async () => {
      const appealStatus = {
        id: 'appeal-1',
        status: 'under-review',
        submitDate: '2024-03-16',
        expectedResolution: '2024-04-15',
        notes: 'Appeal received, under medical review',
      };

      CoreLibrary.claims.getClaim.mockResolvedValue({
        ...mockClaims[2],
        appeal: appealStatus,
      });

      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('CLM2024003'));
        fireEvent.press(screen.getByText('View Appeal Status'));
      });

      expect(screen.getByText('Appeal Status: Under Review')).toBeTruthy();
      expect(screen.getByText('Expected Resolution: April 15, 2024')).toBeTruthy();
    });
  });

  describe('Claims Filtering and Search', () => {
    it('filters claims by status', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Filter by Status'));
        fireEvent.press(screen.getByText('Paid'));
      });

      expect(screen.getByText('CLM2024002')).toBeTruthy();
      expect(screen.queryByText('CLM2024001')).toBeNull();
      expect(screen.queryByText('CLM2024003')).toBeNull();
    });

    it('filters by payer', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Filter by Payer'));
        fireEvent.press(screen.getByText('Aetna'));
      });

      expect(screen.getByText('CLM2024003')).toBeTruthy();
      expect(screen.queryByText('CLM2024001')).toBeNull();
    });

    it('searches claims by patient name', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText('Search claims...');
        fireEvent.changeText(searchInput, 'John Doe');
      });

      expect(screen.getAllByText(/CLM202400\d/)).toHaveLength(3);
    });

    it('filters by date range', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Filter by Date'));
      });

      const startDateInput = screen.getByPlaceholderText('Start Date');
      const endDateInput = screen.getByPlaceholderText('End Date');

      fireEvent.changeText(startDateInput, '2024-02-01');
      fireEvent.changeText(endDateInput, '2024-02-28');

      fireEvent.press(screen.getByText('Apply Filter'));

      expect(screen.getByText('CLM2024002')).toBeTruthy();
      expect(screen.queryByText('CLM2024001')).toBeNull();
    });

    it('shows claims aging report', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Aging Report'));
      });

      expect(screen.getByText('Claims Aging')).toBeTruthy();
      expect(screen.getByText('0-30 days: 1 claim')).toBeTruthy();
      expect(screen.getByText('31-60 days: 1 claim')).toBeTruthy();
      expect(screen.getByText('61+ days: 1 claim')).toBeTruthy();
    });
  });

  describe('Claims Analytics and Reporting', () => {
    it('generates claims summary report', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Generate Report'));
        fireEvent.press(screen.getByText('Summary Report'));
      });

      expect(screen.getByText('Claims Summary Report')).toBeTruthy();
      expect(screen.getByText('Total Claims: 3')).toBeTruthy();
      expect(screen.getByText('Submitted: 1')).toBeTruthy();
      expect(screen.getByText('Paid: 1')).toBeTruthy();
      expect(screen.getByText('Denied: 1')).toBeTruthy();
      expect(screen.getByText('Total Billed: $350.00')).toBeTruthy();
      expect(screen.getByText('Total Paid: $60.00')).toBeTruthy();
    });

    it('shows payer performance metrics', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Payer Performance'));
      });

      expect(screen.getByText('Blue Cross Blue Shield')).toBeTruthy();
      expect(screen.getByText('Claims: 2')).toBeTruthy();
      expect(screen.getByText('Paid: 1 (50%)')).toBeTruthy();
      expect(screen.getByText('Average Payment Time: 13 days')).toBeTruthy();
    });

    it('displays denial reasons analysis', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Denial Analysis'));
      });

      expect(screen.getByText('Top Denial Reasons')).toBeTruthy();
      expect(screen.getByText('Not medically necessary: 1 claim')).toBeTruthy();
      expect(screen.getByText('Denial Rate: 33%')).toBeTruthy();
    });

    it('exports claims data', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Export Data'));
        fireEvent.press(screen.getByText('Export as CSV'));
      });

      expect(screen.getByText('Claims data exported successfully')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles claims loading failures', async () => {
      CoreLibrary.claims.getClaims.mockRejectedValue(
        new Error('Failed to load claims')
      );

      render(<ClaimsManagement />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load claims')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });

    it('handles submission failures', async () => {
      CoreLibrary.claims.submitClaim.mockRejectedValue(
        new Error('Claim submission failed')
      );

      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Submit New Claim'));
      });

      // Fill minimal claim data
      fireEvent.press(screen.getByText('Select Patient'));
      fireEvent.press(screen.getByText('John Doe'));
      fireEvent.press(screen.getByText('Select Charges'));
      fireEvent.press(screen.getByText('99213 - Office visit ($100.00)'));

      fireEvent.press(screen.getByText('Submit Claim'));

      await waitFor(() => {
        expect(screen.getByText('Claim submission failed')).toBeTruthy();
      });
    });

    it('handles appeal submission failures', async () => {
      CoreLibrary.claims.appealClaim.mockRejectedValue(
        new Error('Appeal submission failed')
      );

      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('CLM2024003'));
        fireEvent.press(screen.getByText('Appeal Claim'));
      });

      const reasonInput = screen.getByPlaceholderText('Appeal reason');
      fireEvent.changeText(reasonInput, 'Medical necessity');

      fireEvent.press(screen.getByText('Submit Appeal'));

      await waitFor(() => {
        expect(screen.getByText('Appeal submission failed')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs claims management activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Submit New Claim'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'claim_accessed',
        userId: 'prov-1',
        patientId: expect.any(String),
        timestamp: expect.any(Date),
      });
    });

    it('encrypts claim data', async () => {
      CoreLibrary.encryption = {
        encrypt: jest.fn().mockReturnValue('encrypted-claim'),
      };

      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Submit New Claim'));
      });

      fireEvent.press(screen.getByText('Select Patient'));
      fireEvent.press(screen.getByText('John Doe'));

      expect(CoreLibrary.encryption.encrypt).toHaveBeenCalled();
    });

    it('requires authorization for claim modifications', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('CLM2024001'));
        fireEvent.press(screen.getByText('Edit Claim'));
      });

      expect(CoreLibrary.auth.requireReauth).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible claims navigation', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        const claimItem = screen.getByText('CLM2024001');
        expect(claimItem.props.accessible).toBe(true);
        expect(claimItem.props.accessibilityLabel).toBe(
          'Claim CLM2024001, status submitted, amount $125.00, patient John Doe'
        );
      });
    });

    it('supports keyboard navigation for claim forms', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Submit New Claim'));
      });

      const patientSelect = screen.getByText('Select Patient');
      patientSelect.focus();

      expect(patientSelect).toHaveFocus();
    });

    it('announces status changes', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('CLM2024001'));
        fireEvent.press(screen.getByText('Check Status'));
      });

      expect(screen.getByText('Checking claim status...')).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('lazy loads claim details', async () => {
      const largeClaim = {
        ...mockClaims[0],
        charges: Array(50).fill().map((_, i) => ({
          id: `charge-${i}`,
          cptCode: '99213',
          description: `Charge ${i}`,
          amount: 10.00,
        })),
        notes: Array(100).fill().map((_, i) => ({
          id: `note-${i}`,
          date: '2024-03-15',
          type: 'general',
          content: `Note ${i}`,
          author: 'system',
        })),
      };

      CoreLibrary.claims.getClaim.mockResolvedValue(largeClaim);

      render(<ClaimsManagement />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('CLM2024001'));
      });

      // Should load basic info first
      expect(screen.getByText('CLM2024001')).toBeTruthy();

      // Load details on demand
      fireEvent.press(screen.getByText('Load Full Details'));

      expect(CoreLibrary.claims.getClaim).toHaveBeenCalledWith('claim-1', { includeDetails: true });
    });

    it('caches claims data', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        expect(CoreLibrary.claims.getClaims).toHaveBeenCalledTimes(1);
      });

      // Switch views and come back
      fireEvent.press(screen.getByText('Generate Report'));
      fireEvent.press(screen.getByText('Claims History'));

      // Should use cached claims
      expect(CoreLibrary.claims.getClaims).toHaveBeenCalledTimes(1);
    });

    it('debounces search input', async () => {
      render(<ClaimsManagement />);

      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText('Search claims...');

        // Rapid typing
        fireEvent.changeText(searchInput, 'C');
        fireEvent.changeText(searchInput, 'CL');
        fireEvent.changeText(searchInput, 'CLM');
        fireEvent.changeText(searchInput, 'CLM2');
        fireEvent.changeText(searchInput, 'CLM20');
        fireEvent.changeText(searchInput, 'CLM2024');
      });

      // Should only trigger search once after debounce
      await waitFor(() => {
        expect(CoreLibrary.claims.getClaims).toHaveBeenCalledTimes(2); // Initial + final search
      });
    });
  });
});