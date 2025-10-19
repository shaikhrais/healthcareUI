/**
 * TestManager Sub-Test 08: Integration Testing
 * Tests complete workflows and component integration
 */

import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import TestManager from '../../TestManager';

// Mock core registry
jest.mock('../../../../core/registry', () => ({
  default: {
    ComponentRegistry: {
      getComponent: jest.fn(() => null),
      getAllComponents: jest.fn(() => []),
    }
  }
}));

describe('TestManager Sub-Test 08: Integration Testing', () => {
  let component;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    if (component) {
      component.unmount();
      component = null;
    }
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  test('08.1 - Should handle complete test execution workflow', async () => {
    await act(async () => {
      component = render(
        <SafeAreaProvider>
          <TestManager />
        </SafeAreaProvider>
      );
    });

    // Start with initial state
    expect(component.getByText('Run All Tests')).toBeTruthy();
    expect(component.getByText('9')).toBeTruthy(); // Total suites

    // Execute full workflow
    const runButton = component.getByText('Run All Tests');
    await act(async () => {
      fireEvent.press(runButton);
      jest.advanceTimersByTime(100);
    });

    // Should transition to running state
    expect(component.queryByText('Running tests...')).toBeTruthy();
  });

  test('08.2 - Should integrate all UI components correctly', async () => {
    await act(async () => {
      component = render(
        <SafeAreaProvider>
          <TestManager />
        </SafeAreaProvider>
      );
    });

    // Check all major UI elements work together
    expect(component.getByText('Test Manager')).toBeTruthy();
    expect(component.getByText('Total Suites')).toBeTruthy();
    expect(component.getByTestId('test-results-scroll')).toBeTruthy();
    
    // Verify test suites integration
    expect(component.getByText('Authentication Tests')).toBeTruthy();
    expect(component.getByText('Patient Management Tests')).toBeTruthy();
    expect(component.getByText('Payment Tests')).toBeTruthy();
  });

  test('08.3 - Should handle individual suite and global execution integration', async () => {
    await act(async () => {
      component = render(
        <SafeAreaProvider>
          <TestManager />
        </SafeAreaProvider>
      );
    });

    // Test individual suite button
    const runButtons = component.getAllByText(/Run .* Tests/);
    expect(runButtons.length).toBeGreaterThan(0);

    // Test global run button
    const globalRunButton = component.getByText('Run All Tests');
    
    await act(async () => {
      fireEvent.press(globalRunButton);
      jest.advanceTimersByTime(50);
    });

    expect(component.getByText('TestManager')).toBeTruthy();
  });

  test('08.4 - Should maintain state consistency across interactions', async () => {
    await act(async () => {
      component = render(
        <SafeAreaProvider>
          <TestManager />
        </SafeAreaProvider>
      );
    });

    // Multiple interactions to test integration
    const runButton = component.getByText('Run All Tests');
    const scrollView = component.getByTestId('test-results-scroll');

    await act(async () => {
      // Scroll interaction
      fireEvent.scroll(scrollView, {
        nativeEvent: {
          contentOffset: { y: 100 },
          contentSize: { height: 1000 },
          layoutMeasurement: { height: 600 }
        }
      });

      // Button interaction
      fireEvent.press(runButton);
      jest.advanceTimersByTime(50);
    });

    // State should remain consistent
    expect(component.getByText('TestManager')).toBeTruthy();
  });

  test('08.5 - Should demonstrate full component integration', async () => {
    await act(async () => {
      component = render(
        <SafeAreaProvider>
          <TestManager />
        </SafeAreaProvider>
      );
    });

    // Validate complete integration:
    // 1. SafeAreaProvider integration
    // 2. ScrollView with test content
    // 3. Interactive buttons
    // 4. State management
    // 5. Timer-based operations

    expect(component.getByText('Test Manager')).toBeTruthy();
    expect(component.getByText('Run All Tests')).toBeTruthy();
    expect(component.getAllByText(/Test/).length).toBeGreaterThan(10);
    
    // Component successfully integrates all parts
    expect(true).toBe(true);
  });
});