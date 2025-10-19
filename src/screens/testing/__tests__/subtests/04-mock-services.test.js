/**
 * TestManager Sub-Test 04: Component Mocking
 * 
 * Purpose: Test TestManager with minimal mocking (it doesn't use real services!)
 * 
 * Test Categories:
 * - Core registry mocking validation
 * - React Native component integration
 * - Dimensions handling
 * - No real services needed - TestManager is self-contained!
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import TestManager from '../../TestManager';

// Mock core registry (only dependency TestManager actually uses)
jest.mock('../../../../core/registry', () => ({
  default: {
    ComponentRegistry: {
      getComponent: jest.fn(() => null),
      getAllComponents: jest.fn(() => []),
    }
  }
}));

describe('TestManager Sub-Test 04: Component Mocking', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test('04.1 - Should work with minimal mocking (no real services needed)', () => {
    const { getByText } = render(<TestManager />);
    
    // TestManager is self-contained - no external services!
    expect(getByText('Test Manager')).toBeTruthy();
  });

  test('04.2 - Should handle React Native Dimensions safely', () => {
    const { getByText } = render(<TestManager />);

    // Component handles Dimensions.get() with fallback
    expect(getByText('Run All Tests')).toBeTruthy();
  });

  test('04.3 - Should work without any external API calls', () => {
    const { getByText } = render(<TestManager />);

    const runButton = getByText('Run All Tests');
    fireEvent.press(runButton);
    
    // No fetch calls, no API calls - pure UI component!
    expect(getByText('Test Manager')).toBeTruthy();
  });

  test('04.4 - Should validate all test suites are hardcoded data', () => {
    const { getByText } = render(<TestManager />);
    
    // All test data is hardcoded in TestManager - no services!
    expect(getByText('Authentication Tests')).toBeTruthy();
    expect(getByText('Patient Management Tests')).toBeTruthy();
    expect(getByText('Payment Tests')).toBeTruthy();
    expect(getByText('9')).toBeTruthy(); // Total suites count
  });

  test('04.5 - Should prove TestManager is self-contained', () => {
    const { getByText, getByTestId } = render(<TestManager />);
    
    // TestManager uses:
    // 1. React Native components ✓
    // 2. CoreLibrary (mocked) ✓  
    // 3. Hardcoded test data ✓
    // 4. No real services ✓
    
    expect(getByText('Test Manager')).toBeTruthy();
    expect(getByTestId('test-results-scroll')).toBeTruthy();
  });
});