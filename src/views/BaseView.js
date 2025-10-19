/**
 * Base View Class for MVC Architecture
 * Provides common functionality for all views
 */
import React, { Component } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import PlatformUtils from '../shared/utils/PlatformUtils';
import CrossPlatformFixes from '../shared/utils/CrossPlatformFixes';
import { ResponsiveContainer } from '../shared/components/ResponsiveComponents';
import { TVNavigationWrapper } from '../shared/components/TVNavigationComponents';
import OfflineIndicator from '../shared/components/ui/OfflineIndicator';

export class BaseView extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      errors: {},
      data: {},
      isOffline: false,
      syncStatus: 'idle',
    };
    this.controller = null;
  }

  componentDidMount() {
    this.setupController();
    this.setupEventListeners();
  }

  componentWillUnmount() {
    this.cleanup();
  }

  setupController() {
    // Override in child classes to set up controller
  }

  setupEventListeners() {
    if (this.controller) {
      this.controller.on('loadingChanged', this.handleLoadingChange);
      this.controller.on('errorChanged', this.handleErrorChange);
      this.controller.on('errorsCleared', this.handleErrorsCleared);
      this.controller.on('navigate', this.handleNavigation);
      this.controller.on('toast', this.handleToast);
      this.controller.on('modal', this.handleModal);
      this.controller.on('offlineChanged', this.handleOfflineChange);
      this.controller.on('syncStatusChanged', this.handleSyncStatusChange);
    }
  }

  cleanup() {
    if (this.controller) {
      this.controller.removeListener('loadingChanged', this.handleLoadingChange);
      this.controller.removeListener('errorChanged', this.handleErrorChange);
      this.controller.removeListener('errorsCleared', this.handleErrorsCleared);
      this.controller.removeListener('navigate', this.handleNavigation);
      this.controller.removeListener('toast', this.handleToast);
      this.controller.removeListener('modal', this.handleModal);
      this.controller.removeListener('offlineChanged', this.handleOfflineChange);
      this.controller.removeListener('syncStatusChanged', this.handleSyncStatusChange);
    }
  }

  handleLoadingChange = (isLoading) => {
    this.setState({ isLoading });
  };

  handleErrorChange = (field, error) => {
    this.setState(prevState => ({
      errors: {
        ...prevState.errors,
        [field]: error,
      },
    }));
  };

  handleErrorsCleared = () => {
    this.setState({ errors: {} });
  };

  handleNavigation = (route, params) => {
    if (this.props.navigation) {
      this.props.navigation.navigate(route, params);
    }
  };

  handleToast = ({ message, type }) => {
    // Handle toast notifications - could use a toast library
    console.log(`Toast (${type}): ${message}`);
  };

  handleModal = ({ name, data, visible }) => {
    // Handle modal display
    this.setState(prevState => ({
      modals: {
        ...prevState.modals,
        [name]: { visible, data },
      },
    }));
  };

  handleOfflineChange = (isOffline) => {
    this.setState({ isOffline });
  };

  handleSyncStatusChange = (syncStatus) => {
    this.setState({ syncStatus });
  };

  handleRetrySync = () => {
    if (this.controller && this.controller.retrySync) {
      this.controller.retrySync();
    }
  };

  setLoading(loading) {
    this.setState({ isLoading: loading });
  }

  setError(field, error) {
    this.setState(prevState => ({
      errors: {
        ...prevState.errors,
        [field]: error,
      },
    }));
  }

  clearErrors() {
    this.setState({ errors: {} });
  }

  getCommonStyles() {
    return StyleSheet.create({
      container: {
        flex: 1,
        backgroundColor: '#ffffff',
        ...PlatformUtils.getPlatformSpecificStyles({
          web: {
            minHeight: '100vh',
          },
          tv: {
            paddingHorizontal: 60,
            paddingVertical: 40,
          },
          mobile: {
            paddingHorizontal: 16,
            paddingVertical: 8,
          },
          default: {},
        }),
      },
      content: {
        flex: 1,
        padding: 20,
      },
      header: {
        paddingVertical: 20,
        paddingHorizontal: 16,
        backgroundColor: '#667eea',
        ...PlatformUtils.getPlatformSpecificStyles({
          tv: {
            paddingVertical: 30,
            paddingHorizontal: 60,
          },
          default: {},
        }),
      },
      headerTitle: {
        fontSize: PlatformUtils.isTV ? 28 : 20,
        fontWeight: '600',
        color: '#ffffff',
        textAlign: 'center',
      },
      section: {
        marginVertical: 16,
        padding: 16,
        backgroundColor: '#f8f9fa',
        borderRadius: 8,
      },
      sectionTitle: {
        fontSize: PlatformUtils.isTV ? 20 : 16,
        fontWeight: '600',
        color: '#212529',
        marginBottom: 12,
      },
      errorText: {
        color: '#dc3545',
        fontSize: 14,
        marginTop: 4,
      },
      loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
      },
      loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#6c757d',
      },
    });
  }

  renderWithWrapper(content) {
    const safeAreaProps = CrossPlatformFixes.getSafeAreaProps();
    
    return (
      <TVNavigationWrapper style={safeAreaProps.style}>
        <ResponsiveContainer>
          {content}
          <OfflineIndicator
            isOffline={this.state.isOffline}
            syncStatus={this.state.syncStatus}
            onRetrySync={this.handleRetrySync}
          />
        </ResponsiveContainer>
      </TVNavigationWrapper>
    );
  }

  renderLoading() {
    const styles = this.getCommonStyles();
    
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  renderError(error) {
    const styles = this.getCommonStyles();
    
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  render() {
    // Override in child classes
    return this.renderWithWrapper(
      <View style={this.getCommonStyles().container}>
        <Text>Base View - Override render method</Text>
      </View>
    );
  }
}

export default BaseView;