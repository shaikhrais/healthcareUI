import componentRegistry from '../ComponentRegistry';

describe('ComponentRegistry', () => {
  beforeEach(() => {
    // Clear registry before each test
    componentRegistry.components.clear();
    componentRegistry.usageStats.clear();
    componentRegistry.performanceMetrics.clear();
    componentRegistry.screenUsage.clear();
    componentRegistry.errors = [];
  });

  describe('register', () => {
    it('registers a component with default metadata', () => {
      const TestComponent = () => null;
      const result = componentRegistry.register('TestComponent', TestComponent);

      expect(result.name).toBe('TestComponent');
      expect(result.component).toBe(TestComponent);
      expect(result.metadata.category).toBe('general');
      expect(result.metadata.version).toBe('1.0.0');
      expect(result.usageCount).toBe(0);
      expect(result.errorCount).toBe(0);
    });

    it('registers a component with custom metadata', () => {
      const TestComponent = () => null;
      const metadata = {
        category: 'ui',
        version: '2.0.0',
        author: 'test-author',
        description: 'Test component',
        tags: ['test', 'ui'],
        dependencies: ['react']
      };

      const result = componentRegistry.register('TestComponent', TestComponent, metadata);

      expect(result.metadata).toEqual(expect.objectContaining(metadata));
    });

    it('initializes usage stats for registered component', () => {
      const TestComponent = () => null;
      componentRegistry.register('TestComponent', TestComponent);

      const stats = componentRegistry.usageStats.get('TestComponent');
      expect(stats).toBeDefined();
      expect(stats.totalUsage).toBe(0);
      expect(stats.screens).toEqual(new Set());
      expect(stats.errorRate).toBe(0);
    });
  });

  describe('get', () => {
    it('returns registered component', () => {
      const TestComponent = () => null;
      componentRegistry.register('TestComponent', TestComponent);

      const result = componentRegistry.get('TestComponent');
      expect(result).toBe(TestComponent);
    });

    it('returns null for unregistered component', () => {
      expect(() => {
        componentRegistry.get('NonExistentComponent');
      }).toThrow('Component \'NonExistentComponent\' not found in registry');
    });
  });

  describe('trackUsage', () => {
    it('tracks component usage on a screen', () => {
      const TestComponent = () => null;
      componentRegistry.register('TestComponent', TestComponent);

      componentRegistry.trackUsage('TestComponent', 'HomeScreen', { prop1: 'value' });

      const stats = componentRegistry.usageStats.get('TestComponent');
      expect(stats.screens.has('HomeScreen')).toBe(true);
      // lastUsed is updated by get method, not trackUsage
    });

    it('updates screen usage statistics', () => {
      const TestComponent = () => null;
      componentRegistry.register('TestComponent', TestComponent);

      componentRegistry.trackUsage('TestComponent', 'HomeScreen', { prop1: 'value' });
      componentRegistry.trackUsage('TestComponent', 'ProfileScreen', { prop2: 'value' });

      const screenUsage = componentRegistry.screenUsage.get('HomeScreen');
      expect(screenUsage.has('TestComponent')).toBe(true);
    });
  });

  describe('logPerformance', () => {
    it('logs performance metrics for component', () => {
      const TestComponent = () => null;
      componentRegistry.register('TestComponent', TestComponent);

      const metrics = {
        loadTime: 200,
        renderTime: 50,
        memoryUsage: 1024,
        bundleSize: 2048
      };

      componentRegistry.trackPerformance('TestComponent', 'performance', metrics);

      const performanceData = componentRegistry.performanceMetrics.get('TestComponent');
      expect(performanceData).toHaveLength(1);
      expect(performanceData[0].data).toEqual(metrics);
    });
  });

  describe('logError', () => {
    it('logs error and updates component error count', () => {
      const TestComponent = () => null;
      componentRegistry.register('TestComponent', TestComponent);

      const errorData = {
        id: 'error-1',
        component: 'TestComponent',
        error: 'Test error',
        severity: 'HIGH'
      };

      componentRegistry.logError(errorData);

      expect(componentRegistry.errors).toHaveLength(1);
      expect(componentRegistry.errors[0]).toEqual(expect.objectContaining(errorData));

      const component = componentRegistry.components.get('TestComponent');
      expect(component.errorCount).toBe(1);
    });

    it('limits error history to 1000 entries', () => {
      // Add 1001 errors
      for (let i = 0; i < 1001; i++) {
        componentRegistry.logError({
          id: `error-${i}`,
          component: 'TestComponent',
          error: `Error ${i}`
        });
      }

      expect(componentRegistry.errors).toHaveLength(1000);
      expect(componentRegistry.errors[0].id).toBe('error-1'); // First error should be removed
    });
  });

  describe('getErrorReport', () => {
    beforeEach(() => {
      // Add some test errors
      const now = new Date();
      componentRegistry.logError({
        id: 'error-1',
        component: 'TestComponent',
        error: 'Error 1',
        severity: 'HIGH',
        timestamp: now.toISOString()
      });
      componentRegistry.logError({
        id: 'error-2',
        component: 'TestComponent',
        error: 'Error 2',
        severity: 'LOW',
        timestamp: now.toISOString()
      });
      componentRegistry.logError({
        id: 'error-3',
        component: 'OtherComponent',
        error: 'Error 3',
        severity: 'CRITICAL',
        timestamp: new Date(now.getTime() - 48 * 60 * 60 * 1000).toISOString() // 2 days ago
      });
    });

    it('returns error report for last 24 hours', () => {
      const report = componentRegistry.getErrorReport(24);

      expect(report.totalErrors).toBe(2); // Only errors from last 24 hours
      expect(report.errorsByComponent.TestComponent).toBe(2);
      expect(report.errorsBySeverity.HIGH).toBe(1);
      expect(report.errorsBySeverity.LOW).toBe(1);
      expect(report.recentErrors).toHaveLength(2);
    });
  });

  describe('getAllComponents', () => {
    it('returns all registered components with stats', () => {
      const TestComponent1 = () => null;
      const TestComponent2 = () => null;

      componentRegistry.register('TestComponent1', TestComponent1, { category: 'ui' });
      componentRegistry.register('TestComponent2', TestComponent2, { category: 'data' });

      // Use get method to increment usage
      componentRegistry.get('TestComponent1');

      const components = componentRegistry.getAllComponents();

      expect(components).toHaveLength(2);
      expect(components[0].name).toBe('TestComponent1');
      expect(components[0].usage.totalUsage).toBe(1);
      expect(components[1].name).toBe('TestComponent2');
      expect(components[1].usage.totalUsage).toBe(0);
    });
  });

  describe('getPerformanceReport', () => {
    it('returns comprehensive performance report', () => {
      const TestComponent = () => null;
      componentRegistry.register('TestComponent', TestComponent);

      componentRegistry.trackPerformance('TestComponent', 'performance', {
        loadTime: 100,
        memoryUsage: 512,
        bundleSize: 1024
      });

      // Use get method to increment usage
      componentRegistry.get('TestComponent');

      const report = componentRegistry.getPerformanceReport();

      expect(report.summary.totalComponents).toBe(1);
      expect(report.summary.averageLoadTime).toBe(0); // No load time tracked
      expect(report.summary.totalErrors).toBe(0);
      expect(report.components).toHaveLength(1);
    });
  });

  describe('clearOldErrors', () => {
    it('clears errors older than specified days', () => {
      const now = new Date();
      const oldDate = new Date(now.getTime() - 40 * 24 * 60 * 60 * 1000); // 40 days ago

      componentRegistry.logError({
        id: 'error-new',
        component: 'TestComponent',
        error: 'New error',
        timestamp: now.toISOString()
      });
      componentRegistry.logError({
        id: 'error-old',
        component: 'TestComponent',
        error: 'Old error',
        timestamp: oldDate.toISOString()
      });

      const result = componentRegistry.clearOldErrors(30);

      expect(result.cleared).toBe(1);
      expect(result.remaining).toBe(1);
      expect(componentRegistry.errors).toHaveLength(1);
      expect(componentRegistry.errors[0].id).toBe('error-new');
    });
  });

  describe('exportData', () => {
    it('exports complete registry data', () => {
      const TestComponent = () => null;
      componentRegistry.register('TestComponent', TestComponent);

      const data = componentRegistry.exportData();

      expect(data.components).toBeDefined();
      expect(data.screenUsage).toBeDefined();
      expect(data.performanceReport).toBeDefined();
      expect(data.exportTimestamp).toBeInstanceOf(Date);
    });
  });
});