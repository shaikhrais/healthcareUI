/**
 * DataMigrationTesting.test.js
 * Comprehensive test suite for Data Migration Testing functionality
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import DataMigrationTesting from '../testing/DataMigrationTesting';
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
jest.mock('expo-file-system', () => ({
  documentDirectory: '/documents/',
  writeAsStringAsync: jest.fn(),
  readAsStringAsync: jest.fn(),
  deleteAsync: jest.fn(),
}));
jest.mock('expo-sharing', () => ({
  shareAsync: jest.fn(),
}));

// Mock Alert
const mockAlert = jest.spyOn(Alert, 'alert');

describe('DataMigrationTesting', () => {
  const mockMigrationTests = [
    {
      id: 'migration-1',
      name: 'Patient Records Migration',
      description: 'Migration of patient medical records from legacy system',
      sourceSystem: 'LegacyEHR',
      targetSystem: 'NewHealthcareApp',
      status: 'completed',
      lastRun: '2024-03-15T08:00:00Z',
      duration: 18000000,
      dataVolume: {
        records: 50000,
        size: '2.5GB',
        tables: 25,
      },
      results: {
        successRate: 99.8,
        recordsMigrated: 49900,
        recordsFailed: 100,
        dataIntegrity: 'verified',
        performance: {
          avgThroughput: 2780,
          peakThroughput: 3500,
          totalTime: 18000000,
        },
        validation: {
          schemaValidation: 'passed',
          dataTypeValidation: 'passed',
          referentialIntegrity: 'passed',
          businessRules: 'passed',
        },
      },
      rollbackAvailable: true,
      passed: true,
    },
    {
      id: 'migration-2',
      name: 'Appointment Data Migration',
      description: 'Migration of appointment scheduling data',
      sourceSystem: 'OldScheduler',
      targetSystem: 'NewHealthcareApp',
      status: 'running',
      lastRun: '2024-03-15T09:30:00Z',
      duration: null,
      dataVolume: {
        records: 15000,
        size: '500MB',
        tables: 8,
      },
      results: null,
      rollbackAvailable: false,
      passed: null,
    },
    {
      id: 'migration-3',
      name: 'Billing Data Migration',
      description: 'Migration of billing and payment records',
      sourceSystem: 'LegacyBilling',
      targetSystem: 'NewHealthcareApp',
      status: 'failed',
      lastRun: '2024-03-15T07:45:00Z',
      duration: 9000000,
      dataVolume: {
        records: 75000,
        size: '1.2GB',
        tables: 15,
      },
      results: {
        successRate: 85.2,
        recordsMigrated: 63900,
        recordsFailed: 11100,
        dataIntegrity: 'compromised',
        performance: {
          avgThroughput: 1400,
          peakThroughput: 1800,
          totalTime: 9000000,
        },
        validation: {
          schemaValidation: 'failed',
          dataTypeValidation: 'failed',
          referentialIntegrity: 'failed',
          businessRules: 'failed',
        },
      },
      rollbackAvailable: true,
      passed: false,
    },
  ];

  const mockMigrationSession = {
    sessionId: 'session-1',
    migrationId: 'migration-1',
    phases: [
      {
        id: 'phase-1',
        name: 'Data Extraction',
        status: 'completed',
        startTime: '2024-03-15T08:00:00Z',
        endTime: '2024-03-15T08:30:00Z',
        duration: 1800000,
        recordsProcessed: 50000,
        successRate: 100,
        errors: [],
      },
      {
        id: 'phase-2',
        name: 'Data Transformation',
        status: 'completed',
        startTime: '2024-03-15T08:30:00Z',
        endTime: '2024-03-15T09:45:00Z',
        duration: 4500000,
        recordsProcessed: 50000,
        successRate: 99.8,
        errors: [
          {
            recordId: 'rec-12345',
            error: 'Invalid date format',
            severity: 'warning',
            resolution: 'Date normalized to standard format',
          },
        ],
      },
      {
        id: 'phase-3',
        name: 'Data Loading',
        status: 'completed',
        startTime: '2024-03-15T09:45:00Z',
        endTime: '2024-03-15T10:30:00Z',
        duration: 2700000,
        recordsProcessed: 49900,
        successRate: 99.8,
        errors: [
          {
            recordId: 'rec-67890',
            error: 'Duplicate record detected',
            severity: 'error',
            resolution: 'Record merged with existing data',
          },
        ],
      },
      {
        id: 'phase-4',
        name: 'Data Validation',
        status: 'completed',
        startTime: '2024-03-15T10:30:00Z',
        endTime: '2024-03-15T11:00:00Z',
        duration: 1800000,
        recordsProcessed: 49900,
        successRate: 100,
        errors: [],
      },
    ],
    summary: {
      totalRecords: 50000,
      recordsMigrated: 49900,
      recordsFailed: 100,
      successRate: 99.8,
      totalTime: 10800000,
      avgThroughput: 4629,
      dataIntegrity: 'verified',
      rollbackStatus: 'available',
    },
  };

  const mockDataValidation = [
    {
      id: 'validation-1',
      type: 'schema_validation',
      name: 'Schema Structure Validation',
      status: 'passed',
      checks: [
        {
          table: 'patients',
          field: 'patient_id',
          rule: 'not_null',
          result: 'passed',
          recordsAffected: 0,
        },
        {
          table: 'patients',
          field: 'date_of_birth',
          rule: 'date_format',
          result: 'passed',
          recordsAffected: 0,
        },
        {
          table: 'appointments',
          field: 'appointment_date',
          rule: 'future_date',
          result: 'warning',
          recordsAffected: 5,
        },
      ],
      summary: {
        totalChecks: 150,
        passedChecks: 148,
        failedChecks: 0,
        warningChecks: 2,
        recordsAffected: 5,
      },
    },
    {
      id: 'validation-2',
      type: 'data_integrity',
      name: 'Referential Integrity Validation',
      status: 'passed',
      checks: [
        {
          table: 'patient_records',
          relationship: 'patient_id -> patients.patient_id',
          rule: 'foreign_key_exists',
          result: 'passed',
          recordsAffected: 0,
        },
        {
          table: 'appointments',
          relationship: 'provider_id -> providers.provider_id',
          rule: 'foreign_key_exists',
          result: 'passed',
          recordsAffected: 0,
        },
      ],
      summary: {
        totalChecks: 45,
        passedChecks: 43,
        failedChecks: 0,
        warningChecks: 2,
        recordsAffected: 0,
      },
    },
    {
      id: 'validation-3',
      type: 'business_rules',
      name: 'Business Rules Validation',
      status: 'warning',
      checks: [
        {
          table: 'billing',
          rule: 'insurance_coverage_valid',
          result: 'warning',
          recordsAffected: 125,
          details: 'Insurance coverage dates may be outdated',
        },
        {
          table: 'medications',
          rule: 'dosage_range_valid',
          result: 'passed',
          recordsAffected: 0,
        },
      ],
      summary: {
        totalChecks: 78,
        passedChecks: 75,
        failedChecks: 0,
        warningChecks: 3,
        recordsAffected: 125,
      },
    },
  ];

  const mockMigrationReport = {
    reportId: 'report-1',
    migrationId: 'migration-1',
    generatedAt: '2024-03-15T11:00:00Z',
    summary: {
      sourceSystem: 'LegacyEHR',
      targetSystem: 'NewHealthcareApp',
      migrationType: 'full_migration',
      dataVolume: '2.5GB',
      totalRecords: 50000,
      migrationDuration: 10800000,
      successRate: 99.8,
    },
    phases: [
      {
        name: 'Extraction',
        status: 'completed',
        duration: 1800000,
        recordsProcessed: 50000,
        successRate: 100,
      },
      {
        name: 'Transformation',
        status: 'completed',
        duration: 4500000,
        recordsProcessed: 50000,
        successRate: 99.8,
      },
      {
        name: 'Loading',
        status: 'completed',
        duration: 2700000,
        recordsProcessed: 49900,
        successRate: 99.8,
      },
      {
        name: 'Validation',
        status: 'completed',
        duration: 1800000,
        recordsProcessed: 49900,
        successRate: 100,
      },
    ],
    issues: [
      {
        severity: 'warning',
        category: 'data_quality',
        description: 'Date format inconsistencies found',
        recordsAffected: 100,
        resolution: 'Auto-corrected during transformation',
      },
      {
        severity: 'error',
        category: 'data_integrity',
        description: 'Duplicate patient records detected',
        recordsAffected: 25,
        resolution: 'Records merged based on business rules',
      },
    ],
    recommendations: [
      {
        priority: 'high',
        category: 'data_quality',
        recommendation: 'Implement data quality checks in source system',
        impact: 'Reduces future migration issues',
      },
      {
        priority: 'medium',
        category: 'performance',
        recommendation: 'Optimize transformation queries for large datasets',
        impact: 'Improves migration performance',
      },
    ],
    compliance: {
      hipaa: 'compliant',
      gdpr: 'compliant',
      dataRetention: 'verified',
      auditTrail: 'complete',
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.migration = {
      getMigrationTests: jest.fn().mockResolvedValue(mockMigrationTests),
      createMigrationTest: jest.fn().mockResolvedValue(mockMigrationSession),
      getMigrationResults: jest.fn().mockResolvedValue(mockMigrationSession),
      validateMigrationData: jest.fn().mockResolvedValue(mockDataValidation),
      runMigrationTest: jest.fn().mockResolvedValue(mockMigrationSession),
      rollbackMigration: jest.fn().mockResolvedValue({ success: true }),
      generateMigrationReport: jest.fn().mockResolvedValue(mockMigrationReport),
      exportMigrationResults: jest.fn(),
      createMigrationPlan: jest.fn(),
      updateMigrationTest: jest.fn(),
      deleteMigrationTest: jest.fn(),
      scheduleMigrationTest: jest.fn(),
    };
  });

  describe('Initial Render and Migration Test Overview', () => {
    it('renders data migration testing interface', () => {
      render(<DataMigrationTesting />);

      expect(screen.getByText('Data Migration Testing')).toBeTruthy();
      expect(screen.getByText('Migration Tests')).toBeTruthy();
      expect(screen.getByText('Data Validation')).toBeTruthy();
      expect(screen.getByText('Migration Reports')).toBeTruthy();
      expect(screen.getByText('Rollback Management')).toBeTruthy();
    });

    it('displays migration tests with status and results', () => {
      render(<DataMigrationTesting />);

      expect(screen.getByText('Patient Records Migration')).toBeTruthy();
      expect(screen.getByText('Completed')).toBeTruthy();
      expect(screen.getByText('Passed')).toBeTruthy();
      expect(screen.getByText('99.8% success rate')).toBeTruthy();
      expect(screen.getByText('Appointment Data Migration')).toBeTruthy();
      expect(screen.getByText('Running')).toBeTruthy();
      expect(screen.getByText('Billing Data Migration')).toBeTruthy();
      expect(screen.getByText('Failed')).toBeTruthy();
    });

    it('shows migration metrics summary', () => {
      render(<DataMigrationTesting />);

      expect(screen.getByText('Total records: 140,000')).toBeTruthy();
      expect(screen.getByText('Success rate: 95.0%')).toBeTruthy();
      expect(screen.getByText('Data integrity: Verified')).toBeTruthy();
      expect(screen.getByText('Active migrations: 1')).toBeTruthy();
    });
  });

  describe('Migration Test Creation and Execution', () => {
    it('creates new migration test', async () => {
      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Migration Tests'));
        fireEvent.press(screen.getByText('New Migration Test'));
      });

      const testNameInput = screen.getByPlaceholderText('Migration test name');
      fireEvent.changeText(testNameInput, 'Insurance Claims Migration Test');

      fireEvent.press(screen.getByText('Source System'));
      fireEvent.press(screen.getByText('LegacyBilling'));

      fireEvent.press(screen.getByText('Target System'));
      fireEvent.press(screen.getByText('NewHealthcareApp'));

      fireEvent.press(screen.getByText('Migration Type'));
      fireEvent.press(screen.getByText('Full Migration'));

      fireEvent.press(screen.getByText('Data Tables'));
      fireEvent.press(screen.getByText('insurance_claims'));
      fireEvent.press(screen.getByText('billing_codes'));
      fireEvent.press(screen.getByText('payment_records'));

      const volumeInput = screen.getByPlaceholderText('Estimated data volume');
      fireEvent.changeText(volumeInput, '800MB');

      fireEvent.press(screen.getByText('Validation Rules'));
      fireEvent.press(screen.getByText('Schema Validation'));
      fireEvent.press(screen.getByText('Data Integrity'));
      fireEvent.press(screen.getByText('Business Rules'));

      fireEvent.press(screen.getByText('Create Migration Test'));

      await waitFor(() => {
        expect(CoreLibrary.migration.createMigrationTest).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Insurance Claims Migration Test',
            sourceSystem: 'LegacyBilling',
            targetSystem: 'NewHealthcareApp',
            migrationType: 'full_migration',
            dataTables: ['insurance_claims', 'billing_codes', 'payment_records'],
            estimatedVolume: '800MB',
            validationRules: ['schema_validation', 'data_integrity', 'business_rules'],
          })
        );
        expect(screen.getByText('Migration test created')).toBeTruthy();
      });
    });

    it('executes migration test with progress tracking', async () => {
      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Migration Tests'));
        fireEvent.press(screen.getByText('Run Test'));
        fireEvent.press(screen.getByText('Patient Records Migration'));
      });

      expect(screen.getByText('Migration Test Execution')).toBeTruthy();
      expect(screen.getByText('Phase 1: Data Extraction')).toBeTruthy();
      expect(screen.getByText('Phase 2: Data Transformation')).toBeTruthy();
      expect(screen.getByText('Phase 3: Data Loading')).toBeTruthy();
      expect(screen.getByText('Phase 4: Data Validation')).toBeTruthy();

      await waitFor(() => {
        expect(CoreLibrary.migration.runMigrationTest).toHaveBeenCalledWith('migration-1');
        expect(screen.getByText('Migration completed successfully')).toBeTruthy();
        expect(screen.getByText('99.8% success rate')).toBeTruthy();
      });
    });

    it('displays detailed migration phase results', async () => {
      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Migration Tests'));
        fireEvent.press(screen.getByText('View Results'));
        fireEvent.press(screen.getByText('Patient Records Migration'));
        fireEvent.press(screen.getByText('Phase Details'));
      });

      expect(screen.getByText('Migration Phase Results')).toBeTruthy();
      expect(screen.getByText('Data Extraction')).toBeTruthy();
      expect(screen.getByText('30 minutes')).toBeTruthy();
      expect(screen.getByText('50,000 records')).toBeTruthy();
      expect(screen.getByText('100% success')).toBeTruthy();
      expect(screen.getByText('Data Transformation')).toBeTruthy();
      expect(screen.getByText('75 minutes')).toBeTruthy();
      expect(screen.getByText('99.8% success')).toBeTruthy();
    });
  });

  describe('Data Validation', () => {
    it('runs comprehensive data validation', async () => {
      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Data Validation'));
        fireEvent.press(screen.getByText('Run Validation'));
      });

      fireEvent.press(screen.getByText('Validation Types'));
      fireEvent.press(screen.getByText('Schema Validation'));
      fireEvent.press(screen.getByText('Data Integrity'));
      fireEvent.press(screen.getByText('Business Rules'));
      fireEvent.press(screen.getByText('Data Quality'));

      fireEvent.press(screen.getByText('Data Tables'));
      fireEvent.press(screen.getByText('patients'));
      fireEvent.press(screen.getByText('appointments'));
      fireEvent.press(screen.getByText('billing'));

      fireEvent.press(screen.getByText('Start Validation'));

      await waitFor(() => {
        expect(CoreLibrary.migration.validateMigrationData).toHaveBeenCalledWith(
          expect.objectContaining({
            validationTypes: ['schema_validation', 'data_integrity', 'business_rules', 'data_quality'],
            dataTables: ['patients', 'appointments', 'billing'],
          })
        );
        expect(screen.getByText('Data validation completed')).toBeTruthy();
      });
    });

    it('displays validation results and issues', async () => {
      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Data Validation'));
        fireEvent.press(screen.getByText('View Results'));
      });

      expect(screen.getByText('Validation Results')).toBeTruthy();
      expect(screen.getByText('Schema Structure Validation')).toBeTruthy();
      expect(screen.getByText('Passed')).toBeTruthy();
      expect(screen.getByText('150 checks')).toBeTruthy();
      expect(screen.getByText('Referential Integrity Validation')).toBeTruthy();
      expect(screen.getByText('Passed')).toBeTruthy();
      expect(screen.getByText('Business Rules Validation')).toBeTruthy();
      expect(screen.getByText('Warning')).toBeTruthy();
    });

    it('shows detailed validation check results', async () => {
      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Data Validation'));
        fireEvent.press(screen.getByText('View Results'));
        fireEvent.press(screen.getByText('Schema Structure Validation'));
      });

      expect(screen.getByText('Validation Check Details')).toBeTruthy();
      expect(screen.getByText('patients.patient_id')).toBeTruthy();
      expect(screen.getByText('not_null')).toBeTruthy();
      expect(screen.getByText('Passed')).toBeTruthy();
      expect(screen.getByText('appointments.appointment_date')).toBeTruthy();
      expect(screen.getByText('future_date')).toBeTruthy();
      expect(screen.getByText('Warning')).toBeTruthy();
      expect(screen.getByText('5 records affected')).toBeTruthy();
    });
  });

  describe('Migration Rollback Management', () => {
    it('performs migration rollback', async () => {
      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Rollback Management'));
        fireEvent.press(screen.getByText('Rollback'));
        fireEvent.press(screen.getByText('Patient Records Migration'));
      });

      expect(screen.getByText('Migration Rollback')).toBeTruthy();
      expect(screen.getByText('This will revert all migrated data')).toBeTruthy();

      const reasonInput = screen.getByPlaceholderText('Reason for rollback');
      fireEvent.changeText(reasonInput, 'Data integrity issues discovered');

      fireEvent.press(screen.getByText('Confirm Rollback'));

      await waitFor(() => {
        expect(CoreLibrary.migration.rollbackMigration).toHaveBeenCalledWith(
          'migration-1',
          'Data integrity issues discovered'
        );
        expect(screen.getByText('Migration rollback completed')).toBeTruthy();
      });
    });

    it('shows rollback history and status', async () => {
      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Rollback Management'));
        fireEvent.press(screen.getByText('History'));
      });

      expect(screen.getByText('Rollback History')).toBeTruthy();
      expect(screen.getByText('Patient Records Migration')).toBeTruthy();
      expect(screen.getByText('Completed')).toBeTruthy();
      expect(screen.getByText('Data integrity issues discovered')).toBeTruthy();
    });

    it('validates rollback prerequisites', async () => {
      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Rollback Management'));
        fireEvent.press(screen.getByText('Rollback'));
        fireEvent.press(screen.getByText('Appointment Data Migration'));
      });

      expect(screen.getByText('Rollback Not Available')).toBeTruthy();
      expect(screen.getByText('This migration does not support rollback')).toBeTruthy();
    });
  });

  describe('Migration Reporting', () => {
    it('generates comprehensive migration reports', async () => {
      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Migration Reports'));
        fireEvent.press(screen.getByText('Generate Report'));
      });

      fireEvent.press(screen.getByText('Migration'));
      fireEvent.press(screen.getByText('Patient Records Migration'));

      fireEvent.press(screen.getByText('Report Type'));
      fireEvent.press(screen.getByText('Comprehensive'));

      fireEvent.press(screen.getByText('Include Details'));
      fireEvent.press(screen.getByText('Phase Results'));
      fireEvent.press(screen.getByText('Validation Results'));
      fireEvent.press(screen.getByText('Issues & Recommendations'));

      fireEvent.press(screen.getByText('Format'));
      fireEvent.press(screen.getByText('PDF'));

      fireEvent.press(screen.getByText('Generate'));

      await waitFor(() => {
        expect(CoreLibrary.migration.generateMigrationReport).toHaveBeenCalledWith(
          expect.objectContaining({
            migrationId: 'migration-1',
            reportType: 'comprehensive',
            includeDetails: ['phase_results', 'validation_results', 'issues_recommendations'],
            format: 'pdf',
          })
        );
        expect(screen.getByText('Migration report generated')).toBeTruthy();
        expect(screen.getByText('File saved to downloads')).toBeTruthy();
      });
    });

    it('displays migration report summary', async () => {
      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Migration Reports'));
        fireEvent.press(screen.getByText('View Reports'));
        fireEvent.press(screen.getByText('Patient Records Migration Report'));
      });

      expect(screen.getByText('Migration Report Summary')).toBeTruthy();
      expect(screen.getByText('Source: LegacyEHR')).toBeTruthy();
      expect(screen.getByText('Target: NewHealthcareApp')).toBeTruthy();
      expect(screen.getByText('Data Volume: 2.5GB')).toBeTruthy();
      expect(screen.getByText('Success Rate: 99.8%')).toBeTruthy();
      expect(screen.getByText('HIPAA Compliant')).toBeTruthy();
    });

    it('shows migration issues and recommendations', async () => {
      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Migration Reports'));
        fireEvent.press(screen.getByText('View Reports'));
        fireEvent.press(screen.getByText('Patient Records Migration Report'));
        fireEvent.press(screen.getByText('Issues & Recommendations'));
      });

      expect(screen.getByText('Migration Issues')).toBeTruthy();
      expect(screen.getByText('Date format inconsistencies')).toBeTruthy();
      expect(screen.getByText('Warning')).toBeTruthy();
      expect(screen.getByText('Duplicate patient records')).toBeTruthy();
      expect(screen.getByText('Error')).toBeTruthy();
      expect(screen.getByText('Implement data quality checks')).toBeTruthy();
      expect(screen.getByText('High Priority')).toBeTruthy();
    });
  });

  describe('Migration Scheduling and Automation', () => {
    it('schedules automated migration tests', async () => {
      CoreLibrary.migration.scheduleMigrationTest.mockResolvedValue({
        scheduleId: 'schedule-1',
        frequency: 'weekly',
        nextRun: '2024-03-22T08:00:00Z',
        migrations: ['migration-1', 'migration-2'],
        validationRules: ['schema_validation', 'data_integrity'],
      });

      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Schedule'));
        fireEvent.press(screen.getByText('New Schedule'));
      });

      const scheduleNameInput = screen.getByPlaceholderText('Schedule name');
      fireEvent.changeText(scheduleNameInput, 'Weekly Migration Validation');

      fireEvent.press(screen.getByText('Frequency'));
      fireEvent.press(screen.getByText('Weekly'));

      fireEvent.press(screen.getByText('Migrations'));
      fireEvent.press(screen.getByText('Patient Records Migration'));
      fireEvent.press(screen.getByText('Appointment Data Migration'));

      fireEvent.press(screen.getByText('Validation Rules'));
      fireEvent.press(screen.getByText('Schema Validation'));
      fireEvent.press(screen.getByText('Data Integrity'));

      fireEvent.press(screen.getByText('Create Schedule'));

      await waitFor(() => {
        expect(CoreLibrary.migration.scheduleMigrationTest).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Weekly Migration Validation',
            frequency: 'weekly',
            migrations: ['migration-1', 'migration-2'],
            validationRules: ['schema_validation', 'data_integrity'],
          })
        );
        expect(screen.getByText('Migration schedule created')).toBeTruthy();
        expect(screen.getByText('Next run: March 22, 2024')).toBeTruthy();
      });
    });

    it('monitors scheduled migration execution', async () => {
      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Schedule'));
        fireEvent.press(screen.getByText('Monitor'));
      });

      expect(screen.getByText('Scheduled Migration Status')).toBeTruthy();
      expect(screen.getByText('Weekly Migration Validation')).toBeTruthy();
      expect(screen.getByText('Next: March 22, 2024')).toBeTruthy();
      expect(screen.getByText('Last: March 15, 2024')).toBeTruthy();
      expect(screen.getByText('Success')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles migration test creation failures', async () => {
      CoreLibrary.migration.createMigrationTest.mockRejectedValue(
        new Error('Source system connection failed')
      );

      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Migration Tests'));
        fireEvent.press(screen.getByText('New Migration Test'));
        fireEvent.press(screen.getByText('Create Migration Test'));
      });

      await waitFor(() => {
        expect(screen.getByText('Source system connection failed')).toBeTruthy();
      });
    });

    it('handles data validation failures', async () => {
      CoreLibrary.migration.validateMigrationData.mockRejectedValue(
        new Error('Validation framework not initialized')
      );

      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Data Validation'));
        fireEvent.press(screen.getByText('Run Validation'));
        fireEvent.press(screen.getByText('Start Validation'));
      });

      await waitFor(() => {
        expect(screen.getByText('Validation framework not initialized')).toBeTruthy();
      });
    });

    it('handles migration rollback failures', async () => {
      CoreLibrary.migration.rollbackMigration.mockRejectedValue(
        new Error('Rollback point not available')
      );

      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Rollback Management'));
        fireEvent.press(screen.getByText('Rollback'));
        fireEvent.press(screen.getByText('Patient Records Migration'));
        fireEvent.press(screen.getByText('Confirm Rollback'));
      });

      await waitFor(() => {
        expect(screen.getByText('Rollback point not available')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs migration testing activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Migration Tests'));
        fireEvent.press(screen.getByText('New Migration Test'));
        fireEvent.press(screen.getByText('Create Migration Test'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'migration_test_create',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        details: expect.objectContaining({
          migrationType: 'migration_test',
          dataVolume: expect.any(String),
        }),
      });
    });

    it('ensures PHI data protection during migration', async () => {
      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Security Settings'));
      });

      expect(screen.getByText('Migration Data Security')).toBeTruthy();
      expect(screen.getByText('PHI data encrypted in transit')).toBeTruthy();
      expect(screen.getByText('PHI data encrypted at rest')).toBeTruthy();
      expect(screen.getByText('Access controls enforced')).toBeTruthy();
      expect(screen.getByText('Audit trail maintained')).toBeTruthy();
    });

    it('validates data retention compliance', async () => {
      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Compliance'));
        fireEvent.press(screen.getByText('Data Retention'));
      });

      expect(screen.getByText('Data Retention Validation')).toBeTruthy();
      expect(screen.getByText('Patient data retention: 7 years')).toBeTruthy();
      expect(screen.getByText('Billing data retention: 7 years')).toBeTruthy();
      expect(screen.getByText('Audit logs retention: 6 years')).toBeTruthy();
      expect(screen.getByText('Retention policies enforced')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible migration testing controls', async () => {
      render(<DataMigrationTesting />);

      const migrationButton = screen.getByText('Run Migration Test');
      expect(migrationButton.props.accessible).toBe(true);
      expect(migrationButton.props.accessibilityLabel).toBe(
        'Execute data migration test and monitor progress'
      );
    });

    it('announces migration status changes', async () => {
      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Migration Tests'));
        fireEvent.press(screen.getByText('Run Test'));
        fireEvent.press(screen.getByText('Patient Records Migration'));
      });

      expect(screen.getByText('Migration started')).toBeTruthy();
      expect(screen.getByText('Phase 1: Data Extraction in progress')).toBeTruthy();
      expect(screen.getByText('Phase 1 completed')).toBeTruthy();
      expect(screen.getByText('Migration completed successfully')).toBeTruthy();
    });

    it('supports keyboard navigation for migration settings', async () => {
      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Settings'));
      });

      const validationButton = screen.getByText('Data Validation');
      validationButton.focus();

      expect(validationButton).toHaveFocus();
    });
  });

  describe('Performance', () => {
    it('optimizes migration performance', async () => {
      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Performance Settings'));
      });

      expect(screen.getByText('Migration Performance Optimization')).toBeTruthy();
      expect(screen.getByText('Parallel processing enabled')).toBeTruthy();
      expect(screen.getByText('Batch size optimized')).toBeTruthy();
      expect(screen.getByText('Memory usage optimized')).toBeTruthy();
      expect(screen.getByText('Throughput increased by 40%')).toBeTruthy();
    });

    it('handles large-scale data migrations', async () => {
      const largeScaleResults = {
        sessionId: 'large-migration-1',
        migrationId: 'large-migration-1',
        dataVolume: '50GB',
        totalRecords: 1000000,
        performance: {
          totalTime: 36000000, // 10 hours
          avgThroughput: 27800,
          peakThroughput: 35000,
          resourcesUsed: {
            cpu: '80%',
            memory: '32GB',
            storage: '100GB',
          },
          efficiency: '92%',
        },
        results: {
          successRate: 99.5,
          recordsMigrated: 995000,
          recordsFailed: 5000,
          dataIntegrity: 'verified',
        },
      };

      CoreLibrary.migration.runMigrationTest.mockResolvedValue(largeScaleResults);

      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Migration Tests'));
        fireEvent.press(screen.getByText('Large Scale Migration'));
      });

      expect(screen.getByText('Large Scale Migration')).toBeTruthy();
      expect(screen.getByText('1,000,000 records')).toBeTruthy();
      expect(screen.getByText('50GB data volume')).toBeTruthy();
      expect(screen.getByText('27,800 records/minute')).toBeTruthy();
      expect(screen.getByText('Migration completed in 10 hours')).toBeTruthy();
      expect(screen.getByText('92% efficiency')).toBeTruthy();
    });

    it('manages migration resource usage', async () => {
      render(<DataMigrationTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Resource Management'));
      });

      expect(screen.getByText('Migration Resources')).toBeTruthy();
      expect(screen.getByText('CPU Limit: 80%')).toBeTruthy();
      expect(screen.getByText('Memory Limit: 32 GB')).toBeTruthy();
      expect(screen.getByText('Storage Limit: 100 GB')).toBeTruthy();
      expect(screen.getByText('Network Bandwidth: 1 Gbps')).toBeTruthy();
      expect(screen.getByText('Concurrent Migrations: 3 max')).toBeTruthy();
    });
  });
});