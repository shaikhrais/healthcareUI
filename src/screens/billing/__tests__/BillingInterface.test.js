/**
 * BillingInterface.test.js
 * Comprehensive test suite for billing interface and charge entry
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import BillingInterface from '../billing/BillingInterface';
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

// Mock expo-print for receipt printing
jest.mock('expo-print', () => ({
  printAsync: jest.fn(),
}));

describe('BillingInterface', () => {
  const mockPatient = {
    id: 'pat-1',
    name: 'John Doe',
    dateOfBirth: '1985-03-15',
    gender: 'male',
    insurance: {
      primary: {
        provider: 'Blue Cross Blue Shield',
        policyNumber: 'BCBS123456',
        groupNumber: 'GRP789',
        effectiveDate: '2024-01-01',
        expirationDate: '2024-12-31',
      },
      secondary: null,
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

  const mockEncounter = {
    id: 'enc-1',
    patientId: 'pat-1',
    providerId: 'prov-1',
    date: '2024-03-15',
    time: '10:00',
    type: 'office-visit',
    chiefComplaint: 'Annual physical examination',
    diagnosis: ['Z00.00', 'E11.9'], // Health check, Type 2 diabetes
    procedures: ['99213', '83036'], // Office visit, HbA1c
    notes: 'Routine annual physical. Patient doing well on current regimen.',
  };

  const mockCharges = [
    {
      id: 'charge-1',
      encounterId: 'enc-1',
      patientId: 'pat-1',
      providerId: 'prov-1',
      cptCode: '99213',
      description: 'Office or other outpatient visit for the evaluation and management of an established patient',
      quantity: 1,
      unitPrice: 100.00,
      totalAmount: 100.00,
      modifiers: [],
      diagnosisPointers: ['1'],
      status: 'pending',
      dateOfService: '2024-03-15',
      placeOfService: '11', // Office
      createdAt: '2024-03-15T10:30:00Z',
    },
    {
      id: 'charge-2',
      encounterId: 'enc-1',
      patientId: 'pat-1',
      providerId: 'prov-1',
      cptCode: '83036',
      description: 'Hemoglobin A1c',
      quantity: 1,
      unitPrice: 25.00,
      totalAmount: 25.00,
      modifiers: ['QW'], // CLIA waived
      diagnosisPointers: ['2'],
      status: 'pending',
      dateOfService: '2024-03-15',
      placeOfService: '11',
      createdAt: '2024-03-15T10:35:00Z',
    },
  ];

  const mockInsuranceVerification = {
    patientId: 'pat-1',
    verificationDate: '2024-03-15',
    primaryInsurance: {
      verified: true,
      effectiveDate: '2024-01-01',
      expirationDate: '2024-12-31',
      copayAmount: 20.00,
      deductibleRemaining: 500.00,
      outOfPocketMax: 2000.00,
      coverageDetails: {
        officeVisits: { covered: true, copay: 20.00 },
        labWork: { covered: true, copay: 0.00 },
      },
    },
    secondaryInsurance: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.billing = {
      getCharges: jest.fn().mockResolvedValue(mockCharges),
      createCharge: jest.fn(),
      updateCharge: jest.fn(),
      deleteCharge: jest.fn(),
      submitCharges: jest.fn(),
      getChargeHistory: jest.fn(),
      calculateTotals: jest.fn(),
      validateCharges: jest.fn(),
      getCPTDetails: jest.fn(),
      getICDDetails: jest.fn(),
    };
    CoreLibrary.encounters = {
      getEncounter: jest.fn().mockResolvedValue(mockEncounter),
      getPatientEncounters: jest.fn(),
    };
    CoreLibrary.insurance = {
      verifyInsurance: jest.fn().mockResolvedValue(mockInsuranceVerification),
      getPatientInsurance: jest.fn(),
    };
    CoreLibrary.patients = {
      getPatient: jest.fn().mockResolvedValue(mockPatient),
    };
    CoreLibrary.auth = {
      getCurrentUser: jest.fn().mockResolvedValue(mockUser),
    };
  });

  describe('Initial Render and Charge Loading', () => {
    it('renders billing interface', () => {
      render(<BillingInterface />);

      expect(screen.getByText('Billing Interface')).toBeTruthy();
      expect(screen.getByText('New Charge Entry')).toBeTruthy();
      expect(screen.getByText('Charge History')).toBeTruthy();
      expect(screen.getByText('Insurance Verification')).toBeTruthy();
    });

    it('loads pending charges on mount', () => {
      render(<BillingInterface />);

      expect(CoreLibrary.billing.getCharges).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'pending' })
      );
    });

    it('displays charge list', async () => {
      render(<BillingInterface />);

      await waitFor(() => {
        expect(screen.getByText('99213 - Office or other outpatient visit')).toBeTruthy();
        expect(screen.getByText('83036 - Hemoglobin A1c')).toBeTruthy();
        expect(screen.getByText('$100.00')).toBeTruthy();
        expect(screen.getByText('$25.00')).toBeTruthy();
      });
    });

    it('shows billing totals', async () => {
      CoreLibrary.billing.calculateTotals.mockReturnValue({
        subtotal: 125.00,
        tax: 0.00,
        total: 125.00,
        insuranceAdjustment: 0.00,
        patientResponsibility: 125.00,
      });

      render(<BillingInterface />);

      await waitFor(() => {
        expect(screen.getByText('Subtotal: $125.00')).toBeTruthy();
        expect(screen.getByText('Total: $125.00')).toBeTruthy();
        expect(screen.getByText('Patient Responsibility: $125.00')).toBeTruthy();
      });
    });
  });

  describe('Charge Entry', () => {
    it('opens charge entry form', async () => {
      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('New Charge Entry'));
      });

      expect(screen.getByText('Charge Entry')).toBeTruthy();
      expect(screen.getByPlaceholderText('CPT Code')).toBeTruthy();
      expect(screen.getByPlaceholderText('Quantity')).toBeTruthy();
      expect(screen.getByPlaceholderText('Unit Price')).toBeTruthy();
    });

    it('searches and selects CPT code', async () => {
      CoreLibrary.billing.getCPTDetails.mockResolvedValue({
        code: '99214',
        description: 'Office or other outpatient visit for the evaluation and management of an established patient',
        category: 'evaluation-management',
        feeSchedule: { medicare: 110.00, commercial: 120.00 },
      });

      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('New Charge Entry'));
      });

      const cptInput = screen.getByPlaceholderText('CPT Code');
      fireEvent.changeText(cptInput, '99214');

      await waitFor(() => {
        expect(screen.getByText('99214 - Office or other outpatient visit')).toBeTruthy();
        expect(screen.getByText('Medicare: $110.00')).toBeTruthy();
        expect(screen.getByText('Commercial: $120.00')).toBeTruthy();
      });

      fireEvent.press(screen.getByText('99214 - Office or other outpatient visit'));
      expect(cptInput.props.value).toBe('99214');
    });

    it('creates charge with valid data', async () => {
      CoreLibrary.billing.createCharge.mockResolvedValue({
        id: 'charge-new',
        success: true,
      });

      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('New Charge Entry'));
      });

      // Fill charge details
      const cptInput = screen.getByPlaceholderText('CPT Code');
      const qtyInput = screen.getByPlaceholderText('Quantity');
      const priceInput = screen.getByPlaceholderText('Unit Price');
      const dosInput = screen.getByPlaceholderText('Date of Service');

      fireEvent.changeText(cptInput, '99214');
      fireEvent.changeText(qtyInput, '1');
      fireEvent.changeText(priceInput, '120.00');
      fireEvent.changeText(dosInput, '2024-03-15');

      fireEvent.press(screen.getByText('Select Encounter'));
      fireEvent.press(screen.getByText('March 15, 2024 - Office Visit'));

      fireEvent.press(screen.getByText('Add Modifiers'));
      fireEvent.press(screen.getByText('25')); // Significant, separately identifiable E/M

      fireEvent.press(screen.getByText('Create Charge'));

      await waitFor(() => {
        expect(CoreLibrary.billing.createCharge).toHaveBeenCalledWith(
          expect.objectContaining({
            cptCode: '99214',
            quantity: 1,
            unitPrice: 120.00,
            dateOfService: '2024-03-15',
            encounterId: 'enc-1',
            modifiers: ['25'],
          })
        );
      });
    });

    it('validates required charge fields', async () => {
      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('New Charge Entry'));
        fireEvent.press(screen.getByText('Create Charge'));
      });

      expect(screen.getByText('CPT code is required')).toBeTruthy();
      expect(screen.getByText('Quantity is required')).toBeTruthy();
      expect(screen.getByText('Unit price is required')).toBeTruthy();
      expect(screen.getByText('Date of service is required')).toBeTruthy();
    });

    it('validates CPT code format', async () => {
      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('New Charge Entry'));
      });

      const cptInput = screen.getByPlaceholderText('CPT Code');
      fireEvent.changeText(cptInput, 'invalid');

      fireEvent.press(screen.getByText('Create Charge'));

      expect(screen.getByText('Invalid CPT code format')).toBeTruthy();
    });

    it('adds diagnosis pointers', async () => {
      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('New Charge Entry'));
      });

      fireEvent.press(screen.getByText('Add Diagnosis Pointers'));
      fireEvent.press(screen.getByText('Z00.00 - Encounter for general adult medical examination'));
      fireEvent.press(screen.getByText('E11.9 - Type 2 diabetes mellitus without complications'));

      expect(screen.getByText('Diagnosis Pointers: 1, 2')).toBeTruthy();
    });
  });

  describe('Charge Management', () => {
    it('edits existing charge', async () => {
      CoreLibrary.billing.updateCharge.mockResolvedValue({ success: true });

      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('99213 - Office or other outpatient visit'));
        fireEvent.press(screen.getByText('Edit Charge'));
      });

      const qtyInput = screen.getByDisplayValue('1');
      fireEvent.changeText(qtyInput, '2');

      fireEvent.press(screen.getByText('Update Charge'));

      await waitFor(() => {
        expect(CoreLibrary.billing.updateCharge).toHaveBeenCalledWith(
          'charge-1',
          expect.objectContaining({
            quantity: 2,
            totalAmount: 200.00,
          })
        );
      });
    });

    it('deletes charge with confirmation', async () => {
      CoreLibrary.billing.deleteCharge.mockResolvedValue({ success: true });

      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('99213 - Office or other outpatient visit'));
        fireEvent.press(screen.getByText('Delete Charge'));
        fireEvent.press(screen.getByText('Confirm Deletion'));
      });

      await waitFor(() => {
        expect(CoreLibrary.billing.deleteCharge).toHaveBeenCalledWith('charge-1');
        expect(screen.getByText('Charge deleted successfully')).toBeTruthy();
      });
    });

    it('prevents deletion of submitted charges', async () => {
      const submittedCharge = { ...mockCharges[0], status: 'submitted' };
      CoreLibrary.billing.getCharges.mockResolvedValue([submittedCharge]);

      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('99213 - Office or other outpatient visit'));
        fireEvent.press(screen.getByText('Delete Charge'));
      });

      expect(screen.getByText('Cannot delete submitted charges')).toBeTruthy();
    });

    it('duplicates charge', async () => {
      CoreLibrary.billing.createCharge.mockResolvedValue({
        id: 'charge-duplicate',
        success: true,
      });

      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('99213 - Office or other outpatient visit'));
        fireEvent.press(screen.getByText('Duplicate Charge'));
      });

      expect(screen.getByText('Duplicate Charge')).toBeTruthy();

      const dosInput = screen.getByPlaceholderText('New Date of Service');
      fireEvent.changeText(dosInput, '2024-03-20');

      fireEvent.press(screen.getByText('Create Duplicate'));

      await waitFor(() => {
        expect(CoreLibrary.billing.createCharge).toHaveBeenCalledWith(
          expect.objectContaining({
            cptCode: '99213',
            quantity: 1,
            unitPrice: 100.00,
            dateOfService: '2024-03-20',
          })
        );
      });
    });
  });

  describe('Insurance Verification', () => {
    it('verifies patient insurance', async () => {
      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Insurance Verification'));
        fireEvent.press(screen.getByText('Verify for John Doe'));
      });

      await waitFor(() => {
        expect(CoreLibrary.insurance.verifyInsurance).toHaveBeenCalledWith('pat-1');
        expect(screen.getByText('Insurance Verified')).toBeTruthy();
        expect(screen.getByText('Primary: Blue Cross Blue Shield')).toBeTruthy();
        expect(screen.getByText('Copay: $20.00')).toBeTruthy();
        expect(screen.getByText('Deductible Remaining: $500.00')).toBeTruthy();
      });
    });

    it('shows coverage details', async () => {
      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Insurance Verification'));
        fireEvent.press(screen.getByText('Verify for John Doe'));
      });

      await waitFor(() => {
        fireEvent.press(screen.getByText('View Coverage Details'));
      });

      expect(screen.getByText('Office Visits: Covered - $20.00 copay')).toBeTruthy();
      expect(screen.getByText('Lab Work: Covered - $0.00 copay')).toBeTruthy();
    });

    it('handles verification failures', async () => {
      CoreLibrary.insurance.verifyInsurance.mockRejectedValue(
        new Error('Insurance verification failed')
      );

      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Insurance Verification'));
        fireEvent.press(screen.getByText('Verify for John Doe'));
      });

      await waitFor(() => {
        expect(screen.getByText('Insurance verification failed')).toBeTruthy();
      });
    });

    it('shows insurance expiration warnings', async () => {
      const expiredInsurance = {
        ...mockInsuranceVerification,
        primaryInsurance: {
          ...mockInsuranceVerification.primaryInsurance,
          expirationDate: '2024-03-01', // Expired
        },
      };

      CoreLibrary.insurance.verifyInsurance.mockResolvedValue(expiredInsurance);

      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Insurance Verification'));
        fireEvent.press(screen.getByText('Verify for John Doe'));
      });

      await waitFor(() => {
        expect(screen.getByText('Insurance Expired')).toBeTruthy();
        expect(screen.getByText('Patient insurance expired on March 1, 2024')).toBeTruthy();
      });
    });
  });

  describe('Charge Submission', () => {
    it('submits charges to insurance', async () => {
      CoreLibrary.billing.submitCharges.mockResolvedValue({
        success: true,
        claimNumber: 'CLM123456',
        submittedCharges: 2,
      });

      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Submit Charges'));
        fireEvent.press(screen.getByText('Submit All Pending'));
      });

      await waitFor(() => {
        expect(CoreLibrary.billing.submitCharges).toHaveBeenCalledWith(
          ['charge-1', 'charge-2'],
          expect.objectContaining({
            payerId: 'BCBS',
            submitterId: 'prov-1',
          })
        );
        expect(screen.getByText('Charges submitted successfully')).toBeTruthy();
        expect(screen.getByText('Claim Number: CLM123456')).toBeTruthy();
      });
    });

    it('submits selected charges only', async () => {
      CoreLibrary.billing.submitCharges.mockResolvedValue({
        success: true,
        claimNumber: 'CLM123457',
        submittedCharges: 1,
      });

      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('99213 - Office or other outpatient visit'));
        fireEvent.press(screen.getByText('Submit Charges'));
        fireEvent.press(screen.getByText('Submit Selected'));
      });

      await waitFor(() => {
        expect(CoreLibrary.billing.submitCharges).toHaveBeenCalledWith(
          ['charge-1'],
          expect.any(Object)
        );
      });
    });

    it('validates charges before submission', async () => {
      CoreLibrary.billing.validateCharges.mockResolvedValue({
        valid: false,
        errors: [
          { chargeId: 'charge-1', error: 'Missing diagnosis pointer' },
          { chargeId: 'charge-2', error: 'Invalid modifier combination' },
        ],
      });

      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Submit Charges'));
        fireEvent.press(screen.getByText('Submit All Pending'));
      });

      await waitFor(() => {
        expect(screen.getByText('Validation Errors')).toBeTruthy();
        expect(screen.getByText('Missing diagnosis pointer')).toBeTruthy();
        expect(screen.getByText('Invalid modifier combination')).toBeTruthy();
      });
    });

    it('generates claim form', async () => {
      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Submit Charges'));
        fireEvent.press(screen.getByText('Generate Claim Form'));
      });

      expect(screen.getByText('Claim Form Generated')).toBeTruthy();
      expect(screen.getByText('CMS-1500 form created')).toBeTruthy();
    });
  });

  describe('Billing Reports and History', () => {
    it('displays charge history', async () => {
      const historyCharges = [
        { ...mockCharges[0], status: 'paid', paymentDate: '2024-03-20' },
        { ...mockCharges[1], status: 'denied', denialReason: 'Not medically necessary' },
      ];

      CoreLibrary.billing.getChargeHistory.mockResolvedValue(historyCharges);

      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Charge History'));
      });

      expect(screen.getByText('Paid - March 20, 2024')).toBeTruthy();
      expect(screen.getByText('Denied - Not medically necessary')).toBeTruthy();
    });

    it('filters charges by status', async () => {
      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Filter by Status'));
        fireEvent.press(screen.getByText('Pending'));
      });

      expect(screen.getByText('99213 - Office or other outpatient visit')).toBeTruthy();
      expect(screen.getByText('83036 - Hemoglobin A1c')).toBeTruthy();
    });

    it('filters charges by date range', async () => {
      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Filter by Date'));
      });

      const startDateInput = screen.getByPlaceholderText('Start Date');
      const endDateInput = screen.getByPlaceholderText('End Date');

      fireEvent.changeText(startDateInput, '2024-03-01');
      fireEvent.changeText(endDateInput, '2024-03-31');

      fireEvent.press(screen.getByText('Apply Filter'));

      expect(CoreLibrary.billing.getCharges).toHaveBeenCalledWith(
        expect.objectContaining({
          startDate: '2024-03-01',
          endDate: '2024-03-31',
        })
      );
    });

    it('exports billing report', async () => {
      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Export Report'));
        fireEvent.press(screen.getByText('Export as CSV'));
      });

      expect(screen.getByText('Report exported successfully')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles charge loading failures', async () => {
      CoreLibrary.billing.getCharges.mockRejectedValue(
        new Error('Failed to load charges')
      );

      render(<BillingInterface />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load charges')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });

    it('handles charge creation failures', async () => {
      CoreLibrary.billing.createCharge.mockRejectedValue(
        new Error('Failed to create charge')
      );

      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('New Charge Entry'));
      });

      const cptInput = screen.getByPlaceholderText('CPT Code');
      fireEvent.changeText(cptInput, '99213');

      fireEvent.press(screen.getByText('Create Charge'));

      await waitFor(() => {
        expect(screen.getByText('Failed to create charge')).toBeTruthy();
      });
    });

    it('handles submission failures', async () => {
      CoreLibrary.billing.submitCharges.mockRejectedValue(
        new Error('Submission failed')
      );

      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Submit Charges'));
        fireEvent.press(screen.getByText('Submit All Pending'));
      });

      await waitFor(() => {
        expect(screen.getByText('Submission failed')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs billing activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('New Charge Entry'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'billing_accessed',
        userId: 'prov-1',
        patientId: expect.any(String),
        timestamp: expect.any(Date),
      });
    });

    it('encrypts billing data', async () => {
      CoreLibrary.encryption = {
        encrypt: jest.fn().mockReturnValue('encrypted-billing'),
      };

      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('New Charge Entry'));
      });

      const cptInput = screen.getByPlaceholderText('CPT Code');
      fireEvent.changeText(cptInput, '99213');

      fireEvent.press(screen.getByText('Create Charge'));

      expect(CoreLibrary.encryption.encrypt).toHaveBeenCalled();
    });

    it('requires authorization for billing modifications', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('99213 - Office or other outpatient visit'));
        fireEvent.press(screen.getByText('Edit Charge'));
      });

      expect(CoreLibrary.auth.requireReauth).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible charge navigation', async () => {
      render(<BillingInterface />);

      await waitFor(() => {
        const chargeItem = screen.getByText('99213 - Office or other outpatient visit');
        expect(chargeItem.props.accessible).toBe(true);
        expect(chargeItem.props.accessibilityLabel).toBe(
          'CPT 99213, Office visit, Quantity 1, Amount $100.00, Status pending'
        );
      });
    });

    it('supports keyboard navigation for charge entry', async () => {
      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('New Charge Entry'));
      });

      const cptInput = screen.getByPlaceholderText('CPT Code');
      cptInput.focus();

      expect(cptInput).toHaveFocus();
    });

    it('announces validation errors', async () => {
      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('New Charge Entry'));
        fireEvent.press(screen.getByText('Create Charge'));
      });

      expect(screen.getByText('CPT code is required')).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('lazy loads charge details', async () => {
      const manyCharges = Array(100).fill().map((_, i) => ({
        ...mockCharges[0],
        id: `charge-${i}`,
        cptCode: `9921${i % 10}`,
      }));

      CoreLibrary.billing.getCharges.mockResolvedValue(manyCharges);

      render(<BillingInterface />);

      await waitFor(() => {
        // Initially shows summary list
        expect(screen.getAllByText(/9921\d/)).toHaveLength(20); // First page
      });

      // Load details on demand
      fireEvent.press(screen.getByText('99210'));
      fireEvent.press(screen.getByText('View Full Details'));

      expect(CoreLibrary.billing.getCharges).toHaveBeenCalledWith(
        expect.objectContaining({ includeDetails: true })
      );
    });

    it('caches CPT code lookups', async () => {
      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('New Charge Entry'));
      });

      const cptInput = screen.getByPlaceholderText('CPT Code');
      fireEvent.changeText(cptInput, '99213');

      // Should cache the lookup
      expect(CoreLibrary.billing.getCPTDetails).toHaveBeenCalledTimes(1);

      // Clear and search again
      fireEvent.changeText(cptInput, '');
      fireEvent.changeText(cptInput, '99213');

      // Should use cached result
      expect(CoreLibrary.billing.getCPTDetails).toHaveBeenCalledTimes(1);
    });

    it('debounces search input', async () => {
      render(<BillingInterface />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('New Charge Entry'));
      });

      const cptInput = screen.getByPlaceholderText('CPT Code');

      // Rapid typing
      fireEvent.changeText(cptInput, '9');
      fireEvent.changeText(cptInput, '99');
      fireEvent.changeText(cptInput, '992');
      fireEvent.changeText(cptInput, '9921');
      fireEvent.changeText(cptInput, '99213');

      // Should only trigger search once after debounce
      await waitFor(() => {
        expect(CoreLibrary.billing.getCPTDetails).toHaveBeenCalledTimes(1);
      });
    });
  });
});