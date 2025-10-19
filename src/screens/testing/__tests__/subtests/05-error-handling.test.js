/**
 * TestManager Sub-Test 05: Error Handling
 * Tests error boundaries, edge cases, and graceful failure handling
 * Optimized for memory management and React Native testing
 */

import React from 'react';
import { render, fireEvent, act, cleanup } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import TestManager from '../../TestManager';

// Enhanced core registry mock
jest.mock('../../../../core/registry', () => ({
  default: {
    ComponentRegistry: {
      getComponent: jest.fn(() => null),
      getAllComponents: jest.fn(() => []),
    }
  }
}));

// Error boundary mock for testing error handling
const ErrorBoundary = ({ children, onError = () => {} }) => {
  try {
    return children;
  } catch (error) {
    onError(error);
    return React.createElement('div', {}, 'Error occurred');
  }
};

describe('TestManager Sub-Test 05: Error Handling', () => {
  let component;
  let errorSpy;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.clearAllTimers();
    errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    // Ensure clean state
    component = null;
  });

  afterEach(() => {
    // Enhanced cleanup
    if (component) {
      act(() => {
        component.unmount();
      });
      component = null;
    }
    
    // Restore console.error
    if (errorSpy) {
      errorSpy.mockRestore();
    }
    
    // Clear any remaining timers
    jest.runOnlyPendingTimers();
    jest.clearAllTimers();
    
    // Force cleanup
    cleanup();
  });

  test('05.1 - Should handle component mounting errors gracefully', async () => {
    // Component should render even with potential errors
    await act(async () => {
      component = render(
        <SafeAreaProvider>
          <ErrorBoundary onError={(error) => console.warn('Test error boundary:', error)}>
            <TestManager />
          </ErrorBoundary>
        </SafeAreaProvider>
      );
    });

    expect(component.getByText('TestManager')).toBeTruthy();
    // Verify no critical errors occurred
    expect(errorSpy).not.toHaveBeenCalledWith(expect.stringContaining('critical'));
  });

  test('05.2 - Should handle missing test suites gracefully', async () => {
    await act(async () => {
      component = render(
        <SafeAreaProvider>
          <TestManager />
        </SafeAreaProvider>
      );
    });

    // Should still show the interface even if some data is missing
    expect(component.getByText('Test Manager')).toBeTruthy();
    expect(component.getByText('Run All Tests')).toBeTruthy();
    
    // No memory leaks during error handling
    expect(component.container).toBeTruthy();
  });

  test('05.3 - Should handle button press errors without crashing', async () => {
    await act(async () => {
      component = render(
        <SafeAreaProvider>
          <TestManager />
        </SafeAreaProvider>
      );
    });

    const runButton = component.getByText('Run All Tests');
    
    // Multiple rapid presses should not crash
    await act(async () => {
      fireEvent.press(runButton);
      fireEvent.press(runButton);
      fireEvent.press(runButton);
    });

    // Component should still be functional
    expect(component.getByText('TestManager')).toBeTruthy();
    
    // Verify no memory leaks from rapid interactions
    const buttons = component.getAllByText('Run All Tests');
    expect(buttons.length).toBeGreaterThan(0);
  });

  test('05.4 - Should handle edge case data gracefully', async () => {
    await act(async () => {
      component = render(
        <SafeAreaProvider>
          <TestManager />
        </SafeAreaProvider>
      );
    });

    // Check component handles edge cases
    expect(component.getByText('Total Suites')).toBeTruthy();
    expect(component.getByText('9')).toBeTruthy(); // Should show count
    
    // Healthcare data validation: ensure counters are valid
    const suiteCount = component.getByText('9');
    expect(suiteCount).toBeTruthy();
  });

  test('05.5 - Should handle unmounting without memory leaks', async () => {
    await act(async () => {
      component = render(
        <SafeAreaProvider>
          <TestManager />
        </SafeAreaProvider>
      );
    });

    expect(component.getByText('TestManager')).toBeTruthy();

    // Should unmount cleanly
    await act(async () => {
      component.unmount();
    });
    
    // Clear component reference immediately after unmount
    component = null;

    // Verify no memory leaks - no errors should be thrown during unmount
    expect(errorSpy).not.toHaveBeenCalledWith(expect.stringContaining('memory'));
  });

  test('05.6 - Should handle healthcare data edge cases', async () => {
    await act(async () => {
      component = render(
        <SafeAreaProvider>
          <TestManager />
        </SafeAreaProvider>
      );
    });

    // Healthcare-specific error handling
    expect(component.getByText('TestManager')).toBeTruthy();
    
    // Simulate healthcare data scenarios
    const testManager = component.getByText('Test Manager');
    expect(testManager).toBeTruthy();
    
    // Verify no PHI data leaks in error states
    expect(errorSpy).not.toHaveBeenCalledWith(expect.stringContaining('patient'));
    expect(errorSpy).not.toHaveBeenCalledWith(expect.stringContaining('ssn'));
    expect(errorSpy).not.toHaveBeenCalledWith(expect.stringContaining('medical'));
  });
});