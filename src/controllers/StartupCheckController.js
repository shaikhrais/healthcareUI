/**
 * Startup Check Controller
 * Handles initial app startup checks, authentication verification, and navigation
 */
import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Text } from 'react-native-paper';
import { useAuth } from '../models/auth/AuthContext';
import AppNavigator from '../views/navigation/AppNavigator';

const StartupCheckController = () => {
  const { user, isLoading, checkAuthStatus } = useAuth();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Check authentication status
        await checkAuthStatus();
        
        // Add any other startup checks here
        // - Check app version updates
        // - Verify network connectivity
        // - Initialize analytics
        // - Load user preferences
        
        setTimeout(() => {
          setIsInitializing(false);
        }, 1000); // Minimum splash time
      } catch (error) {
        console.error('App initialization error:', error);
        setIsInitializing(false);
      }
    };

    initializeApp();
  }, []);

  // Show loading screen during initialization
  if (isInitializing || isLoading) {
    return (
      <View style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#667eea'
      }}>
        <ActivityIndicator size="large" color="#ffffff" />
        <Text style={{
          color: '#ffffff',
          marginTop: 16,
          fontSize: 16,
          fontWeight: '600'
        }}>
          Loading Healthcare App...
        </Text>
      </View>
    );
  }

  // Return the main app navigator
  return <AppNavigator />;
};

export default StartupCheckController;