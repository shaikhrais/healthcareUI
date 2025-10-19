/**
 * FinancialReports.test.js
 * Comprehensive test suite for financial analysis and revenue reports
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import FinancialReports from '../reports/FinancialReports';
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

describe('FinancialReports', () => {
  const mockFinancialData = {
    period: {
      start: '2024-01-01',
      end: '2024-03-31',
    },
    revenue: {
      total: 1250000,
      byMonth: {
        '2024-01': 380000,
        '2024-02': 420000,
        '2024-03': 450000,
      },
      byService: {
        'office-visit': 650000,
        'procedure': 320000,
        'consultation': 180000,
        'follow-up': 100000,
      },
      byProvider: {
        'prov-1': 425000,
        'prov-2': 380000,
        'prov-3': 295000,
        'prov-4': 150000,
      },
      byInsurance: {
        'Blue Cross Blue Shield': 480000,
        'Aetna': 320000,
        'UnitedHealthcare': 250000,
        'Medicare': 180000,
        'Self-pay': 50000,
      },
      growth: {
        vsPreviousPeriod: 0.12, // 12% growth
        vsPreviousYear: 0.08,   // 8% growth
      },
    },
    expenses: {
      total: 875000,
      byCategory: {
        'staff-salaries': 450000,
        'rent-utilities': 125000,
        'medical-supplies': 95000,
        'insurance-premiums': 85000,
        'equipment-maintenance': 60000,
        'marketing': 35000,
        'other': 25000,
      },
      byMonth: {
        '2024-01': 275000,
        '2024-02': 290000,
        '2024-03': 310000,
      },
    },
    profitability: {
      grossProfit: 375000,
      netProfit: 285000,
      profitMargin: 0.228, // 22.8%
      byMonth: {
        '2024-01': 85000,
        '2024-02': 105000,
        '2024-03': 95000,
      },
    },
    billing: {
      charges: 1450000,
      payments: 1250000,
      adjustments: 125000,
      writeOffs: 75000,
      outstanding: 200000,
      collectionRate: 0.862, // 86.2%
      averageDaysToPayment: 28,
      agingBuckets: {
        '0-30': 120000,
        '31-60': 45000,
        '61-90': 25000,
        '91+': 10000,
      },
    },
    payerPerformance: [
      {
        payer: 'Blue Cross Blue Shield',
        charges: 550000,
        payments: 480000,
        adjustments: 45000,
        outstanding: 25000,
        collectionRate: 0.873,
        averageDaysToPayment: 24,
      },
      {
        payer: 'Aetna',
        charges: 380000,
        payments: 320000,
        adjustments: 35000,
        outstanding: 25000,
        collectionRate: 0.842,
        averageDaysToPayment: 32,
      },
      {
        payer: 'Medicare',
        charges: 220000,
        payments: 180000,
        adjustments: 25000,
        outstanding: 15000,
        collectionRate: 0.818,
        averageDaysToPayment: 35,
      },
    ],
    trends: {
      revenueGrowth: [8.5, 12.2, 15.8], // Monthly growth rates
      expenseGrowth: [5.2, 7.8, 9.1],
      profitabilityTrend: [18.2, 21.5, 22.8], // Profit margins
    },
  };

  const mockBudgetData = {
    annualBudget: 4800000,
    quarterlyBudget: 1200000,
    categories: {
      revenue: {
        budgeted: 1350000,
        actual: 1250000,
        variance: -100000,
        variancePercent: -0.074,
      },
      expenses: {
        budgeted: 950000,
        actual: 875000,
        variance: 75000,
        variancePercent: 0.079,
      },
      profit: {
        budgeted: 400000,
        actual: 375000,
        variance: -25000,
        variancePercent: -0.063,
      },
    },
    monthlyBreakdown: [
      {
        month: '2024-01',
        revenue: { budgeted: 420000, actual: 380000, variance: -40000 },
        expenses: { budgeted: 310000, actual: 275000, variance: 35000 },
        profit: { budgeted: 110000, actual: 105000, variance: -5000 },
      },
      {
        month: '2024-02',
        revenue: { budgeted: 440000, actual: 420000, variance: -20000 },
        expenses: { budgeted: 320000, actual: 290000, variance: 30000 },
        profit: { budgeted: 120000, actual: 130000, variance: 10000 },
      },
      {
        month: '2024-03',
        revenue: { budgeted: 460000, actual: 450000, variance: -10000 },
        expenses: { budgeted: 330000, actual: 310000, variance: 20000 },
        profit: { budgeted: 130000, actual: 140000, variance: 10000 },
      },
    ],
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.reports = {
      generateFinancialReport: jest.fn(),
      getFinancialData: jest.fn().mockResolvedValue(mockFinancialData),
      getBudgetData: jest.fn().mockResolvedValue(mockBudgetData),
      exportReport: jest.fn(),
      getReportHistory: jest.fn(),
    };
    CoreLibrary.financial = {
      getRevenueData: jest.fn(),
      getExpenseData: jest.fn(),
      getBillingData: jest.fn(),
      getPayerPerformance: jest.fn(),
      getBudgetComparison: jest.fn(),
    };
  });

  describe('Initial Render and Report Selection', () => {
    it('renders financial reports interface', () => {
      render(<FinancialReports />);

      expect(screen.getByText('Financial Reports')).toBeTruthy();
      expect(screen.getByText('Revenue Analysis')).toBeTruthy();
      expect(screen.getByText('Expense Report')).toBeTruthy();
      expect(screen.getByText('Profit & Loss')).toBeTruthy();
      expect(screen.getByText('Billing Efficiency')).toBeTruthy();
    });

    it('displays financial overview dashboard', () => {
      render(<FinancialReports />);

      expect(screen.getByText('Financial Overview')).toBeTruthy();
      expect(screen.getByText('Q1 2024')).toBeTruthy();
      expect(screen.getByText('Total Revenue')).toBeTruthy();
      expect(screen.getByText('Total Expenses')).toBeTruthy();
      expect(screen.getByText('Net Profit')).toBeTruthy();
    });
  });

  describe('Revenue Analysis Reports', () => {
    it('generates revenue analysis report', async () => {
      CoreLibrary.reports.generateFinancialReport.mockResolvedValue({
        id: 'report-1',
        type: 'revenue-analysis',
        format: 'pdf',
        filePath: 'file:///test/revenue-report.pdf',
        generatedAt: '2024-03-15T10:00:00Z',
      });

      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Revenue Analysis'));
      });

      await waitFor(() => {
        expect(CoreLibrary.reports.generateFinancialReport).toHaveBeenCalledWith(
          'revenue-analysis',
          expect.objectContaining({
            period: expect.any(Object),
          })
        );
        expect(screen.getByText('Report generated successfully')).toBeTruthy();
      });
    });

    it('displays revenue breakdown by service', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Revenue Analysis'));
        fireEvent.press(screen.getByText('By Service'));
      });

      expect(screen.getByText('Office Visits: $650,000')).toBeTruthy();
      expect(screen.getByText('Procedures: $320,000')).toBeTruthy();
      expect(screen.getByText('Consultations: $180,000')).toBeTruthy();
      expect(screen.getByText('Follow-ups: $100,000')).toBeTruthy();
    });

    it('shows revenue by insurance payer', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Revenue Analysis'));
        fireEvent.press(screen.getByText('By Insurance'));
      });

      expect(screen.getByText('Blue Cross Blue Shield: $480,000')).toBeTruthy();
      expect(screen.getByText('Aetna: $320,000')).toBeTruthy();
      expect(screen.getByText('Medicare: $180,000')).toBeTruthy();
    });

    it('displays provider revenue rankings', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Revenue Analysis'));
        fireEvent.press(screen.getByText('By Provider'));
      });

      expect(screen.getByText('Provider 1: $425,000')).toBeTruthy();
      expect(screen.getByText('Provider 2: $380,000')).toBeTruthy();
      expect(screen.getByText('Provider 3: $295,000')).toBeTruthy();
    });

    it('shows revenue growth trends', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Revenue Analysis'));
        fireEvent.press(screen.getByText('Growth Trends'));
      });

      expect(screen.getByText('12% growth vs previous period')).toBeTruthy();
      expect(screen.getByText('8% growth vs previous year')).toBeTruthy();
    });
  });

  describe('Expense Reports', () => {
    it('generates expense analysis report', async () => {
      CoreLibrary.reports.generateFinancialReport.mockResolvedValue({
        id: 'report-2',
        type: 'expense-analysis',
        format: 'pdf',
        filePath: 'file:///test/expense-report.pdf',
        generatedAt: '2024-03-15T10:00:00Z',
      });

      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Expense Report'));
      });

      await waitFor(() => {
        expect(screen.getByText('Report generated successfully')).toBeTruthy();
      });
    });

    it('displays expense breakdown by category', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Expense Report'));
        fireEvent.press(screen.getByText('By Category'));
      });

      expect(screen.getByText('Staff Salaries: $450,000')).toBeTruthy();
      expect(screen.getByText('Rent & Utilities: $125,000')).toBeTruthy();
      expect(screen.getByText('Medical Supplies: $95,000')).toBeTruthy();
      expect(screen.getByText('Insurance Premiums: $85,000')).toBeTruthy();
    });

    it('shows expense trends over time', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Expense Report'));
        fireEvent.press(screen.getByText('Monthly Trends'));
      });

      expect(screen.getByText('January: $275,000')).toBeTruthy();
      expect(screen.getByText('February: $290,000')).toBeTruthy();
      expect(screen.getByText('March: $310,000')).toBeTruthy();
    });

    it('analyzes expense vs revenue ratios', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Expense Report'));
        fireEvent.press(screen.getByText('Expense Ratios'));
      });

      expect(screen.getByText('Expense-to-Revenue Ratio: 70%')).toBeTruthy();
      expect(screen.getByText('Staff Costs: 36% of revenue')).toBeTruthy();
      expect(screen.getByText('Overhead: 34% of revenue')).toBeTruthy();
    });
  });

  describe('Profit and Loss Reports', () => {
    it('generates P&L report', async () => {
      CoreLibrary.reports.generateFinancialReport.mockResolvedValue({
        id: 'report-3',
        type: 'profit-loss',
        format: 'pdf',
        filePath: 'file:///test/pl-report.pdf',
        generatedAt: '2024-03-15T10:00:00Z',
      });

      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Profit & Loss'));
      });

      await waitFor(() => {
        expect(screen.getByText('Report generated successfully')).toBeTruthy();
      });
    });

    it('displays profit margins and trends', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Profit & Loss'));
        fireEvent.press(screen.getByText('Profit Margins'));
      });

      expect(screen.getByText('Overall Profit Margin: 22.8%')).toBeTruthy();
      expect(screen.getByText('Gross Profit: $375,000')).toBeTruthy();
      expect(screen.getByText('Net Profit: $285,000')).toBeTruthy();
    });

    it('shows monthly P&L breakdown', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Profit & Loss'));
        fireEvent.press(screen.getByText('Monthly Breakdown'));
      });

      expect(screen.getByText('January Profit: $85,000')).toBeTruthy();
      expect(screen.getByText('February Profit: $105,000')).toBeTruthy();
      expect(screen.getByText('March Profit: $95,000')).toBeTruthy();
    });

    it('analyzes profitability by service line', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Profit & Loss'));
        fireEvent.press(screen.getByText('By Service Line'));
      });

      expect(screen.getByText('Most Profitable: Office Visits')).toBeTruthy();
      expect(screen.getByText('Least Profitable: Follow-ups')).toBeTruthy();
    });
  });

  describe('Billing Efficiency Reports', () => {
    it('generates billing efficiency report', async () => {
      CoreLibrary.reports.generateFinancialReport.mockResolvedValue({
        id: 'report-4',
        type: 'billing-efficiency',
        format: 'pdf',
        filePath: 'file:///test/billing-report.pdf',
        generatedAt: '2024-03-15T10:00:00Z',
      });

      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Billing Efficiency'));
      });

      await waitFor(() => {
        expect(screen.getByText('Report generated successfully')).toBeTruthy();
      });
    });

    it('displays collection rate metrics', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Billing Efficiency'));
        fireEvent.press(screen.getByText('Collection Rates'));
      });

      expect(screen.getByText('Overall Collection Rate: 86.2%')).toBeTruthy();
      expect(screen.getByText('Average Days to Payment: 28')).toBeTruthy();
      expect(screen.getByText('Outstanding Balance: $200,000')).toBeTruthy();
    });

    it('shows accounts receivable aging', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Billing Efficiency'));
        fireEvent.press(screen.getByText('Aging Report'));
      });

      expect(screen.getByText('0-30 days: $120,000')).toBeTruthy();
      expect(screen.getByText('31-60 days: $45,000')).toBeTruthy();
      expect(screen.getByText('61-90 days: $25,000')).toBeTruthy();
      expect(screen.getByText('91+ days: $10,000')).toBeTruthy();
    });

    it('analyzes payer performance', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Billing Efficiency'));
        fireEvent.press(screen.getByText('Payer Performance'));
      });

      expect(screen.getByText('Blue Cross Blue Shield')).toBeTruthy();
      expect(screen.getByText('Collection Rate: 87.3%')).toBeTruthy();
      expect(screen.getByText('Avg Days to Payment: 24')).toBeTruthy();
      expect(screen.getByText('Aetna')).toBeTruthy();
      expect(screen.getByText('Collection Rate: 84.2%')).toBeTruthy();
    });

    it('identifies billing bottlenecks', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Billing Efficiency'));
        fireEvent.press(screen.getByText('Bottleneck Analysis'));
      });

      expect(screen.getByText('Top Issues')).toBeTruthy();
      expect(screen.getByText('Slowest Payer: Medicare (35 days)')).toBeTruthy();
      expect(screen.getByText('Highest Write-offs: Self-pay (15%)')).toBeTruthy();
    });
  });

  describe('Budget vs Actual Analysis', () => {
    it('generates budget comparison report', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Budget vs Actual'));
      });

      expect(screen.getByText('Budget Comparison')).toBeTruthy();
      expect(screen.getByText('Annual Budget: $4,800,000')).toBeTruthy();
    });

    it('displays budget variances', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Budget vs Actual'));
        fireEvent.press(screen.getByText('Variance Analysis'));
      });

      expect(screen.getByText('Revenue Variance: -$100,000 (-7.4%)')).toBeTruthy();
      expect(screen.getByText('Expense Variance: +$75,000 (+7.9%)')).toBeTruthy();
      expect(screen.getByText('Profit Variance: -$25,000 (-6.3%)')).toBeTruthy();
    });

    it('shows monthly budget performance', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Budget vs Actual'));
        fireEvent.press(screen.getByText('Monthly Performance'));
      });

      expect(screen.getByText('January')).toBeTruthy();
      expect(screen.getByText('Revenue: $380K vs $420K budget')).toBeTruthy();
      expect(screen.getByText('Under budget by $40K')).toBeTruthy();
    });

    it('forecasts budget performance', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Budget vs Actual'));
        fireEvent.press(screen.getByText('Forecast'));
      });

      expect(screen.getByText('Projected Annual Performance')).toBeTruthy();
      expect(screen.getByText('Expected to meet budget')).toBeTruthy();
      expect(screen.getByText('Revenue shortfall: $100K')).toBeTruthy();
    });
  });

  describe('Report Customization and Filtering', () => {
    it('customizes report date range', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Revenue Analysis'));
        fireEvent.press(screen.getByText('Customize Date Range'));
      });

      const startDateInput = screen.getByPlaceholderText('Start Date');
      const endDateInput = screen.getByPlaceholderText('End Date');

      fireEvent.changeText(startDateInput, '2024-02-01');
      fireEvent.changeText(endDateInput, '2024-02-28');

      fireEvent.press(screen.getByText('Generate Report'));

      expect(CoreLibrary.reports.generateFinancialReport).toHaveBeenCalledWith(
        'revenue-analysis',
        expect.objectContaining({
          period: {
            start: '2024-02-01',
            end: '2024-02-28',
          },
        })
      );
    });

    it('filters by provider or department', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Revenue Analysis'));
        fireEvent.press(screen.getByText('Filter by Provider'));
      });

      fireEvent.press(screen.getByText('Dr. Sarah Johnson'));
      fireEvent.press(screen.getByText('Dr. Michael Chen'));

      fireEvent.press(screen.getByText('Apply Filters'));

      expect(CoreLibrary.reports.generateFinancialReport).toHaveBeenCalledWith(
        'revenue-analysis',
        expect.objectContaining({
          filters: {
            providers: ['prov-1', 'prov-2'],
          },
        })
      );
    });

    it('includes/excludes specific metrics', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Profit & Loss'));
        fireEvent.press(screen.getByText('Customize Metrics'));
      });

      // Deselect some metrics
      fireEvent.press(screen.getByText('Expense Breakdown'));
      fireEvent.press(screen.getByText('Monthly Trends'));

      fireEvent.press(screen.getByText('Generate Report'));

      expect(CoreLibrary.reports.generateFinancialReport).toHaveBeenCalledWith(
        'profit-loss',
        expect.objectContaining({
          includeMetrics: ['revenue', 'profitMargins'],
        })
      );
    });
  });

  describe('Report Export and Sharing', () => {
    it('exports report as PDF', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Revenue Analysis'));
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

    it('exports financial data as CSV', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Billing Efficiency'));
        fireEvent.press(screen.getByText('Export as CSV'));
      });

      expect(CoreLibrary.reports.exportReport).toHaveBeenCalledWith(
        expect.any(String),
        'csv',
        expect.any(Object)
      );
    });

    it('exports for accounting software', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Profit & Loss'));
        fireEvent.press(screen.getByText('Export for QuickBooks'));
      });

      expect(CoreLibrary.reports.exportReport).toHaveBeenCalledWith(
        expect.any(String),
        'qbo',
        expect.any(Object)
      );
    });
  });

  describe('Error Handling', () => {
    it('handles report generation failures', async () => {
      CoreLibrary.reports.generateFinancialReport.mockRejectedValue(
        new Error('Failed to generate report')
      );

      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Revenue Analysis'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to generate report')).toBeTruthy();
      });
    });

    it('handles missing financial data', async () => {
      CoreLibrary.reports.getFinancialData.mockRejectedValue(
        new Error('Financial data not available')
      );

      render(<FinancialReports />);

      await waitFor(() => {
        expect(screen.getByText('Financial data not available')).toBeTruthy();
      });
    });

    it('handles budget data unavailability', async () => {
      CoreLibrary.reports.getBudgetData.mockRejectedValue(
        new Error('Budget data not found')
      );

      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Budget vs Actual'));
      });

      await waitFor(() => {
        expect(screen.getByText('Budget data not found')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs financial report generation activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Revenue Analysis'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'financial_report_generated',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        details: expect.objectContaining({
          reportType: 'revenue-analysis',
        }),
      });
    });

    it('requires authorization for financial data access', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Profit & Loss'));
      });

      expect(CoreLibrary.auth.requireReauth).toHaveBeenCalledWith('financial_data_access');
    });
  });

  describe('Accessibility', () => {
    it('provides accessible financial report navigation', async () => {
      render(<FinancialReports />);

      const revenueButton = screen.getByText('Revenue Analysis');
      expect(revenueButton.props.accessible).toBe(true);
      expect(revenueButton.props.accessibilityLabel).toBe(
        'Generate revenue analysis report'
      );
    });

    it('supports keyboard navigation for report forms', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Revenue Analysis'));
        fireEvent.press(screen.getByText('Customize Date Range'));
      });

      const startDateInput = screen.getByPlaceholderText('Start Date');
      startDateInput.focus();

      expect(startDateInput).toHaveFocus();
    });

    it('announces financial calculations', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Profit & Loss'));
        fireEvent.press(screen.getByText('Calculate Margins'));
      });

      expect(screen.getByText('Profit margin calculated: 22.8%')).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('caches financial data', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Revenue Analysis'));
      });

      expect(CoreLibrary.reports.getFinancialData).toHaveBeenCalledTimes(1);

      // Switch to expense report
      fireEvent.press(screen.getByText('Expense Report'));

      // Should use cached data
      expect(CoreLibrary.reports.getFinancialData).toHaveBeenCalledTimes(1);
    });

    it('lazy loads detailed financial breakdowns', async () => {
      const detailedData = {
        ...mockFinancialData,
        revenue: {
          ...mockFinancialData.revenue,
          dailyBreakdown: Array(90).fill().map((_, i) => ({
            date: `2024-01-${String(i + 1).padStart(2, '0')}`,
            amount: Math.floor(Math.random() * 5000) + 1000,
          })),
        },
      };

      CoreLibrary.reports.getFinancialData.mockResolvedValue(detailedData);

      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Revenue Analysis'));
      });

      // Load summary first
      expect(screen.getByText('Total Revenue: $1,250,000')).toBeTruthy();

      // Load detailed breakdown on demand
      fireEvent.press(screen.getByText('Load Daily Breakdown'));

      expect(CoreLibrary.reports.getFinancialData).toHaveBeenCalledWith(
        expect.objectContaining({
          includeDetails: true,
        })
      );
    });

    it('debounces report generation', async () => {
      render(<FinancialReports />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Revenue Analysis'));
        fireEvent.press(screen.getByText('Generate Report'));
        fireEvent.press(screen.getByText('Generate Report'));
        fireEvent.press(screen.getByText('Generate Report'));
      });

      // Should only generate one report despite multiple clicks
      expect(CoreLibrary.reports.generateFinancialReport).toHaveBeenCalledTimes(1);
    });
  });
});