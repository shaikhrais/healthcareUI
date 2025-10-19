/**
 * InsuranceVerification.test.js
 * Comprehensive test suite for insurance verification and eligibility checking
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import InsuranceVerification from '../billing/InsuranceVerification';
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

// Mock expo-network for connectivity checks
jest.mock('expo-network', () => ({
  getNetworkStateAsync: jest.fn().mockResolvedValue({
    isConnected: true,
    type: 'wifi',
  }),
}));

describe('InsuranceVerification', () => {
  const mockPatient = {
    id: 'pat-1',
    name: 'John Doe',
    dateOfBirth: '1985-03-15',
    gender: 'male',
    insurance: {
      primary: {
        provider: 'Blue Cross Blue Shield',
        policyNumber: 'BCBS123456',
        groupNumber: 'GRP001',
        payerId: 'BCBS001',
        subscriberId: 'SUB123456',
        subscriberName: 'John Doe',
        subscriberDOB: '1985-03-15',
        subscriberRelationship: 'self',
        effectiveDate: '2024-01-01',
        terminationDate: null,
        copay: 25.00,
        deductible: 500.00,
        deductibleMet: 150.00,
        outOfPocketMax: 2000.00,
        outOfPocketMet: 300.00,
      },
      secondary: {
        provider: 'Aetna',
        policyNumber: 'AET789012',
        groupNumber: 'GRP002',
        payerId: 'AETNA001',
        subscriberId: 'SUB789012',
        subscriberName: 'Jane Doe',
        subscriberDOB: '1980-05-20',
        subscriberRelationship: 'spouse',
        effectiveDate: '2024-01-01',
        terminationDate: null,
        copay: 15.00,
        deductible: 1000.00,
        deductibleMet: 0.00,
        outOfPocketMax: 3000.00,
        outOfPocketMet: 0.00,
      },
    },
  };

  const mockEligibilityResponse = {
    patientId: 'pat-1',
    verificationDate: '2024-03-15',
    status: 'active',
    primaryInsurance: {
      provider: 'Blue Cross Blue Shield',
      policyNumber: 'BCBS123456',
      status: 'active',
      effectiveDate: '2024-01-01',
      terminationDate: null,
      benefits: {
        officeVisit: {
          copay: 25.00,
          coinsurance: 0.20,
          deductible: 500.00,
          deductibleRemaining: 350.00,
          outOfPocketMax: 2000.00,
          outOfPocketRemaining: 1700.00,
        },
        specialistVisit: {
          copay: 40.00,
          coinsurance: 0.20,
          deductible: 500.00,
          deductibleRemaining: 350.00,
          outOfPocketMax: 2000.00,
          outOfPocketRemaining: 1700.00,
        },
        emergencyRoom: {
          copay: 100.00,
          coinsurance: 0.20,
          deductible: 500.00,
          deductibleRemaining: 350.00,
          outOfPocketMax: 2000.00,
          outOfPocketRemaining: 1700.00,
        },
        inpatient: {
          coinsurance: 0.20,
          deductible: 500.00,
          deductibleRemaining: 350.00,
          outOfPocketMax: 2000.00,
          outOfPocketRemaining: 1700.00,
        },
        outpatient: {
          coinsurance: 0.20,
          deductible: 500.00,
          deductibleRemaining: 350.00,
          outOfPocketMax: 2000.00,
          outOfPocketRemaining: 1700.00,
        },
      },
      exclusions: [],
      preAuthorizations: [],
      lastVerified: '2024-03-15',
    },
    secondaryInsurance: {
      provider: 'Aetna',
      policyNumber: 'AET789012',
      status: 'active',
      effectiveDate: '2024-01-01',
      terminationDate: null,
      benefits: {
        officeVisit: {
          copay: 15.00,
          coinsurance: 0.10,
          deductible: 1000.00,
          deductibleRemaining: 1000.00,
          outOfPocketMax: 3000.00,
          outOfPocketRemaining: 3000.00,
        },
      },
      exclusions: [],
      preAuthorizations: [],
      lastVerified: '2024-03-15',
    },
    coordinationOfBenefits: {
      primaryPays: 0.80,
      secondaryPays: 0.20,
      patientPays: 0.00,
    },
  };

  const mockVerificationHistory = [
    {
      id: 'ver-1',
      patientId: 'pat-1',
      verificationDate: '2024-03-15',
      status: 'successful',
      method: 'real-time',
      provider: 'Blue Cross Blue Shield',
      responseTime: 2500, // ms
      notes: 'Verification successful',
    },
    {
      id: 'ver-2',
      patientId: 'pat-1',
      verificationDate: '2024-02-15',
      status: 'successful',
      method: 'batch',
      provider: 'Blue Cross Blue Shield',
      responseTime: 15000, // ms
      notes: 'Batch verification completed',
    },
    {
      id: 'ver-3',
      patientId: 'pat-1',
      verificationDate: '2024-01-15',
      status: 'failed',
      method: 'real-time',
      provider: 'Blue Cross Blue Shield',
      error: 'Policy not found',
      notes: 'Invalid policy number',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.insurance = {
      verifyEligibility: jest.fn().mockResolvedValue(mockEligibilityResponse),
      getVerificationHistory: jest.fn().mockResolvedValue(mockVerificationHistory),
      updateInsuranceInfo: jest.fn(),
      getPayerDirectory: jest.fn(),
      validatePolicyNumber: jest.fn(),
      checkCoverage: jest.fn(),
      getBenefits: jest.fn(),
      getExclusions: jest.fn(),
      getPreAuthorizations: jest.fn(),
    };
    CoreLibrary.patients = {
      getPatient: jest.fn().mockResolvedValue(mockPatient),
      updatePatient: jest.fn(),
    };
  });

  describe('Initial Render and Patient Selection', () => {
    it('renders insurance verification interface', () => {
      render(<InsuranceVerification />);

      expect(screen.getByText('Insurance Verification')).toBeTruthy();
      expect(screen.getByText('Select Patient')).toBeTruthy();
      expect(screen.getByText('Verify Eligibility')).toBeTruthy();
      expect(screen.getByText('Verification History')).toBeTruthy();
    });

    it('loads patient insurance information', async () => {
      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
      });

      expect(CoreLibrary.patients.getPatient).toHaveBeenCalledWith('pat-1');
      expect(screen.getByText('Blue Cross Blue Shield')).toBeTruthy();
      expect(screen.getByText('Policy: BCBS123456')).toBeTruthy();
      expect(screen.getByText('Aetna')).toBeTruthy();
      expect(screen.getByText('Policy: AET789012')).toBeTruthy();
    });

    it('displays insurance details', async () => {
      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
      });

      expect(screen.getByText('Subscriber: John Doe')).toBeTruthy();
      expect(screen.getByText('Effective: January 1, 2024')).toBeTruthy();
      expect(screen.getByText('Copay: $25.00')).toBeTruthy();
      expect(screen.getByText('Deductible: $500.00')).toBeTruthy();
      expect(screen.getByText('Deductible Met: $150.00')).toBeTruthy();
    });
  });

  describe('Eligibility Verification', () => {
    it('performs real-time eligibility verification', async () => {
      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Verify Eligibility'));
      });

      await waitFor(() => {
        expect(CoreLibrary.insurance.verifyEligibility).toHaveBeenCalledWith(
          'pat-1',
          { method: 'real-time' }
        );
        expect(screen.getByText('Verification Complete')).toBeTruthy();
        expect(screen.getByText('Status: Active')).toBeTruthy();
      });
    });

    it('displays detailed benefits information', async () => {
      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Verify Eligibility'));
      });

      await waitFor(() => {
        fireEvent.press(screen.getByText('View Benefits'));
      });

      expect(screen.getByText('Office Visit')).toBeTruthy();
      expect(screen.getByText('Copay: $25.00')).toBeTruthy();
      expect(screen.getByText('Coinsurance: 20%')).toBeTruthy();
      expect(screen.getByText('Deductible Remaining: $350.00')).toBeTruthy();
      expect(screen.getByText('Out of Pocket Remaining: $1,700.00')).toBeTruthy();
    });

    it('shows coordination of benefits', async () => {
      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Verify Eligibility'));
      });

      await waitFor(() => {
        fireEvent.press(screen.getByText('View COB'));
      });

      expect(screen.getByText('Coordination of Benefits')).toBeTruthy();
      expect(screen.getByText('Primary Pays: 80%')).toBeTruthy();
      expect(screen.getByText('Secondary Pays: 20%')).toBeTruthy();
      expect(screen.getByText('Patient Pays: 0%')).toBeTruthy();
    });

    it('handles verification failures', async () => {
      CoreLibrary.insurance.verifyEligibility.mockRejectedValue(
        new Error('Verification failed: Invalid policy number')
      );

      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Verify Eligibility'));
      });

      await waitFor(() => {
        expect(screen.getByText('Verification Failed')).toBeTruthy();
        expect(screen.getByText('Invalid policy number')).toBeTruthy();
      });
    });

    it('performs batch verification for multiple patients', async () => {
      const batchPatients = ['pat-1', 'pat-2', 'pat-3'];
      CoreLibrary.insurance.verifyEligibility.mockResolvedValue({
        ...mockEligibilityResponse,
        batchResults: [
          { patientId: 'pat-1', status: 'successful' },
          { patientId: 'pat-2', status: 'successful' },
          { patientId: 'pat-3', status: 'failed', error: 'Policy expired' },
        ],
      });

      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Batch Verification'));
      });

      // Select multiple patients
      batchPatients.forEach(patientId => {
        fireEvent.press(screen.getByText(`Patient ${patientId}`));
      });

      fireEvent.press(screen.getByText('Start Batch Verification'));

      await waitFor(() => {
        expect(screen.getByText('Batch verification completed')).toBeTruthy();
        expect(screen.getByText('Successful: 2')).toBeTruthy();
        expect(screen.getByText('Failed: 1')).toBeTruthy();
      });
    });
  });

  describe('Insurance Information Management', () => {
    it('updates insurance information', async () => {
      CoreLibrary.insurance.updateInsuranceInfo.mockResolvedValue({
        success: true,
      });

      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Edit Insurance'));
      });

      const policyInput = screen.getByPlaceholderText('Policy Number');
      const groupInput = screen.getByPlaceholderText('Group Number');

      fireEvent.changeText(policyInput, 'BCBS123456789');
      fireEvent.changeText(groupInput, 'GRP001NEW');

      fireEvent.press(screen.getByText('Save Changes'));

      await waitFor(() => {
        expect(CoreLibrary.insurance.updateInsuranceInfo).toHaveBeenCalledWith(
          'pat-1',
          'primary',
          expect.objectContaining({
            policyNumber: 'BCBS123456789',
            groupNumber: 'GRP001NEW',
          })
        );
        expect(screen.getByText('Insurance information updated')).toBeTruthy();
      });
    });

    it('validates policy number format', async () => {
      CoreLibrary.insurance.validatePolicyNumber.mockResolvedValue({
        valid: false,
        error: 'Invalid format for Blue Cross Blue Shield',
      });

      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Edit Insurance'));
      });

      const policyInput = screen.getByPlaceholderText('Policy Number');
      fireEvent.changeText(policyInput, 'INVALID123');

      fireEvent.press(screen.getByText('Validate Policy'));

      await waitFor(() => {
        expect(screen.getByText('Invalid format for Blue Cross Blue Shield')).toBeTruthy();
      });
    });

    it('adds secondary insurance', async () => {
      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Add Secondary Insurance'));
      });

      expect(screen.getByText('Add Secondary Insurance')).toBeTruthy();

      const providerInput = screen.getByPlaceholderText('Insurance Provider');
      const policyInput = screen.getByPlaceholderText('Policy Number');

      fireEvent.changeText(providerInput, 'UnitedHealthcare');
      fireEvent.changeText(policyInput, 'UHC456789');

      fireEvent.press(screen.getByText('Add Insurance'));

      await waitFor(() => {
        expect(CoreLibrary.insurance.updateInsuranceInfo).toHaveBeenCalledWith(
          'pat-1',
          'secondary',
          expect.objectContaining({
            provider: 'UnitedHealthcare',
            policyNumber: 'UHC456789',
          })
        );
      });
    });
  });

  describe('Coverage Checking', () => {
    it('checks coverage for specific services', async () => {
      CoreLibrary.insurance.checkCoverage.mockResolvedValue({
        serviceCode: '99213',
        covered: true,
        copay: 25.00,
        coinsurance: 0.20,
        requiresAuth: false,
        limitations: [],
        exclusions: [],
      });

      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Check Coverage'));
      });

      const serviceInput = screen.getByPlaceholderText('Enter CPT/HCPCS code');
      fireEvent.changeText(serviceInput, '99213');

      fireEvent.press(screen.getByText('Check Coverage'));

      await waitFor(() => {
        expect(screen.getByText('Service Covered')).toBeTruthy();
        expect(screen.getByText('Copay: $25.00')).toBeTruthy();
        expect(screen.getByText('Coinsurance: 20%')).toBeTruthy();
      });
    });

    it('shows pre-authorization requirements', async () => {
      CoreLibrary.insurance.checkCoverage.mockResolvedValue({
        serviceCode: '70553',
        covered: true,
        copay: 0.00,
        coinsurance: 0.20,
        requiresAuth: true,
        authType: 'prior-authorization',
        limitations: ['Medical necessity required'],
        exclusions: [],
      });

      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Check Coverage'));
      });

      const serviceInput = screen.getByPlaceholderText('Enter CPT/HCPCS code');
      fireEvent.changeText(serviceInput, '70553');

      fireEvent.press(screen.getByText('Check Coverage'));

      await waitFor(() => {
        expect(screen.getByText('Pre-authorization Required')).toBeTruthy();
        expect(screen.getByText('Medical necessity required')).toBeTruthy();
      });
    });

    it('displays coverage exclusions', async () => {
      CoreLibrary.insurance.checkCoverage.mockResolvedValue({
        serviceCode: '12345',
        covered: false,
        exclusions: [
          'Experimental procedure',
          'Not medically necessary',
        ],
      });

      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Check Coverage'));
      });

      const serviceInput = screen.getByPlaceholderText('Enter CPT/HCPCS code');
      fireEvent.changeText(serviceInput, '12345');

      fireEvent.press(screen.getByText('Check Coverage'));

      await waitFor(() => {
        expect(screen.getByText('Service Not Covered')).toBeTruthy();
        expect(screen.getByText('Experimental procedure')).toBeTruthy();
        expect(screen.getByText('Not medically necessary')).toBeTruthy();
      });
    });
  });

  describe('Verification History and Reporting', () => {
    it('displays verification history', async () => {
      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Verification History'));
      });

      expect(screen.getByText('Verification History')).toBeTruthy();
      expect(screen.getByText('March 15, 2024')).toBeTruthy();
      expect(screen.getByText('Real-time')).toBeTruthy();
      expect(screen.getByText('Successful')).toBeTruthy();
      expect(screen.getByText('Response Time: 2.5s')).toBeTruthy();
    });

    it('filters verification history', async () => {
      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Verification History'));
        fireEvent.press(screen.getByText('Filter by Status'));
        fireEvent.press(screen.getByText('Failed'));
      });

      expect(screen.getByText('January 15, 2024')).toBeTruthy();
      expect(screen.getByText('Policy not found')).toBeTruthy();
      expect(screen.queryByText('March 15, 2024')).toBeNull();
    });

    it('generates verification report', async () => {
      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Verification History'));
        fireEvent.press(screen.getByText('Generate Report'));
      });

      expect(screen.getByText('Verification Report')).toBeTruthy();
      expect(screen.getByText('Total Verifications: 3')).toBeTruthy();
      expect(screen.getByText('Success Rate: 67%')).toBeTruthy();
      expect(screen.getByText('Average Response Time: 5.8s')).toBeTruthy();
    });

    it('exports verification data', async () => {
      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Verification History'));
        fireEvent.press(screen.getByText('Export Data'));
      });

      expect(screen.getByText('Verification data exported')).toBeTruthy();
    });
  });

  describe('Payer Directory and Integration', () => {
    it('searches payer directory', async () => {
      CoreLibrary.insurance.getPayerDirectory.mockResolvedValue([
        {
          id: 'BCBS001',
          name: 'Blue Cross Blue Shield',
          type: 'commercial',
          supportedServices: ['real-time', 'batch'],
          contactInfo: {
            phone: '1-800-123-4567',
            website: 'www.bcbs.com',
          },
        },
        {
          id: 'AETNA001',
          name: 'Aetna',
          type: 'commercial',
          supportedServices: ['real-time'],
          contactInfo: {
            phone: '1-888-123-4567',
            website: 'www.aetna.com',
          },
        },
      ]);

      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Payer Directory'));
      });

      const searchInput = screen.getByPlaceholderText('Search payers...');
      fireEvent.changeText(searchInput, 'Blue');

      expect(screen.getByText('Blue Cross Blue Shield')).toBeTruthy();
      expect(screen.queryByText('Aetna')).toBeNull();
    });

    it('displays payer capabilities', async () => {
      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Payer Directory'));
        fireEvent.press(screen.getByText('Blue Cross Blue Shield'));
      });

      expect(screen.getByText('Supported Services')).toBeTruthy();
      expect(screen.getByText('Real-time verification')).toBeTruthy();
      expect(screen.getByText('Batch verification')).toBeTruthy();
      expect(screen.getByText('Contact: 1-800-123-4567')).toBeTruthy();
    });

    it('tests payer connectivity', async () => {
      CoreLibrary.insurance.verifyEligibility.mockResolvedValue({
        ...mockEligibilityResponse,
        testMode: true,
        responseTime: 1500,
      });

      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Payer Directory'));
        fireEvent.press(screen.getByText('Blue Cross Blue Shield'));
        fireEvent.press(screen.getByText('Test Connection'));
      });

      await waitFor(() => {
        expect(screen.getByText('Connection successful')).toBeTruthy();
        expect(screen.getByText('Response time: 1.5s')).toBeTruthy();
      });
    });
  });

  describe('Error Handling', () => {
    it('handles network connectivity issues', async () => {
      const { getNetworkStateAsync } = require('expo-network');
      getNetworkStateAsync.mockResolvedValue({
        isConnected: false,
        type: 'none',
      });

      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Verify Eligibility'));
      });

      await waitFor(() => {
        expect(screen.getByText('No internet connection')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });

    it('handles verification timeouts', async () => {
      CoreLibrary.insurance.verifyEligibility.mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve(mockEligibilityResponse), 35000))
      );

      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Verify Eligibility'));
      });

      await waitFor(() => {
        expect(screen.getByText('Verification timed out')).toBeTruthy();
      }, { timeout: 35000 });
    });

    it('handles invalid patient data', async () => {
      CoreLibrary.patients.getPatient.mockRejectedValue(
        new Error('Patient not found')
      );

      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('Invalid Patient'));
      });

      expect(screen.getByText('Patient not found')).toBeTruthy();
    });

    it('handles payer system errors', async () => {
      CoreLibrary.insurance.verifyEligibility.mockRejectedValue(
        new Error('Payer system unavailable')
      );

      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Verify Eligibility'));
      });

      await waitFor(() => {
        expect(screen.getByText('Payer system unavailable')).toBeTruthy();
        expect(screen.getByText('Try again later')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs verification activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Verify Eligibility'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'insurance_verification',
        userId: expect.any(String),
        patientId: 'pat-1',
        timestamp: expect.any(Date),
        details: expect.objectContaining({
          method: 'real-time',
          provider: 'Blue Cross Blue Shield',
        }),
      });
    });

    it('encrypts sensitive insurance data', async () => {
      CoreLibrary.encryption = {
        encrypt: jest.fn().mockReturnValue('encrypted-policy'),
      };

      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
      });

      expect(CoreLibrary.encryption.encrypt).toHaveBeenCalledWith(
        expect.stringContaining('BCBS123456')
      );
    });

    it('requires re-authentication for sensitive operations', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Edit Insurance'));
      });

      expect(CoreLibrary.auth.requireReauth).toHaveBeenCalledWith(
        'insurance_modification'
      );
    });
  });

  describe('Accessibility', () => {
    it('provides accessible insurance information display', async () => {
      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
      });

      const insuranceCard = screen.getByText('Blue Cross Blue Shield');
      expect(insuranceCard.props.accessible).toBe(true);
      expect(insuranceCard.props.accessibilityLabel).toBe(
        'Primary insurance: Blue Cross Blue Shield, policy BCBS123456, active'
      );
    });

    it('supports keyboard navigation for verification forms', async () => {
      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Edit Insurance'));
      });

      const policyInput = screen.getByPlaceholderText('Policy Number');
      policyInput.focus();

      expect(policyInput).toHaveFocus();
    });

    it('announces verification results', async () => {
      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Verify Eligibility'));
      });

      await waitFor(() => {
        expect(screen.getByText('Verification successful')).toBeTruthy();
      });
    });
  });

  describe('Performance', () => {
    it('caches verification results', async () => {
      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Verify Eligibility'));
      });

      await waitFor(() => {
        expect(CoreLibrary.insurance.verifyEligibility).toHaveBeenCalledTimes(1);
      });

      // Verify again - should use cache
      fireEvent.press(screen.getByText('Verify Eligibility'));

      expect(CoreLibrary.insurance.verifyEligibility).toHaveBeenCalledTimes(1);
    });

    it('batches multiple verifications', async () => {
      const patients = ['pat-1', 'pat-2', 'pat-3'];
      CoreLibrary.insurance.verifyEligibility.mockResolvedValue({
        batchResults: patients.map(id => ({
          patientId: id,
          status: 'successful',
        })),
      });

      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Batch Verification'));
        patients.forEach(id => {
          fireEvent.press(screen.getByText(`Patient ${id}`));
        });
        fireEvent.press(screen.getByText('Start Batch Verification'));
      });

      expect(CoreLibrary.insurance.verifyEligibility).toHaveBeenCalledTimes(1);
      expect(CoreLibrary.insurance.verifyEligibility).toHaveBeenCalledWith(
        patients,
        { method: 'batch' }
      );
    });

    it('shows verification progress for batch operations', async () => {
      const patients = Array(10).fill().map((_, i) => `pat-${i + 1}`);
      let progress = 0;

      CoreLibrary.insurance.verifyEligibility.mockImplementation(() => {
        return new Promise((resolve) => {
          setTimeout(() => {
            progress += 10;
            if (progress >= 100) {
              resolve({
                batchResults: patients.map(id => ({
                  patientId: id,
                  status: 'successful',
                })),
              });
            }
          }, 100);
        });
      });

      render(<InsuranceVerification />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Batch Verification'));
        patients.forEach(id => {
          fireEvent.press(screen.getByText(`Patient ${id}`));
        });
        fireEvent.press(screen.getByText('Start Batch Verification'));
      });

      await waitFor(() => {
        expect(screen.getByText('Verification in progress...')).toBeTruthy();
      });
    });
  });
});