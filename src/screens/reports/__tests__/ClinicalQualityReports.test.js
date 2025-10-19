/**
 * ClinicalQualityReports.test.js
 * Comprehensive test suite for clinical quality measures and outcome tracking
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import ClinicalQualityReports from '../reports/ClinicalQualityReports';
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

describe('ClinicalQualityReports', () => {
  const mockQualityData = {
    period: {
      start: '2024-01-01',
      end: '2024-03-31',
    },
    overallMetrics: {
      patientSatisfaction: 4.6,
      clinicalOutcomes: 0.92,
      preventiveCareRate: 0.78,
      chronicDiseaseManagement: 0.85,
      patientSafetyScore: 0.96,
    },
    preventiveCare: {
      mammograms: {
        eligible: 120,
        completed: 96,
        rate: 0.80,
        target: 0.75,
        status: 'meeting-target',
      },
      colonoscopies: {
        eligible: 85,
        completed: 68,
        rate: 0.80,
        target: 0.75,
        status: 'meeting-target',
      },
      vaccinations: {
        influenza: {
          eligible: 450,
          completed: 405,
          rate: 0.90,
          target: 0.80,
          status: 'exceeding-target',
        },
        pneumonia: {
          eligible: 180,
          completed: 144,
          rate: 0.80,
          target: 0.75,
          status: 'meeting-target',
        },
        covid19: {
          eligible: 500,
          completed: 475,
          rate: 0.95,
          target: 0.80,
          status: 'exceeding-target',
        },
      },
      cancerScreenings: {
        total: 285,
        completed: 228,
        rate: 0.80,
        target: 0.75,
        status: 'meeting-target',
      },
    },
    chronicDiseaseManagement: {
      diabetes: {
        patients: 145,
        hba1cControl: {
          controlled: 118,
          rate: 0.81,
          target: 0.75,
          status: 'meeting-target',
        },
        bloodPressureControl: {
          controlled: 125,
          rate: 0.86,
          target: 0.80,
          status: 'meeting-target',
        },
        eyeExams: {
          completed: 102,
          rate: 0.70,
          target: 0.75,
          status: 'below-target',
        },
      },
      hypertension: {
        patients: 280,
        bloodPressureControl: {
          controlled: 238,
          rate: 0.85,
          target: 0.80,
          status: 'meeting-target',
        },
        medicationAdherence: {
          adherent: 252,
          rate: 0.90,
          target: 0.85,
          status: 'meeting-target',
        },
      },
      asthma: {
        patients: 95,
        controlAssessment: {
          wellControlled: 76,
          rate: 0.80,
          target: 0.75,
          status: 'meeting-target',
        },
        actionPlan: {
          documented: 85,
          rate: 0.89,
          target: 0.80,
          status: 'meeting-target',
        },
      },
    },
    patientSafety: {
      adverseEvents: {
        total: 3,
        ratePer1000: 0.8,
        target: 2.0,
        status: 'meeting-target',
        byType: {
          medicationError: 1,
          fall: 1,
          infection: 1,
        },
      },
      hospitalReadmissions: {
        total: 12,
        rate: 0.032,
        target: 0.05,
        status: 'meeting-target',
        byDiagnosis: {
          heartFailure: 4,
          pneumonia: 3,
          copd: 2,
          diabetes: 3,
        },
      },
      infectionRates: {
        totalInfections: 2,
        ratePer1000PatientDays: 0.5,
        target: 1.0,
        status: 'meeting-target',
        byType: {
          uti: 1,
          pneumonia: 1,
        },
      },
    },
    careCoordination: {
      careTransitions: {
        total: 45,
        withSummary: 42,
        rate: 0.93,
        target: 0.85,
        status: 'meeting-target',
      },
      medicationReconciliation: {
        total: 180,
        completed: 171,
        rate: 0.95,
        target: 0.90,
        status: 'meeting-target',
      },
      followUpAfterDischarge: {
        total: 45,
        completed: 40,
        rate: 0.89,
        target: 0.85,
        status: 'meeting-target',
      },
    },
    providerPerformance: [
      {
        providerId: 'prov-1',
        name: 'Dr. Sarah Johnson',
        metrics: {
          preventiveCareRate: 0.82,
          diabetesHbA1cControl: 0.84,
          patientSatisfaction: 4.7,
          adverseEvents: 0,
        },
      },
      {
        providerId: 'prov-2',
        name: 'Dr. Michael Chen',
        metrics: {
          preventiveCareRate: 0.75,
          diabetesHbA1cControl: 0.79,
          patientSatisfaction: 4.5,
          adverseEvents: 1,
        },
      },
      {
        providerId: 'prov-3',
        name: 'Dr. Emily Rodriguez',
        metrics: {
          preventiveCareRate: 0.88,
          diabetesHbA1cControl: 0.89,
          patientSatisfaction: 4.8,
          adverseEvents: 0,
        },
      },
    ],
    trends: {
      preventiveCare: [0.72, 0.75, 0.78],
      diabetesControl: [0.79, 0.82, 0.85],
      patientSafety: [0.94, 0.95, 0.96],
      patientSatisfaction: [4.4, 4.5, 4.6],
    },
  };

  const mockBenchmarks = {
    source: 'HEDIS',
    year: 2024,
    metrics: {
      mammogramRate: {
        nationalAverage: 0.72,
        topQuartile: 0.85,
        regionalAverage: 0.75,
      },
      diabetesHbA1cControl: {
        nationalAverage: 0.78,
        topQuartile: 0.88,
        regionalAverage: 0.80,
      },
      hypertensionControl: {
        nationalAverage: 0.82,
        topQuartile: 0.90,
        regionalAverage: 0.84,
      },
      patientSatisfaction: {
        nationalAverage: 4.3,
        topQuartile: 4.7,
        regionalAverage: 4.4,
      },
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.reports = {
      generateQualityReport: jest.fn(),
      getQualityData: jest.fn().mockResolvedValue(mockQualityData),
      getBenchmarks: jest.fn().mockResolvedValue(mockBenchmarks),
      exportReport: jest.fn(),
      getReportHistory: jest.fn(),
    };
    CoreLibrary.quality = {
      getPreventiveCareData: jest.fn(),
      getChronicDiseaseData: jest.fn(),
      getPatientSafetyData: jest.fn(),
      getProviderPerformance: jest.fn(),
      calculateQualityScores: jest.fn(),
    };
  });

  describe('Initial Render and Report Selection', () => {
    it('renders clinical quality reports interface', () => {
      render(<ClinicalQualityReports />);

      expect(screen.getByText('Clinical Quality Reports')).toBeTruthy();
      expect(screen.getByText('Preventive Care')).toBeTruthy();
      expect(screen.getByText('Chronic Disease Management')).toBeTruthy();
      expect(screen.getByText('Patient Safety')).toBeTruthy();
      expect(screen.getByText('Care Coordination')).toBeTruthy();
    });

    it('displays quality overview dashboard', () => {
      render(<ClinicalQualityReports />);

      expect(screen.getByText('Quality Overview')).toBeTruthy();
      expect(screen.getByText('Q1 2024')).toBeTruthy();
      expect(screen.getByText('Patient Satisfaction: 4.6/5')).toBeTruthy();
      expect(screen.getByText('Clinical Outcomes: 92%')).toBeTruthy();
    });
  });

  describe('Preventive Care Reports', () => {
    it('generates preventive care report', async () => {
      CoreLibrary.reports.generateQualityReport.mockResolvedValue({
        id: 'report-1',
        type: 'preventive-care',
        format: 'pdf',
        filePath: 'file:///test/preventive-care-report.pdf',
        generatedAt: '2024-03-15T10:00:00Z',
      });

      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Preventive Care'));
      });

      await waitFor(() => {
        expect(CoreLibrary.reports.generateQualityReport).toHaveBeenCalledWith(
          'preventive-care',
          expect.objectContaining({
            period: expect.any(Object),
          })
        );
        expect(screen.getByText('Report generated successfully')).toBeTruthy();
      });
    });

    it('displays cancer screening rates', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Preventive Care'));
        fireEvent.press(screen.getByText('Cancer Screenings'));
      });

      expect(screen.getByText('Mammograms: 96/120 (80%)')).toBeTruthy();
      expect(screen.getByText('Status: Meeting Target')).toBeTruthy();
      expect(screen.getByText('Colonoscopies: 68/85 (80%)')).toBeTruthy();
      expect(screen.getByText('Cancer Screenings: 228/285 (80%)')).toBeTruthy();
    });

    it('shows vaccination rates', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Preventive Care'));
        fireEvent.press(screen.getByText('Vaccinations'));
      });

      expect(screen.getByText('Influenza: 405/450 (90%)')).toBeTruthy();
      expect(screen.getByText('Status: Exceeding Target')).toBeTruthy();
      expect(screen.getByText('COVID-19: 475/500 (95%)')).toBeTruthy();
      expect(screen.getByText('Pneumonia: 144/180 (80%)')).toBeTruthy();
    });

    it('identifies gaps in preventive care', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Preventive Care'));
        fireEvent.press(screen.getByText('Care Gaps'));
      });

      expect(screen.getByText('Patients Needing Screenings')).toBeTruthy();
      expect(screen.getByText('24 patients need mammograms')).toBeTruthy();
      expect(screen.getByText('17 patients need colonoscopies')).toBeTruthy();
    });
  });

  describe('Chronic Disease Management Reports', () => {
    it('generates chronic disease report', async () => {
      CoreLibrary.reports.generateQualityReport.mockResolvedValue({
        id: 'report-2',
        type: 'chronic-disease',
        format: 'pdf',
        filePath: 'file:///test/chronic-disease-report.pdf',
        generatedAt: '2024-03-15T10:00:00Z',
      });

      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Chronic Disease Management'));
      });

      await waitFor(() => {
        expect(screen.getByText('Report generated successfully')).toBeTruthy();
      });
    });

    it('displays diabetes management metrics', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Chronic Disease Management'));
        fireEvent.press(screen.getByText('Diabetes'));
      });

      expect(screen.getByText('HbA1c Control: 118/145 (81%)')).toBeTruthy();
      expect(screen.getByText('Status: Meeting Target')).toBeTruthy();
      expect(screen.getByText('Blood Pressure Control: 125/145 (86%)')).toBeTruthy();
      expect(screen.getByText('Eye Exams: 102/145 (70%)')).toBeTruthy();
      expect(screen.getByText('Status: Below Target')).toBeTruthy();
    });

    it('shows hypertension control rates', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Chronic Disease Management'));
        fireEvent.press(screen.getByText('Hypertension'));
      });

      expect(screen.getByText('Blood Pressure Control: 238/280 (85%)')).toBeTruthy();
      expect(screen.getByText('Medication Adherence: 252/280 (90%)')).toBeTruthy();
      expect(screen.getByText('Status: Meeting Target')).toBeTruthy();
    });

    it('analyzes asthma management', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Chronic Disease Management'));
        fireEvent.press(screen.getByText('Asthma'));
      });

      expect(screen.getByText('Well Controlled: 76/95 (80%)')).toBeTruthy();
      expect(screen.getByText('Action Plan Documented: 85/95 (89%)')).toBeTruthy();
    });

    it('identifies care improvement opportunities', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Chronic Disease Management'));
        fireEvent.press(screen.getByText('Improvement Opportunities'));
      });

      expect(screen.getByText('Diabetes eye exams below target')).toBeTruthy();
      expect(screen.getByText('43 patients need eye exams')).toBeTruthy();
    });
  });

  describe('Patient Safety Reports', () => {
    it('generates patient safety report', async () => {
      CoreLibrary.reports.generateQualityReport.mockResolvedValue({
        id: 'report-3',
        type: 'patient-safety',
        format: 'pdf',
        filePath: 'file:///test/safety-report.pdf',
        generatedAt: '2024-03-15T10:00:00Z',
      });

      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Patient Safety'));
      });

      await waitFor(() => {
        expect(screen.getByText('Report generated successfully')).toBeTruthy();
      });
    });

    it('displays adverse event rates', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Patient Safety'));
        fireEvent.press(screen.getByText('Adverse Events'));
      });

      expect(screen.getByText('Total Adverse Events: 3')).toBeTruthy();
      expect(screen.getByText('Rate: 0.8 per 1,000 patients')).toBeTruthy();
      expect(screen.getByText('Status: Meeting Target')).toBeTruthy();
      expect(screen.getByText('Medication Error: 1')).toBeTruthy();
      expect(screen.getByText('Fall: 1')).toBeTruthy();
      expect(screen.getByText('Infection: 1')).toBeTruthy();
    });

    it('shows hospital readmission rates', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Patient Safety'));
        fireEvent.press(screen.getByText('Readmissions'));
      });

      expect(screen.getByText('Total Readmissions: 12')).toBeTruthy();
      expect(screen.getByText('Rate: 3.2%')).toBeTruthy();
      expect(screen.getByText('Heart Failure: 4')).toBeTruthy();
      expect(screen.getByText('Pneumonia: 3')).toBeTruthy();
    });

    it('analyzes infection rates', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Patient Safety'));
        fireEvent.press(screen.getByText('Infections'));
      });

      expect(screen.getByText('Total Infections: 2')).toBeTruthy();
      expect(screen.getByText('Rate: 0.5 per 1,000 patient days')).toBeTruthy();
      expect(screen.getByText('UTI: 1')).toBeTruthy();
      expect(screen.getByText('Pneumonia: 1')).toBeTruthy();
    });
  });

  describe('Care Coordination Reports', () => {
    it('generates care coordination report', async () => {
      CoreLibrary.reports.generateQualityReport.mockResolvedValue({
        id: 'report-4',
        type: 'care-coordination',
        format: 'pdf',
        filePath: 'file:///test/coordination-report.pdf',
        generatedAt: '2024-03-15T10:00:00Z',
      });

      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Care Coordination'));
      });

      await waitFor(() => {
        expect(screen.getByText('Report generated successfully')).toBeTruthy();
      });
    });

    it('displays care transition metrics', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Care Coordination'));
        fireEvent.press(screen.getByText('Care Transitions'));
      });

      expect(screen.getByText('Transitions with Summary: 42/45 (93%)')).toBeTruthy();
      expect(screen.getByText('Status: Meeting Target')).toBeTruthy();
    });

    it('shows medication reconciliation rates', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Care Coordination'));
        fireEvent.press(screen.getByText('Medication Reconciliation'));
      });

      expect(screen.getByText('Completed: 171/180 (95%)')).toBeTruthy();
      expect(screen.getByText('Status: Meeting Target')).toBeTruthy();
    });

    it('analyzes follow-up care', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Care Coordination'));
        fireEvent.press(screen.getByText('Follow-up Care'));
      });

      expect(screen.getByText('Completed: 40/45 (89%)')).toBeTruthy();
      expect(screen.getByText('Status: Meeting Target')).toBeTruthy();
    });
  });

  describe('Provider Performance Analysis', () => {
    it('displays provider quality rankings', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Provider Performance'));
      });

      expect(screen.getByText('Dr. Emily Rodriguez')).toBeTruthy();
      expect(screen.getByText('Preventive Care Rate: 88%')).toBeTruthy();
      expect(screen.getByText('Patient Satisfaction: 4.8/5')).toBeTruthy();
      expect(screen.getByText('Dr. Sarah Johnson')).toBeTruthy();
      expect(screen.getByText('Preventive Care Rate: 82%')).toBeTruthy();
    });

    it('shows individual provider details', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Provider Performance'));
        fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
      });

      expect(screen.getByText('Provider Quality Profile')).toBeTruthy();
      expect(screen.getByText('Diabetes HbA1c Control: 84%')).toBeTruthy();
      expect(screen.getByText('Adverse Events: 0')).toBeTruthy();
    });

    it('compares providers against benchmarks', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Provider Performance'));
        fireEvent.press(screen.getByText('Benchmark Comparison'));
      });

      expect(screen.getByText('vs National Average')).toBeTruthy();
      expect(screen.getByText('Above average performance')).toBeTruthy();
    });
  });

  describe('Benchmarking and Quality Improvement', () => {
    it('displays quality benchmarks', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Benchmarks'));
      });

      expect(screen.getByText('HEDIS 2024 Benchmarks')).toBeTruthy();
      expect(screen.getByText('Mammogram Rate')).toBeTruthy();
      expect(screen.getByText('National Average: 72%')).toBeTruthy();
      expect(screen.getByText('Top Quartile: 85%')).toBeTruthy();
    });

    it('shows performance vs benchmarks', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Benchmarks'));
        fireEvent.press(screen.getByText('Performance vs Benchmarks'));
      });

      expect(screen.getByText('Above National Average')).toBeTruthy();
      expect(screen.getByText('Meeting Top Quartile Standards')).toBeTruthy();
    });

    it('identifies quality improvement opportunities', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Benchmarks'));
        fireEvent.press(screen.getByText('Improvement Opportunities'));
      });

      expect(screen.getByText('Diabetes eye exams')).toBeTruthy();
      expect(screen.getByText('Below target: 70% vs 75%')).toBeTruthy();
    });
  });

  describe('Quality Trends and Analytics', () => {
    it('displays quality trends over time', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Quality Trends'));
      });

      expect(screen.getByText('Preventive Care Trend')).toBeTruthy();
      expect(screen.getByText('72% → 75% → 78%')).toBeTruthy();
      expect(screen.getByText('Patient Satisfaction Trend')).toBeTruthy();
      expect(screen.getByText('4.4 → 4.5 → 4.6')).toBeTruthy();
    });

    it('analyzes seasonal variations', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Quality Trends'));
        fireEvent.press(screen.getByText('Seasonal Analysis'));
      });

      expect(screen.getByText('Flu Season Impact')).toBeTruthy();
      expect(screen.getByText('Higher infection rates in winter')).toBeTruthy();
    });

    it('predicts quality metrics', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Quality Trends'));
        fireEvent.press(screen.getByText('Forecast'));
      });

      expect(screen.getByText('Projected Performance')).toBeTruthy();
      expect(screen.getByText('Preventive care rate: 81%')).toBeTruthy();
    });
  });

  describe('Report Customization and Filtering', () => {
    it('customizes report date range', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Preventive Care'));
        fireEvent.press(screen.getByText('Customize Date Range'));
      });

      const startDateInput = screen.getByPlaceholderText('Start Date');
      const endDateInput = screen.getByPlaceholderText('End Date');

      fireEvent.changeText(startDateInput, '2024-02-01');
      fireEvent.changeText(endDateInput, '2024-02-28');

      fireEvent.press(screen.getByText('Generate Report'));

      expect(CoreLibrary.reports.generateQualityReport).toHaveBeenCalledWith(
        'preventive-care',
        expect.objectContaining({
          period: {
            start: '2024-02-01',
            end: '2024-02-28',
          },
        })
      );
    });

    it('filters by provider or department', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Chronic Disease Management'));
        fireEvent.press(screen.getByText('Filter by Provider'));
      });

      fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
      fireEvent.press(screen.getByText('Dr. Michael Chen'));

      fireEvent.press(screen.getByText('Apply Filters'));

      expect(CoreLibrary.reports.generateQualityReport).toHaveBeenCalledWith(
        'chronic-disease',
        expect.objectContaining({
          filters: {
            providers: ['prov-1', 'prov-2'],
          },
        })
      );
    });

    it('includes/excludes specific quality measures', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Patient Safety'));
        fireEvent.press(screen.getByText('Customize Measures'));
      });

      // Deselect some measures
      fireEvent.press(screen.getByText('Infection Rates'));
      fireEvent.press(screen.getByText('Readmissions'));

      fireEvent.press(screen.getByText('Generate Report'));

      expect(CoreLibrary.reports.generateQualityReport).toHaveBeenCalledWith(
        'patient-safety',
        expect.objectContaining({
          includeMetrics: ['adverseEvents'],
        })
      );
    });
  });

  describe('Report Export and Sharing', () => {
    it('exports quality report as PDF', async () => {
      render(<ClinicalReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Preventive Care'));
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

    it('exports quality data as CSV', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Provider Performance'));
        fireEvent.press(screen.getByText('Export as CSV'));
      });

      expect(CoreLibrary.reports.exportReport).toHaveBeenCalledWith(
        expect.any(String),
        'csv',
        expect.any(Object)
      );
    });

    it('shares report with quality committee', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Patient Safety'));
        fireEvent.press(screen.getByText('Share with Quality Committee'));
      });

      const emailInput = screen.getByPlaceholderText('Committee email');
      fireEvent.changeText(emailInput, 'quality@clinic.com');

      fireEvent.press(screen.getByText('Send Report'));

      expect(screen.getByText('Report sent to quality committee')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles report generation failures', async () => {
      CoreLibrary.reports.generateQualityReport.mockRejectedValue(
        new Error('Failed to generate quality report')
      );

      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Preventive Care'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to generate quality report')).toBeTruthy();
      });
    });

    it('handles missing quality data', async () => {
      CoreLibrary.reports.getQualityData.mockRejectedValue(
        new Error('Quality data not available')
      );

      render(<ClinicalQualityReports />);

      await waitFor(() => {
        expect(screen.getByText('Quality data not available')).toBeTruthy();
      });
    });

    it('handles benchmark data unavailability', async () => {
      CoreLibrary.reports.getBenchmarks.mockRejectedValue(
        new Error('Benchmark data not found')
      );

      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Benchmarks'));
      });

      await waitFor(() => {
        expect(screen.getByText('Benchmark data not found')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs quality report generation activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Preventive Care'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'quality_report_generated',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        details: expect.objectContaining({
          reportType: 'preventive-care',
        }),
      });
    });

    it('requires authorization for quality data access', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Patient Safety'));
      });

      expect(CoreLibrary.auth.requireReauth).toHaveBeenCalledWith('quality_data_access');
    });

    it('anonymizes patient data in aggregate reports', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Provider Performance'));
        fireEvent.press(screen.getByText('Aggregate View'));
      });

      expect(CoreLibrary.reports.generateQualityReport).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          anonymizeData: true,
        })
      );
    });
  });

  describe('Accessibility', () => {
    it('provides accessible quality report navigation', async () => {
      render(<ClinicalQualityReports />);

      const preventiveButton = screen.getByText('Preventive Care');
      expect(preventiveButton.props.accessible).toBe(true);
      expect(preventiveButton.props.accessibilityLabel).toBe(
        'Generate preventive care quality report'
      );
    });

    it('supports keyboard navigation for report forms', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Preventive Care'));
        fireEvent.press(screen.getByText('Customize Date Range'));
      });

      const startDateInput = screen.getByPlaceholderText('Start Date');
      startDateInput.focus();

      expect(startDateInput).toHaveFocus();
    });

    it('announces quality metric calculations', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Chronic Disease Management'));
        fireEvent.press(screen.getByText('Calculate Rates'));
      });

      expect(screen.getByText('Diabetes control rate: 81%')).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('caches quality data', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Preventive Care'));
      });

      expect(CoreLibrary.reports.getQualityData).toHaveBeenCalledTimes(1);

      // Switch to chronic disease
      fireEvent.press(screen.getByText('Chronic Disease Management'));

      // Should use cached data
      expect(CoreLibrary.reports.getQualityData).toHaveBeenCalledTimes(1);
    });

    it('lazy loads detailed quality breakdowns', async () => {
      const detailedData = {
        ...mockQualityData,
        preventiveCare: {
          ...mockQualityData.preventiveCare,
          patientList: Array(450).fill().map((_, i) => ({
            id: `pat-${i}`,
            name: `Patient ${i}`,
            lastScreening: '2024-01-15',
            nextDue: '2025-01-15',
            status: i % 2 === 0 ? 'completed' : 'due',
          })),
        },
      };

      CoreLibrary.reports.getQualityData.mockResolvedValue(detailedData);

      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Preventive Care'));
      });

      // Load summary first
      expect(screen.getByText('Influenza: 405/450 (90%)')).toBeTruthy();

      // Load detailed patient list on demand
      fireEvent.press(screen.getByText('Load Patient Details'));

      expect(CoreLibrary.reports.getQualityData).toHaveBeenCalledWith(
        expect.objectContaining({
          includePatientDetails: true,
        })
      );
    });

    it('debounces quality metric calculations', async () => {
      render(<ClinicalQualityReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Chronic Disease Management'));
        fireEvent.press(screen.getByText('Calculate Rates'));
        fireEvent.press(screen.getByText('Calculate Rates'));
        fireEvent.press(screen.getByText('Calculate Rates'));
      });

      // Should only calculate once despite multiple clicks
      expect(CoreLibrary.quality.calculateQualityScores).toHaveBeenCalledTimes(1);
    });
  });
});