/**
 * InsuranceManagementScreen.test.js
 * Comprehensive test suite for insurance management functionality
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import InsuranceManagementScreen from '../records/InsuranceManagementScreen';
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

// Mock expo-document-picker for document uploads
jest.mock('expo-document-picker', () => ({
  getDocumentAsync: jest.fn(),
}));

// Mock expo-image-picker for card photos
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
  launchCameraAsync: jest.fn(),
  requestMediaLibraryPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
  launchImageLibraryAsync: jest.fn(),
}));

describe('InsuranceManagementScreen', () => {
  const mockInsuranceData = {
    primaryInsurance: {
      id: 'ins-1',
      provider: 'Blue Cross Blue Shield',
      planName: 'PPO Plus',
      policyNumber: 'BCBS123456789',
      groupNumber: 'GRP001',
      memberId: 'MEM123456',
      effectiveDate: '2024-01-01',
      expirationDate: '2024-12-31',
      copay: 25,
      deductible: 1500,
      outOfPocketMax: 5000,
      status: 'active',
      verificationStatus: 'verified',
      lastVerified: '2024-01-15',
      cardPhotoUrl: 'https://example.com/insurance-card.jpg',
      documents: [
        {
          id: 'doc-1',
          name: 'Insurance Card Front',
          type: 'insurance_card',
          uploadDate: '2024-01-10',
        },
      ],
    },
    secondaryInsurance: {
      id: 'ins-2',
      provider: 'Aetna',
      planName: 'Dental Plus',
      policyNumber: 'AET987654321',
      memberId: 'DEN456789',
      effectiveDate: '2024-01-01',
      expirationDate: '2024-12-31',
      status: 'active',
      verificationStatus: 'pending',
    },
    dependents: [
      {
        id: 'dep-1',
        name: 'John Doe Jr.',
        relationship: 'child',
        dateOfBirth: '2010-05-15',
        memberId: 'DEP001',
        coverageStatus: 'active',
      },
    ],
    claims: [
      {
        id: 'claim-1',
        serviceDate: '2024-01-10',
        provider: 'General Hospital',
        procedure: 'Office Visit',
        amountBilled: 150.00,
        amountPaid: 125.00,
        patientResponsibility: 25.00,
        status: 'paid',
        claimNumber: 'CLM123456',
      },
      {
        id: 'claim-2',
        serviceDate: '2024-01-08',
        provider: 'Dr. Smith',
        procedure: 'Consultation',
        amountBilled: 200.00,
        amountPaid: 0.00,
        patientResponsibility: 200.00,
        status: 'denied',
        denialReason: 'Pre-authorization required',
        claimNumber: 'CLM123457',
      },
    ],
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.insurance = {
      getInsuranceInfo: jest.fn().mockResolvedValue(mockInsuranceData),
      updateInsurance: jest.fn().mockResolvedValue({ success: true }),
      addInsurance: jest.fn().mockResolvedValue({ success: true }),
      verifyInsurance: jest.fn().mockResolvedValue({ verified: true }),
      uploadInsuranceDocument: jest.fn(),
      getClaimsHistory: jest.fn().mockResolvedValue(mockInsuranceData.claims),
      submitClaim: jest.fn(),
      checkEligibility: jest.fn(),
    };
  });

  describe('Initial Render and Data Loading', () => {
    it('renders insurance management interface', () => {
      render(<InsuranceManagementScreen />);

      expect(screen.getByText('Insurance Management')).toBeTruthy();
      expect(screen.getByText('Primary Insurance')).toBeTruthy();
      expect(screen.getByText('Claims History')).toBeTruthy();
      expect(screen.getByText('Eligibility Check')).toBeTruthy();
    });

    it('loads insurance data on mount', () => {
      render(<InsuranceManagementScreen />);

      expect(CoreLibrary.insurance.getInsuranceInfo).toHaveBeenCalled();
    });

    it('displays loading state initially', () => {
      render(<InsuranceManagementScreen />);

      expect(screen.getByText('Loading insurance information...')).toBeTruthy();
    });

    it('displays insurance overview', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        expect(screen.getByText('Blue Cross Blue Shield')).toBeTruthy();
        expect(screen.getByText('PPO Plus')).toBeTruthy();
        expect(screen.getByText('Verified')).toBeTruthy();
      });
    });
  });

  describe('Primary Insurance Display', () => {
    it('shows primary insurance details', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        expect(screen.getByText('Policy #: BCBS123456789')).toBeTruthy();
        expect(screen.getByText('Member ID: MEM123456')).toBeTruthy();
        expect(screen.getByText('Copay: $25')).toBeTruthy();
        expect(screen.getByText('Deductible: $1,500')).toBeTruthy();
      });
    });

    it('displays insurance status indicators', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        expect(screen.getByText('Active')).toBeTruthy();
        expect(screen.getByText('Verified')).toBeTruthy();
      });
    });

    it('shows coverage dates', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        expect(screen.getByText('Effective: Jan 1, 2024')).toBeTruthy();
        expect(screen.getByText('Expires: Dec 31, 2024')).toBeTruthy();
      });
    });

    it('displays insurance card photo', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        const cardImage = screen.getByTestId('insurance-card-image');
        expect(cardImage.props.source.uri).toBe('https://example.com/insurance-card.jpg');
      });
    });
  });

  describe('Secondary Insurance', () => {
    it('shows secondary insurance information', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        expect(screen.getByText('Aetna')).toBeTruthy();
        expect(screen.getByText('Dental Plus')).toBeTruthy();
        expect(screen.getByText('Pending Verification')).toBeTruthy();
      });
    });

    it('allows adding secondary insurance', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add Secondary Insurance'));
      });

      fireEvent.changeText(screen.getByTestId('provider-input'), 'United Healthcare');
      fireEvent.changeText(screen.getByTestId('plan-input'), 'Gold Plan');
      fireEvent.changeText(screen.getByTestId('policy-input'), 'UHC123456');
      fireEvent.changeText(screen.getByTestId('member-id-input'), 'MEM789012');

      fireEvent.press(screen.getByText('Save Insurance'));

      await waitFor(() => {
        expect(CoreLibrary.insurance.addInsurance).toHaveBeenCalledWith(
          expect.objectContaining({
            provider: 'United Healthcare',
            planName: 'Gold Plan',
            policyNumber: 'UHC123456',
            memberId: 'MEM789012',
            type: 'secondary',
          })
        );
      });
    });
  });

  describe('Insurance Verification', () => {
    it('allows manual insurance verification', async () => {
      CoreLibrary.insurance.verifyInsurance.mockResolvedValue({
        verified: true,
        details: { validThrough: '2024-12-31' },
      });

      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Verify Insurance'));
      });

      await waitFor(() => {
        expect(CoreLibrary.insurance.verifyInsurance).toHaveBeenCalledWith('ins-1');
        expect(screen.getByText('Insurance verified successfully')).toBeTruthy();
      });
    });

    it('handles verification failures', async () => {
      CoreLibrary.insurance.verifyInsurance.mockResolvedValue({
        verified: false,
        error: 'Policy not found',
      });

      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Verify Insurance'));
      });

      await waitFor(() => {
        expect(screen.getByText('Insurance verification failed: Policy not found')).toBeTruthy();
      });
    });

    it('shows verification status updates', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        // Initially pending
        expect(screen.getByText('Pending Verification')).toBeTruthy();
      });

      // Simulate verification completion
      CoreLibrary.insurance.verifyInsurance.mockResolvedValue({
        verified: true,
      });

      fireEvent.press(screen.getByText('Verify Insurance'));

      await waitFor(() => {
        expect(screen.getByText('Verified')).toBeTruthy();
      });
    });
  });

  describe('Document Management', () => {
    it('displays uploaded insurance documents', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        expect(screen.getByText('Insurance Card Front')).toBeTruthy();
        expect(screen.getByText('Jan 10, 2024')).toBeTruthy();
      });
    });

    it('allows uploading new documents', async () => {
      const { getDocumentAsync } = require('expo-document-picker');
      getDocumentAsync.mockResolvedValue({
        type: 'success',
        name: 'insurance-card-back.pdf',
        size: 1024000,
        uri: 'file://insurance-card-back.pdf',
      });

      CoreLibrary.insurance.uploadInsuranceDocument.mockResolvedValue({
        success: true,
        document: { id: 'doc-2', name: 'insurance-card-back.pdf' },
      });

      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Upload Document'));
      });

      await waitFor(() => {
        expect(getDocumentAsync).toHaveBeenCalled();
        expect(CoreLibrary.insurance.uploadInsuranceDocument).toHaveBeenCalled();
        expect(screen.getByText('Document uploaded successfully')).toBeTruthy();
      });
    });

    it('allows taking photo of insurance card', async () => {
      const { launchCameraAsync } = require('expo-image-picker');
      launchCameraAsync.mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'file://insurance-card-photo.jpg' }],
      });

      CoreLibrary.insurance.uploadInsuranceDocument.mockResolvedValue({
        success: true,
        document: { id: 'doc-3', name: 'insurance-card-photo.jpg' },
      });

      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Take Photo'));
      });

      await waitFor(() => {
        expect(launchCameraAsync).toHaveBeenCalled();
        expect(CoreLibrary.insurance.uploadInsuranceDocument).toHaveBeenCalled();
      });
    });

    it('validates document file types', async () => {
      const { getDocumentAsync } = require('expo-document-picker');
      getDocumentAsync.mockResolvedValue({
        type: 'success',
        name: 'invalid-file.exe',
        size: 1024000,
        uri: 'file://invalid-file.exe',
      });

      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Upload Document'));
      });

      expect(screen.getByText('Invalid file type. Please upload PDF, JPG, or PNG files.')).toBeTruthy();
    });
  });

  describe('Dependents Management', () => {
    it('displays dependents information', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        expect(screen.getByText('John Doe Jr.')).toBeTruthy();
        expect(screen.getByText('Child')).toBeTruthy();
        expect(screen.getByText('Coverage: Active')).toBeTruthy();
      });
    });

    it('allows adding dependents', async () => {
      CoreLibrary.insurance.addDependent = jest.fn().mockResolvedValue({ success: true });

      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add Dependent'));
      });

      fireEvent.changeText(screen.getByTestId('name-input'), 'Jane Doe');
      fireEvent.changeText(screen.getByTestId('relationship-input'), 'Spouse');
      fireEvent.changeText(screen.getByTestId('dob-input'), '1985-03-20');
      fireEvent.changeText(screen.getByTestId('member-id-input'), 'DEP002');

      fireEvent.press(screen.getByText('Save Dependent'));

      await waitFor(() => {
        expect(CoreLibrary.insurance.addDependent).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Jane Doe',
            relationship: 'spouse',
            dateOfBirth: '1985-03-20',
            memberId: 'DEP002',
          })
        );
      });
    });

    it('validates dependent information', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add Dependent'));
      });

      // Missing required fields
      fireEvent.press(screen.getByText('Save Dependent'));

      expect(screen.getByText('Please enter dependent name')).toBeTruthy();
      expect(screen.getByText('Please enter relationship')).toBeTruthy();
      expect(screen.getByText('Please enter date of birth')).toBeTruthy();
    });
  });

  describe('Claims History', () => {
    it('displays claims history', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Claims History'));
      });

      expect(screen.getByText('Office Visit')).toBeTruthy();
      expect(screen.getByText('$150.00')).toBeTruthy();
      expect(screen.getByText('Paid')).toBeTruthy();
    });

    it('shows claim details', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Claims History'));
      });

      const deniedClaim = screen.getByText('Consultation');
      fireEvent.press(deniedClaim);

      expect(screen.getByText('Status: Denied')).toBeTruthy();
      expect(screen.getByText('Reason: Pre-authorization required')).toBeTruthy();
      expect(screen.getByText('Patient Responsibility: $200.00')).toBeTruthy();
    });

    it('filters claims by status', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Claims History'));
      });

      fireEvent.press(screen.getByText('Filter'));
      fireEvent.press(screen.getByText('Paid Only'));

      await waitFor(() => {
        expect(screen.getByText('Office Visit')).toBeTruthy();
        expect(screen.queryByText('Consultation')).toBeNull();
      });
    });

    it('allows downloading claim explanations', async () => {
      CoreLibrary.insurance.downloadClaimEob = jest.fn().mockResolvedValue({
        success: true,
        filePath: '/downloads/eob.pdf',
      });

      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Claims History'));
      });

      fireEvent.press(screen.getByText('Download EOB'));

      await waitFor(() => {
        expect(CoreLibrary.insurance.downloadClaimEob).toHaveBeenCalledWith('claim-1');
      });
    });
  });

  describe('Eligibility Check', () => {
    it('performs eligibility verification', async () => {
      CoreLibrary.insurance.checkEligibility.mockResolvedValue({
        eligible: true,
        benefits: {
          officeVisit: { copay: 25, covered: true },
          specialist: { copay: 40, covered: true },
          emergency: { copay: 100, covered: true },
        },
        effectiveDate: '2024-01-01',
        expirationDate: '2024-12-31',
      });

      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Check Eligibility'));
      });

      await waitFor(() => {
        expect(CoreLibrary.insurance.checkEligibility).toHaveBeenCalled();
        expect(screen.getByText('Eligible')).toBeTruthy();
        expect(screen.getByText('Office Visit: $25 copay')).toBeTruthy();
      });
    });

    it('handles eligibility check failures', async () => {
      CoreLibrary.insurance.checkEligibility.mockResolvedValue({
        eligible: false,
        error: 'Member not found',
      });

      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Check Eligibility'));
      });

      await waitFor(() => {
        expect(screen.getByText('Not Eligible')).toBeTruthy();
        expect(screen.getByText('Member not found')).toBeTruthy();
      });
    });

    it('shows pre-authorization requirements', async () => {
      CoreLibrary.insurance.checkEligibility.mockResolvedValue({
        eligible: true,
        preAuthRequired: ['MRI', 'CT Scan', 'Specialist Visit'],
        benefits: {},
      });

      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Check Eligibility'));
      });

      await waitFor(() => {
        expect(screen.getByText('Pre-authorization required for:')).toBeTruthy();
        expect(screen.getByText('MRI, CT Scan, Specialist Visit')).toBeTruthy();
      });
    });
  });

  describe('Insurance Updates', () => {
    it('allows editing insurance information', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Edit Insurance'));
      });

      fireEvent.changeText(screen.getByTestId('copay-input'), '30');
      fireEvent.changeText(screen.getByTestId('deductible-input'), '2000');

      fireEvent.press(screen.getByText('Save Changes'));

      await waitFor(() => {
        expect(CoreLibrary.insurance.updateInsurance).toHaveBeenCalledWith(
          'ins-1',
          expect.objectContaining({
            copay: 30,
            deductible: 2000,
          })
        );
      });
    });

    it('validates insurance input', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Edit Insurance'));
      });

      fireEvent.changeText(screen.getByTestId('policy-input'), '');
      fireEvent.press(screen.getByText('Save Changes'));

      expect(screen.getByText('Please enter policy number')).toBeTruthy();
    });

    it('handles insurance expiration warnings', async () => {
      const expiringInsurance = {
        ...mockInsuranceData.primaryInsurance,
        expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
      };

      CoreLibrary.insurance.getInsuranceInfo.mockResolvedValue({
        ...mockInsuranceData,
        primaryInsurance: expiringInsurance,
      });

      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        expect(screen.getByText('Insurance expires in 30 days')).toBeTruthy();
        expect(screen.getByText('Renew Insurance')).toBeTruthy();
      });
    });
  });

  describe('Error Handling', () => {
    it('handles failed data loading', async () => {
      CoreLibrary.insurance.getInsuranceInfo.mockRejectedValue(
        new Error('Failed to load insurance data')
      );

      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load insurance information')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });

    it('handles verification errors', async () => {
      CoreLibrary.insurance.verifyInsurance.mockRejectedValue(
        new Error('Verification service unavailable')
      );

      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Verify Insurance'));
      });

      await waitFor(() => {
        expect(screen.getByText('Verification failed: Verification service unavailable')).toBeTruthy();
      });
    });

    it('handles document upload errors', async () => {
      CoreLibrary.insurance.uploadInsuranceDocument.mockRejectedValue(
        new Error('Upload failed')
      );

      const { getDocumentAsync } = require('expo-document-picker');
      getDocumentAsync.mockResolvedValue({
        type: 'success',
        name: 'test.pdf',
        uri: 'file://test.pdf',
      });

      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Upload Document'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to upload document')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs access to insurance information', async () => {
      CoreLibrary.audit = jest.fn();

      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        expect(CoreLibrary.audit).toHaveBeenCalledWith({
          action: 'insurance_info_access',
          userId: expect.any(String),
          timestamp: expect.any(Date),
          sectionsAccessed: expect.any(Array),
        });
      });
    });

    it('encrypts sensitive insurance data', async () => {
      CoreLibrary.encryption = {
        encryptInsuranceData: jest.fn().mockReturnValue('encrypted-data'),
      };

      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Edit Insurance'));
      });

      fireEvent.press(screen.getByText('Save Changes'));

      await waitFor(() => {
        expect(CoreLibrary.encryption.encryptInsuranceData).toHaveBeenCalled();
      });
    });

    it('shows privacy notice for insurance data', () => {
      render(<InsuranceManagementScreen />);

      expect(screen.getByText('Insurance information is protected under HIPAA')).toBeTruthy();
      expect(screen.getByText('Your data is encrypted and secure')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible insurance form navigation', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Edit Insurance'));
      });

      const policyInput = screen.getByTestId('policy-input');
      expect(policyInput.props.accessible).toBe(true);
      expect(policyInput.props.accessibilityLabel).toBe('Insurance policy number');
    });

    it('announces verification status changes', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Verify Insurance'));
      });

      await waitFor(() => {
        expect(screen.getByTestId('status-announcer')).toHaveProp('accessible', true);
      });
    });

    it('supports screen reader for claims information', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Claims History'));
      });

      const claimItem = screen.getByText('Office Visit');
      expect(claimItem.props.accessibilityLabel).toBe(
        'Claim for Office Visit on January 10, 2024, amount 150 dollars, status paid'
      );
    });
  });

  describe('Performance', () => {
    it('caches insurance data locally', async () => {
      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        // First load
        expect(CoreLibrary.insurance.getInsuranceInfo).toHaveBeenCalledTimes(1);
      });

      // Navigate away and back
      fireEvent.press(screen.getByText('Claims History'));
      fireEvent.press(screen.getByText('Insurance Overview'));

      // Should use cached data
      expect(CoreLibrary.insurance.getInsuranceInfo).toHaveBeenCalledTimes(1);
    });

    it('lazy loads claims history', async () => {
      const manyClaims = Array(100).fill().map((_, i) => ({
        id: `claim-${i}`,
        serviceDate: '2024-01-10',
        provider: 'Provider',
        procedure: `Procedure ${i}`,
        amountBilled: 100.00,
        amountPaid: 80.00,
        patientResponsibility: 20.00,
        status: 'paid',
        claimNumber: `CLM${i}`,
      }));

      CoreLibrary.insurance.getClaimsHistory.mockResolvedValue(manyClaims);

      render(<InsuranceManagementScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Claims History'));
      });

      // Initially shows first 20
      expect(screen.getAllByText(/Procedure \d+/)).toHaveLength(20);
      expect(screen.getByText('Load More Claims')).toBeTruthy();

      fireEvent.press(screen.getByText('Load More Claims'));

      await waitFor(() => {
        expect(screen.getAllByText(/Procedure \d+/)).toHaveLength(40);
      });
    });
  });
});