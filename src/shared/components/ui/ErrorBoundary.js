import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import PlatformUtils from '../../utils/PlatformUtils';

/**
 * Enhanced Error Boundary Component with Platform-Specific Handling
 * Catches JavaScript errors anywhere in the component tree
 * and displays a fallback UI instead of crashing the app
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      platformInfo: this.getPlatformInfo(),
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log error to console in development
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    // Platform-specific error handling
    this.handlePlatformSpecificError(error, errorInfo);

    this.setState({
      error,
      errorInfo,
    });
  }

  getPlatformInfo() {
    return {
      os: Platform.OS,
      version: Platform.Version,
      isTV: PlatformUtils.isTV,
      screenSize: PlatformUtils.screenSize,
      orientation: PlatformUtils.orientation,
      timestamp: new Date().toISOString(),
    };
  }

  handlePlatformSpecificError(error, errorInfo) {
    const platformInfo = this.getPlatformInfo();
    
    const errorReport = {
      error: error.toString(),
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      platform: platformInfo,
      userAgent: PlatformUtils.isWeb ? navigator.userAgent : null,
    };

    // Platform-specific error reporting
    if (PlatformUtils.isWeb) {
      this.handleWebError(errorReport);
    } else if (PlatformUtils.isTV) {
      this.handleTVError(errorReport);
    } else if (PlatformUtils.isMobile) {
      this.handleMobileError(errorReport);
    }

    // In production, send to error reporting service
    // e.g., Sentry.captureException(error, { extra: errorReport });
  }

  handleWebError(errorReport) {
    // Web-specific error handling
    console.group('🌐 Web Error Report');
    console.error('Error:', errorReport.error);
    console.info('Browser:', errorReport.userAgent);
    console.info('Platform Info:', errorReport.platform);
    console.groupEnd();

    // Could integrate with web analytics or error tracking
  }

  handleTVError(errorReport) {
    // TV-specific error handling
    console.group('📺 TV Error Report');
    console.error('Error:', errorReport.error);
    console.info('TV Platform:', errorReport.platform.isAndroidTV ? 'Android TV' : 'Apple TV');
    console.info('Screen Size:', errorReport.platform.screenSize);
    console.groupEnd();

    // TV platforms might need special error reporting
  }

  handleMobileError(errorReport) {
    // Mobile-specific error handling
    console.group('📱 Mobile Error Report');
    console.error('Error:', errorReport.error);
    console.info('Platform:', errorReport.platform.os);
    console.info('Version:', errorReport.platform.version);
    console.info('Orientation:', errorReport.platform.orientation);
    console.groupEnd();

    // Could integrate with crash analytics like Crashlytics
  }

  handleReset = () => {
    // Platform-specific reset actions
    PlatformUtils.handlePlatformSpecificAction(
      () => this.defaultReset(),
      {
        web: () => {
          // Web-specific reset (e.g., clear localStorage)
          if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.removeItem('error_state');
          }
          this.defaultReset();
        },
        tv: () => {
          // TV-specific reset
          this.defaultReset();
        },
        mobile: () => {
          // Mobile-specific reset
          this.defaultReset();
        },
      }
    );
  };

  defaultReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  getPlatformSpecificStyles() {
    return PlatformUtils.getPlatformSpecificStyles({
      web: {
        container: {
          minHeight: '100vh',
          cursor: 'default',
        },
        button: {
          cursor: 'pointer',
          outline: 'none',
        },
      },
      tv: {
        container: {
          paddingHorizontal: 80,
          paddingVertical: 60,
        },
        title: {
          fontSize: 32,
        },
        message: {
          fontSize: 20,
          lineHeight: 28,
        },
        button: {
          minHeight: 56,
          paddingHorizontal: 40,
        },
        buttonText: {
          fontSize: 18,
        },
      },
      mobile: {
        container: {
          paddingHorizontal: 20,
        },
        title: {
          fontSize: 24,
        },
        message: {
          fontSize: 16,
        },
      },
      default: {},
    });
  }

  renderPlatformSpecificActions() {
    const platformStyles = this.getPlatformSpecificStyles();
    
    return (
      <View style={styles.actionContainer}>
        <TouchableOpacity 
          style={[styles.button, platformStyles.button]} 
          onPress={this.handleReset}
          {...PlatformUtils.getAccessibilityProps('button')}
          {...PlatformUtils.getFocusableProps()}
        >
          <Text style={[styles.buttonText, platformStyles.buttonText]}>
            Try Again
          </Text>
        </TouchableOpacity>

        {this.props.onError && (
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton, platformStyles.button]}
            onPress={this.props.onError}
            {...PlatformUtils.getAccessibilityProps('button')}
            {...PlatformUtils.getFocusableProps()}
          >
            <Text style={[styles.secondaryButtonText, platformStyles.buttonText]}>
              Go to Home
            </Text>
          </TouchableOpacity>
        )}

        {PlatformUtils.isWeb && (
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton, platformStyles.button]}
            onPress={() => window.location.reload()}
            {...PlatformUtils.getAccessibilityProps('button')}
          >
            <Text style={[styles.secondaryButtonText, platformStyles.buttonText]}>
              Reload Page
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  render() {
    if (this.state.hasError) {
      const platformStyles = this.getPlatformSpecificStyles();
      const errorMessage = this.getErrorMessage();

      return (
        <View style={[styles.container, platformStyles.container]}>
          <Text style={styles.icon}>
            {PlatformUtils.isTV ? '📺' : PlatformUtils.isWeb ? '🌐' : '⚠️'}
          </Text>
          <Text style={[styles.title, platformStyles.title]}>
            {errorMessage.title}
          </Text>
          <Text style={[styles.message, platformStyles.message]}>
            {errorMessage.description}
          </Text>

          {__DEV__ && this.state.error && (
            <View style={styles.errorDetails}>
              <Text style={styles.errorTitle}>
                Error Details (Dev Only) - {this.state.platformInfo.os}:
              </Text>
              <Text style={styles.errorText}>{this.state.error.toString()}</Text>
              {this.state.errorInfo && (
                <Text style={styles.errorStack}>{this.state.errorInfo.componentStack}</Text>
              )}
              <Text style={styles.platformInfo}>
                Platform: {JSON.stringify(this.state.platformInfo, null, 2)}
              </Text>
            </View>
          )}

          {this.renderPlatformSpecificActions()}
        </View>
      );
    }

    return this.props.children;
  }

  getErrorMessage() {
    if (PlatformUtils.isTV) {
      return {
        title: 'Technical Difficulties',
        description: 'We\'re experiencing technical difficulties. Please use your remote to try again or return to the main menu.',
      };
    } else if (PlatformUtils.isWeb) {
      return {
        title: 'Page Error',
        description: 'Something went wrong while loading this page. Please try refreshing or navigate back to continue.',
      };
    } else {
      return {
        title: 'Something went wrong',
        description: 'We\'re sorry for the inconvenience. The error has been logged and we\'ll look into it.',
      };
    }
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  icon: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#757575',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  errorDetails: {
    backgroundColor: '#FFF3E0',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
    maxWidth: '90%',
    maxHeight: PlatformUtils.isTV ? 400 : 200,
  },
  errorTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E65100',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 12,
    color: '#E65100',
    fontFamily: PlatformUtils.isWeb ? 'monospace' : 'courier',
    marginBottom: 8,
  },
  errorStack: {
    fontSize: 10,
    color: '#757575',
    fontFamily: PlatformUtils.isWeb ? 'monospace' : 'courier',
    marginBottom: 8,
  },
  platformInfo: {
    fontSize: 10,
    color: '#9E9E9E',
    fontFamily: PlatformUtils.isWeb ? 'monospace' : 'courier',
  },
  actionContainer: {
    alignItems: 'center',
    width: '100%',
  },
  button: {
    backgroundColor: '#00C1CA',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 8,
    marginTop: 8,
    minWidth: PlatformUtils.isTV ? 300 : 200,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#00C1CA',
  },
  secondaryButtonText: {
    color: '#00C1CA',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ErrorBoundary;
