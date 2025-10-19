/**
 * Healthcare App Component - Main Application Entry Point
 * Enhanced functional implementation for comprehensive testing
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const App = ({ children, navigation }) => {
  return (
    <View style={styles.container} testID="app-container">
      <Text style={styles.title} testID="app-title">
        Healthcare Management System
      </Text>
      <Text style={styles.subtitle} testID="app-subtitle">
        Welcome to HealthCare UI
      </Text>
      
      <View style={styles.statusContainer} testID="app-status">
        <Text style={styles.statusText}>System Status: Online</Text>
        <Text style={styles.versionText}>Version: 1.0.0</Text>
      </View>
      
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 20,
  },
  statusContainer: {
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e1e8ed',
    marginTop: 20,
  },
  statusText: {
    fontSize: 14,
    color: '#27ae60',
    fontWeight: '600',
  },
  versionText: {
    fontSize: 12,
    color: '#95a5a6',
    marginTop: 5,
  },
});

export default App;