/**
 * Login Screen Component
 * Handles user authentication with email/password and biometric options
 */
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, FlatList } from 'react-native';
import { TextInput, Button, Card, Text, HelperText, Checkbox, Menu, Chip, Divider } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BaseView from '../../views/BaseView';
import PatientController from '../../controllers/patient/PatientController';
import PatientModel from '../../models/patient/PatientModel';
import UserModel from '../../models/auth/UserModel';
import BiometricAuth from '../../shared/components/ui/BiometricAuth';
import BiometricManager from '../../shared/utils/BiometricManager';
import PlatformUtils from '../../shared/utils/PlatformUtils';
import { errorHandler } from '../../shared/utilities/errorHandler';
import { getQuickLoginOptions, getAllRoles } from '../../shared/utils/userSeeder';
import { withTheme } from '../../shared/contexts/ThemeContext';

class LoginScreen extends BaseView {
  constructor(props) {
    super(props);
    // Initialize themed styles
    this.styles = createStyles(props.theme || {});
    this.state = {
      ...this.state,
      email: '',
      password: '',
      rememberMe: false,
      biometricAvailable: false,
      biometricType: 'Biometric',
      showBiometricPrompt: false,
      isBiometricLogin: false,
      showQuickLogin: false,
      showRoleSelector: false,
      quickLoginOptions: [],
      allRoles: [],
      selectedRole: null,
      roleMenuVisible: false,
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.initializeBiometric();
    this.loadQuickLoginOptions();
  }

  componentDidUpdate(prevProps) {
    // Update styles if theme changed (withTheme provides theme prop)
    if (this.props.theme !== prevProps.theme) {
      this.styles = createStyles(this.props.theme || {});
      this.forceUpdate();
    }
  }

  setupController() {
    this.model = new PatientModel();
    this.controller = new PatientController(this.model, this);
    this.userModel = new UserModel();
  }

  async loadQuickLoginOptions() {
    try {
      const quickOptions = getQuickLoginOptions();
      const roles = getAllRoles();
      
      this.setState({
        quickLoginOptions: quickOptions,
        allRoles: roles,
      });
    } catch (error) {
      errorHandler.logError(error, { operation: 'load quick login options', screen: 'LoginScreen' });
    }
  }

  async initializeBiometric() {
    try {
      const available = await BiometricManager.isBiometricAvailable();
      const type = available ? BiometricManager.getBiometricTypeName() : 'Biometric';

      this.setState({
        biometricAvailable: available,
        biometricType: type,
      });

      // Auto-show biometric prompt if available and user has logged in before
      if (available) {
        const hasLoggedInBefore = await this.checkPreviousLogin();
        if (hasLoggedInBefore) {
          setTimeout(() => {
            this.setState({ showBiometricPrompt: true });
          }, 1000);
        }
      }
    } catch (error) {
      errorHandler.logError(error, { operation: 'initialize biometric', screen: 'LoginScreen' });
    }
  }

  async checkPreviousLogin() {
    try {
      // Check if user has logged in before (you might store this in AsyncStorage)
      const lastLogin = await BiometricManager.getLastAuthTime();
      return lastLogin !== null;
    } catch (error) {
      return false;
    }
  }

  handleLogin = async () => {
    const { email, password } = this.state;
    
    console.log('🔐 Login attempt started:', { email });

    if (!email.trim()) {
      this.setError('email', 'Email is required');
      return;
    }

    if (!password.trim()) {
      this.setError('password', 'Password is required');
      return;
    }

    this.clearErrors();
    this.setState({ isLoading: true });

    try {
      console.log('🔑 Attempting authentication with UserModel...');
      
      // Try authentication with UserModel first
      const authenticatedUser = await this.userModel.authenticate(email, password);
      
      if (authenticatedUser) {
        console.log('✅ Authentication successful:', { 
          email: authenticatedUser.email, 
          role: authenticatedUser.role,
          name: `${authenticatedUser.firstName} ${authenticatedUser.lastName}`
        });
        
        // Store login preference if remember me is checked
        if (this.state.rememberMe) {
          await this.storeLoginPreference(email);
        }

        // Navigate based on user role
        this.navigateByRole(authenticatedUser.role, authenticatedUser);
        return;
      }

      console.log('⚠️ UserModel authentication failed, trying controller...');
      
      // Fallback to original controller method
      const result = await this.controller.login(email, password);

      if (result) {
        console.log('✅ Controller authentication successful');
        
        // Store login preference if remember me is checked
        if (this.state.rememberMe) {
          await this.storeLoginPreference(email);
        }

        // Navigate to dashboard
        this.navigate('Patient');
      } else {
        console.log('❌ All authentication methods failed');
        this.setError('general', 'Invalid email or password');
      }
    } catch (error) {
      console.error('💥 Login error:', error);
      errorHandler.logError(error, { operation: 'login', email, screen: 'LoginScreen' });
      this.setError('general', 'Login failed. Please try again.');
    } finally {
      this.setState({ isLoading: false });
    }
  };

  navigateByRole = (role, user) => {
    try {
      // Map roles to appropriate screen/navigation
      const roleNavigation = {
        'owner': 'OwnerDashboard',
        'full_access': 'AdminDashboard',
        'admin_billing': 'BillingDashboard',
        'admin_scheduling': 'SchedulingDashboard',
        'admin_reports': 'ReportsDashboard',
        'practitioner_frontdesk': 'PractitionerDashboard',
        'practitioner_limited': 'PractitionerLimitedDashboard',
        'frontdesk_only': 'FrontDeskDashboard',
        'billing_only': 'BillingDashboard',
        'scheduler_only': 'SchedulerDashboard',
        'support_staff': 'SupportDashboard',
        'patient': 'PatientDashboard',
        'no_access': 'NoAccessDashboard',
      };

      const targetScreen = roleNavigation[role] || 'Patient';
      this.navigate(targetScreen, { user });
    } catch (error) {
      errorHandler.logError(error, { operation: 'navigate by role', role, screen: 'LoginScreen' });
      this.navigate('Patient', { user });
    }
  };

  handleQuickLogin = async (loginOption) => {
    try {
      this.setState({ 
        email: loginOption.email,
        password: '', // Don't auto-fill password for security
        isLoading: true,
        showQuickLogin: false,
      });

      // Auto-authenticate with the seeded user
      const authenticatedUser = await this.userModel.authenticate(loginOption.email, 'demo123');
      
      if (authenticatedUser) {
        this.navigateByRole(authenticatedUser.role, authenticatedUser);
      } else {
        // Just fill the email and let user enter password
        this.setState({ isLoading: false });
      }
    } catch (error) {
      errorHandler.logError(error, { operation: 'quick login', email: loginOption.email, screen: 'LoginScreen' });
      this.setState({ isLoading: false });
    }
  };

  handleRoleSelection = (role) => {
    try {
      const selectedUser = this.state.quickLoginOptions.find(option => option.role === role);
      if (selectedUser) {
        this.setState({
          email: selectedUser.email,
          selectedRole: role,
          roleMenuVisible: false,
        });
      }
    } catch (error) {
      errorHandler.logError(error, { operation: 'role selection', role, screen: 'LoginScreen' });
    }
  };

  handleBiometricLogin = async () => {
    this.setState({ isBiometricLogin: true });

    const result = await this.controller.loginWithBiometrics();

    if (result) {
      this.navigate('Patient');
    }

    this.setState({ isBiometricLogin: false });
  };

  handleBiometricSuccess = (result) => {
    console.log('Biometric auth successful:', result);
    this.handleBiometricLogin();
  };

  handleBiometricFailure = (error) => {
    errorHandler.logError(error, { operation: 'biometric authentication', screen: 'LoginScreen' });
    this.setState({ showBiometricPrompt: false });
  };

  handleBiometricCancel = () => {
    this.setState({ showBiometricPrompt: false });
  };

  async storeLoginPreference(email) {
    // Store user preference for future logins
    try {
      // Implementation would store in AsyncStorage or secure storage
      console.log('Storing login preference for:', email);
    } catch (error) {
      errorHandler.logError(error, { operation: 'store login preference', screen: 'LoginScreen', email });
    }
  }

  navigateToRegister = () => {
    // For now, show an alert since we don't have navigation set up
    if (this.props.onNavigateToRegister) {
      this.props.onNavigateToRegister();
    } else {
      alert('Navigation to Register screen - please implement navigation');
    }
  };

  navigateToForgotPassword = () => {
    // For now, show an alert since we don't have navigation set up
    if (this.props.onNavigateToForgotPassword) {
      this.props.onNavigateToForgotPassword();
    } else {
      alert('Navigation to Forgot Password screen - please implement navigation');
    }
  };

  navigate = (screen, params = {}) => {
    // For now, show an alert since we don't have navigation set up
    if (this.props.onNavigate) {
      this.props.onNavigate(screen, params);
    } else {
      const user = params.user || {};
      const userInfo = user.role ? `\n\nUser: ${user.firstName} ${user.lastName}\nRole: ${user.role}\nEmail: ${user.email}` : '';
      alert(`✅ Login Successful!${userInfo}\n\n🚀 Would navigate to: ${screen}\n\n(Navigation system needs to be implemented)`);
    }
  };

  render() {
    const {
      email,
      password,
      rememberMe,
      biometricAvailable,
      biometricType,
      showBiometricPrompt,
      isBiometricLogin,
      showQuickLogin,
      showRoleSelector,
      quickLoginOptions,
      selectedRole,
      roleMenuVisible,
    } = this.state;

    const content = (
      <KeyboardAvoidingView
        style={this.styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={this.styles.scrollContent}>
          {/* Header */}
          <View style={this.styles.header}>
            <MaterialCommunityIcons
              name="medical-bag"
              size={64}
              color={this.props.theme?.colors?.primary?.main || "#667eea"}
              style={this.styles.logo}
            />
            <Text style={this.styles.title}>Welcome Back</Text>
            <Text style={this.styles.subtitle}>Sign in to your healthcare account</Text>
          </View>

          {/* Quick Access Toggle */}
          <View style={this.styles.toggleContainer}>
            <Button
              mode={showQuickLogin ? 'contained' : 'outlined'}
              onPress={() => this.setState({ showQuickLogin: !showQuickLogin, showRoleSelector: false })}
              style={this.styles.toggleButton}
              icon="flash"
              compact
            >
              Quick Login
            </Button>
            <Button
              mode={showRoleSelector ? 'contained' : 'outlined'}
              onPress={() => this.setState({ showRoleSelector: !showRoleSelector, showQuickLogin: false })}
              style={this.styles.toggleButton}
              icon="account-group"
              compact
            >
              Role Selector
            </Button>
          </View>

          {/* Quick Login Options */}
          {showQuickLogin && (
            <Card style={this.styles.quickLoginCard}>
              <Card.Content>
                <Text style={this.styles.quickLoginTitle}>Quick Login</Text>
                <Text style={this.styles.quickLoginSubtitle}>
                  Click any role to sign in instantly for testing
                </Text>
                <FlatList
                  data={quickLoginOptions}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item) => item.role}
                  renderItem={({ item }) => (
                    <View style={styles.quickLoginOption}>
                      <Button
                        mode="outlined"
                        onPress={() => this.handleQuickLogin(item)}
                        style={styles.quickLoginButton}
                        contentStyle={styles.quickLoginButtonContent}
                        labelStyle={styles.quickLoginButtonLabel}
                      >
                        {item.label}
                      </Button>
                      <Text style={styles.quickLoginDepartment}>{item.department}</Text>
                    </View>
                  )}
                  style={styles.quickLoginList}
                />
              </Card.Content>
            </Card>
          )}

          {/* Role Selector */}
          {showRoleSelector && (
            <Card style={styles.roleSelectorCard}>
              <Card.Content>
                <Text style={styles.roleSelectorTitle}>Select Your Role</Text>
                <Text style={styles.roleSelectorSubtitle}>
                  Choose your role to auto-fill login credentials
                </Text>
                
                <Menu
                  visible={roleMenuVisible}
                  onDismiss={() => this.setState({ roleMenuVisible: false })}
                  anchor={
                    <Button
                      mode="outlined"
                      onPress={() => this.setState({ roleMenuVisible: true })}
                      style={styles.roleMenuButton}
                      icon="chevron-down"
                      contentStyle={styles.roleMenuButtonContent}
                    >
                      {selectedRole ? 
                        quickLoginOptions.find(opt => opt.role === selectedRole)?.label || 'Select Role' :
                        'Select Role'
                      }
                    </Button>
                  }
                >
                  {quickLoginOptions.map((option) => (
                    <Menu.Item
                      key={option.role}
                      onPress={() => this.handleRoleSelection(option.role)}
                      title={option.label}
                      leadingIcon="account"
                    />
                  ))}
                </Menu>

                {selectedRole && (
                  <View style={styles.selectedRoleInfo}>
                    <Chip
                      icon="account"
                      style={styles.selectedRoleChip}
                    >
                      {quickLoginOptions.find(opt => opt.role === selectedRole)?.label}
                    </Chip>
                    <Text style={styles.selectedRoleDepartment}>
                      {quickLoginOptions.find(opt => opt.role === selectedRole)?.department}
                    </Text>
                  </View>
                )}
              </Card.Content>
            </Card>
          )}

          {/* Biometric Quick Login */}
          {showBiometricPrompt && biometricAvailable && (
            <Card style={styles.biometricCard}>
              <Card.Content>
                <Text style={styles.biometricTitle}>Quick Login</Text>
                <Text style={styles.biometricSubtitle}>
                  Use {biometricType} to sign in quickly
                </Text>
                <BiometricAuth
                  onSuccess={this.handleBiometricSuccess}
                  onFailure={this.handleBiometricFailure}
                  onCancel={this.handleBiometricCancel}
                  promptMessage={`Sign in with ${biometricType}`}
                  autoPrompt={true}
                  style={styles.biometricComponent}
                />
                <Button
                  mode="text"
                  onPress={() => this.setState({ showBiometricPrompt: false })}
                  style={styles.skipBiometricButton}
                >
                  Use Email Instead
                </Button>
              </Card.Content>
            </Card>
          )}

          {/* Login Form */}
          {!showBiometricPrompt && (
            <Card style={styles.loginCard}>
              <Card.Content>
                <Text style={styles.formTitle}>Sign In</Text>

                {/* Email Input */}
                <TextInput
                  label="Email"
                  value={email}
                  onChangeText={(text) => {
                    this.setState({ email: text });
                    this.clearErrors();
                  }}
                  mode="outlined"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.input}
                  error={!!this.state.errors.email}
                />
                <HelperText type="error" visible={!!this.state.errors.email}>
                  {this.state.errors.email}
                </HelperText>

                {/* Password Input */}
                <TextInput
                  label="Password"
                  value={password}
                  onChangeText={(text) => {
                    this.setState({ password: text });
                    this.clearErrors();
                  }}
                  mode="outlined"
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.input}
                  error={!!this.state.errors.password}
                />
                <HelperText type="error" visible={!!this.state.errors.password}>
                  {this.state.errors.password}
                </HelperText>

                {/* Demo Credentials Hint */}
                {selectedRole && (
                  <View style={styles.demoHint}>
                    <Text style={styles.demoHintText}>
                      💡 Demo Password: Use any password or leave blank for testing
                    </Text>
                  </View>
                )}

                {/* Remember Me & Forgot Password */}
                <View style={this.styles.optionsRow}>
                  <View style={this.styles.rememberMeContainer}>
                    <Checkbox
                      status={rememberMe ? 'checked' : 'unchecked'}
                      onPress={() => this.setState({ rememberMe: !rememberMe })}
                      color={this.props.theme?.colors?.primary?.main || "#667eea"}
                    />
                    <Text style={this.styles.rememberMeText}>Remember me</Text>
                  </View>
                  <Button
                    mode="text"
                    onPress={this.navigateToForgotPassword}
                    labelStyle={styles.forgotPasswordText}
                  >
                    Forgot Password?
                  </Button>
                </View>

                {/* Login Button */}
                <Button
                  mode="contained"
                  onPress={this.handleLogin}
                  loading={this.state.isLoading}
                  disabled={this.state.isLoading || isBiometricLogin}
                  style={styles.loginButton}
                  contentStyle={styles.loginButtonContent}
                >
                  {this.state.isLoading ? 'Signing In...' : 'Sign In'}
                </Button>

                {/* Biometric Login Option */}
                {biometricAvailable && (
                  <View style={styles.biometricSection}>
                    <View style={styles.divider}>
                      <View style={styles.dividerLine} />
                      <Text style={styles.dividerText}>or</Text>
                      <View style={styles.dividerLine} />
                    </View>

                    <Button
                      mode="outlined"
                      onPress={() => this.setState({ showBiometricPrompt: true })}
                      disabled={this.state.isLoading || isBiometricLogin}
                      style={styles.biometricButton}
                      contentStyle={styles.biometricButtonContent}
                      icon={({ size, color }) => (
                        <MaterialCommunityIcons
                          name={biometricType === 'Face ID' ? 'face-recognition' :
                                biometricType === 'Touch ID' ? 'fingerprint' : 'fingerprint'}
                          size={size}
                          color={color}
                        />
                      )}
                    >
                      Sign in with {biometricType}
                    </Button>
                  </View>
                )}

                {/* Register Link */}
                <View style={styles.registerContainer}>
                  <Text style={styles.registerText}>Don't have an account? </Text>
                  <Button
                    mode="text"
                    onPress={this.navigateToRegister}
                    labelStyle={styles.registerLink}
                  >
                    Sign Up
                  </Button>
                </View>
              </Card.Content>
            </Card>
          )}

          {/* General Error */}
          {this.state.errors.general && (
            <HelperText type="error" style={styles.generalError}>
              {this.state.errors.general}
            </HelperText>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    );

    return this.renderWithWrapper(content);
  }
}

const createStyles = (theme = {}) => {
  // Provide fallback theme structure if theme is undefined or incomplete
  const safeTheme = {
    colors: {
      background: { default: '#f8f9fa' },
      text: { primary: '#212529', secondary: '#6c757d' },
      primary: { main: '#667eea' },
      surface: { main: '#ffffff' },
      success: { main: '#28a745' },
      error: { main: '#dc3545' },
      divider: '#dee2e6',
      ...theme.colors
    },
    spacing: {
      xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 40, xxxl: 48,
      ...theme.spacing
    },
    typography: {
      fontSize: { xs: 12, sm: 14, md: 16, lg: 18, xl: 20, xxl: 24, xxxl: 28 },
      fontWeight: { normal: '400', medium: '500', semibold: '600', bold: '700' },
      ...theme.typography
    },
    borderRadius: { sm: 4, md: 8, lg: 12, ...theme.borderRadius },
    ...theme
  };

  return StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: safeTheme.colors.background.default,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: safeTheme.spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: safeTheme.spacing.xxl,
  },
  logo: {
    marginBottom: safeTheme.spacing.md,
  },
  title: {
    fontSize: safeTheme.typography.fontSize.xxxl,
    fontWeight: safeTheme.typography.fontWeight.bold,
    color: safeTheme.colors.text.primary,
    textAlign: 'center',
    marginBottom: safeTheme.spacing.sm,
  },
  subtitle: {
    fontSize: safeTheme.typography.fontSize.md,
    color: safeTheme.colors.text.secondary,
    textAlign: 'center',
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: safeTheme.spacing.md,
    gap: safeTheme.spacing.sm,
  },
  toggleButton: {
    flex: 1,
    marginHorizontal: safeTheme.spacing.xs,
  },
  quickLoginCard: {
    marginBottom: safeTheme.spacing.lg,
    elevation: 4,
    backgroundColor: safeTheme.colors.surface.main,
  },
  quickLoginTitle: {
    fontSize: safeTheme.typography.fontSize.xl,
    fontWeight: safeTheme.typography.fontWeight.semibold,
    color: safeTheme.colors.text.primary,
    textAlign: 'center',
    marginBottom: safeTheme.spacing.sm,
  },
  quickLoginSubtitle: {
    fontSize: safeTheme.typography.fontSize.sm,
    color: safeTheme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: safeTheme.spacing.md,
  },
  quickLoginList: {
    marginBottom: safeTheme.spacing.sm,
  },
  quickLoginOption: {
    alignItems: 'center',
    marginRight: safeTheme.spacing.sm,
    minWidth: 120,
  },
  quickLoginButton: {
    marginBottom: safeTheme.spacing.xs,
    borderColor: safeTheme.colors.primary.main,
  },
  quickLoginButtonContent: {
    paddingVertical: safeTheme.spacing.sm,
    paddingHorizontal: safeTheme.spacing.sm,
  },
  quickLoginButtonLabel: {
    fontSize: safeTheme.typography.fontSize.xs,
    textAlign: 'center',
  },
  quickLoginDepartment: {
    fontSize: safeTheme.typography.fontSize.xs,
    color: safeTheme.colors.text.secondary,
    textAlign: 'center',
    maxWidth: 100,
  },
  roleSelectorCard: {
    marginBottom: safeTheme.spacing.lg,
    elevation: 4,
    backgroundColor: safeTheme.colors.surface.main,
  },
  roleSelectorTitle: {
    fontSize: safeTheme.typography.fontSize.lg,
    fontWeight: safeTheme.typography.fontWeight.semibold,
    color: safeTheme.colors.text.primary,
    textAlign: 'center',
    marginBottom: safeTheme.spacing.sm,
  },
  roleSelectorSubtitle: {
    fontSize: safeTheme.typography.fontSize.md,
    color: safeTheme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: safeTheme.spacing.md,
  },
  roleMenuButton: {
    marginBottom: safeTheme.spacing.md,
    borderColor: safeTheme.colors.primary.main,
  },
  roleMenuButtonContent: {
    paddingVertical: safeTheme.spacing.sm,
  },
  selectedRoleInfo: {
    alignItems: 'center',
    marginTop: safeTheme.spacing.sm,
  },
  selectedRoleChip: {
    backgroundColor: safeTheme.colors.background.elevated || safeTheme.colors.surface.main,
    marginBottom: safeTheme.spacing.xs,
  },
  selectedRoleDepartment: {
    fontSize: safeTheme.typography.fontSize.xs,
    color: safeTheme.colors.text.secondary,
  },
  biometricCard: {
    marginBottom: safeTheme.spacing.lg,
    elevation: 4,
    backgroundColor: safeTheme.colors.surface.main,
  },
  biometricTitle: {
    fontSize: safeTheme.typography.fontSize.lg,
    fontWeight: safeTheme.typography.fontWeight.semibold,
    color: safeTheme.colors.text.primary,
    textAlign: 'center',
    marginBottom: safeTheme.spacing.sm,
  },
  biometricSubtitle: {
    fontSize: safeTheme.typography.fontSize.md,
    color: safeTheme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: safeTheme.spacing.md,
  },
  biometricComponent: {
    marginBottom: safeTheme.spacing.md,
  },
  skipBiometricButton: {
    alignSelf: 'center',
  },
  loginCard: {
    elevation: 4,
    backgroundColor: safeTheme.colors.surface.main,
  },
  formTitle: {
    fontSize: safeTheme.typography.fontSize.xxl,
    fontWeight: safeTheme.typography.fontWeight.semibold,
    color: safeTheme.colors.text.primary,
    textAlign: 'center',
    marginBottom: safeTheme.spacing.lg,
  },
  input: {
    marginBottom: safeTheme.spacing.sm,
  },
  demoHint: {
    backgroundColor: safeTheme.colors.success.background || '#e8f5e8',
    padding: safeTheme.spacing.md,
    borderRadius: safeTheme.borderRadius.md,
    marginBottom: safeTheme.spacing.md,
  },
  demoHintText: {
    fontSize: safeTheme.typography.fontSize.xs,
    color: safeTheme.colors.success.main,
    textAlign: 'center',
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: safeTheme.spacing.lg,
  },
  rememberMeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rememberMeText: {
    fontSize: safeTheme.typography.fontSize.md,
    color: safeTheme.colors.text.secondary,
    marginLeft: safeTheme.spacing.sm,
  },
  forgotPasswordText: {
    fontSize: safeTheme.typography.fontSize.md,
    color: safeTheme.colors.primary.main,
  },
  loginButton: {
    marginBottom: safeTheme.spacing.md,
    backgroundColor: safeTheme.colors.primary.main,
  },
  loginButtonContent: {
    paddingVertical: safeTheme.spacing.sm,
  },
  biometricSection: {
    marginTop: safeTheme.spacing.md,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: safeTheme.spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: safeTheme.colors.divider,
  },
  dividerText: {
    paddingHorizontal: safeTheme.spacing.md,
    fontSize: safeTheme.typography.fontSize.md,
    color: safeTheme.colors.text.secondary,
  },
  biometricButton: {
    borderColor: safeTheme.colors.primary.main,
  },
  biometricButtonContent: {
    paddingVertical: safeTheme.spacing.sm,
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: safeTheme.spacing.md,
  },
  registerText: {
    fontSize: safeTheme.typography.fontSize.md,
    color: safeTheme.colors.text.secondary,
  },
  registerLink: {
    fontSize: safeTheme.typography.fontSize.md,
    color: safeTheme.colors.primary.main,
  },
  generalError: {
    textAlign: 'center',
    marginTop: safeTheme.spacing.md,
    color: safeTheme.colors.error.main,
  },
  });
};

export default withTheme(LoginScreen);