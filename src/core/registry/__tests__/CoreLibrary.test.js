import { CoreLibrary } from '../index';
import componentRegistry from '../ComponentRegistry';

// Mock the component registry
jest.mock('../ComponentRegistry', () => ({
  register: jest.fn(),
  get: jest.fn(),
  trackUsage: jest.fn(),
  logPerformance: jest.fn(),
  getAllComponents: jest.fn(),
  getPerformanceReport: jest.fn(),
  exportData: jest.fn(),
  logError: jest.fn(),
  updateErrorStatus: jest.fn(),
  getErrorReport: jest.fn(),
  getAllErrors: jest.fn(),
  clearOldErrors: jest.fn(),
  default: {
    register: jest.fn(),
    get: jest.fn(),
    trackUsage: jest.fn(),
    logPerformance: jest.fn(),
    getAllComponents: jest.fn(),
    getPerformanceReport: jest.fn(),
    exportData: jest.fn(),
    logError: jest.fn(),
    updateErrorStatus: jest.fn(),
    getErrorReport: jest.fn(),
    getAllErrors: jest.fn(),
    clearOldErrors: jest.fn(),
  }
}));

describe('CoreLibrary', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initialize', () => {
    it('initializes the library', () => {
      console.log = jest.fn();
      CoreLibrary.initialize();
      expect(console.log).toHaveBeenCalledWith('Advanced Component Analytics Library initialized');
    });
  });

  describe('registerComponent', () => {
    it('registers component and sets up analytics', () => {
      const TestComponent = () => null;
      const metadata = { category: 'test' };

      CoreLibrary.registerComponent('TestComponent', TestComponent, metadata);

      expect(componentRegistry.register).toHaveBeenCalledWith('TestComponent', TestComponent, metadata);
    });
  });

  describe('getComponent', () => {
    it('retrieves component from registry', () => {
      const TestComponent = () => null;
      componentRegistry.get.mockReturnValue({ component: TestComponent });

      const result = CoreLibrary.getComponent('TestComponent');

      expect(componentRegistry.get).toHaveBeenCalledWith('TestComponent');
      expect(result).toEqual({ component: TestComponent });
    });
  });

  describe('getAnalyticsData', () => {
    beforeEach(() => {
      componentRegistry.getAllComponents.mockReturnValue([
        { name: 'Component1', usage: { totalUsage: 10 } }
      ]);
      componentRegistry.getPerformanceReport.mockReturnValue({
        totalComponents: 1,
        averageLoadTime: 100
      });
    });

    it('returns comprehensive analytics data', () => {
      const analytics = CoreLibrary.getAnalyticsData();

      expect(analytics.structuralLoad).toBeDefined();
      expect(analytics.performanceReport).toBeDefined();
      expect(analytics.componentStats).toBeDefined();
      expect(analytics.healthcare).toBeDefined();
      expect(analytics.advanced).toBeDefined();
      expect(analytics.security).toBeDefined();
      expect(analytics.marketplace).toBeDefined();
      expect(analytics.testing).toBeDefined();
      expect(analytics.maintenance).toBeDefined();
      expect(analytics.lifecycle).toBeDefined();
    });
  });

  describe('Error Management Methods', () => {
    describe('logError', () => {
      it('logs error with proper structure', () => {
        const errorData = {
          component: 'TestComponent',
          error: 'Test error',
          stack: 'stack trace'
        };

        const result = CoreLibrary.logError(errorData);

        expect(componentRegistry.logError).toHaveBeenCalled();
        expect(result).toHaveProperty('id');
        expect(result.timestamp).toBeDefined();
        expect(result.component).toBe('TestComponent');
        expect(result.status).toBe('logged');
      });

      it('determines error severity correctly', () => {
        const criticalError = CoreLibrary.logError({
          component: 'TestComponent',
          error: 'Security breach detected'
        });

        const highError = CoreLibrary.logError({
          component: 'TestComponent',
          error: 'Network timeout occurred'
        });

        const mediumError = CoreLibrary.logError({
          component: 'TestComponent',
          error: 'Validation failed'
        });

        expect(criticalError.severity).toBe('CRITICAL');
        expect(highError.severity).toBe('HIGH');
        expect(mediumError.severity).toBe('MEDIUM');
      });
    });

    describe('reportError', () => {
      it('reports error and updates status', () => {
        const errorData = {
          component: 'TestComponent',
          error: 'Test error'
        };

        const errorId = CoreLibrary.reportError(errorData);

        expect(componentRegistry.logError).toHaveBeenCalled();
        expect(componentRegistry.updateErrorStatus).toHaveBeenCalledWith(errorId, 'reported');
      });
    });

    describe('getErrorReport', () => {
      it('returns error report for specified time range', () => {
        componentRegistry.getErrorReport.mockReturnValue({
          totalErrors: 5,
          errorsByComponent: { TestComponent: 3 },
          errorsBySeverity: { HIGH: 2, MEDIUM: 1 }
        });

        const report = CoreLibrary.getErrorReport(24);

        expect(componentRegistry.getErrorReport).toHaveBeenCalledWith(24);
        expect(report.totalErrors).toBe(5);
      });
    });

    describe('getErrorAnalytics', () => {
      beforeEach(() => {
        componentRegistry.getAllErrors.mockReturnValue([
          { component: 'Comp1', severity: 'HIGH', timestamp: new Date().toISOString() },
          { component: 'Comp1', severity: 'LOW', timestamp: new Date().toISOString() },
          { component: 'Comp2', severity: 'CRITICAL', timestamp: new Date().toISOString() }
        ]);
      });

      it('returns comprehensive error analytics', () => {
        const analytics = CoreLibrary.getErrorAnalytics();

        expect(analytics.totalErrors).toBe(3);
        expect(analytics.errorsByComponent.Comp1).toBe(2);
        expect(analytics.errorsByComponent.Comp2).toBe(1);
        expect(analytics.errorsBySeverity.HIGH).toBe(1);
        expect(analytics.errorsBySeverity.LOW).toBe(1);
        expect(analytics.errorsBySeverity.CRITICAL).toBe(1);
        expect(analytics.recentErrors).toHaveLength(3);
        expect(analytics.errorTrends).toBeDefined();
      });
    });

    describe('clearErrorHistory', () => {
      it('clears old error history', () => {
        componentRegistry.clearOldErrors.mockReturnValue({
          cleared: 10,
          remaining: 5
        });

        const result = CoreLibrary.clearErrorHistory(30);

        expect(componentRegistry.clearOldErrors).toHaveBeenCalledWith(30);
        expect(result.cleared).toBe(10);
        expect(result.remaining).toBe(5);
      });
    });

    describe('getErrorRecommendations', () => {
      it('provides error management recommendations', () => {
        componentRegistry.getAllErrors.mockReturnValue([
          { component: 'Comp1', severity: 'HIGH', timestamp: new Date().toISOString() },
          { component: 'Comp1', severity: 'HIGH', timestamp: new Date().toISOString() },
          { component: 'Comp1', severity: 'HIGH', timestamp: new Date().toISOString() },
          { component: 'Comp1', severity: 'HIGH', timestamp: new Date().toISOString() },
          { component: 'Comp1', severity: 'HIGH', timestamp: new Date().toISOString() },
          { component: 'Comp1', severity: 'HIGH', timestamp: new Date().toISOString() },
          { component: 'Comp1', severity: 'HIGH', timestamp: new Date().toISOString() },
          { component: 'Comp1', severity: 'HIGH', timestamp: new Date().toISOString() },
          { component: 'Comp1', severity: 'HIGH', timestamp: new Date().toISOString() },
          { component: 'Comp1', severity: 'HIGH', timestamp: new Date().toISOString() },
          { component: 'Comp1', severity: 'HIGH', timestamp: new Date().toISOString() }
        ]);

        const recommendations = CoreLibrary.getErrorRecommendations();

        expect(recommendations).toContainEqual(
          expect.objectContaining({
            priority: 'HIGH',
            category: 'Error Management',
            action: expect.stringContaining('Implement comprehensive error monitoring')
          })
        );

        expect(recommendations).toContainEqual(
          expect.objectContaining({
            priority: 'MEDIUM',
            category: 'Component Health',
            action: expect.stringContaining('Review error handling in Comp1')
          })
        );
      });
    });
  });

  describe('Advanced Analytics Methods', () => {
    describe('getComprehensiveAnalytics', () => {
      it('returns complete analytics overview', () => {
        const analytics = CoreLibrary.getComprehensiveAnalytics();

        expect(analytics.overview).toBeDefined();
        expect(analytics.marketplace).toBeDefined();
        expect(analytics.security).toBeDefined();
        expect(analytics.testing).toBeDefined();
        expect(analytics.maintenance).toBeDefined();
        expect(analytics.lifecycle).toBeDefined();
        expect(analytics.crossPlatform).toBeDefined();
        expect(analytics.generatedAt).toBeDefined();
      });
    });

    describe('generateExecutiveSummary', () => {
      it('generates executive summary with key metrics', () => {
        const summary = CoreLibrary.generateExecutiveSummary();

        expect(summary.executiveSummary).toBeDefined();
        expect(summary.executiveSummary.totalComponents).toBeDefined();
        expect(summary.executiveSummary.systemHealth).toBeDefined();
        expect(summary.executiveSummary.securityStatus).toBeDefined();
        expect(summary.executiveSummary.performanceScore).toBeDefined();
        expect(summary.executiveSummary.complianceStatus).toBeDefined();
        expect(summary.executiveSummary.keyMetrics).toBeDefined();
        expect(summary.executiveSummary.recommendations).toBeDefined();
        expect(summary.detailedReports).toBeDefined();
      });
    });

    describe('calculateSystemHealth', () => {
      it('calculates system health score', () => {
        const mockAnalytics = {
          maintenance: { componentsAtRisk: 0 },
          security: { results: [{ vulnerabilities: [] }, { vulnerabilities: [] }] },
          testing: { averageCoverage: 85 },
          lifecycle: { healthSummary: { healthy: 8, total: 10 } }
        };

        const health = CoreLibrary.calculateSystemHealth(mockAnalytics);
        expect(health).toBeGreaterThanOrEqual(0);
        expect(health).toBeLessThanOrEqual(100);
      });
    });

    describe('calculateSecurityStatus', () => {
      it('returns UNKNOWN when no security results', () => {
        const status = CoreLibrary.calculateSecurityStatus({ security: {} });
        expect(status).toBe('UNKNOWN');
      });

      it('returns GOOD when no vulnerabilities', () => {
        const mockAnalytics = {
          security: {
            results: [
              { vulnerabilities: [] },
              { vulnerabilities: [] }
            ]
          }
        };

        const status = CoreLibrary.calculateSecurityStatus(mockAnalytics);
        expect(status).toBe('GOOD');
      });

      it('returns CRITICAL when critical vulnerabilities exist', () => {
        const mockAnalytics = {
          security: {
            results: [
              { vulnerabilities: [{ severity: 'CRITICAL' }] }
            ]
          }
        };

        const status = CoreLibrary.calculateSecurityStatus(mockAnalytics);
        expect(status).toBe('CRITICAL');
      });
    });

    describe('calculatePerformanceScore', () => {
      it('calculates performance score based on load times', () => {
        const mockAnalytics = {
          overview: {
            componentStats: new Map([
              ['Comp1', { averageLoadTime: 500 }],
              ['Comp2', { averageLoadTime: 200 }]
            ])
          }
        };

        const score = CoreLibrary.calculatePerformanceScore(mockAnalytics);
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
      });
    });

    describe('calculateComplianceStatus', () => {
      it('returns EXCELLENT for high compliance rate', () => {
        const mockAnalytics = {
          overview: {
            healthcare: {
              compliance: {
                compliantComponents: 9,
                totalComponents: 10
              }
            }
          }
        };

        const status = CoreLibrary.calculateComplianceStatus(mockAnalytics);
        expect(status).toBe('EXCELLENT');
      });

      it('returns CRITICAL for low compliance rate', () => {
        const mockAnalytics = {
          overview: {
            healthcare: {
              compliance: {
                compliantComponents: 2,
                totalComponents: 10
              }
            }
          }
        };

        const status = CoreLibrary.calculateComplianceStatus(mockAnalytics);
        expect(status).toBe('CRITICAL');
      });
    });
  });

  describe('Component Marketplace Methods', () => {
    it('publishes component to marketplace', async () => {
      const mockPublish = jest.fn().mockResolvedValue({ success: true });
      // Mock the marketplace module
      jest.doMock('../ComponentMarketplace', () => ({
        ComponentMarketplace: {
          publishComponent: mockPublish
        }
      }));

      // Re-import to get the mock
      const { CoreLibrary: MockedCoreLibrary } = require('../index');

      await MockedCoreLibrary.publishToMarketplace('TestComponent', { category: 'UI' });

      expect(mockPublish).toHaveBeenCalledWith('TestComponent', { category: 'UI' });
    });

    it('searches marketplace components', () => {
      const mockSearch = jest.fn().mockReturnValue([{ name: 'TestComponent' }]);
      jest.doMock('../ComponentMarketplace', () => ({
        ComponentMarketplace: {
          searchComponents: mockSearch
        }
      }));

      const { CoreLibrary: MockedCoreLibrary } = require('../index');

      const results = MockedCoreLibrary.searchMarketplace('test');

      expect(mockSearch).toHaveBeenCalledWith('test', {});
    });
  });

  describe('Security Methods', () => {
    it('scans component security', async () => {
      const mockScan = jest.fn().mockResolvedValue({ vulnerabilities: [] });
      jest.doMock('../SecurityCompliance', () => ({
        SecurityScanner: {
          scanComponent: mockScan
        }
      }));

      const { CoreLibrary: MockedCoreLibrary } = require('../index');

      await MockedCoreLibrary.scanComponentSecurity('TestComponent');

      expect(mockScan).toHaveBeenCalledWith('TestComponent');
    });

    it('runs compliance audit', async () => {
      const mockAudit = jest.fn().mockResolvedValue({ compliant: true });
      jest.doMock('../SecurityCompliance', () => ({
        ComplianceDashboard: {
          runComplianceAudit: mockAudit
        }
      }));

      const { CoreLibrary: MockedCoreLibrary } = require('../index');

      await MockedCoreLibrary.runComplianceAudit('HIPAA');

      expect(mockAudit).toHaveBeenCalledWith('HIPAA');
    });
  });

  describe('Testing Methods', () => {
    it('creates test suite', async () => {
      const mockCreate = jest.fn().mockResolvedValue({ suiteId: 'test-1' });
      jest.doMock('../CrossPlatformTesting', () => ({
        AdvancedTestingFramework: {
          createTestSuite: mockCreate
        }
      }));

      const { CoreLibrary: MockedCoreLibrary } = require('../index');

      await MockedCoreLibrary.createTestSuite('TestComponent');

      expect(mockCreate).toHaveBeenCalledWith('TestComponent', {});
    });

    it('runs component tests', async () => {
      const mockRun = jest.fn().mockResolvedValue({ passed: 10, failed: 0 });
      jest.doMock('../CrossPlatformTesting', () => ({
        AdvancedTestingFramework: {
          runTestSuite: mockRun
        }
      }));

      const { CoreLibrary: MockedCoreLibrary } = require('../index');

      await MockedCoreLibrary.runComponentTests('TestComponent');

      expect(mockRun).toHaveBeenCalledWith('TestComponent');
    });
  });

  describe('Predictive Maintenance Methods', () => {
    it('predicts component failure', async () => {
      const mockPredict = jest.fn().mockResolvedValue({
        risk: 'LOW',
        confidence: 0.85,
        daysUntilFailure: 30
      });
      jest.doMock('../PredictiveLifecycle', () => ({
        PredictiveMaintenanceEngine: {
          predictComponentFailure: mockPredict
        }
      }));

      const { CoreLibrary: MockedCoreLibrary } = require('../index');

      await MockedCoreLibrary.predictComponentFailure('TestComponent');

      expect(mockPredict).toHaveBeenCalledWith('TestComponent', 30);
    });

    it('schedules maintenance', async () => {
      const mockSchedule = jest.fn().mockResolvedValue({ taskId: 'maint-1' });
      jest.doMock('../PredictiveLifecycle', () => ({
        PredictiveMaintenanceEngine: {
          scheduleMaintenance: mockSchedule
        }
      }));

      const { CoreLibrary: MockedCoreLibrary } = require('../index');

      await MockedCoreLibrary.scheduleMaintenance('TestComponent', { risk: 'HIGH' });

      expect(mockSchedule).toHaveBeenCalledWith('TestComponent', { risk: 'HIGH' });
    });
  });
});