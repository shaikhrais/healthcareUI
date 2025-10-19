import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert, Text, View } from 'react-native';
import ErrorManager, { withErrorBoundary, ErrorBoundaryProvider } from '../ErrorManager';
import { CoreLibrary } from '../../core/registry';

// Mock Alert
jest.mock('react-native/Libraries/Alert/Alert', () => ({
  alert: jest.fn(),
}));

// Mock CoreLibrary
jest.mock('../../core/registry', () => ({
  CoreLibrary: {
    logError: jest.fn(),
    reportError: jest.fn(),
  },
}));

describe('ErrorManager', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders children when no error occurs', () => {
    const TestComponent = () => <Text>Test Content</Text>;
    const { getByText } = render(
      <ErrorManager componentName="TestComponent">
        <TestComponent />
      </ErrorManager>
    );

    expect(getByText('Test Content')).toBeTruthy();
  });

  it('renders error fallback UI when error occurs', () => {
    const ThrowError = () => {
      throw new Error('Test error');
    };

    const { getByText } = render(
      <ErrorManager componentName="ThrowError">
        <ThrowError />
      </ErrorManager>
    );

    expect(getByText('Oops! Something went wrong')).toBeTruthy();
    expect(getByText('This component encountered an error and couldn\'t load properly.')).toBeTruthy();
  });

  it('logs error to CoreLibrary when error occurs', () => {
    const ThrowError = () => {
      throw new Error('Test error');
    };

    render(
      <ErrorManager componentName="ThrowError">
        <ThrowError />
      </ErrorManager>
    );

    expect(CoreLibrary.logError).toHaveBeenCalledWith(
      expect.objectContaining({
        component: 'ThrowError',
        error: 'Test error',
        libraryAttributes: expect.any(Object)
      })
    );
  });

  it('shows alert when error occurs', () => {
    const ThrowError = () => {
      throw new Error('Test error');
    };

    render(
      <ErrorManager componentName="ThrowError">
        <ThrowError />
      </ErrorManager>
    );

    expect(Alert.alert).toHaveBeenCalledWith(
      'Component Error',
      'Something went wrong. Please try again or contact support if the problem persists.',
      expect.any(Array)
    );
  });

  it('handles retry functionality', async () => {
    let throwCount = 0;
    const RetryComponent = () => {
      throwCount++;
      if (throwCount === 1) {
        throw new Error('Test error');
      }
      return <Text>Success</Text>;
    };

    const { getByText, rerender } = render(
      <ErrorManager componentName="RetryComponent" maxRetries={1}>
        <RetryComponent key={throwCount} />
      </ErrorManager>
    );

    // Initially shows error
    expect(getByText('Oops! Something went wrong')).toBeTruthy();

    // Mock alert button press for retry
    const alertMock = Alert.alert;
    const retryButton = alertMock.mock.calls[0][2][0]; // Retry button
    retryButton.onPress();

    // Rerender to check if component recovers
    rerender(
      <ErrorManager componentName="RetryComponent" maxRetries={1}>
        <RetryComponent key={throwCount} />
      </ErrorManager>
    );

    await waitFor(() => {
      expect(getByText('Success')).toBeTruthy();
    });
  });

  it('handles report functionality', () => {
    const ThrowError = () => {
      throw new Error('Test error');
    };

    render(
      <ErrorManager componentName="ThrowError">
        <ThrowError />
      </ErrorManager>
    );

    const alertMock = Alert.alert;
    const reportButton = alertMock.mock.calls[0][2][1]; // Report button
    reportButton.onPress();

    expect(CoreLibrary.reportError).toHaveBeenCalled();
  });

  it('respects maxRetries limit', () => {
    const AlwaysThrowError = () => {
      throw new Error('Persistent error');
    };

    render(
      <ErrorManager componentName="AlwaysThrowError" maxRetries={2}>
        <AlwaysThrowError />
      </ErrorManager>
    );

    const alertMock = Alert.alert;

    // Should have one alert after initial error
    expect(alertMock).toHaveBeenCalledTimes(1);

    // First retry - should show retry alert
    alertMock.mock.calls[0][2][0].onPress(); // Retry button
    expect(alertMock).toHaveBeenCalledTimes(2); // Second alert for retry

    // Second retry - should show another retry alert
    alertMock.mock.calls[1][2][0].onPress(); // Retry button
    expect(alertMock).toHaveBeenCalledTimes(3); // Third alert for retry

    // Third retry should show max retries message
    alertMock.mock.calls[2][2][0].onPress(); // Retry button
    expect(Alert.alert).toHaveBeenLastCalledWith('Maximum retries reached', 'Please contact support for assistance.');
  });

  it('uses custom fallback message', () => {
    const ThrowError = () => {
      throw new Error('Test error');
    };

    const { getByText } = render(
      <ErrorManager
        componentName="ThrowError"
        fallbackMessage="Custom error message"
      >
        <ThrowError />
      </ErrorManager>
    );

    expect(getByText('Custom error message')).toBeTruthy();
  });

  it('includes library attributes in error log', () => {
    const ThrowError = () => {
      throw new Error('Test error');
    };

    const libraryAttributes = {
      version: '1.0.0',
      category: 'test',
      customProp: 'value'
    };

    render(
      <ErrorManager
        componentName="ThrowError"
        libraryAttributes={libraryAttributes}
      >
        <ThrowError />
      </ErrorManager>
    );

    expect(CoreLibrary.logError).toHaveBeenCalledWith(
      expect.objectContaining({
        libraryAttributes: expect.objectContaining(libraryAttributes)
      })
    );
  });
});

describe('withErrorBoundary HOC', () => {
  it('wraps component with ErrorManager', () => {
    const TestComponent = () => <Text>Test</Text>;
    const WrappedComponent = withErrorBoundary(TestComponent);

    const { getByText } = render(
      <WrappedComponent componentName="TestComponent" />
    );

    expect(getByText('Test')).toBeTruthy();
  });

  it('passes props correctly to wrapped component', () => {
    const TestComponent = ({ message }) => <Text>{message}</Text>;
    const WrappedComponent = withErrorBoundary(TestComponent);

    const { getByText } = render(
      <WrappedComponent
        componentName="TestComponent"
        message="Hello World"
      />
    );

    expect(getByText('Hello World')).toBeTruthy();
  });

  it('handles errors in wrapped component', () => {
    const ThrowError = () => {
      throw new Error('Wrapped error');
    };
    const WrappedComponent = withErrorBoundary(ThrowError);

    const { getByText } = render(
      <WrappedComponent componentName="ThrowError" />
    );

    expect(getByText('Oops! Something went wrong')).toBeTruthy();
  });
});

describe('ErrorBoundaryProvider', () => {
  it('provides error boundary context to children', () => {
    const TestComponent = () => <Text>Provider Test</Text>;

    const { getByText } = render(
      <ErrorBoundaryProvider>
        <TestComponent />
      </ErrorBoundaryProvider>
    );

    expect(getByText('Provider Test')).toBeTruthy();
  });

  it('handles errors in provider children', () => {
    const ThrowError = () => {
      throw new Error('Provider error');
    };

    render(
      <ErrorBoundaryProvider>
        <ThrowError />
      </ErrorBoundaryProvider>
    );

    expect(CoreLibrary.logError).toHaveBeenCalledWith(
      expect.objectContaining({
        component: 'AppRoot'
      })
    );
  });
});