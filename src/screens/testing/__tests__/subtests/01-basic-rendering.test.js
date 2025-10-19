/**
 * TestManager Sub-Test 01: Basic Rendering
 * Focus: Component mounting, unmounting, and basic render validation
 */

import React from 'react';
import { render, cleanup } from '@testing-library/react-native';
import TestManager from '../../TestManager';

// Mock only essential dependencies for basic rendering
jest.mock('../../../../core/registry', () => ({
  default: {
    ComponentRegistry: {
      getComponent: jest.fn(() => null),
      getAllComponents: jest.fn(() => []),
    }
  }
}));

describe('TestManager Sub-Test 01: Basic Rendering', () => {
  afterEach(() => {
    cleanup();
    jest.clearAllMocks();
  });

  test('01.1 - Should render without crashing', () => {
    const { getByText } = render(<TestManager />);
    expect(getByText('Test Manager')).toBeTruthy();
  });

  test('01.2 - Should display initial state correctly', () => {
    const { getByText } = render(<TestManager />);
    expect(getByText('Run All Tests')).toBeTruthy();
    expect(getByText('Total Tests: 0')).toBeTruthy();
  });

  test('01.3 - Should render test categories section', () => {
    const { getByText } = render(<TestManager />);
    expect(getByText('Test Categories')).toBeTruthy();
  });

  test('01.4 - Should render results section (initially hidden)', () => {
    const { queryByText } = render(<TestManager />);
    // Results should be hidden initially
    expect(queryByText('Test Results')).toBeFalsy();
  });

  test('01.5 - Should handle unmounting cleanly', () => {
    const { unmount } = render(<TestManager />);
    expect(() => unmount()).not.toThrow();
  });
});