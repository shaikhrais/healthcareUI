import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import {
  PieChart,
  DonutChart,
  BarChart,
  LineChart,
  ProgressChart,
} from '../components/charts';

/**
 * ChartsDemo Page
 * Demonstrates all available chart components with sample data
 */

const ChartsDemo = () => {
  // Sample data for task status
  const taskStatusData = [
    { label: 'Completed', value: 13, color: '#4CAF50' },
    { label: 'In Progress', value: 8, color: '#2196F3' },
    { label: 'Blocked', value: 2, color: '#F44336' },
    { label: 'Not Started', value: 7, color: '#9E9E9E' },
  ];

  // Sample data for velocity trend
  const velocityData = [
    { label: 'Sprint 1', value: 45 },
    { label: 'Sprint 2', value: 52 },
    { label: 'Sprint 3', value: 48 },
    { label: 'Sprint 4', value: 61 },
    { label: 'Sprint 5', value: 58 },
  ];

  // Sample data for team contributions
  const teamData = [
    { label: 'Alice', value: 25, color: '#FF6B6B' },
    { label: 'Bob', value: 20, color: '#4ECDC4' },
    { label: 'Charlie', value: 18, color: '#45B7D1' },
    { label: 'Diana', value: 17, color: '#FFA07A' },
  ];

  // Sample data for priority distribution
  const priorityData = [
    { label: 'High', value: 12, color: '#F44336' },
    { label: 'Medium', value: 18, color: '#FF9800' },
    { label: 'Low', value: 10, color: '#4CAF50' },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chart Components Demo</Text>
        <Text style={styles.headerSubtitle}>
          Interactive data visualizations for sprint management
        </Text>
      </View>

      {/* Progress Chart */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Progress Chart</Text>
        <Text style={styles.sectionDescription}>
          Circular gauge showing completion percentage
        </Text>
        <ProgressChart
          progress={0.75}
          size={180}
          title="Sprint Progress"
          subtitle="3 of 4 weeks complete"
          color="#4CAF50"
          strokeWidth={16}
          showPercentage={true}
        />
      </View>

      {/* Donut Chart */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Donut Chart</Text>
        <Text style={styles.sectionDescription}>
          Task status distribution with total in center
        </Text>
        <DonutChart
          data={taskStatusData}
          size={220}
          title="Task Status Distribution"
          showLabels={true}
          showPercentages={true}
          innerRadiusRatio={0.6}
        />
      </View>

      {/* Line Chart */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Line Chart</Text>
        <Text style={styles.sectionDescription}>
          Velocity trend over multiple sprints
        </Text>
        <LineChart
          data={velocityData}
          title="Sprint Velocity Trend"
          width={350}
          height={250}
          lineColor="#2196F3"
          showPoints={true}
          showValues={true}
          fillArea={true}
        />
      </View>

      {/* Bar Chart */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Bar Chart</Text>
        <Text style={styles.sectionDescription}>
          Story points completed by team member
        </Text>
        <BarChart
          data={teamData}
          title="Team Contributions"
          width={350}
          height={280}
          showValues={true}
          showGrid={true}
        />
      </View>

      {/* Pie Chart */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pie Chart</Text>
        <Text style={styles.sectionDescription}>
          Task priority distribution
        </Text>
        <PieChart
          data={priorityData}
          size={220}
          title="Priority Breakdown"
          showLabels={true}
          showPercentages={true}
        />
      </View>

      {/* Multiple Progress Gauges */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Multiple Progress Gauges</Text>
        <Text style={styles.sectionDescription}>
          Different metrics side by side
        </Text>
        <View style={styles.gaugeRow}>
          <ProgressChart
            progress={0.85}
            size={120}
            title="Backend"
            color="#4CAF50"
            strokeWidth={10}
          />
          <ProgressChart
            progress={0.65}
            size={120}
            title="Frontend"
            color="#2196F3"
            strokeWidth={10}
          />
          <ProgressChart
            progress={0.40}
            size={120}
            title="Testing"
            color="#FF9800"
            strokeWidth={10}
          />
        </View>
      </View>

      {/* Small Bar Chart */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Compact Bar Chart</Text>
        <Text style={styles.sectionDescription}>
          Sprint velocity comparison
        </Text>
        <BarChart
          data={[
            { label: 'S1', value: 45, color: '#4CAF50' },
            { label: 'S2', value: 52, color: '#4CAF50' },
            { label: 'S3', value: 48, color: '#FF9800' },
            { label: 'S4', value: 61, color: '#4CAF50' },
            { label: 'S5', value: 58, color: '#4CAF50' },
          ]}
          title="Last 5 Sprints"
          width={350}
          height={200}
          showValues={true}
        />
      </View>

      {/* Line Chart without fill */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Line Chart (No Fill)</Text>
        <Text style={styles.sectionDescription}>
          Bug count over time
        </Text>
        <LineChart
          data={[
            { label: 'Week 1', value: 15 },
            { label: 'Week 2', value: 12 },
            { label: 'Week 3', value: 8 },
            { label: 'Week 4', value: 5 },
            { label: 'Week 5', value: 3 },
          ]}
          title="Bug Trend"
          width={350}
          height={220}
          lineColor="#F44336"
          showPoints={true}
          showValues={false}
          fillArea={false}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          All charts built with react-native-svg
        </Text>
        <Text style={styles.footerText}>Optimized for mobile performance</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 30,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#E3F2FD',
    marginTop: 8,
    textAlign: 'center',
  },
  section: {
    backgroundColor: '#fff',
    marginVertical: 10,
    marginHorizontal: 10,
    borderRadius: 8,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  gaugeRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  footer: {
    padding: 30,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#999',
    marginBottom: 5,
  },
});

export default ChartsDemo;
