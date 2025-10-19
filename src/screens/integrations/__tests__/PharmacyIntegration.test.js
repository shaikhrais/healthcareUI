/**
 * PharmacyIntegration.test.js
 * Comprehensive test suite for Pharmacy integration functionality
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import PharmacyIntegration from '../integrations/PharmacyIntegration';
import CoreLibrary from '../../../core/registry';

// Mock dependencies
jest.mock('../../../core/registry');
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
}));
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));
jest.mock('expo-network', () => ({
  NetworkStateType: {
    CELLULAR: 'cellular',
    WIFI: 'wifi',
    NONE: 'none',
  },
  getNetworkStateAsync: jest.fn(),
}));

// Mock Alert
const mockAlert = jest.spyOn(Alert, 'alert');

describe('PharmacyIntegration', () => {
  const mockPharmacySystems = [
    {
      id: 'pharm-1',
      name: 'CVS Pharmacy',
      type: 'cvs',
      version: '2.1.0',
      endpoint: 'https://api.cvs.com/pharmacy/v2',
      isConnected: true,
      lastSync: '2024-03-15T09:15:00Z',
      supportedServices: ['prescription_ordering', 'medication_history', 'allergy_checking'],
      authenticationType: 'oauth2',
    },
    {
      id: 'pharm-2',
      name: 'Walgreens',
      type: 'walgreens',
      version: '3.0.1',
      endpoint: 'https://api.walgreens.com/pharmacy/v3',
      isConnected: false,
      lastSync: null,
      supportedServices: ['prescription_filling', 'medication_delivery'],
      authenticationType: 'api_key',
    },
    {
      id: 'pharm-3',
      name: 'Express Scripts',
      type: 'express_scripts',
      version: '1.8.2',
      endpoint: 'https://api.express-scripts.com/v1',
      isConnected: true,
      lastSync: '2024-03-14T14:30:00Z',
      supportedServices: ['prescription_benefits', 'medication_management'],
      authenticationType: 'bearer',
    },
  ];

  const mockPrescriptionData = {
    id: 'rx-123',
    patientId: 'pat-123',
    medication: {
      code: '197361',
      display: 'Lisinopril 10 MG Oral Tablet',
      system: 'http://www.nlm.nih.gov/research/umls/rxnorm',
    },
    dosage: {
      text: 'Take 1 tablet by mouth daily',
      timing: {
        repeat: {
          frequency: 1,
          period: 1,
          periodUnit: 'd',
        },
      },
      doseAndRate: [
        {
          doseQuantity: {
            value: 1,
            unit: 'tablet',
          },
        },
      ],
    },
    dispenseRequest: {
      numberOfRepeatsAllowed: 5,
      quantity: {
        value: 30,
        unit: 'tablet',
      },
      expectedSupplyDuration: {
        value: 30,
        unit: 'days',
      },
    },
    status: 'active',
    authoredOn: '2024-03-01T10:00:00Z',
    requester: {
      reference: 'Practitioner/pract-456',
      display: 'Dr. Smith',
    },
  };

  const mockMedicationHistory = [
    {
      id: 'med-hist-1',
      medication: {
        code: '197361',
        display: 'Lisinopril 10 MG Oral Tablet',
      },
      effectivePeriod: {
        start: '2024-01-01',
        end: '2024-03-01',
      },
      dosage: {
        text: '1 tablet daily',
      },
      status: 'completed',
      pharmacy: 'CVS Pharmacy #1234',
      filledDate: '2024-01-01',
    },
    {
      id: 'med-hist-2',
      medication: {
        code: '308135',
        display: 'Metformin 500 MG Oral Tablet',
      },
      effectivePeriod: {
        start: '2024-02-01',
        end: '2024-03-01',
      },
      dosage: {
        text: '2 tablets twice daily',
      },
      status: 'active',
      pharmacy: 'Walgreens #5678',
      filledDate: '2024-02-01',
    },
  ];

  const mockAllergyData = [
    {
      id: 'allergy-1',
      code: {
        coding: [
          {
            system: 'http://snomed.info/sct',
            code: '294506009',
            display: 'Penicillin allergy',
          },
        ],
      },
      criticality: 'high',
      category: 'medication',
      reaction: [
        {
          manifestation: [
            {
              coding: [
                {
                  system: 'http://snomed.info/sct',
                  code: '247472004',
                  display: 'Hives',
                },
              ],
            },
          ],
          severity: 'moderate',
        },
      ],
      recordedDate: '2020-05-15',
    },
    {
      id: 'allergy-2',
      code: {
        coding: [
          {
            system: 'http://snomed.info/sct',
            code: '419199007',
            display: 'Allergy to sulfonamides',
          },
        ],
      },
      criticality: 'low',
      category: 'medication',
      reaction: [
        {
          manifestation: [
            {
              coding: [
                {
                  system: 'http://snomed.info/sct',
                  code: '271807003',
                  display: 'Skin rash',
                },
              ],
            },
          ],
          severity: 'mild',
        },
      ],
      recordedDate: '2021-08-20',
    },
  ];

  const mockOrderResult = {
    success: true,
    orderId: 'order-789',
    prescriptionId: 'rx-123',
    pharmacyId: 'pharm-1',
    status: 'submitted',
    estimatedReadyTime: '2024-03-15T11:00:00Z',
    trackingNumber: 'TRK123456789',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.pharmacy = {
      getConnectedSystems: jest.fn().mockResolvedValue(mockPharmacySystems),
      connectSystem: jest.fn(),
      disconnectSystem: jest.fn(),
      sendPrescriptionOrder: jest.fn().mockResolvedValue(mockOrderResult),
      getMedicationHistory: jest.fn().mockResolvedValue(mockMedicationHistory),
      checkAllergies: jest.fn().mockResolvedValue(mockAllergyData),
      getPrescriptionStatus: jest.fn(),
      refillPrescription: jest.fn(),
      cancelPrescription: jest.fn(),
      searchMedications: jest.fn(),
      getFormulary: jest.fn(),
      validatePrescription: jest.fn(),
    };
    CoreLibrary.patient = {
      getAllergies: jest.fn().mockResolvedValue(mockAllergyData),
      getCurrentMedications: jest.fn().mockResolvedValue(mockMedicationHistory),
    };
  });

  describe('Initial Render and Pharmacy System Status', () => {
    it('renders pharmacy integration interface', () => {
      render(<PharmacyIntegration />);

      expect(screen.getByText('Pharmacy Integration')).toBeTruthy();
      expect(screen.getByText('Connected Pharmacies')).toBeTruthy();
      expect(screen.getByText('Prescription Management')).toBeTruthy();
      expect(screen.getByText('Medication History')).toBeTruthy();
      expect(screen.getByText('Allergy Checking')).toBeTruthy();
    });

    it('displays connected pharmacy systems', () => {
      render(<PharmacyIntegration />);

      expect(screen.getByText('CVS Pharmacy')).toBeTruthy();
      expect(screen.getByText('Connected')).toBeTruthy();
      expect(screen.getByText('Version: 2.1.0')).toBeTruthy();
      expect(screen.getByText('Walgreens')).toBeTruthy();
      expect(screen.getByText('Express Scripts')).toBeTruthy();
      expect(screen.getByText('Disconnected')).toBeTruthy();
    });

    it('shows pharmacy service capabilities', () => {
      render(<PharmacyIntegration />);

      expect(screen.getByText('Prescription Ordering')).toBeTruthy();
      expect(screen.getByText('Medication History')).toBeTruthy();
      expect(screen.getByText('Allergy Checking')).toBeTruthy();
      expect(screen.getByText('Prescription Benefits')).toBeTruthy();
    });
  });

  describe('Pharmacy System Connection Management', () => {
    it('connects to pharmacy system with OAuth2', async () => {
      CoreLibrary.pharmacy.connectSystem.mockResolvedValue({
        success: true,
        systemId: 'pharm-2',
        accessToken: 'token-456',
        expiresAt: '2024-03-15T11:15:00Z',
      });

      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Walgreens'));
        fireEvent.press(screen.getByText('Connect'));
      });

      await waitFor(() => {
        expect(CoreLibrary.pharmacy.connectSystem).toHaveBeenCalledWith('pharm-2', {
          authType: 'oauth2',
          scope: expect.arrayContaining(['prescription:read', 'prescription:write']),
        });
        expect(screen.getByText('Successfully connected to Walgreens')).toBeTruthy();
      });
    });

    it('handles connection authentication failures', async () => {
      CoreLibrary.pharmacy.connectSystem.mockRejectedValue(
        new Error('Authentication failed - invalid API key')
      );

      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Walgreens'));
        fireEvent.press(screen.getByText('Connect'));
      });

      await waitFor(() => {
        expect(screen.getByText('Authentication failed - invalid API key')).toBeTruthy();
      });
    });

    it('disconnects from pharmacy system', async () => {
      CoreLibrary.pharmacy.disconnectSystem.mockResolvedValue(true);

      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('CVS Pharmacy'));
        fireEvent.press(screen.getByText('Disconnect'));
      });

      await waitFor(() => {
        expect(CoreLibrary.pharmacy.disconnectSystem).toHaveBeenCalledWith('pharm-1');
        expect(screen.getByText('Disconnected from CVS Pharmacy')).toBeTruthy();
      });
    });
  });

  describe('Prescription Ordering', () => {
    it('sends prescription order to pharmacy', async () => {
      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Prescription Management'));
        fireEvent.press(screen.getByText('New Prescription Order'));
      });

      // Select pharmacy
      fireEvent.press(screen.getByText('CVS Pharmacy'));

      // Enter prescription details
      const medicationInput = screen.getByPlaceholderText('Search medication');
      fireEvent.changeText(medicationInput, 'Lisinopril');

      const dosageInput = screen.getByPlaceholderText('Dosage instructions');
      fireEvent.changeText(dosageInput, 'Take 1 tablet daily');

      const quantityInput = screen.getByPlaceholderText('Quantity');
      fireEvent.changeText(quantityInput, '30');

      fireEvent.press(screen.getByText('Send Prescription Order'));

      await waitFor(() => {
        expect(CoreLibrary.pharmacy.sendPrescriptionOrder).toHaveBeenCalledWith(
          'pharm-1',
          expect.objectContaining({
            medication: expect.any(Object),
            dosage: 'Take 1 tablet daily',
            quantity: 30,
            patientId: expect.any(String),
          })
        );
        expect(screen.getByText('Prescription order submitted')).toBeTruthy();
        expect(screen.getByText('Order ID: order-789')).toBeTruthy();
        expect(screen.getByText('Ready by: 11:00 AM')).toBeTruthy();
      });
    });

    it('validates prescription before ordering', async () => {
      CoreLibrary.pharmacy.validatePrescription.mockResolvedValue({
        valid: true,
        warnings: [],
        interactions: [],
      });

      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Prescription Management'));
        fireEvent.press(screen.getByText('Validate Prescription'));
      });

      const medicationInput = screen.getByPlaceholderText('Enter medication');
      fireEvent.changeText(medicationInput, 'Lisinopril 10mg');

      fireEvent.press(screen.getByText('Validate'));

      await waitFor(() => {
        expect(CoreLibrary.pharmacy.validatePrescription).toHaveBeenCalledWith(
          expect.objectContaining({
            medication: 'Lisinopril 10mg',
          })
        );
        expect(screen.getByText('Prescription is valid')).toBeTruthy();
      });
    });

    it('handles prescription validation warnings', async () => {
      CoreLibrary.pharmacy.validatePrescription.mockResolvedValue({
        valid: true,
        warnings: [
          'High dose for patient age',
          'Monitor renal function',
        ],
        interactions: [],
      });

      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Prescription Management'));
        fireEvent.press(screen.getByText('Validate Prescription'));
      });

      const medicationInput = screen.getByPlaceholderText('Enter medication');
      fireEvent.changeText(medicationInput, 'Lisinopril 20mg');

      fireEvent.press(screen.getByText('Validate'));

      await waitFor(() => {
        expect(screen.getByText('Validation warnings')).toBeTruthy();
        expect(screen.getByText('High dose for patient age')).toBeTruthy();
        expect(screen.getByText('Monitor renal function')).toBeTruthy();
      });
    });

    it('shows prescription order progress', async () => {
      let resolveOrder;
      const orderPromise = new Promise(resolve => {
        resolveOrder = resolve;
      });
      CoreLibrary.pharmacy.sendPrescriptionOrder.mockReturnValue(orderPromise);

      render(<PharmacyIntegration />);

      fireEvent.press(screen.getByText('Prescription Management'));
      fireEvent.press(screen.getByText('New Prescription Order'));
      fireEvent.press(screen.getByText('Send Prescription Order'));

      expect(screen.getByText('Submitting prescription order...')).toBeTruthy();

      // Resolve order
      resolveOrder(mockOrderResult);

      await waitFor(() => {
        expect(screen.getByText('Prescription order completed')).toBeTruthy();
      });
    });
  });

  describe('Medication History Management', () => {
    it('retrieves and displays medication history', async () => {
      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Medication History'));
      });

      expect(screen.getByText('Lisinopril 10 MG Oral Tablet')).toBeTruthy();
      expect(screen.getByText('Completed')).toBeTruthy();
      expect(screen.getByText('CVS Pharmacy #1234')).toBeTruthy();
      expect(screen.getByText('Metformin 500 MG Oral Tablet')).toBeTruthy();
      expect(screen.getByText('Active')).toBeTruthy();
      expect(screen.getByText('Walgreens #5678')).toBeTruthy();
    });

    it('filters medication history by date range', async () => {
      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Medication History'));
        fireEvent.press(screen.getByText('Filter by Date'));
      });

      const startDateInput = screen.getByPlaceholderText('Start Date');
      const endDateInput = screen.getByPlaceholderText('End Date');
      fireEvent.changeText(startDateInput, '2024-01-01');
      fireEvent.changeText(endDateInput, '2024-02-28');

      fireEvent.press(screen.getByText('Apply Filter'));

      expect(CoreLibrary.pharmacy.getMedicationHistory).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          dateRange: {
            start: '2024-01-01',
            end: '2024-02-28',
          },
        })
      );
    });

    it('searches medication history', async () => {
      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Medication History'));
      });

      const searchInput = screen.getByPlaceholderText('Search medications');
      fireEvent.changeText(searchInput, 'lisinopril');

      fireEvent.press(screen.getByText('Search'));

      expect(CoreLibrary.pharmacy.getMedicationHistory).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          searchTerm: 'lisinopril',
        })
      );
    });

    it('exports medication history', async () => {
      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Medication History'));
        fireEvent.press(screen.getByText('Export History'));
      });

      expect(screen.getByText('Medication history exported')).toBeTruthy();
      expect(screen.getByText('File saved to downloads')).toBeTruthy();
    });
  });

  describe('Allergy Checking', () => {
    it('checks patient allergies against medication', async () => {
      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Allergy Checking'));
      });

      const medicationInput = screen.getByPlaceholderText('Enter medication to check');
      fireEvent.changeText(medicationInput, 'Amoxicillin');

      fireEvent.press(screen.getByText('Check Allergies'));

      await waitFor(() => {
        expect(CoreLibrary.pharmacy.checkAllergies).toHaveBeenCalledWith(
          expect.any(String),
          'Amoxicillin'
        );
        expect(screen.getByText('Penicillin allergy')).toBeTruthy();
        expect(screen.getByText('High Risk')).toBeTruthy();
        expect(screen.getByText('Hives')).toBeTruthy();
      });
    });

    it('displays allergy severity levels', async () => {
      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Allergy Checking'));
        fireEvent.press(screen.getByText('View All Allergies'));
      });

      expect(screen.getByText('Penicillin allergy')).toBeTruthy();
      expect(screen.getByText('High Risk')).toBeTruthy();
      expect(screen.getByText('Allergy to sulfonamides')).toBeTruthy();
      expect(screen.getByText('Low Risk')).toBeTruthy();
    });

    it('alerts for critical allergies', async () => {
      CoreLibrary.pharmacy.checkAllergies.mockResolvedValue([
        {
          ...mockAllergyData[0],
          criticality: 'high',
          reaction: [
            {
              manifestation: [
                {
                  coding: [
                    {
                      system: 'http://snomed.info/sct',
                      code: '400210000',
                      display: 'Anaphylactic shock',
                    },
                  ],
                },
              ],
              severity: 'severe',
            },
          ],
        },
      ]);

      render(<PharmacyIntegration />);

      await waitEvent(() => {
        fireEvent.press(screen.getByText('Allergy Checking'));
      });

      const medicationInput = screen.getByPlaceholderText('Enter medication to check');
      fireEvent.changeText(medicationInput, 'Penicillin');

      fireEvent.press(screen.getByText('Check Allergies'));

      await waitFor(() => {
        expect(screen.getByText('CRITICAL ALLERGY ALERT')).toBeTruthy();
        expect(screen.getByText('Anaphylactic shock')).toBeTruthy();
        expect(screen.getByText('Do not prescribe this medication')).toBeTruthy();
      });
    });

    it('updates allergy information', async () => {
      CoreLibrary.pharmacy.checkAllergies.mockResolvedValue(mockAllergyData);

      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Allergy Checking'));
        fireEvent.press(screen.getByText('Update Allergies'));
      });

      const allergyInput = screen.getByPlaceholderText('Enter new allergy');
      fireEvent.changeText(allergyInput, 'Codeine allergy');

      fireEvent.press(screen.getByText('Add Allergy'));

      expect(CoreLibrary.patient.getAllergies).toHaveBeenCalled();
      expect(screen.getByText('Allergy information updated')).toBeTruthy();
    });
  });

  describe('Prescription Refills and Management', () => {
    it('requests prescription refill', async () => {
      CoreLibrary.pharmacy.refillPrescription.mockResolvedValue({
        success: true,
        refillId: 'refill-123',
        status: 'approved',
        readyDate: '2024-03-16T10:00:00Z',
      });

      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Prescription Management'));
        fireEvent.press(screen.getByText('Request Refill'));
      });

      const prescriptionInput = screen.getByPlaceholderText('Enter prescription ID');
      fireEvent.changeText(prescriptionInput, 'rx-123');

      fireEvent.press(screen.getByText('Request Refill'));

      await waitFor(() => {
        expect(CoreLibrary.pharmacy.refillPrescription).toHaveBeenCalledWith('rx-123');
        expect(screen.getByText('Refill request approved')).toBeTruthy();
        expect(screen.getByText('Ready by: March 16, 2024')).toBeTruthy();
      });
    });

    it('cancels prescription order', async () => {
      CoreLibrary.pharmacy.cancelPrescription.mockResolvedValue({
        success: true,
        message: 'Prescription cancelled successfully',
      });

      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Prescription Management'));
        fireEvent.press(screen.getByText('Cancel Prescription'));
      });

      const prescriptionInput = screen.getByPlaceholderText('Enter prescription ID');
      fireEvent.changeText(prescriptionInput, 'rx-123');

      fireEvent.press(screen.getByText('Cancel Prescription'));

      await waitFor(() => {
        expect(CoreLibrary.pharmacy.cancelPrescription).toHaveBeenCalledWith('rx-123');
        expect(screen.getByText('Prescription cancelled successfully')).toBeTruthy();
      });
    });

    it('checks prescription status', async () => {
      CoreLibrary.pharmacy.getPrescriptionStatus.mockResolvedValue({
        status: 'ready_for_pickup',
        readyDate: '2024-03-15T10:30:00Z',
        pharmacy: 'CVS Pharmacy #1234',
        trackingNumber: 'TRK123456789',
      });

      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Prescription Management'));
        fireEvent.press(screen.getByText('Check Status'));
      });

      const prescriptionInput = screen.getByPlaceholderText('Enter prescription ID');
      fireEvent.changeText(prescriptionInput, 'rx-123');

      fireEvent.press(screen.getByText('Check Status'));

      await waitFor(() => {
        expect(CoreLibrary.pharmacy.getPrescriptionStatus).toHaveBeenCalledWith('rx-123');
        expect(screen.getByText('Ready for pickup')).toBeTruthy();
        expect(screen.getByText('CVS Pharmacy #1234')).toBeTruthy();
      });
    });
  });

  describe('Medication Search and Formulary', () => {
    it('searches for medications', async () => {
      CoreLibrary.pharmacy.searchMedications.mockResolvedValue([
        {
          code: '197361',
          display: 'Lisinopril 10 MG Oral Tablet',
          generic: true,
          brand: 'Prinivil',
        },
        {
          code: '197362',
          display: 'Lisinopril 20 MG Oral Tablet',
          generic: true,
          brand: 'Prinivil',
        },
      ]);

      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Medication Search'));
      });

      const searchInput = screen.getByPlaceholderText('Search medications');
      fireEvent.changeText(searchInput, 'lisinopril');

      fireEvent.press(screen.getByText('Search'));

      await waitFor(() => {
        expect(CoreLibrary.pharmacy.searchMedications).toHaveBeenCalledWith('lisinopril');
        expect(screen.getByText('Lisinopril 10 MG Oral Tablet')).toBeTruthy();
        expect(screen.getByText('Generic')).toBeTruthy();
        expect(screen.getByText('Brand: Prinivil')).toBeTruthy();
      });
    });

    it('checks medication formulary status', async () => {
      CoreLibrary.pharmacy.getFormulary.mockResolvedValue({
        covered: true,
        tier: 2,
        copay: 10.00,
        restrictions: [],
        alternatives: ['Lisinopril 10 MG Oral Tablet'],
      });

      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Formulary Check'));
      });

      const medicationInput = screen.getByPlaceholderText('Enter medication');
      fireEvent.changeText(medicationInput, 'Lisinopril 10mg');

      fireEvent.press(screen.getByText('Check Coverage'));

      await waitFor(() => {
        expect(CoreLibrary.pharmacy.getFormulary).toHaveBeenCalledWith('Lisinopril 10mg');
        expect(screen.getByText('Covered by insurance')).toBeTruthy();
        expect(screen.getByText('Tier 2')).toBeTruthy();
        expect(screen.getByText('$10.00 copay')).toBeTruthy();
      });
    });

    it('shows formulary restrictions', async () => {
      CoreLibrary.pharmacy.getFormulary.mockResolvedValue({
        covered: true,
        tier: 3,
        copay: 25.00,
        restrictions: [
          'Prior authorization required',
          'Step therapy applies',
        ],
        alternatives: [],
      });

      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Formulary Check'));
      });

      const medicationInput = screen.getByPlaceholderText('Enter medication');
      fireEvent.changeText(medicationInput, 'Brand X 10mg');

      fireEvent.press(screen.getByText('Check Coverage'));

      await waitFor(() => {
        expect(screen.getByText('Prior authorization required')).toBeTruthy();
        expect(screen.getByText('Step therapy applies')).toBeTruthy();
      });
    });
  });

  describe('Error Handling', () => {
    it('handles prescription order failures', async () => {
      CoreLibrary.pharmacy.sendPrescriptionOrder.mockRejectedValue(
        new Error('Prescription rejected - drug interaction detected')
      );

      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Prescription Management'));
        fireEvent.press(screen.getByText('New Prescription Order'));
        fireEvent.press(screen.getByText('Send Prescription Order'));
      });

      await waitFor(() => {
        expect(screen.getByText('Prescription rejected - drug interaction detected')).toBeTruthy();
      });
    });

    it('handles pharmacy connection errors', async () => {
      CoreLibrary.pharmacy.getMedicationHistory.mockRejectedValue(
        new Error('Pharmacy system temporarily unavailable')
      );

      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Medication History'));
      });

      await waitFor(() => {
        expect(screen.getByText('Pharmacy system temporarily unavailable')).toBeTruthy();
      });
    });

    it('handles allergy check failures', async () => {
      CoreLibrary.pharmacy.checkAllergies.mockRejectedValue(
        new Error('Allergy data not available')
      );

      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Allergy Checking'));
        fireEvent.press(screen.getByText('Check Allergies'));
      });

      await waitFor(() => {
        expect(screen.getByText('Allergy data not available')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs pharmacy integration activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Prescription Management'));
        fireEvent.press(screen.getByText('New Prescription Order'));
        fireEvent.press(screen.getByText('Send Prescription Order'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'pharmacy_prescription_order',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        details: expect.objectContaining({
          prescriptionId: 'rx-123',
          pharmacyId: 'pharm-1',
          medication: expect.any(String),
        }),
      });
    });

    it('encrypts prescription data', async () => {
      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Security Settings'));
      });

      expect(screen.getByText('Prescription data encrypted')).toBeTruthy();
      expect(screen.getByText('PHI data protected')).toBeTruthy();
      expect(screen.getByText('Secure transmission enabled')).toBeTruthy();
    });

    it('requires consent for prescription sharing', async () => {
      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Privacy Settings'));
      });

      expect(screen.getByText('Prescription Data Sharing Consent Required')).toBeTruthy();
      expect(screen.getByText('I consent to sharing prescription data with pharmacies')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible pharmacy controls', async () => {
      render(<PharmacyIntegration />);

      const orderButton = screen.getByText('Send Prescription Order');
      expect(orderButton.props.accessible).toBe(true);
      expect(orderButton.props.accessibilityLabel).toBe(
        'Send prescription order to selected pharmacy'
      );
    });

    it('announces prescription status changes', async () => {
      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Prescription Management'));
        fireEvent.press(screen.getByText('Check Status'));
      });

      expect(screen.getByText('Prescription status updated')).toBeTruthy();
    });

    it('supports keyboard navigation for pharmacy settings', async () => {
      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Settings'));
      });

      const formularyButton = screen.getByText('Formulary Check');
      formularyButton.focus();

      expect(formularyButton).toHaveFocus();
    });
  });

  describe('Performance', () => {
    it('caches medication search results', async () => {
      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Medication Search'));
      });

      const searchInput = screen.getByPlaceholderText('Search medications');
      fireEvent.changeText(searchInput, 'aspirin');

      fireEvent.press(screen.getByText('Search'));

      // First search calls API
      expect(CoreLibrary.pharmacy.searchMedications).toHaveBeenCalledTimes(1);

      // Second search uses cache
      fireEvent.changeText(searchInput, 'aspirin');
      fireEvent.press(screen.getByText('Search'));

      expect(CoreLibrary.pharmacy.searchMedications).toHaveBeenCalledTimes(1);
    });

    it('batches multiple prescription orders', async () => {
      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Prescription Management'));
        fireEvent.press(screen.getByText('Batch Orders'));
      });

      // Add multiple prescriptions to batch
      fireEvent.press(screen.getByText('Add Prescription'));
      fireEvent.press(screen.getByText('Add Prescription'));
      fireEvent.press(screen.getByText('Add Prescription'));

      fireEvent.press(screen.getByText('Submit Batch'));

      expect(CoreLibrary.pharmacy.sendPrescriptionOrder).toHaveBeenCalledTimes(1);
      expect(CoreLibrary.pharmacy.sendPrescriptionOrder).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining([
          expect.any(Object),
          expect.any(Object),
          expect.any(Object),
        ])
      );
    });

    it('handles high-volume prescription processing', async () => {
      const highVolumeHistory = Array.from({ length: 100 }, (_, i) => ({
        id: `med-hist-${i}`,
        medication: {
          code: `code-${i}`,
          display: `Medication ${i}`,
        },
        status: 'active',
        pharmacy: `Pharmacy ${i % 5}`,
      }));

      CoreLibrary.pharmacy.getMedicationHistory.mockResolvedValue(highVolumeHistory);

      render(<PharmacyIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Medication History'));
      });

      expect(screen.getByText('100 medications found')).toBeTruthy();
      expect(screen.getByText('Virtualized list enabled')).toBeTruthy();
    });
  });
});