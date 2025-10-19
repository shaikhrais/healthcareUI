/**
 * ProviderReports.test.js
 * Comprehensive test suite for provider productivity and quality metrics reports
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import ProviderReports from '../reports/ProviderReports';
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

// Mock expo-file-system for report exports
jest.mock('expo-file-system', () => ({
  documentDirectory: 'file:///test/',
  readAsStringAsync: jest.fn(),
  writeAsStringAsync: jest.fn(),
  deleteAsync: jest.fn(),
}));

describe('ProviderReports', () => {
  const mockProvider = {
    id: 'prov-1',
    name: 'Dr. Sarah Johnson',
    specialty: 'family-medicine',
    npi: '1234567890',
    licenseNumber: 'MD12345',
    department: 'Family Medicine',
    hireDate: '2020-01-15',
    status: 'active',
  };

  const mockProductivityMetrics = {
    providerId: 'prov-1',
    period: {
      start: '2024-01-01',
      end: '2024-03-31',
    },
    encounters: {
      total: 450,
      byType: {
        'office-visit': 320,
        'follow-up': 80,
        'consultation': 35,
        'procedure': 15,
      },
      byMonth: {
        '2024-01': 140,
        '2024-02': 155,
        '2024-03': 155,
      },
    },
    patients: {
      unique: 285,
      new: 45,
      returning: 240,
      noShowRate: 0.08,
    },
    timeMetrics: {
      averageVisitDuration: 22, // minutes
      totalHoursWorked: 480,
      productiveHours: 420,
      administrativeHours: 60,
      utilizationRate: 0.875,
    },
    revenue: {
      total: 125000,
      byInsurance: {
        'Blue Cross': 45000,
        'Aetna': 35000,
        'Medicare': 25000,
        'Self-pay': 20000,
      },
      averageRevenuePerVisit: 278,
      collectionRate: 0.92,
    },
    qualityMetrics: {
      patientSatisfaction: 4.6,
      documentationCompleteness: 0.94,
      codingAccuracy: 0.96,
      preventiveCareRate: 0.78,
    },
  };

  const mockQualityMetrics = {
    providerId: 'prov-1',
    period: {
      start: '2024-01-01',
      end: '2024-03-31',
    },
    clinicalQuality: {
      preventiveCare: {
        mammogramsOrdered: 12,
        colonoscopiesOrdered: 8,
        vaccinationsAdministered: 45,
        cancerScreenings: 28,
      },
      chronicDiseaseManagement: {
        diabetesHbA1cControl: 0.85,
        hypertensionControl: 0.88,
        asthmaControl: 0.92,
      },
      patientSafety: {
        medicationErrors: 0,
        adverseEvents: 1,
        infectionRate: 0.002,
      },
    },
    operationalQuality: {
      appointmentWaitTimes: {
        average: 8.5, // days
        median: 6,
        p95: 21,
      },
      patientWaitTimes: {
        average: 12, // minutes
        median: 10,
        p95: 35,
      },
      noShowRate: 0.08,
      cancellationRate: 0.12,
    },
    patientExperience: {
      overallSatisfaction: 4.6,
      likelihoodToRecommend: 4.4,
      communication: 4.7,
      waitTimeSatisfaction: 4.2,
    },
    compliance: {
      documentationTimeliness: 0.96,
      codingAccuracy: 0.98,
      privacyCompliance: 1.0,
      regulatoryCompliance: 0.99,
    },
  };

  const mockBenchmarks = {
    specialty: 'family-medicine',
    region: 'national',
    metrics: {
      encountersPerMonth: {
        average: 125,
        p25: 100,
        p50: 125,
        p75: 150,
        p95: 180,
      },
      utilizationRate: {
        average: 0.85,
        p25: 0.78,
        p50: 0.85,
        p75: 0.92,
        p95: 0.96,
      },
      patientSatisfaction: {
        average: 4.5,
        p25: 4.2,
        p50: 4.5,
        p75: 4.7,
        p95: 4.9,
      },
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.reports = {
      generateProviderReport: jest.fn(),
      getProductivityMetrics: jest.fn().mockResolvedValue(mockProductivityMetrics),
      getQualityMetrics: jest.fn().mockResolvedValue(mockQualityMetrics),
      getBenchmarks: jest.fn().mockResolvedValue(mockBenchmarks),
      exportReport: jest.fn(),
      getReportHistory: jest.fn(),
    };
    CoreLibrary.providers = {
      getProvider: jest.fn().mockResolvedValue(mockProvider),
      searchProviders: jest.fn(),
    };
  });

  describe('Initial Render and Provider Selection', () => {
    it('renders provider reports interface', () => {
      render(<ProviderReports />);

      expect(screen.getByText('Provider Reports')).toBeTruthy();
      expect(screen.getByText('Select Provider')).toBeTruthy();
      expect(screen.getByText('Productivity Report')).toBeTruthy();
      expect(screen.getByText('Quality Report')).toBeTruthy();
    });

    it('loads provider information', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
      });

      expect(CoreLibrary.providers.getProvider).toHaveBeenCalledWith('prov-1');
      expect(screen.getByText('Dr. Sarah Johnson')).toBeTruthy();
      expect(screen.getByText('Family Medicine')).toBeTruthy();
      expect(screen.getByText('NPI: 1234567890')).toBeTruthy();
    });

    it('displays provider credentials', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
      });

      expect(screen.getByText('License: MD12345')).toBeTruthy();
      expect(screen.getByText('Hired: January 15, 2020')).toBeTruthy();
      expect(screen.getByText('Status: Active')).toBeTruthy();
    });
  });

  describe('Productivity Reports', () => {
    it('generates productivity report', async () => {
      CoreLibrary.reports.generateProviderReport.mockResolvedValue({
        id: 'report-1',
        type: 'productivity',
        format: 'pdf',
        filePath: 'file:///test/productivity-report.pdf',
        generatedAt: '2024-03-15T10:00:00Z',
      });

      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Productivity Report'));
      });

      await waitFor(() => {
        expect(CoreLibrary.reports.generateProviderReport).toHaveBeenCalledWith(
          'prov-1',
          'productivity',
          expect.objectContaining({
            period: expect.any(Object),
          })
        );
        expect(screen.getByText('Report generated successfully')).toBeTruthy();
      });
    });

    it('displays encounter metrics', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Productivity Metrics'));
      });

      expect(screen.getByText('Total Encounters: 450')).toBeTruthy();
      expect(screen.getByText('Office Visits: 320')).toBeTruthy();
      expect(screen.getByText('Follow-ups: 80')).toBeTruthy();
      expect(screen.getByText('Unique Patients: 285')).toBeTruthy();
    });

    it('shows time utilization metrics', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Productivity Metrics'));
        fireEvent.press(screen.getByText('Time Metrics'));
      });

      expect(screen.getByText('Average Visit Duration: 22 min')).toBeTruthy();
      expect(screen.getByText('Total Hours Worked: 480')).toBeTruthy();
      expect(screen.getByText('Utilization Rate: 87.5%')).toBeTruthy();
    });

    it('displays revenue metrics', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Productivity Metrics'));
        fireEvent.press(screen.getByText('Revenue Metrics'));
      });

      expect(screen.getByText('Total Revenue: $125,000')).toBeTruthy();
      expect(screen.getByText('Avg Revenue/Visit: $278')).toBeTruthy();
      expect(screen.getByText('Collection Rate: 92%')).toBeTruthy();
    });

    it('shows monthly trends', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Productivity Metrics'));
        fireEvent.press(screen.getByText('Monthly Trends'));
      });

      expect(screen.getByText('January 2024: 140 encounters')).toBeTruthy();
      expect(screen.getByText('February 2024: 155 encounters')).toBeTruthy();
      expect(screen.getByText('March 2024: 155 encounters')).toBeTruthy();
    });
  });

  describe('Quality Reports', () => {
    it('generates quality metrics report', async () => {
      CoreLibrary.reports.generateProviderReport.mockResolvedValue({
        id: 'report-2',
        type: 'quality',
        format: 'pdf',
        filePath: 'file:///test/quality-report.pdf',
        generatedAt: '2024-03-15T10:00:00Z',
      });

      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Quality Report'));
      });

      await waitFor(() => {
        expect(screen.getByText('Report generated successfully')).toBeTruthy();
      });
    });

    it('displays clinical quality metrics', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Quality Metrics'));
      });

      expect(screen.getByText('Preventive Care')).toBeTruthy();
      expect(screen.getByText('Mammograms Ordered: 12')).toBeTruthy();
      expect(screen.getByText('Vaccinations: 45')).toBeTruthy();
      expect(screen.getByText('Diabetes HbA1c Control: 85%')).toBeTruthy();
    });

    it('shows patient safety metrics', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Quality Metrics'));
        fireEvent.press(screen.getByText('Patient Safety'));
      });

      expect(screen.getByText('Medication Errors: 0')).toBeTruthy();
      expect(screen.getByText('Adverse Events: 1')).toBeTruthy();
      expect(screen.getByText('Infection Rate: 0.2%')).toBeTruthy();
    });

    it('displays patient experience scores', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Quality Metrics'));
        fireEvent.press(screen.getByText('Patient Experience'));
      });

      expect(screen.getByText('Overall Satisfaction: 4.6/5')).toBeTruthy();
      expect(screen.getByText('Communication: 4.7/5')).toBeTruthy();
      expect(screen.getByText('Wait Time Satisfaction: 4.2/5')).toBeTruthy();
    });

    it('shows operational metrics', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Quality Metrics'));
        fireEvent.press(screen.getByText('Operational Metrics'));
      });

      expect(screen.getByText('Avg Appointment Wait: 8.5 days')).toBeTruthy();
      expect(screen.getByText('Avg Patient Wait: 12 min')).toBeTruthy();
      expect(screen.getByText('No-show Rate: 8%')).toBeTruthy();
    });
  });

  describe('Benchmarking and Comparisons', () => {
    it('displays benchmark comparisons', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Benchmarks'));
      });

      expect(screen.getByText('National Benchmarks')).toBeTruthy();
      expect(screen.getByText('Family Medicine')).toBeTruthy();
      expect(screen.getByText('Your Performance vs Peers')).toBeTruthy();
    });

    it('shows percentile rankings', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Benchmarks'));
        fireEvent.press(screen.getByText('Encounters/Month'));
      });

      expect(screen.getByText('150 encounters (75th percentile)')).toBeTruthy();
      expect(screen.getByText('Above average performance')).toBeTruthy();
    });

    it('compares against specialty averages', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Benchmarks'));
        fireEvent.press(screen.getByText('Utilization Rate'));
      });

      expect(screen.getByText('87.5% vs 85% average')).toBeTruthy();
      expect(screen.getByText('Above specialty average')).toBeTruthy();
    });

    it('filters benchmarks by region', async () => {
      CoreLibrary.reports.getBenchmarks.mockResolvedValue({
        ...mockBenchmarks,
        region: 'regional',
        metrics: {
          ...mockBenchmarks.metrics,
          patientSatisfaction: {
            average: 4.4,
            p25: 4.1,
            p50: 4.4,
            p75: 4.6,
            p95: 4.8,
          },
        },
      });

      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Benchmarks'));
        fireEvent.press(screen.getByText('Regional Benchmarks'));
      });

      expect(screen.getByText('Regional Benchmarks')).toBeTruthy();
      expect(screen.getByText('4.6 vs 4.4 average')).toBeTruthy();
    });
  });

  describe('Report Customization and Filtering', () => {
    it('customizes report date range', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Productivity Report'));
        fireEvent.press(screen.getByText('Customize Date Range'));
      });

      const startDateInput = screen.getByPlaceholderText('Start Date');
      const endDateInput = screen.getByPlaceholderText('End Date');

      fireEvent.changeText(startDateInput, '2024-02-01');
      fireEvent.changeText(endDateInput, '2024-02-28');

      fireEvent.press(screen.getByText('Generate Report'));

      expect(CoreLibrary.reports.generateProviderReport).toHaveBeenCalledWith(
        'prov-1',
        'productivity',
        expect.objectContaining({
          period: {
            start: '2024-02-01',
            end: '2024-02-28',
          },
        })
      );
    });

    it('filters by encounter type', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Productivity Report'));
        fireEvent.press(screen.getByText('Filter by Type'));
      });

      fireEvent.press(screen.getByText('Office Visits'));
      fireEvent.press(screen.getByText('Consultations'));

      fireEvent.press(screen.getByText('Apply Filters'));

      expect(CoreLibrary.reports.generateProviderReport).toHaveBeenCalledWith(
        'prov-1',
        'productivity',
        expect.objectContaining({
          filters: {
            encounterTypes: ['office-visit', 'consultation'],
          },
        })
      );
    });

    it('includes/excludes specific metrics', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Quality Report'));
        fireEvent.press(screen.getByText('Customize Metrics'));
      });

      // Deselect some metrics
      fireEvent.press(screen.getByText('Patient Safety'));
      fireEvent.press(screen.getByText('Compliance'));

      fireEvent.press(screen.getByText('Generate Report'));

      expect(CoreLibrary.reports.generateProviderReport).toHaveBeenCalledWith(
        'prov-1',
        'quality',
        expect.objectContaining({
          includeMetrics: ['clinicalQuality', 'operationalQuality', 'patientExperience'],
        })
      );
    });
  });

  describe('Report Export and Sharing', () => {
    it('exports report as PDF', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Productivity Report'));
      });

      await waitFor(() => {
        fireEvent.press(screen.getByText('Export as PDF'));
      });

      expect(CoreLibrary.reports.exportReport).toHaveBeenCalledWith(
        expect.any(String),
        'pdf',
        expect.any(Object)
      );
    });

    it('exports data as CSV', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Quality Report'));
        fireEvent.press(screen.getByText('Export as CSV'));
      });

      expect(CoreLibrary.reports.exportReport).toHaveBeenCalledWith(
        expect.any(String),
        'csv',
        expect.any(Object)
      );
    });

    it('shares report via email', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Productivity Report'));
        fireEvent.press(screen.getByText('Share via Email'));
      });

      const emailInput = screen.getByPlaceholderText('Recipient email');
      fireEvent.changeText(emailInput, 'admin@clinic.com');

      fireEvent.press(screen.getByText('Send Email'));

      expect(screen.getByText('Report sent successfully')).toBeTruthy();
    });
  });

  describe('Report History and Management', () => {
    it('displays report generation history', async () => {
      CoreLibrary.reports.getReportHistory.mockResolvedValue([
        {
          id: 'report-1',
          type: 'productivity',
          generatedAt: '2024-03-15T10:00:00Z',
          generatedBy: 'admin',
          period: 'Q1 2024',
          filePath: 'file:///test/report-1.pdf',
        },
        {
          id: 'report-2',
          type: 'quality',
          generatedAt: '2024-03-10T14:30:00Z',
          generatedBy: 'admin',
          period: 'Q1 2024',
          filePath: 'file:///test/report-2.pdf',
        },
      ]);

      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Report History'));
      });

      expect(screen.getByText('Productivity Report')).toBeTruthy();
      expect(screen.getByText('Quality Report')).toBeTruthy();
      expect(screen.getByText('Q1 2024')).toBeTruthy();
    });

    it('re-generates previous reports', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Report History'));
        fireEvent.press(screen.getByText('Productivity Report'));
        fireEvent.press(screen.getByText('Re-generate'));
      });

      expect(CoreLibrary.reports.generateProviderReport).toHaveBeenCalled();
    });
  });

  describe('Error Handling', () => {
    it('handles report generation failures', async () => {
      CoreLibrary.reports.generateProviderReport.mockRejectedValue(
        new Error('Failed to generate report')
      );

      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Productivity Report'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to generate report')).toBeTruthy();
      });
    });

    it('handles missing provider data', async () => {
      CoreLibrary.providers.getProvider.mockRejectedValue(
        new Error('Provider not found')
      );

      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Invalid Provider'));
      });

      expect(screen.getByText('Provider not found')).toBeTruthy();
    });

    it('handles benchmark data unavailability', async () => {
      CoreLibrary.reports.getBenchmarks.mockRejectedValue(
        new Error('Benchmark data unavailable')
      );

      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Benchmarks'));
      });

      await waitFor(() => {
        expect(screen.getByText('Benchmark data unavailable')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs report generation activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Productivity Report'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'provider_report_generated',
        userId: expect.any(String),
        providerId: 'prov-1',
        timestamp: expect.any(Date),
        details: expect.objectContaining({
          reportType: 'productivity',
        }),
      });
    });

    it('requires authorization for provider data access', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
      });

      expect(CoreLibrary.auth.requireReauth).toHaveBeenCalledWith('provider_data_access');
    });
  });

  describe('Accessibility', () => {
    it('provides accessible report navigation', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
      });

      const reportButton = screen.getByText('Productivity Report');
      expect(reportButton.props.accessible).toBe(true);
      expect(reportButton.props.accessibilityLabel).toBe(
        'Generate productivity report for Dr. Sarah Johnson'
      );
    });

    it('supports keyboard navigation for report forms', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Customize Date Range'));
      });

      const startDateInput = screen.getByPlaceholderText('Start Date');
      startDateInput.focus();

      expect(startDateInput).toHaveFocus();
    });

    it('announces report generation progress', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('Productivity Report'));
      });

      await waitFor(() => {
        expect(screen.getByText('Generating report...')).toBeTruthy();
      });
    });
  });

  describe('Performance', () => {
    it('caches metrics data', async () => {
      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Productivity Metrics'));
      });

      expect(CoreLibrary.reports.getProductivityMetrics).toHaveBeenCalledTimes(1);

      // Switch to quality metrics
      fireEvent.press(screen.getByText('View Quality Metrics'));

      // Should use cached productivity data
      expect(CoreLibrary.reports.getProductivityMetrics).toHaveBeenCalledTimes(1);
    });

    it('lazy loads detailed metrics', async () => {
      const detailedMetrics = {
        ...mockProductivityMetrics,
        encounters: {
          ...mockProductivityMetrics.encounters,
          detailedBreakdown: Array(450).fill().map((_, i) => ({
            id: `enc-${i}`,
            date: '2024-03-15',
            type: 'office-visit',
            duration: 22,
            revenue: 278,
          })),
        },
      };

      CoreLibrary.reports.getProductivityMetrics.mockResolvedValue(detailedMetrics);

      render(<ProviderReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Provider'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
        fireEvent.press(screen.getByText('View Productivity Metrics'));
      });

      // Load basic metrics first
      expect(screen.getByText('Total Encounters: 450')).toBeTruthy();

      // Load detailed breakdown on demand
      fireEvent.press(screen.getByText('Load Detailed Breakdown'));

      expect(CoreLibrary.reports.getProductivityMetrics).toHaveBeenCalledWith(
        'prov-1',
        expect.objectContaining({
          includeDetails: true,
        })
      );
    });

    it('debounces search input', async () => {
      CoreLibrary.providers.searchProviders.mockResolvedValue([]);

      render(<ProviderReports />);

      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText('Search providers...');
        fireEvent.changeText(searchInput, 'D');
        fireEvent.changeText(searchInput, 'Dr');
        fireEvent.changeText(searchInput, 'Dr.');
        fireEvent.changeText(searchInput, 'Dr. S');
        fireEvent.changeText(searchInput, 'Dr. Sa');
        fireEvent.changeText(searchInput, 'Dr. Sar');
        fireEvent.changeText(searchInput, 'Dr. Sara');
        fireEvent.changeText(searchInput, 'Dr. Sarah');
      });

      // Should only trigger search once after debounce
      await waitFor(() => {
        expect(CoreLibrary.providers.searchProviders).toHaveBeenCalledTimes(1);
      });
    });
  });
});