/**
 * Simple Healthcare App - Fixed MIME Type Issue
 * Basic app structure to resolve bundling problems
 */
import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider as PaperProvider } from 'react-native-paper';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button, Card } from 'react-native-paper';
import { AuthProvider } from './src/models/auth/AuthContext';
import LoginScreen from './src/screens/auth/LoginScreen';
import ErrorBoundary from './src/shared/components/ui/ErrorBoundary';

// Simple App Content without complex theme dependencies
const AppContent = () => {
  const [currentScreen, setCurrentScreen] = useState('Login');
  const [currentUser, setCurrentUser] = useState(null);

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
      <PaperProvider>
        <AuthProvider>
          <AppContent />
          <StatusBar style="auto" />
        </AuthProvider>
      </PaperProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  container: {
    flex: 1,
    padding: 16,
  },
  navigationBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#2E7D9A',
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 4,
  },
  navTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  userInfo: {
    fontSize: 14,
    color: '#E3F2FD',
  },
  header: {
    marginBottom: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
  },
  welcomeText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  card: {
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  credentialText: {
    fontSize: 12,
    color: '#4CAF50',
    fontFamily: 'monospace',
    backgroundColor: '#F5F5F5',
    padding: 8,
    borderRadius: 4,
    marginVertical: 8,
  },
  button: {
    marginTop: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  buttonFlexed: {
    flex: 1,
  },
});