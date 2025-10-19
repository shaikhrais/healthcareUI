import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { PieChart, DonutChart, BarChart, LineChart, ProgressChart } from './charts';

/**
 * SprintMetricsDashboard Component
 * Comprehensive dashboard displaying sprint metrics and analytics
 *
 * Usage:
 * <SprintMetricsDashboard sprintId="SPRINT-001" />
 */

const SprintMetricsDashboard = ({ sprintId }) => {
  const [loading, setLoading] = useState(true);
  const [sprintData, setSprintData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSprintMetrics();
  }, [sprintId]);

  const fetchSprintMetrics = async () => {
    try {
      setLoading(true);

      // Fetch real data from API
      const response = await fetch(`http://localhost:3001/api/sprint-metrics/${sprintId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch sprint metrics');
      }

      const data = await response.json();

      // Use API data directly (already in correct format)
      // Add mock velocity data for now since we need historical data
      const enrichedData = {
        ...data,
        velocity: [
          { label: 'Week 1', value: 12 },
          { label: 'Week 2', value: 18 },
          { label: 'Week 3', value: 22 },
        ],
      };

      setSprintData(enrichedData);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching sprint metrics:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Loading sprint metrics...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  if (!sprintData) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>No sprint data available</Text>
      </View>
    );
  }

  const { sprint, taskStatus, velocity, teamMembers } = sprintData;
  const completionPercentage = sprint.progress;

  return (
    <ScrollView style={styles.container}>
      {/* Sprint Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{sprint.name}</Text>
        <Text style={styles.headerSubtitle}>{sprint.sprintId}</Text>
      </View>

      {/* Overall Sprint Progress */}
      <View style={styles.section}>
        <ProgressChart
          progress={completionPercentage}
          size={180}
          title="Overall Sprint Progress"
          subtitle={`${sprint.storyPoints.completed} / ${sprint.storyPoints.total} Story Points`}
          color="#4CAF50"
          strokeWidth={16}
          showPercentage={true}
        />
      </View>

      {/* Task Status Breakdown */}
      <View style={styles.section}>
        <DonutChart
          data={taskStatus}
          size={220}
          title="Task Status Distribution"
          showLabels={true}
          showPercentages={true}
          innerRadiusRatio={0.6}
        />
      </View>

      {/* Velocity Trend */}
      <View style={styles.section}>
        <LineChart
          data={velocity}
          title="Weekly Velocity Trend"
          width={350}
          height={250}
          lineColor="#2196F3"
          showPoints={true}
          showValues={true}
          fillArea={true}
        />
      </View>

      {/* Team Member Contributions */}
      <View style={styles.section}>
        <BarChart
          data={teamMembers}
          title="Story Points by Team Member"
          width={350}
          height={280}
          showValues={true}
        />
      </View>

      {/* Task Status Summary (Pie Chart) */}
      <View style={styles.section}>
        <PieChart
          data={taskStatus}
          size={220}
          title="Task Status Overview"
          showLabels={true}
          showPercentages={false}
        />
      </View>

      {/* Sprint Statistics Cards */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{sprint.storyPoints.completed}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{sprint.storyPoints.total - sprint.storyPoints.completed}</Text>
          <Text style={styles.statLabel}>Remaining</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{Math.round(completionPercentage * 100)}%</Text>
          <Text style={styles.statLabel}>Complete</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{taskStatus.reduce((sum, t) => sum + t.value, 0)}</Text>
          <Text style={styles.statLabel}>Total Tasks</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#F44336',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#E3F2FD',
    marginTop: 4,
  },
  section: {
    backgroundColor: '#fff',
    marginVertical: 10,
    marginHorizontal: 10,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 10,
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: '#fff',
    width: '48%',
    padding: 20,
    marginBottom: 10,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
});

export default SprintMetricsDashboard;
