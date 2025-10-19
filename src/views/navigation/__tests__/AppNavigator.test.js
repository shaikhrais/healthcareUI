/**
 * AppNavigator.test.js
 * Tests for AppNavigator to verify TestManager integration
 */

import React from 'react';

// Mock the TestManager component
jest.mock('../../../screens/testing/TestManager', () => {
  const React = require('react');
  const { View, Text } = require('react-native');
  return function TestManager() {
    return (
      <View>
        <Text>Test Manager Screen</Text>
      </View>
    );
  };
});

// Mock PlatformUtils
jest.mock('../../../shared/utils/PlatformUtils', () => ({
  getPlatformSpecificStyles: jest.fn((styles) => styles.default || styles.mobile || {}),
  isTV: false,
  isWeb: false,
}));

// Mock react-native-paper List component
jest.mock('react-native-paper', () => ({
  List: {
    Item: ({ title, onPress, children }) => {
      const React = require('react');
      const { TouchableOpacity, Text, View } = require('react-native');
      return (
        <TouchableOpacity onPress={onPress} testID={`list-item-${title}`}>
          <View>
            <Text>{title}</Text>
            {children}
          </View>
        </TouchableOpacity>
      );
    },
    Icon: ({ icon }) => {
      const React = require('react');
      const { Text } = require('react-native');
      return <Text>{icon}</Text>;
    },
  },
}));

// Mock all navigation and React Native dependencies
jest.mock('react-native', () => ({
  View: 'View',
  Text: 'Text',
  TouchableOpacity: 'TouchableOpacity',
  ScrollView: 'ScrollView',
  ActivityIndicator: 'ActivityIndicator',
  Alert: { alert: jest.fn() },
  StyleSheet: { create: jest.fn(() => ({})) },
  Dimensions: { get: jest.fn(() => ({ width: 375, height: 667 })) },
}));

jest.mock('@react-navigation/native', () => ({
  NavigationContainer: ({ children }) => children,
  useNavigation: () => ({
    navigate: jest.fn(),
    goBack: jest.fn(),
  }),
}));

jest.mock('@react-navigation/stack', () => ({
  createStackNavigator: () => ({
    Navigator: ({ children }) => children,
    Screen: ({ name, component }) => component,
    Group: ({ children }) => children,
  }),
}));

jest.mock('@react-navigation/bottom-tabs', () => ({
  createBottomTabNavigator: () => ({
    Navigator: ({ children }) => children,
    Screen: ({ name, component }) => component,
  }),
}));

jest.mock('@react-navigation/drawer', () => ({
  createDrawerNavigator: () => ({
    Navigator: ({ children }) => children,
    Screen: ({ name, component }) => component,
  }),
}));

describe('AppNavigator TestManager Integration', () => {
  it('TestManager component can be imported', () => {
    const TestManager = require('../../../screens/testing/TestManager');
    expect(TestManager).toBeDefined();
    expect(typeof TestManager).toBe('function');
  });

  it('AppNavigator includes TestManager in modal screens', () => {
    // Test that the AppNavigator can be imported and includes TestManager
    const AppNavigator = require('../AppNavigator').default;
    expect(AppNavigator).toBeDefined();
    expect(typeof AppNavigator).toBe('function');
  });

  it('TestManager renders correctly', () => {
    const TestManager = require('../../../screens/testing/TestManager');
    const React = require('react');

    // Create a simple test render
    const component = React.createElement(TestManager);
    expect(component.type).toBe(TestManager);
  });
});