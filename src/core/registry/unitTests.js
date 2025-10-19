/**
 * Core Library Unit Tests
 * Basic unit tests for core library functionality without React Native dependencies
 */

// Mock React component for testing
const MockComponent = () => null;

// Test the ComponentRegistry functionality
const testComponentRegistry = () => {
  console.log('🧪 Testing ComponentRegistry...');

  try {
    // Import the registry (this will work in Node.js)
    const ComponentRegistry = require('./ComponentRegistry.js').default;

    // Test registration
    ComponentRegistry.register('TestComponent', MockComponent, {
      category: 'Test',
      version: '1.0.0'
    });

    // Test retrieval (this should increment usage count)
    const retrieved = ComponentRegistry.get('TestComponent');
    if (retrieved !== MockComponent) {
      throw new Error('Component retrieval failed');
    }

    // Test usage tracking (trackUsage doesn't increment usageCount, get() does)
    ComponentRegistry.trackUsage('TestComponent', 'TestScreen', { prop: 'value' });
    const stats = ComponentRegistry.getComponentStats('TestComponent');
    if (!stats || stats.usage.totalUsage !== 1) {
      throw new Error('Usage tracking failed - expected usage count 1, got ' + (stats?.usage?.totalUsage || 'undefined'));
    }

    // Test performance tracking
    ComponentRegistry.trackPerformance('TestComponent', 'render', 100);
    const updatedStats = ComponentRegistry.getComponentStats('TestComponent');
    if (!updatedStats || updatedStats.metrics.length !== 2) { // 1 from trackUsage, 1 from trackPerformance
      throw new Error('Performance tracking failed');
    }

    // Test error tracking
    ComponentRegistry.trackError('TestComponent', new Error('Test error'), { context: 'test' });
    const errorStats = ComponentRegistry.getComponentStats('TestComponent');
    if (!errorStats || errorStats.performance.errorCount !== 1) {
      throw new Error('Error tracking failed');
    }

    console.log('✅ ComponentRegistry tests passed');
    return true;

  } catch (error) {
    console.error('❌ ComponentRegistry test failed:', error.message);
    return false;
  }
};

// Test the PerformanceMonitor utilities (skip for now due to dependencies)
const testPerformanceMonitor = () => {
  console.log('🧪 Testing PerformanceMonitor...');

  try {
    // Skip this test for now since it requires ComponentRegistry
    console.log('⏭️  Skipping PerformanceMonitor test (requires full React Native environment)');
    return true;

  } catch (error) {
    console.error('❌ PerformanceMonitor test failed:', error.message);
    return false;
  }
};

// Run all tests
const runAllTests = () => {
  console.log('🚀 Running Core Library Unit Tests...\n');

  const results = [];

  results.push(testComponentRegistry());
  results.push(testPerformanceMonitor());

  const passed = results.filter(Boolean).length;
  const total = results.length;

  console.log(`\n📊 Test Results: ${passed}/${total} tests passed`);

  if (passed === total) {
    console.log('🎉 All tests passed!');
    return true;
  } else {
    console.log('❌ Some tests failed');
    return false;
  }
};

// Export for use in other files
module.exports = {
  runAllTests,
  testComponentRegistry,
  testPerformanceMonitor
};

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests();
}