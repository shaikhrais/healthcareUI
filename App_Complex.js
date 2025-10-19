import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider as PaperProvider } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from './src/models/auth/AuthContext';
import AppNavigator from './src/views/navigation/AppNavigator';
import StartupCheckController from './src/controllers/StartupCheckController';
import ErrorBoundary from './src/shared/components/ui/ErrorBoundary';
import CrossPlatformFixes from './src/shared/utils/CrossPlatformFixes';
import { theme } from './src/shared/theme/theme';

export default function App() {
  useEffect(() => {
    // Initialize cross-platform fixes when app starts
    CrossPlatformFixes.initializeAll();
  }, []);

  return (
    <ErrorBoundary>
      <PaperProvider theme={theme}>
        <AuthProvider>
          <NavigationContainer>
            <StartupCheckController />
            <StatusBar style="auto" />
          </NavigationContainer>
        </AuthProvider>
      </PaperProvider>
    </ErrorBoundary>
  );
}
