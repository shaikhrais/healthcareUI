import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider as PaperProvider } from 'react-native-paper';
import { AuthProvider } from './src/models/auth/AuthContext';
import LoginScreen from './src/screens/auth/LoginScreen';
import ErrorBoundary from './src/shared/components/ui/ErrorBoundary';
import { theme } from './src/shared/theme/theme';

export default function App() {
  return (
    <ErrorBoundary>
      <PaperProvider theme={theme}>
        <AuthProvider>
          <LoginScreen />
          <StatusBar style="auto" />
        </AuthProvider>
      </PaperProvider>
    </ErrorBoundary>
  );
}