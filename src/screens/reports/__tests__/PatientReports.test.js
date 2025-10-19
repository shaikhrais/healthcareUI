/**
 * PatientReports.test.js
 * Comprehensive test suite for patient data reports and clinical summaries
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import PatientReports from '../reports/PatientReports';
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
  getInfoAsync: jest.fn(),
}));

// Mock expo-print for PDF generation
jest.mock('expo-print', () => ({
  printToFileAsync: jest.fn(),
  printAsync: jest.fn(),
}));

describe('PatientReports', () => {
  const mockPatient = {
    id: 'pat-1',
    name: 'John Doe',
    dateOfBirth: '1985-03-15',
    gender: 'male',
    contactInfo: {
      phone: '555-123-4567',
      email: 'john.doe@email.com',
      address: '123 Main St, Anytown, USA',
    },
    emergencyContact: {
      name: 'Jane Doe',
      relationship: 'spouse',
      phone: '555-987-6543',
    },
    insurance: {
      primary: {
        provider: 'Blue Cross Blue Shield',
        policyNumber: 'BCBS123456',
      },
    },
  };

  const mockClinicalData = {
    patientId: 'pat-1',
    encounters: [
      {
        id: 'enc-1',
        date: '2024-03-15',
        provider: 'Dr. Sarah Johnson',
        type: 'office-visit',
        chiefComplaint: 'Annual physical examination',
        vitalSigns: {
          bloodPressure: '120/80',
          heartRate: 72,
          temperature: 98.6,
          weight: 180,
          height: 70,
          bmi: 25.8,
        },
        assessment: 'Patient in good health',
        plan: 'Continue current medications',
        medications: [
          {
            name: 'Lisinopril',
            dosage: '10mg',
            frequency: 'daily',
            startDate: '2023-01-15',
          },
        ],
        diagnoses: [
          {
            code: 'Z00.00',
            description: 'Encounter for general adult medical examination',
          },
        ],
      },
      {
        id: 'enc-2',
        date: '2024-02-15',
        provider: 'Dr. Sarah Johnson',
        type: 'follow-up',
        chiefComplaint: 'Hypertension follow-up',
        vitalSigns: {
          bloodPressure: '125/85',
          heartRate: 75,
          temperature: 98.4,
          weight: 178,
          height: 70,
          bmi: 25.5,
        },
        assessment: 'Blood pressure well controlled',
        plan: 'Continue current regimen',
        medications: [
          {
            name: 'Lisinopril',
            dosage: '10mg',
            frequency: 'daily',
            startDate: '2023-01-15',
          },
        ],
        diagnoses: [
          {
            code: 'I10',
            description: 'Essential hypertension',
          },
        ],
      },
    ],
    labResults: [
      {
        id: 'lab-1',
        date: '2024-03-15',
        testName: 'Comprehensive Metabolic Panel',
        results: [
          {
            name: 'Glucose',
            value: 95,
            unit: 'mg/dL',
            referenceRange: '70-100',
            status: 'normal',
          },
          {
            name: 'Creatinine',
            value: 0.9,
            unit: 'mg/dL',
            referenceRange: '0.7-1.2',
            status: 'normal',
          },
        ],
      },
      {
        id: 'lab-2',
        date: '2024-02-15',
        testName: 'Lipid Panel',
        results: [
          {
            name: 'Total Cholesterol',
            value: 185,
            unit: 'mg/dL',
            referenceRange: '<200',
            status: 'normal',
          },
          {
            name: 'HDL',
            value: 45,
            unit: 'mg/dL',
            referenceRange: '>40',
            status: 'normal',
          },
        ],
      },
    ],
    imaging: [
      {
        id: 'img-1',
        date: '2024-01-15',
        type: 'Chest X-ray',
        findings: 'No acute findings',
        impression: 'Normal chest radiograph',
      },
    ],
    allergies: [
      {
        allergen: 'Penicillin',
        reaction: 'Rash',
        severity: 'moderate',
        status: 'active',
      },
    ],
    immunizations: [
      {
        vaccine: 'Influenza',
        date: '2023-10-15',
        manufacturer: 'Sanofi',
        lotNumber: 'ABC123',
      },
      {
        vaccine: 'COVID-19',
        date: '2023-12-01',
        manufacturer: 'Pfizer',
        lotNumber: 'DEF456',
      },
    ],
  };

  const mockReportTemplates = [
    {
      id: 'template-1',
      name: 'Comprehensive Health Summary',
      type: 'clinical-summary',
      sections: ['demographics', 'encounters', 'medications', 'allergies', 'immunizations'],
      format: 'pdf',
    },
    {
      id: 'template-2',
      name: 'Medication List',
      type: 'medication-report',
      sections: ['medications'],
      format: 'pdf',
    },
    {
      id: 'template-3',
      name: 'Lab Results Summary',
      type: 'lab-report',
      sections: ['lab-results'],
      format: 'pdf',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.reports = {
      generatePatientReport: jest.fn(),
      getReportTemplates: jest.fn().mockResolvedValue(mockReportTemplates),
      customizeReport: jest.fn(),
      exportReport: jest.fn(),
      getPatientData: jest.fn().mockResolvedValue(mockClinicalData),
      getReportHistory: jest.fn(),
    };
    CoreLibrary.patients = {
      getPatient: jest.fn().mockResolvedValue(mockPatient),
      searchPatients: jest.fn(),
    };
  });

  describe('Initial Render and Patient Selection', () => {
    it('renders patient reports interface', () => {
      render(<PatientReports />);

      expect(screen.getByText('Patient Reports')).toBeTruthy();
      expect(screen.getByText('Select Patient')).toBeTruthy();
      expect(screen.getByText('Generate Report')).toBeTruthy();
      expect(screen.getByText('Report Templates')).toBeTruthy();
    });

    it('loads patient information', async () => {
      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
      });

      expect(CoreLibrary.patients.getPatient).toHaveBeenCalledWith('pat-1');
      expect(screen.getByText('John Doe')).toBeTruthy();
      expect(screen.getByText('DOB: March 15, 1985')).toBeTruthy();
      expect(screen.getByText('Male')).toBeTruthy();
    });

    it('displays patient demographics', async () => {
      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
      });

      expect(screen.getByText('555-123-4567')).toBeTruthy();
      expect(screen.getByText('john.doe@email.com')).toBeTruthy();
      expect(screen.getByText('123 Main St, Anytown, USA')).toBeTruthy();
    });
  });

  describe('Report Generation', () => {
    it('generates comprehensive health summary', async () => {
      CoreLibrary.reports.generatePatientReport.mockResolvedValue({
        id: 'report-1',
        type: 'clinical-summary',
        format: 'pdf',
        filePath: 'file:///test/health-summary.pdf',
        generatedAt: '2024-03-15T10:00:00Z',
      });

      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Generate Report'));
        fireEvent.press(screen.getByText('Comprehensive Health Summary'));
      });

      await waitFor(() => {
        expect(CoreLibrary.reports.generatePatientReport).toHaveBeenCalledWith(
          'pat-1',
          'template-1',
          expect.objectContaining({
            dateRange: expect.any(Object),
            includePHI: true,
          })
        );
        expect(screen.getByText('Report generated successfully')).toBeTruthy();
      });
    });

    it('generates medication list report', async () => {
      CoreLibrary.reports.generatePatientReport.mockResolvedValue({
        id: 'report-2',
        type: 'medication-report',
        format: 'pdf',
        filePath: 'file:///test/medications.pdf',
        generatedAt: '2024-03-15T10:00:00Z',
      });

      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Generate Report'));
        fireEvent.press(screen.getByText('Medication List'));
      });

      await waitFor(() => {
        expect(screen.getByText('Current Medications')).toBeTruthy();
        expect(screen.getByText('Lisinopril 10mg daily')).toBeTruthy();
      });
    });

    it('generates lab results summary', async () => {
      CoreLibrary.reports.generatePatientReport.mockResolvedValue({
        id: 'report-3',
        type: 'lab-report',
        format: 'pdf',
        filePath: 'file:///test/lab-results.pdf',
        generatedAt: '2024-03-15T10:00:00Z',
      });

      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Generate Report'));
        fireEvent.press(screen.getByText('Lab Results Summary'));
      });

      await waitFor(() => {
        expect(screen.getByText('Glucose: 95 mg/dL (Normal)')).toBeTruthy();
        expect(screen.getByText('Creatinine: 0.9 mg/dL (Normal)')).toBeTruthy();
      });
    });

    it('customizes report date range', async () => {
      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Generate Report'));
        fireEvent.press(screen.getByText('Comprehensive Health Summary'));
        fireEvent.press(screen.getByText('Customize Date Range'));
      });

      const startDateInput = screen.getByPlaceholderText('Start Date');
      const endDateInput = screen.getByPlaceholderText('End Date');

      fireEvent.changeText(startDateInput, '2024-01-01');
      fireEvent.changeText(endDateInput, '2024-03-15');

      fireEvent.press(screen.getByText('Apply Range'));

      expect(CoreLibrary.reports.generatePatientReport).toHaveBeenCalledWith(
        'pat-1',
        'template-1',
        expect.objectContaining({
          dateRange: {
            start: '2024-01-01',
            end: '2024-03-15',
          },
        })
      );
    });

    it('includes/excludes PHI based on recipient', async () => {
      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Generate Report'));
        fireEvent.press(screen.getByText('Comprehensive Health Summary'));
      });

      // For patient copy - include PHI
      fireEvent.press(screen.getByText('Patient Copy'));

      expect(CoreLibrary.reports.generatePatientReport).toHaveBeenCalledWith(
        'pat-1',
        'template-1',
        expect.objectContaining({
          includePHI: true,
        })
      );

      // For insurance - exclude sensitive PHI
      fireEvent.press(screen.getByText('Insurance Copy'));

      expect(CoreLibrary.reports.generatePatientReport).toHaveBeenCalledWith(
        'pat-1',
        'template-1',
        expect.objectContaining({
          includePHI: false,
        })
      );
    });
  });

  describe('Report Templates and Customization', () => {
    it('displays available report templates', async () => {
      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Report Templates'));
      });

      expect(screen.getByText('Comprehensive Health Summary')).toBeTruthy();
      expect(screen.getByText('Medication List')).toBeTruthy();
      expect(screen.getByText('Lab Results Summary')).toBeTruthy();
    });

    it('customizes report sections', async () => {
      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Report Templates'));
        fireEvent.press(screen.getByText('Comprehensive Health Summary'));
        fireEvent.press(screen.getByText('Customize'));
      });

      expect(screen.getByText('Select Sections')).toBeTruthy();

      // Deselect some sections
      fireEvent.press(screen.getByText('Immunizations'));
      fireEvent.press(screen.getByText('Imaging'));

      fireEvent.press(screen.getByText('Save Template'));

      expect(CoreLibrary.reports.customizeReport).toHaveBeenCalledWith(
        'template-1',
        expect.objectContaining({
          sections: ['demographics', 'encounters', 'medications', 'allergies'],
        })
      );
    });

    it('creates custom report template', async () => {
      CoreLibrary.reports.customizeReport.mockResolvedValue({
        id: 'template-custom',
        name: 'Custom Report',
        sections: ['demographics', 'medications'],
      });

      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Report Templates'));
        fireEvent.press(screen.getByText('Create Custom Template'));
      });

      const nameInput = screen.getByPlaceholderText('Template Name');
      fireEvent.changeText(nameInput, 'Cardiology Summary');

      fireEvent.press(screen.getByText('Demographics'));
      fireEvent.press(screen.getByText('Medications'));
      fireEvent.press(screen.getByText('Vital Signs'));

      fireEvent.press(screen.getByText('Create Template'));

      await waitFor(() => {
        expect(CoreLibrary.reports.customizeReport).toHaveBeenCalledWith(
          null,
          expect.objectContaining({
            name: 'Cardiology Summary',
            sections: ['demographics', 'medications', 'vital-signs'],
          })
        );
      });
    });
  });

  describe('Report Export and Sharing', () => {
    it('exports report as PDF', async () => {
      const { printToFileAsync } = require('expo-print');
      printToFileAsync.mockResolvedValue({
        uri: 'file:///test/report.pdf',
      });

      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Generate Report'));
        fireEvent.press(screen.getByText('Comprehensive Health Summary'));
      });

      await waitFor(() => {
        fireEvent.press(screen.getByText('Export as PDF'));
      });

      expect(printToFileAsync).toHaveBeenCalled();
      expect(screen.getByText('Report exported successfully')).toBeTruthy();
    });

    it('exports report as CSV for data analysis', async () => {
      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Generate Report'));
        fireEvent.press(screen.getByText('Lab Results Summary'));
        fireEvent.press(screen.getByText('Export as CSV'));
      });

      expect(CoreLibrary.reports.exportReport).toHaveBeenCalledWith(
        expect.any(String),
        'csv',
        expect.any(Object)
      );
    });

    it('shares report via email', async () => {
      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Generate Report'));
        fireEvent.press(screen.getByText('Medication List'));
        fireEvent.press(screen.getByText('Share via Email'));
      });

      const emailInput = screen.getByPlaceholderText('Recipient email');
      fireEvent.changeText(emailInput, 'doctor@clinic.com');

      fireEvent.press(screen.getByText('Send Email'));

      expect(screen.getByText('Report sent successfully')).toBeTruthy();
    });

    it('prints report directly', async () => {
      const { printAsync } = require('expo-print');
      printAsync.mockResolvedValue();

      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Generate Report'));
        fireEvent.press(screen.getByText('Comprehensive Health Summary'));
        fireEvent.press(screen.getByText('Print Report'));
      });

      expect(printAsync).toHaveBeenCalled();
    });
  });

  describe('Clinical Data Display', () => {
    it('displays recent encounters', async () => {
      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('View Clinical Data'));
      });

      expect(screen.getByText('March 15, 2024')).toBeTruthy();
      expect(screen.getByText('Annual physical examination')).toBeTruthy();
      expect(screen.getByText('Dr. Sarah Johnson')).toBeTruthy();
      expect(screen.getByText('BP: 120/80')).toBeTruthy();
    });

    it('shows lab results with reference ranges', async () => {
      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('View Lab Results'));
      });

      expect(screen.getByText('Comprehensive Metabolic Panel')).toBeTruthy();
      expect(screen.getByText('Glucose: 95 mg/dL (70-100)')).toBeTruthy();
      expect(screen.getByText('Creatinine: 0.9 mg/dL (0.7-1.2)')).toBeTruthy();
    });

    it('displays allergies and adverse reactions', async () => {
      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('View Allergies'));
      });

      expect(screen.getByText('Penicillin')).toBeTruthy();
      expect(screen.getByText('Rash')).toBeTruthy();
      expect(screen.getByText('Moderate')).toBeTruthy();
    });

    it('shows immunization history', async () => {
      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('View Immunizations'));
      });

      expect(screen.getByText('Influenza')).toBeTruthy();
      expect(screen.getByText('October 15, 2023')).toBeTruthy();
      expect(screen.getByText('COVID-19')).toBeTruthy();
      expect(screen.getByText('December 1, 2023')).toBeTruthy();
    });
  });

  describe('Report History and Management', () => {
    it('displays report generation history', async () => {
      CoreLibrary.reports.getReportHistory.mockResolvedValue([
        {
          id: 'report-1',
          type: 'clinical-summary',
          generatedAt: '2024-03-15T10:00:00Z',
          generatedBy: 'Dr. Sarah Johnson',
          filePath: 'file:///test/report-1.pdf',
        },
        {
          id: 'report-2',
          type: 'medication-report',
          generatedAt: '2024-03-10T14:30:00Z',
          generatedBy: 'Dr. Sarah Johnson',
          filePath: 'file:///test/report-2.pdf',
        },
      ]);

      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Report History'));
      });

      expect(screen.getByText('Clinical Summary')).toBeTruthy();
      expect(screen.getByText('Medication Report')).toBeTruthy();
      expect(screen.getByText('March 15, 2024')).toBeTruthy();
    });

    it('re-generates previous reports', async () => {
      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Report History'));
        fireEvent.press(screen.getByText('Clinical Summary'));
        fireEvent.press(screen.getByText('Re-generate'));
      });

      expect(CoreLibrary.reports.generatePatientReport).toHaveBeenCalled();
    });

    it('archives old reports', async () => {
      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Report History'));
        fireEvent.press(screen.getByText('Clinical Summary'));
        fireEvent.press(screen.getByText('Archive'));
      });

      expect(screen.getByText('Report archived')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles report generation failures', async () => {
      CoreLibrary.reports.generatePatientReport.mockRejectedValue(
        new Error('Failed to generate report')
      );

      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Generate Report'));
        fireEvent.press(screen.getByText('Comprehensive Health Summary'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to generate report')).toBeTruthy();
      });
    });

    it('handles missing patient data', async () => {
      CoreLibrary.reports.getPatientData.mockRejectedValue(
        new Error('Patient data not found')
      );

      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Generate Report'));
        fireEvent.press(screen.getByText('Comprehensive Health Summary'));
      });

      await waitFor(() => {
        expect(screen.getByText('Patient data not found')).toBeTruthy();
      });
    });

    it('handles export failures', async () => {
      const { printToFileAsync } = require('expo-print');
      printToFileAsync.mockRejectedValue(new Error('Print failed'));

      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Generate Report'));
        fireEvent.press(screen.getByText('Comprehensive Health Summary'));
        fireEvent.press(screen.getByText('Export as PDF'));
      });

      await waitFor(() => {
        expect(screen.getByText('Export failed')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs report generation activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Generate Report'));
        fireEvent.press(screen.getByText('Comprehensive Health Summary'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'report_generated',
        userId: expect.any(String),
        patientId: 'pat-1',
        timestamp: expect.any(Date),
        details: expect.objectContaining({
          reportType: 'clinical-summary',
          includePHI: true,
        }),
      });
    });

    it('requires authorization for PHI access', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('View Clinical Data'));
      });

      expect(CoreLibrary.auth.requireReauth).toHaveBeenCalledWith('phi_access');
    });

    it('masks sensitive data in non-PHI reports', async () => {
      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Generate Report'));
        fireEvent.press(screen.getByText('Insurance Copy'));
      });

      expect(CoreLibrary.reports.generatePatientReport).toHaveBeenCalledWith(
        'pat-1',
        expect.any(String),
        expect.objectContaining({
          includePHI: false,
        })
      );
    });
  });

  describe('Accessibility', () => {
    it('provides accessible report navigation', async () => {
      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
      });

      const reportButton = screen.getByText('Generate Report');
      expect(reportButton.props.accessible).toBe(true);
      expect(reportButton.props.accessibilityLabel).toBe(
        'Generate patient report for John Doe'
      );
    });

    it('supports keyboard navigation for report forms', async () => {
      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Report Templates'));
        fireEvent.press(screen.getByText('Create Custom Template'));
      });

      const nameInput = screen.getByPlaceholderText('Template Name');
      nameInput.focus();

      expect(nameInput).toHaveFocus();
    });

    it('announces report generation status', async () => {
      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Generate Report'));
        fireEvent.press(screen.getByText('Medication List'));
      });

      await waitFor(() => {
        expect(screen.getByText('Generating report...')).toBeTruthy();
      });
    });
  });

  describe('Performance', () => {
    it('lazy loads clinical data', async () => {
      const largeClinicalData = {
        ...mockClinicalData,
        encounters: Array(100).fill().map((_, i) => ({
          id: `enc-${i}`,
          date: '2024-03-15',
          provider: 'Dr. Sarah Johnson',
          type: 'office-visit',
          chiefComplaint: `Visit ${i}`,
          vitalSigns: mockClinicalData.encounters[0].vitalSigns,
          assessment: 'Routine checkup',
          plan: 'Continue care',
          medications: [],
          diagnoses: [],
        })),
      };

      CoreLibrary.reports.getPatientData.mockResolvedValue(largeClinicalData);

      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
      });

      // Should load basic info first
      expect(screen.getByText('John Doe')).toBeTruthy();

      // Load clinical data on demand
      fireEvent.press(screen.getByText('Load Clinical Data'));

      expect(CoreLibrary.reports.getPatientData).toHaveBeenCalledWith('pat-1', {
        includeDetails: true,
      });
    });

    it('caches report templates', async () => {
      render(<PatientReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Report Templates'));
      });

      expect(CoreLibrary.reports.getReportTemplates).toHaveBeenCalledTimes(1);

      // Switch views and come back
      fireEvent.press(screen.getByText('Generate Report'));
      fireEvent.press(screen.getByText('Report Templates'));

      // Should use cached templates
      expect(CoreLibrary.reports.getReportTemplates).toHaveBeenCalledTimes(1);
    });

    it('debounces search input', async () => {
      CoreLibrary.patients.searchPatients.mockResolvedValue([]);

      render(<PatientReports />);

      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText('Search patients...');
        fireEvent.changeText(searchInput, 'J');
        fireEvent.changeText(searchInput, 'Jo');
        fireEvent.changeText(searchInput, 'Joh');
        fireEvent.changeText(searchInput, 'John');
      });

      // Should only trigger search once after debounce
      await waitFor(() => {
        expect(CoreLibrary.patients.searchPatients).toHaveBeenCalledTimes(1);
      });
    });
  });
});