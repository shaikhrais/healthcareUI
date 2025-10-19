import React from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import SprintMetricsDashboard from '../components/SprintMetricsDashboard';

/**
 * Project Management Page
 * Displays Sprint Metrics Dashboard for sprint tracking and analytics
 */

const ProjectManagementPage = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <SprintMetricsDashboard sprintId="SPRINT-001" />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
  },
});

export default ProjectManagementPage;
