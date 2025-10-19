import React from 'react';
import { jest } from '@jest/globals';
import { configure } from '@testing-library/react-native';

// Configure testing library for better queries and performance
configure({
  testIdAttribute: 'testID',
});

// Mock timers globally to prevent leaks - CRITICAL for React Native
jest.useFakeTimers();

// Healthcare Component Mock Factory
const createHealthcareComponentMock = (componentName) => {
  return React.forwardRef((props, ref) => {
    return React.createElement('View', {
      testID: `mock-${componentName.toLowerCase()}`,
      accessibilityLabel: componentName,
      ref,
      ...props
    }, props.children || componentName);
  });
};

// Enhanced React Native mocks to prevent timer leaks - SIMPLIFIED
jest.mock('react-native', () => ({
  Platform: {
    OS: 'ios',
    select: jest.fn((config) => config.ios),
  },
  Dimensions: {
    get: jest.fn(() => ({ width: 375, height: 667 })),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  },
  PixelRatio: {
    get: jest.fn(() => 2),
    getPixelSizeForLayoutSize: jest.fn((size) => size * 2),
    roundToNearestPixel: jest.fn((size) => Math.round(size)),
  },
  StatusBar: {
    setBarStyle: jest.fn(),
    setBackgroundColor: jest.fn(),
  },
  StyleSheet: {
    create: jest.fn((styles) => styles),
    flatten: jest.fn((style) => style),
  },
  View: 'View',
  Text: 'Text',
  ScrollView: 'ScrollView',
  TouchableOpacity: 'TouchableOpacity',
  TouchableHighlight: 'TouchableHighlight',
  FlatList: 'FlatList',
  Image: 'Image',
  TextInput: 'TextInput',
  ActivityIndicator: 'ActivityIndicator',
  Alert: {
    alert: jest.fn((title, message, buttons) => {
      if (buttons && buttons[0] && buttons[0].onPress) {
        buttons[0].onPress();
      }
    }),
  },
  Animated: {
    timing: jest.fn(() => ({
      start: jest.fn((callback) => callback && callback()),
      stop: jest.fn(),
      reset: jest.fn(),
    })),
    Value: jest.fn(() => ({
      setValue: jest.fn(),
      addListener: jest.fn(() => 'listener-id'),
      removeListener: jest.fn(),
      removeAllListeners: jest.fn(),
      interpolate: jest.fn(() => 'mock-interpolated-value'),
    })),
    createAnimatedComponent: jest.fn((component) => component),
    View: 'Animated.View',
    Text: 'Animated.Text',
    ScrollView: 'Animated.ScrollView',
    FlatList: 'Animated.FlatList',
    spring: jest.fn(() => ({
      start: jest.fn((callback) => callback && callback()),
      stop: jest.fn(),
      reset: jest.fn(),
    })),
    decay: jest.fn(() => ({
      start: jest.fn((callback) => callback && callback()),
      stop: jest.fn(),
      reset: jest.fn(),
    })),
  },
  InteractionManager: {
    runAfterInteractions: jest.fn((callback) => {
      if (callback) callback();
      return { cancel: jest.fn() };
    }),
  },
  Keyboard: {
    dismiss: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
  },
  BackHandler: {
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  },
}));

// Mock expo-router
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    canGoBack: jest.fn(() => true),
  }),
  useLocalSearchParams: () => ({}),
  useSearchParams: () => ({}),
  usePathname: () => '/',
  Link: 'Link',
  Stack: {
    Screen: 'Stack.Screen',
  },
  Tabs: {
    Screen: 'Tabs.Screen',
  },
}));

// Mock @react-native-async-storage/async-storage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
  getAllKeys: jest.fn(() => Promise.resolve([])),
  multiGet: jest.fn(() => Promise.resolve([])),
  multiSet: jest.fn(() => Promise.resolve()),
  multiRemove: jest.fn(() => Promise.resolve()),
}));

// Mock react-redux if needed
jest.mock('react-redux', () => ({
  Provider: ({ children }) => children,
  useSelector: jest.fn(() => ({})),
  useDispatch: jest.fn(() => jest.fn()),
}));

// Enhanced SafeAreaContext mock
jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  return {
    SafeAreaProvider: ({ children }) => React.createElement('SafeAreaProvider', {}, children),
    SafeAreaView: ({ children, style }) => React.createElement('View', { style }, children),
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

// Mock expo-status-bar to prevent import issues
jest.mock('expo-status-bar', () => ({
  StatusBar: ({ style, backgroundColor }) => null,
}));

// Mock expo-device for healthcare platform detection
jest.mock('expo-device', () => ({
  isDevice: true,
  brand: 'Apple',
  manufacturer: 'Apple',
  modelName: 'iPhone',
  modelId: 'iPhone12,1',
  deviceName: 'Test Device',
  deviceType: 2,
  osName: 'iOS',
  osVersion: '14.0',
}));

// Global cleanup after each test to prevent memory leaks
afterEach(() => {
  // Clear all mocks and timers
  jest.clearAllMocks();
  jest.clearAllTimers();
  
  // Force garbage collection if available
  if (global.gc) {
    global.gc();
  }
});