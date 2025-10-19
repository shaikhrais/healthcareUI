/**
 * LabIntegration.test.js
 * Comprehensive test suite for Laboratory integration functionality
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import LabIntegration from '../integrations/LabIntegration';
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

describe('LabIntegration', () => {
  const mockLabSystems = [
    {
      id: 'lab-1',
      name: 'Quest Diagnostics',
      type: 'quest',
      version: '4.2.1',
      endpoint: 'https://api.questdiagnostics.com/labs/v4',
      isConnected: true,
      lastSync: '2024-03-15T08:45:00Z',
      supportedServices: ['test_ordering', 'result_retrieval', 'specimen_tracking'],
      authenticationType: 'oauth2',
    },
    {
      id: 'lab-2',
      name: 'LabCorp',
      type: 'labcorp',
      version: '3.1.0',
      endpoint: 'https://api.labcorp.com/v3',
      isConnected: false,
      lastSync: null,
      supportedServices: ['diagnostic_testing', 'result_delivery'],
      authenticationType: 'api_key',
    },
    {
      id: 'lab-3',
      name: 'Mayo Clinic Laboratories',
      type: 'mayo',
      version: '2.8.3',
      endpoint: 'https://api.mayocliniclabs.com/v2',
      isConnected: true,
      lastSync: '2024-03-14T15:20:00Z',
      supportedServices: ['specialized_testing', 'genetic_testing', 'research'],
      authenticationType: 'bearer',
    },
  ];

  const mockLabOrder = {
    id: 'order-456',
    patientId: 'pat-123',
    status: 'active',
    priority: 'routine',
    category: 'chemistry',
    code: {
      coding: [
        {
          system: 'http://loinc.org',
          code: '2345-7',
          display: 'Glucose',
        },
      ],
    },
    reasonCode: [
      {
        coding: [
          {
            system: 'http://snomed.info/sct',
            code: '44054006',
            display: 'Diabetes mellitus',
          },
        ],
      },
    ],
    specimen: [
      {
        type: {
          coding: [
            {
              system: 'http://snomed.info/sct',
              code: '122555007',
              display: 'Venous blood specimen',
            },
          ],
        },
        collection: {
          collectedDateTime: '2024-03-15T08:00:00Z',
        },
      },
    ],
    authoredOn: '2024-03-15T07:30:00Z',
    requester: {
      reference: 'Practitioner/pract-456',
      display: 'Dr. Smith',
    },
  };

  const mockLabResults = [
    {
      id: 'result-1',
      basedOn: [
        {
          reference: 'ServiceRequest/order-456',
        },
      ],
      status: 'final',
      category: [
        {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/observation-category',
              code: 'laboratory',
            },
          ],
        },
      ],
      code: {
        coding: [
          {
            system: 'http://loinc.org',
            code: '2345-7',
            display: 'Glucose',
          },
        ],
      },
      subject: {
        reference: 'Patient/pat-123',
      },
      effectiveDateTime: '2024-03-15T10:30:00Z',
      issued: '2024-03-15T11:00:00Z',
      performer: [
        {
          reference: 'Organization/lab-1',
          display: 'Quest Diagnostics',
        },
      ],
      valueQuantity: {
        value: 145,
        unit: 'mg/dL',
        system: 'http://unitsofmeasure.org',
        code: 'mg/dL',
      },
      referenceRange: [
        {
          low: {
            value: 70,
            unit: 'mg/dL',
          },
          high: {
            value: 100,
            unit: 'mg/dL',
          },
          type: {
            coding: [
              {
                system: 'http://terminology.hl7.org/CodeSystem/referencerange-meaning',
                code: 'normal',
              },
            ],
          },
        },
      ],
      interpretation: [
        {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation',
              code: 'H',
              display: 'High',
            },
          ],
        },
      ],
    },
    {
      id: 'result-2',
      basedOn: [
        {
          reference: 'ServiceRequest/order-457',
        },
      ],
      status: 'final',
      code: {
        coding: [
          {
            system: 'http://loinc.org',
            code: '17861-6',
            display: 'Hemoglobin A1c',
          },
        ],
      },
      subject: {
        reference: 'Patient/pat-123',
      },
      effectiveDateTime: '2024-03-15T10:30:00Z',
      valueQuantity: {
        value: 7.2,
        unit: '%',
        system: 'http://unitsofmeasure.org',
        code: '%',
      },
      referenceRange: [
        {
          low: {
            value: 4.0,
            unit: '%',
          },
          high: {
            value: 5.6,
            unit: '%',
          },
        },
      ],
      interpretation: [
        {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation',
              code: 'H',
              display: 'High',
            },
          ],
        },
      ],
    },
  ];

  const mockSpecimenTracking = {
    id: 'specimen-123',
    status: 'available',
    type: {
      coding: [
        {
          system: 'http://snomed.info/sct',
          code: '122555007',
          display: 'Venous blood specimen',
        },
      ],
    },
    subject: {
      reference: 'Patient/pat-123',
    },
    receivedTime: '2024-03-15T08:15:00Z',
    collection: {
      collectedDateTime: '2024-03-15T08:00:00Z',
      collector: {
        reference: 'Practitioner/pract-456',
      },
    },
    processing: [
      {
        description: 'Centrifuged and aliquoted',
        timeDateTime: '2024-03-15T08:30:00Z',
      },
    ],
    container: [
      {
        type: {
          coding: [
            {
              system: 'http://snomed.info/sct',
              code: '706052001',
              display: 'Serum specimen container',
            },
          ],
        },
        capacity: {
          value: 10,
          unit: 'mL',
        },
      },
    ],
  };

  const mockOrderResult = {
    success: true,
    orderId: 'order-456',
    labId: 'lab-1',
    status: 'received',
    estimatedCompletion: '2024-03-16T14:00:00Z',
    trackingId: 'LAB123456789',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.lab = {
      getConnectedSystems: jest.fn().mockResolvedValue(mockLabSystems),
      connectSystem: jest.fn(),
      disconnectSystem: jest.fn(),
      sendLabOrder: jest.fn().mockResolvedValue(mockOrderResult),
      getLabResults: jest.fn().mockResolvedValue(mockLabResults),
      getOrderStatus: jest.fn(),
      cancelLabOrder: jest.fn(),
      searchTests: jest.fn(),
      getTestCatalog: jest.fn(),
      trackSpecimen: jest.fn().mockResolvedValue(mockSpecimenTracking),
      validateOrder: jest.fn(),
    };
    CoreLibrary.patient = {
      getLabHistory: jest.fn().mockResolvedValue(mockLabResults),
    };
  });

  describe('Initial Render and Lab System Status', () => {
    it('renders lab integration interface', () => {
      render(<LabIntegration />);

      expect(screen.getByText('Lab Integration')).toBeTruthy();
      expect(screen.getByText('Connected Labs')).toBeTruthy();
      expect(screen.getByText('Test Ordering')).toBeTruthy();
      expect(screen.getByText('Result Retrieval')).toBeTruthy();
      expect(screen.getByText('Specimen Tracking')).toBeTruthy();
    });

    it('displays connected lab systems', () => {
      render(<LabIntegration />);

      expect(screen.getByText('Quest Diagnostics')).toBeTruthy();
      expect(screen.getByText('Connected')).toBeTruthy();
      expect(screen.getByText('Version: 4.2.1')).toBeTruthy();
      expect(screen.getByText('LabCorp')).toBeTruthy();
      expect(screen.getByText('Mayo Clinic Laboratories')).toBeTruthy();
      expect(screen.getByText('Disconnected')).toBeTruthy();
    });

    it('shows lab service capabilities', () => {
      render(<LabIntegration />);

      expect(screen.getByText('Test Ordering')).toBeTruthy();
      expect(screen.getByText('Result Retrieval')).toBeTruthy();
      expect(screen.getByText('Specimen Tracking')).toBeTruthy();
      expect(screen.getByText('Specialized Testing')).toBeTruthy();
    });
  });

  describe('Lab System Connection Management', () => {
    it('connects to lab system with OAuth2', async () => {
      CoreLibrary.lab.connectSystem.mockResolvedValue({
        success: true,
        systemId: 'lab-2',
        accessToken: 'token-789',
        expiresAt: '2024-03-15T10:45:00Z',
      });

      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('LabCorp'));
        fireEvent.press(screen.getByText('Connect'));
      });

      await waitFor(() => {
        expect(CoreLibrary.lab.connectSystem).toHaveBeenCalledWith('lab-2', {
          authType: 'oauth2',
          scope: expect.arrayContaining(['lab:read', 'lab:write']),
        });
        expect(screen.getByText('Successfully connected to LabCorp')).toBeTruthy();
      });
    });

    it('handles connection authentication failures', async () => {
      CoreLibrary.lab.connectSystem.mockRejectedValue(
        new Error('Authentication failed - invalid API key')
      );

      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('LabCorp'));
        fireEvent.press(screen.getByText('Connect'));
      });

      await waitFor(() => {
        expect(screen.getByText('Authentication failed - invalid API key')).toBeTruthy();
      });
    });

    it('disconnects from lab system', async () => {
      CoreLibrary.lab.disconnectSystem.mockResolvedValue(true);

      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Quest Diagnostics'));
        fireEvent.press(screen.getByText('Disconnect'));
      });

      await waitFor(() => {
        expect(CoreLibrary.lab.disconnectSystem).toHaveBeenCalledWith('lab-1');
        expect(screen.getByText('Disconnected from Quest Diagnostics')).toBeTruthy();
      });
    });
  });

  describe('Lab Test Ordering', () => {
    it('sends lab test order to laboratory', async () => {
      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Ordering'));
        fireEvent.press(screen.getByText('New Lab Order'));
      });

      // Select lab
      fireEvent.press(screen.getByText('Quest Diagnostics'));

      // Enter test details
      const testInput = screen.getByPlaceholderText('Search lab tests');
      fireEvent.changeText(testInput, 'Glucose');

      fireEvent.press(screen.getByText('Add Test'));
      fireEvent.press(screen.getByText('Glucose'));

      const prioritySelect = screen.getByText('Priority');
      fireEvent.press(prioritySelect);
      fireEvent.press(screen.getByText('Routine'));

      fireEvent.press(screen.getByText('Send Lab Order'));

      await waitFor(() => {
        expect(CoreLibrary.lab.sendLabOrder).toHaveBeenCalledWith(
          'lab-1',
          expect.objectContaining({
            tests: expect.arrayContaining(['2345-7']),
            priority: 'routine',
            patientId: expect.any(String),
          })
        );
        expect(screen.getByText('Lab order submitted')).toBeTruthy();
        expect(screen.getByText('Order ID: order-456')).toBeTruthy();
        expect(screen.getByText('Estimated completion: 2:00 PM')).toBeTruthy();
      });
    });

    it('validates lab order before submission', async () => {
      CoreLibrary.lab.validateOrder.mockResolvedValue({
        valid: true,
        warnings: [],
        contraindications: [],
      });

      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Ordering'));
        fireEvent.press(screen.getByText('Validate Order'));
      });

      const testInput = screen.getByPlaceholderText('Enter test code');
      fireEvent.changeText(testInput, '2345-7');

      fireEvent.press(screen.getByText('Validate'));

      await waitFor(() => {
        expect(CoreLibrary.lab.validateOrder).toHaveBeenCalledWith(
          expect.objectContaining({
            testCode: '2345-7',
          })
        );
        expect(screen.getByText('Lab order is valid')).toBeTruthy();
      });
    });

    it('handles lab order validation warnings', async () => {
      CoreLibrary.lab.validateOrder.mockResolvedValue({
        valid: true,
        warnings: [
          'Fasting required for accurate results',
          'Recent meal may affect glucose levels',
        ],
        contraindications: [],
      });

      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Ordering'));
        fireEvent.press(screen.getByText('Validate Order'));
      });

      const testInput = screen.getByPlaceholderText('Enter test code');
      fireEvent.changeText(testInput, '2345-7');

      fireEvent.press(screen.getByText('Validate'));

      await waitFor(() => {
        expect(screen.getByText('Validation warnings')).toBeTruthy();
        expect(screen.getByText('Fasting required for accurate results')).toBeTruthy();
        expect(screen.getByText('Recent meal may affect glucose levels')).toBeTruthy();
      });
    });

    it('shows lab order progress', async () => {
      let resolveOrder;
      const orderPromise = new Promise(resolve => {
        resolveOrder = resolve;
      });
      CoreLibrary.lab.sendLabOrder.mockReturnValue(orderPromise);

      render(<LabIntegration />);

      fireEvent.press(screen.getByText('Test Ordering'));
      fireEvent.press(screen.getByText('New Lab Order'));
      fireEvent.press(screen.getByText('Send Lab Order'));

      expect(screen.getByText('Submitting lab order...')).toBeTruthy();

      // Resolve order
      resolveOrder(mockOrderResult);

      await waitFor(() => {
        expect(screen.getByText('Lab order completed')).toBeTruthy();
      });
    });
  });

  describe('Lab Result Retrieval and Display', () => {
    it('retrieves and displays lab results', async () => {
      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Result Retrieval'));
      });

      expect(screen.getByText('Glucose')).toBeTruthy();
      expect(screen.getByText('145 mg/dL')).toBeTruthy();
      expect(screen.getByText('High')).toBeTruthy();
      expect(screen.getByText('Reference: 70-100 mg/dL')).toBeTruthy();
      expect(screen.getByText('Hemoglobin A1c')).toBeTruthy();
      expect(screen.getByText('7.2 %')).toBeTruthy();
      expect(screen.getByText('Reference: 4.0-5.6 %')).toBeTruthy();
    });

    it('filters lab results by date range', async () => {
      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Result Retrieval'));
        fireEvent.press(screen.getByText('Filter by Date'));
      });

      const startDateInput = screen.getByPlaceholderText('Start Date');
      const endDateInput = screen.getByPlaceholderText('End Date');
      fireEvent.changeText(startDateInput, '2024-01-01');
      fireEvent.changeText(endDateInput, '2024-03-15');

      fireEvent.press(screen.getByText('Apply Filter'));

      expect(CoreLibrary.lab.getLabResults).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          dateRange: {
            start: '2024-01-01',
            end: '2024-03-15',
          },
        })
      );
    });

    it('searches lab results by test type', async () => {
      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Result Retrieval'));
      });

      const searchInput = screen.getByPlaceholderText('Search lab results');
      fireEvent.changeText(searchInput, 'glucose');

      fireEvent.press(screen.getByText('Search'));

      expect(CoreLibrary.lab.getLabResults).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          searchTerm: 'glucose',
        })
      );
    });

    it('displays critical lab values with alerts', async () => {
      const criticalResults = [
        {
          ...mockLabResults[0],
          interpretation: [
            {
              coding: [
                {
                  system: 'http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation',
                  code: 'HH',
                  display: 'Critically High',
                },
              ],
            },
          ],
          valueQuantity: {
            value: 500,
            unit: 'mg/dL',
          },
        },
      ];

      CoreLibrary.lab.getLabResults.mockResolvedValue(criticalResults);

      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Result Retrieval'));
      });

      expect(screen.getByText('CRITICAL VALUE ALERT')).toBeTruthy();
      expect(screen.getByText('Glucose: 500 mg/dL')).toBeTruthy();
      expect(screen.getByText('Critically High')).toBeTruthy();
    });

    it('exports lab results', async () => {
      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Result Retrieval'));
        fireEvent.press(screen.getByText('Export Results'));
      });

      expect(screen.getByText('Lab results exported')).toBeTruthy();
      expect(screen.getByText('File saved to downloads')).toBeTruthy();
    });
  });

  describe('Specimen Tracking', () => {
    it('tracks specimen status and location', async () => {
      render(<SpecimenTracking />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Specimen Tracking'));
      });

      const trackingInput = screen.getByPlaceholderText('Enter specimen ID');
      fireEvent.changeText(trackingInput, 'specimen-123');

      fireEvent.press(screen.getByText('Track Specimen'));

      await waitFor(() => {
        expect(CoreLibrary.lab.trackSpecimen).toHaveBeenCalledWith('specimen-123');
        expect(screen.getByText('Venous blood specimen')).toBeTruthy();
        expect(screen.getByText('Status: Available')).toBeTruthy();
        expect(screen.getByText('Collected: 8:00 AM')).toBeTruthy();
        expect(screen.getByText('Received: 8:15 AM')).toBeTruthy();
      });
    });

    it('displays specimen processing timeline', async () => {
      render(<SpecimenTracking />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Specimen Tracking'));
        fireEvent.press(screen.getByText('View Processing Timeline'));
      });

      expect(screen.getByText('Specimen Collection')).toBeTruthy();
      expect(screen.getByText('8:00 AM')).toBeTruthy();
      expect(screen.getByText('Specimen Received')).toBeTruthy();
      expect(screen.getByText('8:15 AM')).toBeTruthy();
      expect(screen.getByText('Processing Started')).toBeTruthy();
      expect(screen.getByText('8:30 AM')).toBeTruthy();
      expect(screen.getByText('Centrifuged and aliquoted')).toBeTruthy();
    });

    it('shows specimen container information', async () => {
      render(<SpecimenTracking />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Specimen Tracking'));
        fireEvent.press(screen.getByText('Container Details'));
      });

      expect(screen.getByText('Serum specimen container')).toBeTruthy();
      expect(screen.getByText('Capacity: 10 mL')).toBeTruthy();
    });

    it('alerts for specimen issues', async () => {
      const problematicSpecimen = {
        ...mockSpecimenTracking,
        status: 'unsatisfactory',
        note: [
          {
            text: 'Specimen hemolyzed - unsuitable for testing',
          },
        ],
      };

      CoreLibrary.lab.trackSpecimen.mockResolvedValue(problematicSpecimen);

      render(<SpecimenTracking />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Specimen Tracking'));
      });

      const trackingInput = screen.getByPlaceholderText('Enter specimen ID');
      fireEvent.changeText(trackingInput, 'specimen-123');

      fireEvent.press(screen.getByText('Track Specimen'));

      await waitFor(() => {
        expect(screen.getByText('SPECIMEN ISSUE')).toBeTruthy();
        expect(screen.getByText('Status: Unsatisfactory')).toBeTruthy();
        expect(screen.getByText('Specimen hemolyzed - unsuitable for testing')).toBeTruthy();
      });
    });
  });

  describe('Lab Order Management', () => {
    it('checks lab order status', async () => {
      CoreLibrary.lab.getOrderStatus.mockResolvedValue({
        status: 'in-progress',
        estimatedCompletion: '2024-03-16T14:00:00Z',
        currentStep: 'Analysis in progress',
        lab: 'Quest Diagnostics',
        trackingId: 'LAB123456789',
      });

      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Order Management'));
        fireEvent.press(screen.getByText('Check Order Status'));
      });

      const orderInput = screen.getByPlaceholderText('Enter order ID');
      fireEvent.changeText(orderInput, 'order-456');

      fireEvent.press(screen.getByText('Check Status'));

      await waitFor(() => {
        expect(CoreLibrary.lab.getOrderStatus).toHaveBeenCalledWith('order-456');
        expect(screen.getByText('Status: In Progress')).toBeTruthy();
        expect(screen.getByText('Analysis in progress')).toBeTruthy();
        expect(screen.getByText('Quest Diagnostics')).toBeTruthy();
      });
    });

    it('cancels lab order', async () => {
      CoreLibrary.lab.cancelLabOrder.mockResolvedValue({
        success: true,
        message: 'Lab order cancelled successfully',
      });

      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Order Management'));
        fireEvent.press(screen.getByText('Cancel Order'));
      });

      const orderInput = screen.getByPlaceholderText('Enter order ID');
      fireEvent.changeText(orderInput, 'order-456');

      fireEvent.press(screen.getByText('Cancel Order'));

      await waitFor(() => {
        expect(CoreLibrary.lab.cancelLabOrder).toHaveBeenCalledWith('order-456');
        expect(screen.getByText('Lab order cancelled successfully')).toBeTruthy();
      });
    });
  });

  describe('Lab Test Catalog', () => {
    it('browses available lab tests', async () => {
      CoreLibrary.lab.getTestCatalog.mockResolvedValue([
        {
          code: '2345-7',
          display: 'Glucose',
          category: 'Chemistry',
          specimen: 'Blood',
          method: 'Enzymatic',
          referenceRange: '70-100 mg/dL',
        },
        {
          code: '17861-6',
          display: 'Hemoglobin A1c',
          category: 'Hematology',
          specimen: 'Blood',
          method: 'HPLC',
          referenceRange: '4.0-5.6%',
        },
      ]);

      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Catalog'));
      });

      expect(screen.getByText('Glucose')).toBeTruthy();
      expect(screen.getByText('Chemistry')).toBeTruthy();
      expect(screen.getByText('Blood')).toBeTruthy();
      expect(screen.getByText('Enzymatic')).toBeTruthy();
      expect(screen.getByText('Hemoglobin A1c')).toBeTruthy();
      expect(screen.getByText('Hematology')).toBeTruthy();
    });

    it('searches test catalog', async () => {
      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Catalog'));
      });

      const searchInput = screen.getByPlaceholderText('Search tests');
      fireEvent.changeText(searchInput, 'glucose');

      fireEvent.press(screen.getByText('Search'));

      expect(CoreLibrary.lab.searchTests).toHaveBeenCalledWith('glucose');
    });

    it('filters tests by category', async () => {
      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Catalog'));
        fireEvent.press(screen.getByText('Filter by Category'));
      });

      fireEvent.press(screen.getByText('Chemistry'));

      expect(CoreLibrary.lab.getTestCatalog).toHaveBeenCalledWith(
        expect.objectContaining({
          category: 'Chemistry',
        })
      );
    });
  });

  describe('Error Handling', () => {
    it('handles lab order submission failures', async () => {
      CoreLibrary.lab.sendLabOrder.mockRejectedValue(
        new Error('Lab order rejected - invalid test code')
      );

      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Ordering'));
        fireEvent.press(screen.getByText('New Lab Order'));
        fireEvent.press(screen.getByText('Send Lab Order'));
      });

      await waitFor(() => {
        expect(screen.getByText('Lab order rejected - invalid test code')).toBeTruthy();
      });
    });

    it('handles lab result retrieval errors', async () => {
      CoreLibrary.lab.getLabResults.mockRejectedValue(
        new Error('Lab system temporarily unavailable')
      );

      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Result Retrieval'));
      });

      await waitFor(() => {
        expect(screen.getByText('Lab system temporarily unavailable')).toBeTruthy();
      });
    });

    it('handles specimen tracking failures', async () => {
      CoreLibrary.lab.trackSpecimen.mockRejectedValue(
        new Error('Specimen not found')
      );

      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Specimen Tracking'));
        fireEvent.press(screen.getByText('Track Specimen'));
      });

      await waitFor(() => {
        expect(screen.getByText('Specimen not found')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs lab integration activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Ordering'));
        fireEvent.press(screen.getByText('New Lab Order'));
        fireEvent.press(screen.getByText('Send Lab Order'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'lab_order_submission',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        details: expect.objectContaining({
          orderId: 'order-456',
          labId: 'lab-1',
          tests: expect.any(Array),
        }),
      });
    });

    it('encrypts lab data transmission', async () => {
      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Security Settings'));
      });

      expect(screen.getByText('Lab data encrypted in transit')).toBeTruthy();
      expect(screen.getByText('PHI data protected')).toBeTruthy();
      expect(screen.getByText('Secure transmission enabled')).toBeTruthy();
    });

    it('requires consent for lab data sharing', async () => {
      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Privacy Settings'));
      });

      expect(screen.getByText('Lab Data Sharing Consent Required')).toBeTruthy();
      expect(screen.getByText('I consent to sharing lab data with laboratories')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible lab integration controls', async () => {
      render(<LabIntegration />);

      const orderButton = screen.getByText('Send Lab Order');
      expect(orderButton.props.accessible).toBe(true);
      expect(orderButton.props.accessibilityLabel).toBe(
        'Send lab test order to selected laboratory'
      );
    });

    it('announces lab result status changes', async () => {
      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Result Retrieval'));
      });

      expect(screen.getByText('Lab results loaded')).toBeTruthy();
    });

    it('supports keyboard navigation for lab settings', async () => {
      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Settings'));
      });

      const catalogButton = screen.getByText('Test Catalog');
      catalogButton.focus();

      expect(catalogButton).toHaveFocus();
    });
  });

  describe('Performance', () => {
    it('caches lab test catalog', async () => {
      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Catalog'));
      });

      // First access loads catalog
      expect(CoreLibrary.lab.getTestCatalog).toHaveBeenCalledTimes(1);

      // Second access uses cache
      fireEvent.press(screen.getByText('Refresh Catalog'));
      expect(CoreLibrary.lab.getTestCatalog).toHaveBeenCalledTimes(1);
    });

    it('batches multiple lab orders', async () => {
      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Ordering'));
        fireEvent.press(screen.getByText('Batch Orders'));
      });

      // Add multiple tests to batch
      fireEvent.press(screen.getByText('Add Test'));
      fireEvent.press(screen.getByText('Add Test'));
      fireEvent.press(screen.getByText('Add Test'));

      fireEvent.press(screen.getByText('Submit Batch'));

      expect(CoreLibrary.lab.sendLabOrder).toHaveBeenCalledTimes(1);
      expect(CoreLibrary.lab.sendLabOrder).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          tests: expect.any(Array),
          batch: true,
        })
      );
    });

    it('handles high-volume result retrieval', async () => {
      const highVolumeResults = Array.from({ length: 200 }, (_, i) => ({
        id: `result-${i}`,
        code: {
          coding: [
            {
              display: `Test ${i}`,
            },
          ],
        },
        status: 'final',
        valueQuantity: {
          value: Math.random() * 100,
          unit: 'mg/dL',
        },
      }));

      CoreLibrary.lab.getLabResults.mockResolvedValue(highVolumeResults);

      render(<LabIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Result Retrieval'));
      });

      expect(screen.getByText('200 results found')).toBeTruthy();
      expect(screen.getByText('Virtualized list enabled')).toBeTruthy();
    });
  });
});