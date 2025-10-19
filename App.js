/**
 * Theme-Enabled Healthcare App
 * Integrated with dynamic theme system and database persistence
 */
import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider as PaperProvider } from 'react-native-paper';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button, Card, FAB } from 'react-native-paper';
import { ThemeProvider, useTheme, useThemedStyles } from './src/shared/contexts/ThemeContext';
import { AuthProvider } from './src/models/auth/AuthContext';
import LoginScreen from './src/screens/auth/LoginScreen';
import ErrorBoundary from './src/shared/components/ui/ErrorBoundary';

// Theme-enabled App Content
const AppContent = () => {
  const [currentScreen, setCurrentScreen] = useState('Login');
  const [currentUser, setCurrentUser] = useState(null);
  
  // Get theme colors and utilities
  const { theme, themeId, setTheme, followSystem } = useTheme();
  
  // Create themed styles
  const styles = useThemedStyles((theme) => StyleSheet.create({
    appContainer: {
      flex: 1,
      backgroundColor: theme.colors.background.default,
    },
    container: {
      flex: 1,
      padding: theme.spacing.md,
      backgroundColor: theme.colors.background.default,
    },
    navigationBar: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: theme.colors.primary.main,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      elevation: 4,
      ...theme.shadows.md,
    },
    navTitle: {
      fontSize: theme.typography.fontSize.lg,
      fontWeight: theme.typography.fontWeight.bold,
      color: theme.colors.primary.contrastText,
    },
    userInfo: {
      fontSize: theme.typography.fontSize.sm,
      color: theme.colors.primary.contrastText,
      opacity: 0.8,
    },
    header: {
      marginBottom: theme.spacing.lg,
      alignItems: 'center',
    },
    title: {
      fontSize: theme.typography.fontSize.xxxl,
      fontWeight: theme.typography.fontWeight.bold,
      color: theme.colors.text.primary,
      marginBottom: theme.spacing.sm,
    },
    welcomeText: {
      fontSize: theme.typography.fontSize.md,
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },
    card: {
      marginBottom: theme.spacing.md,
      borderRadius: theme.borderRadius.lg,
      elevation: 2,
      backgroundColor: theme.colors.surface.main,
      ...theme.shadows.md,
    },
    infoText: {
      fontSize: theme.typography.fontSize.sm,
      color: theme.colors.text.secondary,
      marginBottom: theme.spacing.xs,
      lineHeight: theme.typography.lineHeight.normal * theme.typography.fontSize.sm,
    },
    credentialText: {
      fontSize: theme.typography.fontSize.xs,
      color: theme.colors.success.main,
      fontFamily: theme.typography.fontFamily.monospace || 'monospace',
      backgroundColor: theme.colors.background.elevated,
      padding: theme.spacing.sm,
      borderRadius: theme.borderRadius.sm,
      marginVertical: theme.spacing.sm,
      borderWidth: 1,
      borderColor: theme.colors.divider,
    },
    button: {
      marginTop: theme.spacing.sm,
    },
    buttonRow: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.sm,
    },
    buttonFlexed: {
      flex: 1,
    },
    fab: {
      position: 'absolute',
      margin: theme.spacing.lg,
      right: 0,
      bottom: 0,
      zIndex: 1000,
      backgroundColor: theme.colors.secondary.main,
      elevation: 8,
      shadowColor: theme.colors.shadow,
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.3,
      shadowRadius: 6,
      borderRadius: 28,
      transform: [{ scale: 1 }],
    },
  }));

  const handleNavigation = (screen, params = {}) => {
    console.log('Navigating to:', screen, params);
    setCurrentScreen(screen);
    if (params.user) {
      setCurrentUser(params.user);
    }
  };

  const handleLogin = (user) => {
    console.log('Login successful:', user);
    setCurrentUser(user);
    setCurrentScreen('Dashboard');
  };

  const getThemeIcon = () => {
    if (followSystem) return 'theme-light-dark';
    switch (themeId) {
      case 'light': return 'white-balance-sunny';
      case 'dark': return 'weather-night';
      case 'highContrast': return 'contrast-box';
      case 'medical': return 'medical-bag';
      case 'calm': return 'spa';
      default: return 'palette';
    }
  };

  const cycleTheme = () => {
    const themes = ['system', 'light', 'dark', 'highContrast', 'medical', 'calm'];
    const displayTheme = followSystem ? 'system' : themeId;
    const currentIndex = themes.indexOf(displayTheme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case 'Login':
        return (
          <LoginScreen 
            onNavigate={handleNavigation}
            onLoginSuccess={handleLogin}
          />
        );
      
      case 'Dashboard':
      default:
        return (
          <ScrollView style={styles.container}>
            <View style={styles.header}>
              <Text style={styles.title}>Healthcare Dashboard</Text>
              {currentUser && (
                <Text style={styles.welcomeText}>
                  Welcome, {currentUser.firstName} {currentUser.lastName}!
                </Text>
              )}
            </View>

            <Card style={styles.card}>
              <Card.Title title="User Information" />
              <Card.Content>
                {currentUser ? (
                  <View>
                    <Text style={styles.infoText}>Email: {currentUser.email}</Text>
                    <Text style={styles.infoText}>Role: {currentUser.role}</Text>
                    <Text style={styles.infoText}>Department: {currentUser.department}</Text>
                  </View>
                ) : (
                  <Text style={styles.infoText}>No user logged in</Text>
                )}
              </Card.Content>
            </Card>

            <Card style={styles.card}>
              <Card.Title title="Authentication Test" />
              <Card.Content>
                <Text style={styles.infoText}>
                  The login system is working! You can test with these credentials:
                </Text>
                <Text style={styles.credentialText}>
                  • owner@healthcare.demo / Owner123!{'\n'}
                  • patient@healthcare.demo / Patient123!{'\n'}
                  • doctor@healthcare.demo / demo123
                </Text>
                <Button 
                  mode="outlined" 
                  onPress={() => setCurrentScreen('Login')}
                  style={styles.button}
                >
                  Back to Login
                </Button>
              </Card.Content>
            </Card>

            <Card style={styles.card}>
              <Card.Title title="Quick Actions" />
              <Card.Content>
                <View style={styles.buttonRow}>
                  <Button 
                    mode="contained" 
                    onPress={() => alert('Feature coming soon!')}
                    style={[styles.button, styles.buttonFlexed]}
                  >
                    View Patients
                  </Button>
                  <Button 
                    mode="contained" 
                    onPress={() => alert('Feature coming soon!')}
                    style={[styles.button, styles.buttonFlexed]}
                  >
                    Appointments
                  </Button>
                </View>
                <View style={styles.buttonRow}>
                  <Button 
                    mode="outlined" 
                    onPress={() => alert('Feature coming soon!')}
                    style={[styles.button, styles.buttonFlexed]}
                  >
                    Reports
                  </Button>
                  <Button 
                    mode="outlined" 
                    onPress={() => alert('Feature coming soon!')}
                    style={[styles.button, styles.buttonFlexed]}
                  >
                    Settings
                  </Button>
                </View>
              </Card.Content>
            </Card>
          </ScrollView>
        );
    }
  };

  return (
    <View style={styles.appContainer}>
      {/* Floating Theme Button */}
      <FAB
        icon={getThemeIcon()}
        label={followSystem ? `System (${themeId})` : themeId.charAt(0).toUpperCase() + themeId.slice(1)}
        style={styles.fab}
        onPress={cycleTheme}
        mode="elevated"
        size="medium"
        animated={true}
        variant="secondary"
      />

      {/* Simple Navigation Bar */}
      <View style={styles.navigationBar}>
        <Text style={styles.navTitle}>Healthcare Management</Text>
        {currentUser && (
          <Text style={styles.userInfo}>
            {currentUser.firstName} ({currentUser.role})
          </Text>
        )}
      </View>

      {/* Current Screen */}
      {renderCurrentScreen()}
    </View>
  );
};

// Main App Component with Providers
export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <PaperProvider>
          <AuthProvider>
            <AppContent />
            <StatusBar style="auto" />
          </AuthProvider>
        </PaperProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

