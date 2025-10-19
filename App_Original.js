import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider as PaperProvider } from 'react-native-paper';
import { AuthProvider } from './src/models/auth/AuthContext';
import LoginScreen from './src/screens/auth/LoginScreen';
import ForgotPasswordScreen from './src/screens/auth/ForgotPasswordScreen';
import RegisterScreen from './src/screens/auth/RegisterScreen';
import ErrorBoundary from './src/shared/components/ui/ErrorBoundary';
import { theme } from './src/shared/theme/theme';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('Login');

  const handleNavigation = (screen, params = {}) => {
    setCurrentScreen(screen);
  };

  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case 'Register':
        return (
          <RegisterScreen 
            onNavigate={handleNavigation}
            onNavigateToLogin={() => setCurrentScreen('Login')}
          />
        );
      case 'ForgotPassword':
        return (
          <ForgotPasswordScreen 
            onNavigate={handleNavigation}
            onNavigateToLogin={() => setCurrentScreen('Login')}
          />
        );
      case 'Login':
      default:
        return (
          <LoginScreen 
            onNavigate={handleNavigation}
            onNavigateToRegister={() => setCurrentScreen('Register')}
            onNavigateToForgotPassword={() => setCurrentScreen('ForgotPassword')}
          />
        );
    }
  };

  return (
    <ErrorBoundary>
      <PaperProvider theme={theme}>
        <AuthProvider>
          {renderCurrentScreen()}
          <StatusBar style="auto" />
        </AuthProvider>
      </PaperProvider>
    </ErrorBoundary>
  );
}