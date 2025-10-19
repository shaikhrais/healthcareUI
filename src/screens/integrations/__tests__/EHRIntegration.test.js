/**
 * EHRIntegration.test.js
 * Comprehensive test suite for Electronic Health Record integration functionality
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import EHRIntegration from '../integrations/EHRIntegration';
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

describe('EHRIntegration', () => {
  const mockEHRSystems = [
    {
      id: 'ehr-1',
      name: 'Epic Systems',
      type: 'epic',
      version: '2023.1',
      endpoint: 'https://api.epic.com/fhir/r4',
      isConnected: true,
      lastSync: '2024-03-15T08:30:00Z',
      supportedResources: ['Patient', 'Observation', 'Medication', 'Encounter'],
      authenticationType: 'oauth2',
    },
    {
      id: 'ehr-2',
      name: 'Cerner Millennium',
      type: 'cerner',
      version: '2018.1',
      endpoint: 'https://api.cerner.com/fhir/r4',
      isConnected: false,
      lastSync: null,
      supportedResources: ['Patient', 'Observation', 'AllergyIntolerance'],
      authenticationType: 'basic',
    },
    {
      id: 'ehr-3',
      name: 'Allscripts EHR',
      type: 'allscripts',
      version: '22.1',
      endpoint: 'https://api.allscripts.com/fhir/r4',
      isConnected: true,
      lastSync: '2024-03-14T16:45:00Z',
      supportedResources: ['Patient', 'Condition', 'Procedure'],
      authenticationType: 'bearer',
    },
  ];

  const mockPatientData = {
    id: 'pat-123',
    identifier: [
      {
        system: 'urn:oid:1.2.3.4.5.6.7.8.9',
        value: '123456789',
      },
    ],
    name: [
      {
        family: 'Doe',
        given: ['John'],
        use: 'official',
      },
    ],
    gender: 'male',
    birthDate: '1980-01-01',
    address: [
      {
        line: ['123 Main St'],
        city: 'Anytown',
        state: 'CA',
        postalCode: '12345',
      },
    ],
    telecom: [
      {
        system: 'phone',
        value: '+1-555-123-4567',
        use: 'home',
      },
      {
        system: 'email',
        value: 'john.doe@example.com',
      },
    ],
  };

  const mockClinicalData = {
    observations: [
      {
        id: 'obs-1',
        status: 'final',
        category: [
          {
            coding: [
              {
                system: 'http://terminology.hl7.org/CodeSystem/observation-category',
                code: 'vital-signs',
              },
            ],
          },
        ],
        code: {
          coding: [
            {
              system: 'http://loinc.org',
              code: '8480-6',
              display: 'Systolic blood pressure',
            },
          ],
        },
        subject: {
          reference: 'Patient/pat-123',
        },
        effectiveDateTime: '2024-03-15T08:30:00Z',
        valueQuantity: {
          value: 128,
          unit: 'mmHg',
          system: 'http://unitsofmeasure.org',
          code: 'mm[Hg]',
        },
      },
    ],
    medications: [
      {
        id: 'med-1',
        status: 'active',
        medicationCodeableConcept: {
          coding: [
            {
              system: 'http://www.nlm.nih.gov/research/umls/rxnorm',
              code: '197361',
              display: 'Lisinopril 10 MG Oral Tablet',
            },
          ],
        },
        subject: {
          reference: 'Patient/pat-123',
        },
        dosage: [
          {
            text: 'Take 1 tablet daily',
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
        ],
      },
    ],
    conditions: [
      {
        id: 'cond-1',
        clinicalStatus: {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/condition-clinical',
              code: 'active',
            },
          ],
        },
        verificationStatus: {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/condition-ver-status',
              code: 'confirmed',
            },
          ],
        },
        code: {
          coding: [
            {
              system: 'http://snomed.info/sct',
              code: '38341003',
              display: 'Hypertension',
            },
          ],
        },
        subject: {
          reference: 'Patient/pat-123',
        },
        onsetDateTime: '2020-01-01',
      },
    ],
  };

  const mockSyncResult = {
    success: true,
    recordsProcessed: 45,
    recordsCreated: 12,
    recordsUpdated: 28,
    recordsSkipped: 5,
    errors: [],
    duration: 2500, // milliseconds
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.ehr = {
      getConnectedSystems: jest.fn().mockResolvedValue(mockEHRSystems),
      connectSystem: jest.fn(),
      disconnectSystem: jest.fn(),
      syncPatientData: jest.fn().mockResolvedValue(mockSyncResult),
      getPatientData: jest.fn().mockResolvedValue(mockPatientData),
      getClinicalData: jest.fn().mockResolvedValue(mockClinicalData),
      pushData: jest.fn(),
      queryData: jest.fn(),
      getSyncHistory: jest.fn(),
      configureMapping: jest.fn(),
      validateConnection: jest.fn(),
    };
    CoreLibrary.fhir = {
      parseBundle: jest.fn(),
      createResource: jest.fn(),
      updateResource: jest.fn(),
      searchResources: jest.fn(),
    };
  });

  describe('Initial Render and EHR System Status', () => {
    it('renders EHR integration interface', () => {
      render(<EHRIntegration />);

      expect(screen.getByText('EHR Integration')).toBeTruthy();
      expect(screen.getByText('Connected Systems')).toBeTruthy();
      expect(screen.getByText('Data Synchronization')).toBeTruthy();
      expect(screen.getByText('Integration Settings')).toBeTruthy();
      expect(screen.getByText('System Health')).toBeTruthy();
    });

    it('displays connected EHR systems', () => {
      render(<EHRIntegration />);

      expect(screen.getByText('Epic Systems')).toBeTruthy();
      expect(screen.getByText('Connected')).toBeTruthy();
      expect(screen.getByText('Version: 2023.1')).toBeTruthy();
      expect(screen.getByText('Allscripts EHR')).toBeTruthy();
      expect(screen.getByText('Cerner Millennium')).toBeTruthy();
      expect(screen.getByText('Disconnected')).toBeTruthy();
    });

    it('shows system connection status indicators', () => {
      render(<EHRIntegration />);

      // Connected systems should show green indicators
      expect(screen.getByText('Connected')).toBeTruthy();
      // Disconnected systems should show red indicators
      expect(screen.getByText('Disconnected')).toBeTruthy();
    });
  });

  describe('EHR System Connection Management', () => {
    it('connects to EHR system with OAuth2', async () => {
      CoreLibrary.ehr.connectSystem.mockResolvedValue({
        success: true,
        systemId: 'ehr-2',
        accessToken: 'token-123',
        expiresAt: '2024-03-15T10:30:00Z',
      });

      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Cerner Millennium'));
        fireEvent.press(screen.getByText('Connect'));
      });

      await waitFor(() => {
        expect(CoreLibrary.ehr.connectSystem).toHaveBeenCalledWith('ehr-2', {
          authType: 'oauth2',
          scope: expect.any(Array),
        });
        expect(screen.getByText('Successfully connected to Cerner Millennium')).toBeTruthy();
      });
    });

    it('handles connection authentication failures', async () => {
      CoreLibrary.ehr.connectSystem.mockRejectedValue(
        new Error('Authentication failed - invalid credentials')
      );

      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Cerner Millennium'));
        fireEvent.press(screen.getByText('Connect'));
      });

      await waitFor(() => {
        expect(screen.getByText('Authentication failed - invalid credentials')).toBeTruthy();
      });
    });

    it('disconnects from EHR system', async () => {
      CoreLibrary.ehr.disconnectSystem.mockResolvedValue(true);

      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Epic Systems'));
        fireEvent.press(screen.getByText('Disconnect'));
      });

      await waitFor(() => {
        expect(CoreLibrary.ehr.disconnectSystem).toHaveBeenCalledWith('ehr-1');
        expect(screen.getByText('Disconnected from Epic Systems')).toBeTruthy();
      });
    });

    it('validates system connectivity', async () => {
      CoreLibrary.ehr.validateConnection.mockResolvedValue({
        success: true,
        latency: 245,
        apiVersion: '4.0.1',
        capabilities: ['search', 'create', 'update'],
      });

      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Epic Systems'));
        fireEvent.press(screen.getByText('Test Connection'));
      });

      await waitFor(() => {
        expect(CoreLibrary.ehr.validateConnection).toHaveBeenCalledWith('ehr-1');
        expect(screen.getByText('Connection validated')).toBeTruthy();
        expect(screen.getByText('Latency: 245ms')).toBeTruthy();
      });
    });
  });

  describe('Data Synchronization', () => {
    it('synchronizes patient data from EHR', async () => {
      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Data Synchronization'));
        fireEvent.press(screen.getByText('Sync Patient Data'));
      });

      await waitFor(() => {
        expect(CoreLibrary.ehr.syncPatientData).toHaveBeenCalledWith(
          expect.any(Array),
          expect.objectContaining({
            direction: 'pull',
            dateRange: expect.any(Object),
          })
        );
        expect(screen.getByText('Patient data synchronized')).toBeTruthy();
        expect(screen.getByText('45 records processed')).toBeTruthy();
        expect(screen.getByText('12 records created')).toBeTruthy();
      });
    });

    it('pushes data to EHR system', async () => {
      CoreLibrary.ehr.pushData.mockResolvedValue({
        success: true,
        recordsPushed: 8,
        recordsAccepted: 7,
        recordsRejected: 1,
      });

      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Data Synchronization'));
        fireEvent.press(screen.getByText('Push Data to EHR'));
      });

      await waitFor(() => {
        expect(CoreLibrary.ehr.pushData).toHaveBeenCalledWith(
          expect.any(Array),
          expect.any(Array),
          expect.any(Object)
        );
        expect(screen.getByText('Data pushed to EHR')).toBeTruthy();
        expect(screen.getByText('7 records accepted')).toBeTruthy();
        expect(screen.getByText('1 record rejected')).toBeTruthy();
      });
    });

    it('handles bidirectional synchronization', async () => {
      CoreLibrary.ehr.syncPatientData.mockResolvedValue({
        ...mockSyncResult,
        direction: 'bidirectional',
        pushRecords: 5,
        pullRecords: 40,
      });

      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Data Synchronization'));
        fireEvent.press(screen.getByText('Bidirectional Sync'));
      });

      await waitFor(() => {
        expect(screen.getByText('Bidirectional sync completed')).toBeTruthy();
        expect(screen.getByText('5 records pushed, 40 records pulled')).toBeTruthy();
      });
    });

    it('shows synchronization progress', async () => {
      let resolveSync;
      const syncPromise = new Promise(resolve => {
        resolveSync = resolve;
      });
      CoreLibrary.ehr.syncPatientData.mockReturnValue(syncPromise);

      render(<EHRIntegration />);

      fireEvent.press(screen.getByText('Data Synchronization'));
      fireEvent.press(screen.getByText('Sync Patient Data'));

      expect(screen.getByText('Synchronizing patient data...')).toBeTruthy();

      // Resolve sync
      resolveSync(mockSyncResult);

      await waitFor(() => {
        expect(screen.getByText('Synchronization completed')).toBeTruthy();
      });
    });
  });

  describe('Clinical Data Retrieval and Display', () => {
    it('retrieves and displays patient demographics', async () => {
      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Patient Data'));
      });

      expect(screen.getByText('John Doe')).toBeTruthy();
      expect(screen.getByText('Male')).toBeTruthy();
      expect(screen.getByText('DOB: 01/01/1980')).toBeTruthy();
      expect(screen.getByText('123 Main St, Anytown, CA 12345')).toBeTruthy();
      expect(screen.getByText('+1-555-123-4567')).toBeTruthy();
    });

    it('displays clinical observations', async () => {
      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Clinical Data'));
        fireEvent.press(screen.getByText('Observations'));
      });

      expect(screen.getByText('Systolic blood pressure')).toBeTruthy();
      expect(screen.getByText('128 mmHg')).toBeTruthy();
      expect(screen.getByText('Final')).toBeTruthy();
      expect(screen.getByText('Vital Signs')).toBeTruthy();
    });

    it('shows medication information', async () => {
      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Clinical Data'));
        fireEvent.press(screen.getByText('Medications'));
      });

      expect(screen.getByText('Lisinopril 10 MG Oral Tablet')).toBeTruthy();
      expect(screen.getByText('Active')).toBeTruthy();
      expect(screen.getByText('Take 1 tablet daily')).toBeTruthy();
    });

    it('displays active conditions', async () => {
      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Clinical Data'));
        fireEvent.press(screen.getByText('Conditions'));
      });

      expect(screen.getByText('Hypertension')).toBeTruthy();
      expect(screen.getByText('Active')).toBeTruthy();
      expect(screen.getByText('Confirmed')).toBeTruthy();
      expect(screen.getByText('Onset: 01/01/2020')).toBeTruthy();
    });
  });

  describe('Data Mapping and Transformation', () => {
    it('configures data mapping rules', async () => {
      CoreLibrary.ehr.configureMapping.mockResolvedValue(true);

      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Integration Settings'));
        fireEvent.press(screen.getByText('Data Mapping'));
      });

      // Configure field mappings
      fireEvent.press(screen.getByText('Patient ID Mapping'));
      fireEvent.press(screen.getByText('Use MRN as primary identifier'));

      fireEvent.press(screen.getByText('Code System Mapping'));
      fireEvent.press(screen.getByText('SNOMED CT to ICD-10'));

      fireEvent.press(screen.getByText('Save Mapping Configuration'));

      await waitFor(() => {
        expect(CoreLibrary.ehr.configureMapping).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            patientIdMapping: 'mrn',
            codeSystemMapping: 'snomed-to-icd10',
          })
        );
        expect(screen.getByText('Data mapping configuration saved')).toBeTruthy();
      });
    });

    it('validates data transformation', async () => {
      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Integration Settings'));
        fireEvent.press(screen.getByText('Validate Mapping'));
      });

      expect(screen.getByText('Data mapping validation')).toBeTruthy();
      expect(screen.getByText('All mappings valid')).toBeTruthy();
      expect(screen.getByText('Transformation rules applied correctly')).toBeTruthy();
    });

    it('handles mapping conflicts', async () => {
      CoreLibrary.ehr.syncPatientData.mockResolvedValue({
        ...mockSyncResult,
        conflicts: [
          {
            type: 'code_mapping',
            field: 'diagnosis_code',
            sourceValue: '38341003',
            targetValue: 'I10',
            resolution: 'manual',
          },
        ],
      });

      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Data Synchronization'));
        fireEvent.press(screen.getByText('Sync Patient Data'));
      });

      await waitFor(() => {
        expect(screen.getByText('Mapping conflict detected')).toBeTruthy();
        expect(screen.getByText('Diagnosis code requires manual resolution')).toBeTruthy();
      });
    });
  });

  describe('Query and Search Capabilities', () => {
    it('queries EHR data with filters', async () => {
      CoreLibrary.ehr.queryData.mockResolvedValue({
        success: true,
        total: 25,
        entries: mockClinicalData.observations.slice(0, 10),
      });

      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Query Data'));
      });

      const queryInput = screen.getByPlaceholderText('Enter FHIR query');
      fireEvent.changeText(queryInput, 'Patient?_id=pat-123&_include=*');

      fireEvent.press(screen.getByText('Execute Query'));

      await waitFor(() => {
        expect(CoreLibrary.ehr.queryData).toHaveBeenCalledWith(
          'ehr-1',
          'Patient?_id=pat-123&_include=*',
          expect.any(Object)
        );
        expect(screen.getByText('Query executed successfully')).toBeTruthy();
        expect(screen.getByText('25 results found')).toBeTruthy();
      });
    });

    it('searches for specific clinical data', async () => {
      CoreLibrary.ehr.queryData.mockResolvedValue({
        success: true,
        total: 5,
        entries: mockClinicalData.medications,
      });

      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Search Clinical Data'));
      });

      fireEvent.press(screen.getByText('Medication'));
      const searchInput = screen.getByPlaceholderText('Search medications');
      fireEvent.changeText(searchInput, 'lisinopril');

      fireEvent.press(screen.getByText('Search'));

      await waitFor(() => {
        expect(CoreLibrary.ehr.queryData).toHaveBeenCalledWith(
          expect.any(String),
          expect.stringContaining('Medication'),
          expect.objectContaining({
            searchTerm: 'lisinopril',
          })
        );
        expect(screen.getByText('5 medications found')).toBeTruthy();
      });
    });

    it('supports advanced FHIR search parameters', async () => {
      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Advanced Search'));
      });

      // Configure search parameters
      fireEvent.press(screen.getByText('Resource Type'));
      fireEvent.press(screen.getByText('Observation'));

      fireEvent.press(screen.getByText('Date Range'));
      const startDateInput = screen.getByPlaceholderText('Start Date');
      const endDateInput = screen.getByPlaceholderText('End Date');
      fireEvent.changeText(startDateInput, '2024-03-01');
      fireEvent.changeText(endDateInput, '2024-03-15');

      fireEvent.press(screen.getByText('Category'));
      fireEvent.press(screen.getByText('Vital Signs'));

      fireEvent.press(screen.getByText('Execute Advanced Search'));

      expect(CoreLibrary.ehr.queryData).toHaveBeenCalledWith(
        expect.any(String),
        expect.stringContaining('Observation'),
        expect.objectContaining({
          dateRange: {
            start: '2024-03-01',
            end: '2024-03-15',
          },
          category: 'vital-signs',
        })
      );
    });
  });

  describe('Integration Monitoring and Health', () => {
    it('displays system health status', async () => {
      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('System Health'));
      });

      expect(screen.getByText('EHR System Health')).toBeTruthy();
      expect(screen.getByText('Epic Systems: Healthy')).toBeTruthy();
      expect(screen.getByText('Allscripts EHR: Healthy')).toBeTruthy();
      expect(screen.getByText('Cerner Millennium: Disconnected')).toBeTruthy();
    });

    it('monitors API performance', async () => {
      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('System Health'));
        fireEvent.press(screen.getByText('API Performance'));
      });

      expect(screen.getByText('Average Response Time: 245ms')).toBeTruthy();
      expect(screen.getByText('Success Rate: 99.5%')).toBeTruthy();
      expect(screen.getByText('Error Rate: 0.5%')).toBeTruthy();
    });

    it('shows synchronization history', async () => {
      const mockHistory = [
        {
          id: 'sync-1',
          systemId: 'ehr-1',
          timestamp: '2024-03-15T08:30:00Z',
          type: 'patient_sync',
          recordsProcessed: 45,
          status: 'success',
          duration: 2500,
        },
        {
          id: 'sync-2',
          systemId: 'ehr-1',
          timestamp: '2024-03-14T08:30:00Z',
          type: 'clinical_sync',
          recordsProcessed: 32,
          status: 'success',
          duration: 1800,
        },
      ];

      CoreLibrary.ehr.getSyncHistory.mockResolvedValue(mockHistory);

      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('System Health'));
        fireEvent.press(screen.getByText('Sync History'));
      });

      expect(screen.getByText('Patient sync completed')).toBeTruthy();
      expect(screen.getByText('45 records in 2.5s')).toBeTruthy();
      expect(screen.getByText('Clinical sync completed')).toBeTruthy();
      expect(screen.getByText('32 records in 1.8s')).toBeTruthy();
    });

    it('alerts for system issues', async () => {
      const healthData = {
        systems: [
          {
            id: 'ehr-1',
            status: 'degraded',
            issues: ['High latency', 'Rate limiting'],
            lastChecked: '2024-03-15T09:00:00Z',
          },
        ],
      };

      CoreLibrary.ehr.getSystemHealth = jest.fn().mockResolvedValue(healthData);

      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('System Health'));
      });

      expect(screen.getByText('System Alert')).toBeTruthy();
      expect(screen.getByText('Epic Systems experiencing issues')).toBeTruthy();
      expect(screen.getByText('High latency detected')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles connection failures gracefully', async () => {
      CoreLibrary.ehr.connectSystem.mockRejectedValue(
        new Error('Connection timeout - EHR system unreachable')
      );

      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Cerner Millennium'));
        fireEvent.press(screen.getByText('Connect'));
      });

      await waitFor(() => {
        expect(screen.getByText('Connection timeout - EHR system unreachable')).toBeTruthy();
      });
    });

    it('handles data synchronization errors', async () => {
      CoreLibrary.ehr.syncPatientData.mockRejectedValue(
        new Error('Data validation failed - invalid FHIR resource')
      );

      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Data Synchronization'));
        fireEvent.press(screen.getByText('Sync Patient Data'));
      });

      await waitFor(() => {
        expect(screen.getByText('Data validation failed - invalid FHIR resource')).toBeTruthy();
      });
    });

    it('handles authentication token expiration', async () => {
      CoreLibrary.ehr.syncPatientData.mockRejectedValue(
        new Error('Authentication failed - token expired')
      );

      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Data Synchronization'));
        fireEvent.press(screen.getByText('Sync Patient Data'));
      });

      await waitFor(() => {
        expect(screen.getByText('Authentication failed - token expired')).toBeTruthy();
        expect(screen.getByText('Please reconnect to EHR system')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs EHR integration activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Data Synchronization'));
        fireEvent.press(screen.getByText('Sync Patient Data'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'ehr_data_sync',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        details: expect.objectContaining({
          systemId: expect.any(String),
          recordsProcessed: 45,
          dataTypes: expect.any(Array),
        }),
      });
    });

    it('encrypts data in transit and at rest', async () => {
      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Integration Settings'));
        fireEvent.press(screen.getByText('Security'));
      });

      expect(screen.getByText('Data encrypted in transit')).toBeTruthy();
      expect(screen.getByText('Data encrypted at rest')).toBeTruthy();
      expect(screen.getByText('TLS 1.3 required')).toBeTruthy();
    });

    it('requires consent for data sharing', async () => {
      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Integration Settings'));
        fireEvent.press(screen.getByText('Privacy'));
      });

      expect(screen.getByText('EHR Data Sharing Consent Required')).toBeTruthy();
      expect(screen.getByText('I consent to sharing health data with connected EHR systems')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible EHR integration controls', async () => {
      render(<EHRIntegration />);

      const syncButton = screen.getByText('Sync Patient Data');
      expect(syncButton.props.accessible).toBe(true);
      expect(syncButton.props.accessibilityLabel).toBe(
        'Synchronize patient data from connected EHR systems'
      );
    });

    it('announces synchronization status changes', async () => {
      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Data Synchronization'));
        fireEvent.press(screen.getByText('Sync Patient Data'));
      });

      expect(screen.getByText('Patient data synchronization started')).toBeTruthy();
      expect(screen.getByText('Patient data synchronization completed')).toBeTruthy();
    });

    it('supports keyboard navigation for EHR settings', async () => {
      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Integration Settings'));
      });

      const mappingButton = screen.getByText('Data Mapping');
      mappingButton.focus();

      expect(mappingButton).toHaveFocus();
    });
  });

  describe('Performance', () => {
    it('optimizes data synchronization performance', async () => {
      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Data Synchronization'));
        fireEvent.press(screen.getByText('Sync Patient Data'));
      });

      expect(CoreLibrary.ehr.syncPatientData).toHaveBeenCalledWith(
        expect.any(Array),
        expect.objectContaining({
          batchSize: 50,
          parallelRequests: 3,
          compression: true,
        })
      );
    });

    it('caches frequently accessed EHR data', async () => {
      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Patient Data'));
      });

      // First access loads from EHR
      expect(CoreLibrary.ehr.getPatientData).toHaveBeenCalledTimes(1);

      // Subsequent access uses cache
      fireEvent.press(screen.getByText('Refresh Data'));
      expect(CoreLibrary.ehr.getPatientData).toHaveBeenCalledTimes(1);
    });

    it('handles large dataset synchronization', async () => {
      const largeSyncResult = {
        ...mockSyncResult,
        recordsProcessed: 5000,
        duration: 45000, // 45 seconds
      };

      CoreLibrary.ehr.syncPatientData.mockResolvedValue(largeSyncResult);

      render(<EHRIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Data Synchronization'));
        fireEvent.press(screen.getByText('Sync Patient Data'));
      });

      await waitFor(() => {
        expect(screen.getByText('Large dataset synchronized')).toBeTruthy();
        expect(screen.getByText('5,000 records processed in 45s')).toBeTruthy();
      });
    });
  });
});