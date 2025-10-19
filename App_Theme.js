/**
 * Theme-Enabled Healthcare App
 * Demonstrates theme selection and saves preferences to database
 */
import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider as PaperProvider } from 'react-native-paper';
import { View, StyleSheet } from 'react-native';
import { Text, Button, Card } from 'react-native-paper';
import { ThemeProvider, useTheme } from './src/shared/contexts/ThemeContext';
import { AuthProvider } from './src/models/auth/AuthContext';
import LoginScreen from './src/screens/auth/LoginScreen';
import ThemeSelectionScreen from './src/screens/settings/ThemeSelectionScreen';
import ThemeDemoApp from './src/components/demo/ThemeDemoApp';
import ErrorBoundary from './src/shared/components/ui/ErrorBoundary';

// Main App Content
const AppContent = () => {
  const [currentScreen, setCurrentScreen] = useState('Demo'); // Start with demo
  const [currentUser, setCurrentUser] = useState({
    id: 'demo_user_001',
    email: 'demo@healthcare.demo',
    firstName: 'Demo',
    lastName: 'User',
    role: 'patient'
  });

  const { theme, themeId } = useTheme();

  const handleNavigation = (screen, params = {}) => {
    setCurrentScreen(screen);
    if (params.user) {
      setCurrentUser(params.user);
    }
  };

  const handleLogin = (user) => {
    setCurrentUser(user);
    setCurrentScreen('Demo');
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
      
      case 'ThemeSelection':
        return (
          <ThemeSelectionScreen
            user={currentUser}
            onClose={() => setCurrentScreen('Demo')}
            onThemeChange={(newTheme) => {
              console.log('Theme changed to:', newTheme.id);
            }}
          />
        );
      
      case 'Demo':
      default:
        return <ThemeDemoApp />;
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme?.colors?.background?.default || '#FFFFFF',
    },
    navigationBar: {
      flexDirection: 'row',
      backgroundColor: theme?.colors?.surface?.main || '#FFFFFF',
      borderBottomWidth: 1,
      borderBottomColor: theme?.colors?.divider || '#E0E0E0',
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
    navButton: {
      marginRight: 8,
    },
    userInfo: {
      fontSize: 12,
      color: theme?.colors?.text?.secondary || '#666',
      marginLeft: 'auto',
      alignSelf: 'center',
    },
  });

  return (
    <View style={styles.container}>
      {/* Simple Navigation Bar */}
      <View style={styles.navigationBar}>
        <Button 
          mode={currentScreen === 'Demo' ? 'contained' : 'outlined'}
          onPress={() => setCurrentScreen('Demo')}
          style={styles.navButton}
          compact
        >
          Demo
        </Button>
        
        <Button 
          mode={currentScreen === 'ThemeSelection' ? 'contained' : 'outlined'}
          onPress={() => setCurrentScreen('ThemeSelection')}
          style={styles.navButton}
          compact
        >
          Themes
        </Button>
        
        <Button 
          mode={currentScreen === 'Login' ? 'contained' : 'outlined'}
          onPress={() => setCurrentScreen('Login')}
          style={styles.navButton}
          compact
        >
          Login
        </Button>

        <Text style={styles.userInfo}>
          {currentUser?.firstName} | {themeId}
        </Text>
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
      <ThemeProvider initialUserId="demo_user_001">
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