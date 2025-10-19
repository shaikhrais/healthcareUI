/**
 * Dashboard Screen - Healthcare Application Main Dashboard
 * Minimal functional implementation for testing
 */
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';

const DashboardScreen = ({ navigation }) => {
  const [stats] = useState({
    totalPatients: 1247,
    todayAppointments: 23,
    pendingTasks: 8,
    criticalAlerts: 2,
  });

  return (
    <ScrollView style={styles.container} testID="dashboard-screen">
      <Text style={styles.title}>Healthcare Dashboard</Text>
      
      <View style={styles.statsContainer}>
        <View style={styles.statCard} testID="total-patients-card">
          <Text style={styles.statNumber}>{stats.totalPatients}</Text>
          <Text style={styles.statLabel}>Total Patients</Text>
        </View>
        
        <View style={styles.statCard} testID="appointments-card">
          <Text style={styles.statNumber}>{stats.todayAppointments}</Text>
          <Text style={styles.statLabel}>Today's Appointments</Text>
        </View>
        
        <View style={styles.statCard} testID="pending-tasks-card">
          <Text style={styles.statNumber}>{stats.pendingTasks}</Text>
          <Text style={styles.statLabel}>Pending Tasks</Text>
        </View>
        
        <View style={styles.statCard} testID="critical-alerts-card">
          <Text style={styles.statNumber}>{stats.criticalAlerts}</Text>
          <Text style={styles.statLabel}>Critical Alerts</Text>
        </View>
      </View>

      <View style={styles.quickActions}>
        <TouchableOpacity 
          style={styles.actionButton} 
          testID="add-patient-button"
          onPress={() => navigation?.navigate?.('PatientRegistration')}
        >
          <Text style={styles.actionButtonText}>Add Patient</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionButton}
          testID="view-appointments-button"
          onPress={() => navigation?.navigate?.('Appointments')}
        >
          <Text style={styles.actionButtonText}>View Appointments</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionButton}
          testID="emergency-button"
          onPress={() => navigation?.navigate?.('Emergency')}
        >
          <Text style={styles.actionButtonText}>Emergency</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: 30,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  statCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '48%',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#3498db',
    textAlign: 'center',
  },
  statLabel: {
    fontSize: 14,
    color: '#7f8c8d',
    textAlign: 'center',
    marginTop: 5,
  },
  quickActions: {
    marginTop: 20,
  },
  actionButton: {
    backgroundColor: '#3498db',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    alignItems: 'center',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default DashboardScreen;