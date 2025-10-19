/**
 * Component Metrics Wrapper
 * Wraps components to automatically track performance metrics
 */

import React, { useEffect, useRef } from 'react';
import componentRegistry from './ComponentRegistry';

/**
 * Higher-order component that wraps components to track metrics
 */
export const withMetrics = (WrappedComponent, componentName, metadata = {}) => {
  const MetricsWrapper = React.forwardRef((props, ref) => {
    // Register component lazily when first used
    if (!componentRegistry.components.has(componentName)) {
      componentRegistry.register(componentName, WrappedComponent, metadata);
    }
    const mountTimeRef = useRef(null);
    const renderStartRef = useRef(null);
    const renderCountRef = useRef(0);

    // Track component mount/unmount
    useEffect(() => {
      const mountStart = performance.now();
      mountTimeRef.current = mountStart;

      // Track usage
      componentRegistry.trackUsage(componentName, getCurrentScreen(), props);

      return () => {
        const unmountTime = performance.now();
        const totalLoadTime = unmountTime - mountStart;
        componentRegistry.trackLoadTime(componentName, totalLoadTime);
      };
    }, []);

    // Track renders
    useEffect(() => {
      renderCountRef.current++;
      const renderStart = performance.now();
      renderStartRef.current = renderStart;

      return () => {
        const renderEnd = performance.now();
        const renderTime = renderEnd - renderStartRef.current;
        componentRegistry.trackRender(componentName, renderTime, Object.keys(props).length);
      };
    });

    // Error boundary for component errors
    try {
      return <WrappedComponent {...props} ref={ref} />;
    } catch (error) {
      componentRegistry.trackError(componentName, error, {
        props: Object.keys(props),
        renderCount: renderCountRef.current,
        screen: getCurrentScreen()
      });
      throw error; // Re-throw to let error boundaries handle it
    }
  });

  MetricsWrapper.displayName = `withMetrics(${componentName})`;

  // Copy static methods
  Object.assign(MetricsWrapper, WrappedComponent);

  return MetricsWrapper;
};

/**
 * Hook to track component metrics manually
 */
export const useComponentMetrics = (componentName) => {
  const startTimeRef = useRef(null);

  useEffect(() => {
    startTimeRef.current = performance.now();

    return () => {
      if (startTimeRef.current) {
        const endTime = performance.now();
        const loadTime = endTime - startTimeRef.current;
        componentRegistry.trackLoadTime(componentName, loadTime);
      }
    };
  }, [componentName]);

  const trackRender = (renderTime) => {
    componentRegistry.trackRender(componentName, renderTime);
  };

  const trackError = (error, context = {}) => {
    componentRegistry.trackError(componentName, error, context);
  };

  return {
    trackRender,
    trackError
  };
};

/**
 * Utility to get current screen name from navigation
 */
const getCurrentScreen = () => {
  try {
    // Try to get screen name from React Navigation
    const navigation = require('@react-navigation/native').useNavigation();
    if (navigation) {
      const state = navigation.getState();
      const currentRoute = state.routes[state.index];
      return currentRoute.name || 'Unknown';
    }
  } catch (error) {
    // Fallback if navigation is not available
  }

  // Try to get from window location
  if (typeof window !== 'undefined' && window.location) {
    return window.location.pathname || 'WebScreen';
  }

  return 'UnknownScreen';
};

/**
 * Performance monitoring utilities
 */
export const PerformanceMonitor = {
  /**
   * Measure component size (approximate)
   */
  measureComponentSize: (componentName, component) => {
    try {
      // Simple heuristic: estimate size based on source code length
      const componentString = component.toString();
      const sizeInBytes = new Blob([componentString]).size;
      componentRegistry.trackSize(componentName, sizeInBytes);
      return sizeInBytes;
    } catch (error) {
      console.warn('Failed to measure component size:', error);
      return 0;
    }
  },

  /**
   * Get component performance report
   */
  getComponentReport: (componentName) => {
    return componentRegistry.getComponentStats(componentName);
  },

  /**
   * Get screen usage report
   */
  getScreenReport: (screenName) => {
    return componentRegistry.getScreenUsage(screenName);
  },

  /**
   * Get full performance report
   */
  getFullReport: () => {
    return componentRegistry.getPerformanceReport();
  },

  /**
   * Export analytics data
   */
  exportAnalytics: () => {
    return componentRegistry.exportData();
  }
};

export default withMetrics;