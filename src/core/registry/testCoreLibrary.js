/**
 * Core Library Integration Test
 * Tests the component registry and metrics tracking functionality
 */

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { ComponentRegistry, withMetrics, PerformanceMonitor } from '../core/registry';

// Mock component for testing
const TestComponent = ({ title, onPress }) => {
  return (
    <TouchableOpacity onPress={onPress} style={{ padding: 20, backgroundColor: '#f0f0f0', margin: 10 }}>
      <Text>{title}</Text>
    </TouchableOpacity>
  );
};

// Test function to verify core library functionality
export const testCoreLibraryIntegration = () => {
  console.log('🧪 Testing Core Library Integration...');

  try {
    // Test 1: Component Registration
    console.log('📝 Testing component registration...');
    ComponentRegistry.register('TestComponent', TestComponent, {
      category: 'Test Components',
      version: '1.0.0'
    });

    const registered = ComponentRegistry.get('TestComponent');
    if (registered !== TestComponent) {
      throw new Error('Component registration failed');
    }
    console.log('✅ Component registration works');

    // Test 2: Component Metrics Wrapper
    console.log('📊 Testing component metrics wrapper...');
    const WrappedComponent = withMetrics(TestComponent, 'WrappedTestComponent');
    if (!WrappedComponent) {
      throw new Error('Component wrapping failed');
    }
    console.log('✅ Component metrics wrapper works');

    // Test 3: Usage Tracking
    console.log('📈 Testing usage tracking...');
    ComponentRegistry.trackUsage('TestComponent', 'TestScreen', { title: 'Test' });
    const stats = ComponentRegistry.getComponentStats('TestComponent');
    if (!stats || stats.usageCount !== 1) {
      throw new Error('Usage tracking failed');
    }
    console.log('✅ Usage tracking works');

    // Test 4: Performance Tracking
    console.log('⚡ Testing performance tracking...');
    ComponentRegistry.trackPerformance('TestComponent', 'render', 100);
    const updatedStats = ComponentRegistry.getComponentStats('TestComponent');
    if (!updatedStats || !updatedStats.renderCount) {
      throw new Error('Performance tracking failed');
    }
    console.log('✅ Performance tracking works');

    // Test 5: Bundle Size Calculation
    console.log('📦 Testing bundle size calculation...');
    const size = PerformanceMonitor.BundleSizeCalculator.calculateComponentSize('TestComponent', TestComponent);
    if (!size || size.original <= 0) {
      throw new Error('Bundle size calculation failed');
    }
    console.log('✅ Bundle size calculation works');

    // Test 6: Analytics Export
    console.log('📊 Testing analytics export...');
    const analytics = ComponentRegistry.exportData();
    if (!analytics || !analytics.components) {
      throw new Error('Analytics export failed');
    }
    console.log('✅ Analytics export works');

    console.log('🎉 All Core Library tests passed!');
    return true;

  } catch (error) {
    console.error('❌ Core Library test failed:', error);
    return false;
  }
};

// Test component for manual testing
export const CoreLibraryTestScreen = () => {
  const [testResults, setTestResults] = React.useState(null);

  const runTests = () => {
    const results = testCoreLibraryIntegration();
    setTestResults(results);
  };

  return (
    <View style={{ flex: 1, padding: 20, backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>
        Core Library Test
      </Text>

      <TouchableOpacity
        onPress={runTests}
        style={{
          backgroundColor: '#007AFF',
          padding: 15,
          borderRadius: 8,
          marginBottom: 20
        }}
      >
        <Text style={{ color: '#fff', textAlign: 'center', fontSize: 16 }}>
          Run Integration Tests
        </Text>
      </TouchableOpacity>

      {testResults !== null && (
        <View style={{
          padding: 15,
          borderRadius: 8,
          backgroundColor: testResults ? '#d4edda' : '#f8d7da',
          borderWidth: 1,
          borderColor: testResults ? '#c3e6cb' : '#f5c6cb'
        }}>
          <Text style={{
            fontSize: 16,
            color: testResults ? '#155724' : '#721c24'
          }}>
            {testResults ? '✅ All tests passed!' : '❌ Tests failed!'}
          </Text>
        </View>
      )}

      <Text style={{ fontSize: 14, color: '#666', marginTop: 20 }}>
        Check console logs for detailed test results.
      </Text>
    </View>
  );
};

export default CoreLibraryTestScreen;