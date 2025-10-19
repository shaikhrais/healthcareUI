/**
 * AdministrativeReports.test.js
 * Comprehensive test suite for administrative and operational reporting
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import AdministrativeReports from '../reports/AdministrativeReports';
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

describe('AdministrativeReports', () => {
  const mockAdminData = {
    period: {
      start: '2024-01-01',
      end: '2024-03-31',
    },
    operationalMetrics: {
      totalPatients: 2450,
      totalVisits: 8920,
      averageDailyVisits: 98.5,
      noShowRate: 0.12,
      cancellationRate: 0.08,
      averageWaitTime: 18.5,
      averageVisitDuration: 22.3,
      patientSatisfaction: 4.4,
    },
    userActivity: {
      totalUsers: 1250,
      activeUsers: 1180,
      newRegistrations: 145,
      loginFrequency: {
        daily: 892,
        weekly: 1156,
        monthly: 1180,
      },
      featureUsage: {
        appointments: {
          booked: 3240,
          cancelled: 280,
          rescheduled: 156,
          completed: 2980,
        },
        records: {
          viewed: 5670,
          updated: 2340,
          created: 890,
        },
        messaging: {
          sent: 3450,
          received: 3120,
          read: 2890,
        },
        payments: {
          processed: 1890,
          failed: 23,
          refunded: 12,
        },
      },
      deviceTypes: {
        mobile: 0.75,
        tablet: 0.15,
        desktop: 0.10,
      },
    },
    systemPerformance: {
      uptime: 0.997,
      averageResponseTime: 245,
      errorRate: 0.002,
      throughput: {
        requestsPerMinute: 1250,
        dataTransfer: '2.3 GB/day',
      },
      resourceUtilization: {
        cpu: 0.68,
        memory: 0.72,
        storage: 0.45,
        network: 0.34,
      },
      apiCalls: {
        total: 456780,
        successful: 455890,
        failed: 890,
        averageLatency: 180,
      },
    },
    complianceMetrics: {
      hipaaAudits: {
        total: 12,
        passed: 12,
        failed: 0,
        findings: 0,
      },
      dataSecurity: {
        encryptionRate: 1.0,
        accessControls: 0.98,
        auditLogs: 1.0,
        breachIncidents: 0,
      },
      regulatoryCompliance: {
        meaningfulUse: 0.95,
        pqrsReporting: 0.92,
        valueBasedPayments: 0.88,
      },
    },
    financialMetrics: {
      totalRevenue: 1250000,
      averageRevenuePerVisit: 140.25,
      insuranceCollections: 0.92,
      patientPayments: 0.85,
      outstandingBalances: 45000,
      collectionRate: 0.89,
      denialRate: 0.03,
    },
    staffMetrics: {
      totalStaff: 45,
      activeStaff: 43,
      averageProductivity: 0.85,
      overtimeHours: 120,
      trainingHours: 340,
      satisfactionScore: 4.2,
      turnoverRate: 0.05,
    },
    departmentMetrics: [
      {
        department: 'Primary Care',
        patients: 1200,
        visits: 4200,
        revenue: 580000,
        satisfaction: 4.5,
        waitTime: 16.2,
        noShowRate: 0.10,
      },
      {
        department: 'Cardiology',
        patients: 450,
        visits: 1650,
        revenue: 320000,
        satisfaction: 4.6,
        waitTime: 22.1,
        noShowRate: 0.08,
      },
      {
        department: 'Orthopedics',
        patients: 380,
        visits: 1420,
        revenue: 280000,
        satisfaction: 4.3,
        waitTime: 25.8,
        noShowRate: 0.15,
      },
      {
        department: 'Emergency',
        patients: 420,
        visits: 1650,
        revenue: 65000,
        satisfaction: 3.8,
        waitTime: 45.2,
        noShowRate: 0.05,
      },
    ],
    trends: {
      patientVolume: [2100, 2250, 2450],
      revenue: [1100000, 1180000, 1250000],
      satisfaction: [4.2, 4.3, 4.4],
      waitTime: [22.1, 20.3, 18.5],
      noShowRate: [0.14, 0.13, 0.12],
    },
  };

  const mockAlerts = [
    {
      id: 'alert-1',
      type: 'warning',
      category: 'system-performance',
      title: 'High CPU Usage',
      message: 'CPU utilization exceeded 80% for 15 minutes',
      severity: 'medium',
      timestamp: '2024-03-15T14:30:00Z',
      acknowledged: false,
    },
    {
      id: 'alert-2',
      type: 'critical',
      category: 'compliance',
      title: 'HIPAA Audit Finding',
      message: 'Access log review incomplete for 3 days',
      severity: 'high',
      timestamp: '2024-03-14T09:15:00Z',
      acknowledged: true,
    },
    {
      id: 'alert-3',
      type: 'info',
      category: 'operational',
      title: 'High No-Show Rate',
      message: 'Primary Care no-show rate above 15%',
      severity: 'low',
      timestamp: '2024-03-13T11:45:00Z',
      acknowledged: false,
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.reports = {
      generateAdminReport: jest.fn(),
      getAdminData: jest.fn().mockResolvedValue(mockAdminData),
      getSystemAlerts: jest.fn().mockResolvedValue(mockAlerts),
      exportReport: jest.fn(),
      getReportHistory: jest.fn(),
    };
    CoreLibrary.admin = {
      getOperationalMetrics: jest.fn(),
      getUserActivity: jest.fn(),
      getSystemPerformance: jest.fn(),
      getComplianceMetrics: jest.fn(),
      getStaffMetrics: jest.fn(),
    };
  });

  describe('Initial Render and Dashboard Overview', () => {
    it('renders administrative reports interface', () => {
      render(<AdministrativeReports />);

      expect(screen.getByText('Administrative Reports')).toBeTruthy();
      expect(screen.getByText('Operational Metrics')).toBeTruthy();
      expect(screen.getByText('User Activity')).toBeTruthy();
      expect(screen.getByText('System Performance')).toBeTruthy();
      expect(screen.getByText('Compliance')).toBeTruthy();
    });

    it('displays administrative dashboard overview', () => {
      render(<AdministrativeReports />);

      expect(screen.getByText('Administrative Overview')).toBeTruthy();
      expect(screen.getByText('Q1 2024')).toBeTruthy();
      expect(screen.getByText('Total Patients: 2,450')).toBeTruthy();
      expect(screen.getByText('Total Visits: 8,920')).toBeTruthy();
      expect(screen.getByText('Patient Satisfaction: 4.4/5')).toBeTruthy();
    });
  });

  describe('Operational Metrics Reports', () => {
    it('generates operational metrics report', async () => {
      CoreLibrary.reports.generateAdminReport.mockResolvedValue({
        id: 'report-1',
        type: 'operational-metrics',
        format: 'pdf',
        filePath: 'file:///test/operational-report.pdf',
        generatedAt: '2024-03-15T10:00:00Z',
      });

      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Operational Metrics'));
      });

      await waitFor(() => {
        expect(CoreLibrary.reports.generateAdminReport).toHaveBeenCalledWith(
          'operational-metrics',
          expect.objectContaining({
            period: expect.any(Object),
          })
        );
        expect(screen.getByText('Report generated successfully')).toBeTruthy();
      });
    });

    it('displays patient volume and visit statistics', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Operational Metrics'));
        fireEvent.press(screen.getByText('Patient Volume'));
      });

      expect(screen.getByText('Average Daily Visits: 98.5')).toBeTruthy();
      expect(screen.getByText('No-Show Rate: 12%')).toBeTruthy();
      expect(screen.getByText('Cancellation Rate: 8%')).toBeTruthy();
    });

    it('shows wait time and visit duration analytics', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Operational Metrics'));
        fireEvent.press(screen.getByText('Wait Times'));
      });

      expect(screen.getByText('Average Wait Time: 18.5 min')).toBeTruthy();
      expect(screen.getByText('Average Visit Duration: 22.3 min')).toBeTruthy();
    });

    it('analyzes department performance', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Operational Metrics'));
        fireEvent.press(screen.getByText('Department Analysis'));
      });

      expect(screen.getByText('Primary Care')).toBeTruthy();
      expect(screen.getByText('Patients: 1,200')).toBeTruthy();
      expect(screen.getByText('Satisfaction: 4.5/5')).toBeTruthy();
      expect(screen.getByText('Emergency')).toBeTruthy();
      expect(screen.getByText('Wait Time: 45.2 min')).toBeTruthy();
    });
  });

  describe('User Activity Reports', () => {
    it('generates user activity report', async () => {
      CoreLibrary.reports.generateAdminReport.mockResolvedValue({
        id: 'report-2',
        type: 'user-activity',
        format: 'pdf',
        filePath: 'file:///test/user-activity-report.pdf',
        generatedAt: '2024-03-15T10:00:00Z',
      });

      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('User Activity'));
      });

      await waitFor(() => {
        expect(screen.getByText('Report generated successfully')).toBeTruthy();
      });
    });

    it('displays user engagement metrics', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('User Activity'));
        fireEvent.press(screen.getByText('User Engagement'));
      });

      expect(screen.getByText('Total Users: 1,250')).toBeTruthy();
      expect(screen.getByText('Active Users: 1,180')).toBeTruthy();
      expect(screen.getByText('New Registrations: 145')).toBeTruthy();
    });

    it('analyzes feature usage patterns', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('User Activity'));
        fireEvent.press(screen.getByText('Feature Usage'));
      });

      expect(screen.getByText('Appointments Booked: 3,240')).toBeTruthy();
      expect(screen.getByText('Records Viewed: 5,670')).toBeTruthy();
      expect(screen.getByText('Messages Sent: 3,450')).toBeTruthy();
      expect(screen.getByText('Payments Processed: 1,890')).toBeTruthy();
    });

    it('shows device type distribution', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('User Activity'));
        fireEvent.press(screen.getByText('Device Analytics'));
      });

      expect(screen.getByText('Mobile: 75%')).toBeTruthy();
      expect(screen.getByText('Tablet: 15%')).toBeTruthy();
      expect(screen.getByText('Desktop: 10%')).toBeTruthy();
    });

    it('identifies user adoption trends', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('User Activity'));
        fireEvent.press(screen.getByText('Adoption Trends'));
      });

      expect(screen.getByText('Daily Active Users: 892')).toBeTruthy();
      expect(screen.getByText('Weekly Active Users: 1,156')).toBeTruthy();
      expect(screen.getByText('Monthly Active Users: 1,180')).toBeTruthy();
    });
  });

  describe('System Performance Reports', () => {
    it('generates system performance report', async () => {
      CoreLibrary.reports.generateAdminReport.mockResolvedValue({
        id: 'report-3',
        type: 'system-performance',
        format: 'pdf',
        filePath: 'file:///test/performance-report.pdf',
        generatedAt: '2024-03-15T10:00:00Z',
      });

      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('System Performance'));
      });

      await waitFor(() => {
        expect(screen.getByText('Report generated successfully')).toBeTruthy();
      });
    });

    it('displays uptime and reliability metrics', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('System Performance'));
        fireEvent.press(screen.getByText('Uptime & Reliability'));
      });

      expect(screen.getByText('System Uptime: 99.7%')).toBeTruthy();
      expect(screen.getByText('Error Rate: 0.2%')).toBeTruthy();
      expect(screen.getByText('Average Response Time: 245 ms')).toBeTruthy();
    });

    it('analyzes resource utilization', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('System Performance'));
        fireEvent.press(screen.getByText('Resource Utilization'));
      });

      expect(screen.getByText('CPU Usage: 68%')).toBeTruthy();
      expect(screen.getByText('Memory Usage: 72%')).toBeTruthy();
      expect(screen.getByText('Storage Usage: 45%')).toBeTruthy();
      expect(screen.getByText('Network Usage: 34%')).toBeTruthy();
    });

    it('shows API performance metrics', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('System Performance'));
        fireEvent.press(screen.getByText('API Performance'));
      });

      expect(screen.getByText('Total API Calls: 456,780')).toBeTruthy();
      expect(screen.getByText('Success Rate: 99.8%')).toBeTruthy();
      expect(screen.getByText('Average Latency: 180 ms')).toBeTruthy();
    });

    it('monitors throughput and capacity', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('System Performance'));
        fireEvent.press(screen.getByText('Throughput'));
      });

      expect(screen.getByText('Requests per Minute: 1,250')).toBeTruthy();
      expect(screen.getByText('Data Transfer: 2.3 GB/day')).toBeTruthy();
    });
  });

  describe('Compliance Reports', () => {
    it('generates compliance report', async () => {
      CoreLibrary.reports.generateAdminReport.mockResolvedValue({
        id: 'report-4',
        type: 'compliance',
        format: 'pdf',
        filePath: 'file:///test/compliance-report.pdf',
        generatedAt: '2024-03-15T10:00:00Z',
      });

      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Compliance'));
      });

      await waitFor(() => {
        expect(screen.getByText('Report generated successfully')).toBeTruthy();
      });
    });

    it('displays HIPAA compliance metrics', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Compliance'));
        fireEvent.press(screen.getByText('HIPAA Compliance'));
      });

      expect(screen.getByText('HIPAA Audits Passed: 12/12')).toBeTruthy();
      expect(screen.getByText('Findings: 0')).toBeTruthy();
      expect(screen.getByText('Encryption Rate: 100%')).toBeTruthy();
      expect(screen.getByText('Audit Logs: 100%')).toBeTruthy();
    });

    it('shows data security metrics', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Compliance'));
        fireEvent.press(screen.getByText('Data Security'));
      });

      expect(screen.getByText('Access Controls: 98%')).toBeTruthy();
      expect(screen.getByText('Breach Incidents: 0')).toBeTruthy();
    });

    it('analyzes regulatory compliance', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Compliance'));
        fireEvent.press(screen.getByText('Regulatory Compliance'));
      });

      expect(screen.getByText('Meaningful Use: 95%')).toBeTruthy();
      expect(screen.getByText('PQRS Reporting: 92%')).toBeTruthy();
      expect(screen.getByText('Value-Based Payments: 88%')).toBeTruthy();
    });
  });

  describe('Financial Metrics Reports', () => {
    it('generates financial metrics report', async () => {
      CoreLibrary.reports.generateAdminReport.mockResolvedValue({
        id: 'report-5',
        type: 'financial-metrics',
        format: 'pdf',
        filePath: 'file:///test/financial-report.pdf',
        generatedAt: '2024-03-15T10:00:00Z',
      });

      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Financial Metrics'));
      });

      await waitFor(() => {
        expect(screen.getByText('Report generated successfully')).toBeTruthy();
      });
    });

    it('displays revenue and collection metrics', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Financial Metrics'));
        fireEvent.press(screen.getByText('Revenue Analysis'));
      });

      expect(screen.getByText('Total Revenue: $1,250,000')).toBeTruthy();
      expect(screen.getByText('Average Revenue per Visit: $140.25')).toBeTruthy();
      expect(screen.getByText('Collection Rate: 89%')).toBeTruthy();
    });

    it('analyzes payment processing', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Financial Metrics'));
        fireEvent.press(screen.getByText('Payment Processing'));
      });

      expect(screen.getByText('Insurance Collections: 92%')).toBeTruthy();
      expect(screen.getByText('Patient Payments: 85%')).toBeTruthy();
      expect(screen.getByText('Outstanding Balances: $45,000')).toBeTruthy();
    });

    it('shows denial and refund rates', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Financial Metrics'));
        fireEvent.press(screen.getByText('Denials & Refunds'));
      });

      expect(screen.getByText('Denial Rate: 3%')).toBeTruthy();
      expect(screen.getByText('Refund Rate: 0.6%')).toBeTruthy();
    });
  });

  describe('Staff Performance Reports', () => {
    it('generates staff performance report', async () => {
      CoreLibrary.reports.generateAdminReport.mockResolvedValue({
        id: 'report-6',
        type: 'staff-performance',
        format: 'pdf',
        filePath: 'file:///test/staff-report.pdf',
        generatedAt: '2024-03-15T10:00:00Z',
      });

      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Staff Performance'));
      });

      await waitFor(() => {
        expect(screen.getByText('Report generated successfully')).toBeTruthy();
      });
    });

    it('displays staff productivity metrics', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Staff Performance'));
        fireEvent.press(screen.getByText('Productivity'));
      });

      expect(screen.getByText('Total Staff: 45')).toBeTruthy();
      expect(screen.getByText('Active Staff: 43')).toBeTruthy();
      expect(screen.getByText('Average Productivity: 85%')).toBeTruthy();
    });

    it('analyzes overtime and training', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Staff Performance'));
        fireEvent.press(screen.getByText('Workforce Analytics'));
      });

      expect(screen.getByText('Overtime Hours: 120')).toBeTruthy();
      expect(screen.getByText('Training Hours: 340')).toBeTruthy();
      expect(screen.getByText('Turnover Rate: 5%')).toBeTruthy();
    });

    it('shows staff satisfaction scores', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Staff Performance'));
        fireEvent.press(screen.getByText('Satisfaction'));
      });

      expect(screen.getByText('Staff Satisfaction: 4.2/5')).toBeTruthy();
    });
  });

  describe('System Alerts and Monitoring', () => {
    it('displays active system alerts', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('System Alerts'));
      });

      expect(screen.getByText('High CPU Usage')).toBeTruthy();
      expect(screen.getByText('HIPAA Audit Finding')).toBeTruthy();
      expect(screen.getByText('High No-Show Rate')).toBeTruthy();
    });

    it('filters alerts by severity', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('System Alerts'));
        fireEvent.press(screen.getByText('Filter by Critical'));
      });

      expect(screen.getByText('HIPAA Audit Finding')).toBeTruthy();
      expect(screen.queryByText('High CPU Usage')).toBeNull();
      expect(screen.queryByText('High No-Show Rate')).toBeNull();
    });

    it('acknowledges system alerts', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('System Alerts'));
        fireEvent.press(screen.getByText('Acknowledge'));
      });

      expect(screen.getByText('Alert acknowledged')).toBeTruthy();
    });

    it('shows alert trends and patterns', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('System Alerts'));
        fireEvent.press(screen.getByText('Alert Trends'));
      });

      expect(screen.getByText('Most Common: System Performance')).toBeTruthy();
      expect(screen.getByText('Peak Alert Time: 2-4 PM')).toBeTruthy();
    });
  });

  describe('Trend Analysis and Forecasting', () => {
    it('displays operational trends', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Trends & Forecasting'));
        fireEvent.press(screen.getByText('Operational Trends'));
      });

      expect(screen.getByText('Patient Volume: 2,100 → 2,250 → 2,450')).toBeTruthy();
      expect(screen.getByText('Wait Time: 22.1 → 20.3 → 18.5 min')).toBeTruthy();
      expect(screen.getByText('No-Show Rate: 14% → 13% → 12%')).toBeTruthy();
    });

    it('analyzes financial trends', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Trends & Forecasting'));
        fireEvent.press(screen.getByText('Financial Trends'));
      });

      expect(screen.getByText('Revenue: $1,100,000 → $1,180,000 → $1,250,000')).toBeTruthy();
      expect(screen.getByText('Satisfaction: 4.2 → 4.3 → 4.4')).toBeTruthy();
    });

    it('forecasts future performance', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Trends & Forecasting'));
        fireEvent.press(screen.getByText('Forecasting'));
      });

      expect(screen.getByText('Projected Patient Volume: 2,650')).toBeTruthy();
      expect(screen.getByText('Projected Revenue: $1,320,000')).toBeTruthy();
    });
  });

  describe('Report Customization and Filtering', () => {
    it('customizes report date range', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Operational Metrics'));
        fireEvent.press(screen.getByText('Customize Date Range'));
      });

      const startDateInput = screen.getByPlaceholderText('Start Date');
      const endDateInput = screen.getByPlaceholderText('End Date');

      fireEvent.changeText(startDateInput, '2024-02-01');
      fireEvent.changeText(endDateInput, '2024-02-28');

      fireEvent.press(screen.getByText('Generate Report'));

      expect(CoreLibrary.reports.generateAdminReport).toHaveBeenCalledWith(
        'operational-metrics',
        expect.objectContaining({
          period: {
            start: '2024-02-01',
            end: '2024-02-28',
          },
        })
      );
    });

    it('filters by department or location', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('User Activity'));
        fireEvent.press(screen.getByText('Filter by Department'));
      });

      fireEvent.press(screen.getByText('Primary Care'));
      fireEvent.press(screen.getByText('Cardiology'));

      fireEvent.press(screen.getByText('Apply Filters'));

      expect(CoreLibrary.reports.generateAdminReport).toHaveBeenCalledWith(
        'user-activity',
        expect.objectContaining({
          filters: {
            departments: ['primary-care', 'cardiology'],
          },
        })
      );
    });

    it('includes/excludes specific metrics', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('System Performance'));
        fireEvent.press(screen.getByText('Customize Metrics'));
      });

      // Deselect some metrics
      fireEvent.press(screen.getByText('API Performance'));
      fireEvent.press(screen.getByText('Resource Utilization'));

      fireEvent.press(screen.getByText('Generate Report'));

      expect(CoreLibrary.reports.generateAdminReport).toHaveBeenCalledWith(
        'system-performance',
        expect.objectContaining({
          includeMetrics: ['uptime', 'throughput'],
        })
      );
    });
  });

  describe('Report Export and Sharing', () => {
    it('exports administrative report as PDF', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Operational Metrics'));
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

    it('exports administrative data as CSV', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('User Activity'));
        fireEvent.press(screen.getByText('Export as CSV'));
      });

      expect(CoreLibrary.reports.exportReport).toHaveBeenCalledWith(
        expect.any(String),
        'csv',
        expect.any(Object)
      );
    });

    it('shares report with administration', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Compliance'));
        fireEvent.press(screen.getByText('Share with Administration'));
      });

      const emailInput = screen.getByPlaceholderText('Admin email');
      fireEvent.changeText(emailInput, 'admin@clinic.com');

      fireEvent.press(screen.getByText('Send Report'));

      expect(screen.getByText('Report sent to administration')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles report generation failures', async () => {
      CoreLibrary.reports.generateAdminReport.mockRejectedValue(
        new Error('Failed to generate administrative report')
      );

      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Operational Metrics'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to generate administrative report')).toBeTruthy();
      });
    });

    it('handles missing administrative data', async () => {
      CoreLibrary.reports.getAdminData.mockRejectedValue(
        new Error('Administrative data not available')
      );

      render(<AdministrativeReports />);

      await waitFor(() => {
        expect(screen.getByText('Administrative data not available')).toBeTruthy();
      });
    });

    it('handles alert system failures', async () => {
      CoreLibrary.reports.getSystemAlerts.mockRejectedValue(
        new Error('Alert system unavailable')
      );

      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('System Alerts'));
      });

      await waitFor(() => {
        expect(screen.getByText('Alert system unavailable')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs administrative report generation activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Operational Metrics'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'admin_report_generated',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        details: expect.objectContaining({
          reportType: 'operational-metrics',
        }),
      });
    });

    it('requires authorization for administrative data access', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Compliance'));
      });

      expect(CoreLibrary.auth.requireReauth).toHaveBeenCalledWith('admin_data_access');
    });

    it('anonymizes sensitive administrative data', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('User Activity'));
        fireEvent.press(screen.getByText('Aggregate View'));
      });

      expect(CoreLibrary.reports.generateAdminReport).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          anonymizeData: true,
        })
      );
    });
  });

  describe('Accessibility', () => {
    it('provides accessible administrative report navigation', async () => {
      render(<AdministrativeReports />);

      const operationalButton = screen.getByText('Operational Metrics');
      expect(operationalButton.props.accessible).toBe(true);
      expect(operationalButton.props.accessibilityLabel).toBe(
        'Generate operational metrics administrative report'
      );
    });

    it('supports keyboard navigation for report forms', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('User Activity'));
        fireEvent.press(screen.getByText('Customize Date Range'));
      });

      const startDateInput = screen.getByPlaceholderText('Start Date');
      startDateInput.focus();

      expect(startDateInput).toHaveFocus();
    });

    it('announces administrative metric calculations', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('System Performance'));
        fireEvent.press(screen.getByText('Calculate Metrics'));
      });

      expect(screen.getByText('System uptime: 99.7%')).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('caches administrative data', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Operational Metrics'));
      });

      expect(CoreLibrary.reports.getAdminData).toHaveBeenCalledTimes(1);

      // Switch to user activity
      fireEvent.press(screen.getByText('User Activity'));

      // Should use cached data
      expect(CoreLibrary.reports.getAdminData).toHaveBeenCalledTimes(1);
    });

    it('lazy loads detailed administrative breakdowns', async () => {
      const detailedData = {
        ...mockAdminData,
        userActivity: {
          ...mockAdminData.userActivity,
          userList: Array(1250).fill().map((_, i) => ({
            id: `user-${i}`,
            name: `User ${i}`,
            lastLogin: '2024-03-15T10:00:00Z',
            loginCount: Math.floor(Math.random() * 50) + 1,
            featureUsage: {
              appointments: Math.floor(Math.random() * 20),
              records: Math.floor(Math.random() * 30),
              messaging: Math.floor(Math.random() * 25),
            },
          })),
        },
      };

      CoreLibrary.reports.getAdminData.mockResolvedValue(detailedData);

      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('User Activity'));
      });

      // Load summary first
      expect(screen.getByText('Total Users: 1,250')).toBeTruthy();

      // Load detailed user list on demand
      fireEvent.press(screen.getByText('Load User Details'));

      expect(CoreLibrary.reports.getAdminData).toHaveBeenCalledWith(
        expect.objectContaining({
          includeUserDetails: true,
        })
      );
    });

    it('debounces administrative metric calculations', async () => {
      render(<AdministrativeReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('System Performance'));
        fireEvent.press(screen.getByText('Calculate Metrics'));
        fireEvent.press(screen.getByText('Calculate Metrics'));
        fireEvent.press(screen.getByText('Calculate Metrics'));
      });

      // Should only calculate once despite multiple clicks
      expect(CoreLibrary.admin.getSystemPerformance).toHaveBeenCalledTimes(1);
    });
  });
});