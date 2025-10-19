import React, { Component } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { CoreLibrary } from '../core/registry';

/**
 * ErrorManager - A comprehensive error handling wrapper for all components
 * Provides graceful error handling, logging, and recovery mechanisms
 * Integrates with CoreLibrary for error tracking and analytics
 */
class ErrorManager extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: 0
    };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Log error to CoreLibrary analytics
    CoreLibrary.logError({
      component: this.props.componentName || 'Unknown',
      error: error.message,
      stack: error.stack,
      errorInfo,
      timestamp: new Date().toISOString(),
      userAgent: 'React Native',
      libraryAttributes: this.props.libraryAttributes || {}
    });

    this.setState({
      error,
      errorInfo
    });

    // Show user-friendly alert
    Alert.alert(
      'Component Error',
      'Something went wrong. Please try again or contact support if the problem persists.',
      [
        { text: 'Retry', onPress: this.handleRetry },
        { text: 'Report', onPress: this.handleReport },
        { text: 'OK', style: 'cancel' }
      ]
    );
  }

  handleRetry = () => {
    const { retryCount } = this.state;
    const maxRetries = this.props.maxRetries || 3;

    if (retryCount < maxRetries) {
      this.setState({
        hasError: false,
        error: null,
        errorInfo: null,
        retryCount: retryCount + 1
      });
    } else {
      Alert.alert('Maximum retries reached', 'Please contact support for assistance.');
    }
  };

  handleReport = () => {
    // Report error to external service
    CoreLibrary.reportError({
      error: this.state.error,
      errorInfo: this.state.errorInfo,
      componentName: this.props.componentName,
      libraryAttributes: this.props.libraryAttributes
    });
  };

  render() {
    if (this.state.hasError) {
      // Render fallback UI
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Oops! Something went wrong</Text>
          <Text style={styles.errorMessage}>
            {this.props.fallbackMessage || 'This component encountered an error and couldn\'t load properly.'}
          </Text>
          <Text style={styles.retryText}>
            Retry attempts: {this.state.retryCount} / {this.props.maxRetries || 3}
          </Text>
        </View>
      );
    }

    // Render children normally
    return this.props.children;
  }
}

/**
 * withErrorBoundary HOC - Wraps components with ErrorManager
 * @param {React.Component} WrappedComponent - The component to wrap
 * @param {Object} options - Configuration options
 */
export const withErrorBoundary = (WrappedComponent, options = {}) => {
  return class extends Component {
    render() {
      const {
        componentName = WrappedComponent.name,
        libraryAttributes = {},
        maxRetries = 3,
        fallbackMessage,
        ...restProps
      } = this.props;

      return (
        <ErrorManager
          componentName={componentName}
          libraryAttributes={{
            ...libraryAttributes,
            wrappedComponent: WrappedComponent.name,
            hocVersion: '1.0.0',
            errorBoundaryEnabled: true
          }}
          maxRetries={maxRetries}
          fallbackMessage={fallbackMessage}
        >
          <WrappedComponent {...restProps} />
        </ErrorManager>
      );
    }
  };
};

/**
 * ErrorBoundaryProvider - Context provider for global error handling
 */
export const ErrorBoundaryProvider = ({ children }) => {
  return (
    <ErrorManager
      componentName="AppRoot"
      libraryAttributes={{
        provider: 'ErrorBoundaryProvider',
        globalErrorHandling: true
      }}
    >
      {children}
    </ErrorManager>
  );
};

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f8f9fa'
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#dc3545',
    marginBottom: 10
  },
  errorMessage: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: 15
  },
  retryText: {
    fontSize: 14,
    color: '#17a2b8',
    fontStyle: 'italic'
  }
});

export default ErrorManager;