import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Dimensions,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  ActivityIndicator,
  Surface,
  Avatar,
  Chip,
  ProgressBar,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { spacing, colors } from '../../theme/janeTheme';
import NavigationHeader from '../../components/NavigationHeader';
import { errorHandler } from '../../shared/utilities/errorHandler';

const { width: screenWidth } = Dimensions.get('window');

export default function OwnerDashboardScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  const [dashboardData, setDashboardData] = useState({
    businessMetrics: {
      monthlyRevenue: 0,
      monthlyGrowth: 0,
      patientCount: 0,
      patientGrowth: 0,
      appointmentCount: 0,
      utilizationRate: 0,
      staffCount: 0,
      activeProviders: 0,
    },
    financialSummary: {
      totalRevenue: 0,
      totalExpenses: 0,
      netProfit: 0,
      profitMargin: 0,
      outstandingAmount: 0,
      collectionsRate: 0,
    },
    operationalMetrics: {
      avgWaitTime: 0,
      patientSatisfaction: 0,
      noShowRate: 0,
      cancelRate: 0,
      staffUtilization: 0,
      facilityUtilization: 0,
    },
    revenueChart: [],
    departmentPerformance: [],
    topPerformers: [],
    recentActivities: [],
    alerts: [],
    upcomingTasks: [],
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Mock dashboard data - replace with actual API call
      const mockData = {
        businessMetrics: {
          monthlyRevenue: 485600,
          monthlyGrowth: 8.5,
          patientCount: 2847,
          patientGrowth: 12.3,
          appointmentCount: 1456,
          utilizationRate: 87.2,
          staffCount: 24,
          activeProviders: 8,
        },
        financialSummary: {
          totalRevenue: 485600,
          totalExpenses: 324200,
          netProfit: 161400,
          profitMargin: 33.2,
          outstandingAmount: 38450,
          collectionsRate: 92.5,
        },
        operationalMetrics: {
          avgWaitTime: 18.5,
          patientSatisfaction: 4.7,
          noShowRate: 7.8,
          cancelRate: 12.4,
          staffUtilization: 89.3,
          facilityUtilization: 84.7,
        },
        revenueChart: [
          { month: 'Jan', revenue: 382000, expenses: 254000, profit: 128000 },
          { month: 'Feb', revenue: 413000, expenses: 268000, profit: 145000 },
          { month: 'Mar', revenue: 398000, expenses: 272000, profit: 126000 },
          { month: 'Apr', revenue: 435000, expenses: 289000, profit: 146000 },
          { month: 'May', revenue: 452000, expenses: 295000, profit: 157000 },
          { month: 'Jun', revenue: 485600, expenses: 324200, profit: 161400 },
        ],
        departmentPerformance: [
          { dept: 'Family Medicine', revenue: 145600, utilization: 92.3, satisfaction: 4.8, providers: 3 },
          { dept: 'Cardiology', revenue: 108900, utilization: 88.7, satisfaction: 4.7, providers: 2 },
          { dept: 'Internal Medicine', revenue: 132400, utilization: 96.2, satisfaction: 4.9, providers: 2 },
          { dept: 'Pediatrics', revenue: 98700, utilization: 94.8, satisfaction: 4.9, providers: 1 },
        ],
        topPerformers: [
          { name: 'Dr. Sarah Johnson', specialty: 'Family Medicine', revenue: 145600, satisfaction: 4.8, patients: 423 },
          { name: 'Dr. Michael Chen', specialty: 'Internal Medicine', revenue: 132400, satisfaction: 4.9, patients: 398 },
          { name: 'Dr. Emily Rodriguez', specialty: 'Cardiology', revenue: 108900, satisfaction: 4.7, patients: 334 },
        ],
        recentActivities: [
          { 
            id: 1,
            type: 'financial',
            title: 'Monthly Revenue Target Achieved',
            description: 'June revenue exceeded target by 8.5%',
            time: '2 hours ago',
            icon: 'trending-up',
            color: colors.success
          },
          {
            id: 2,
            type: 'operational',
            title: 'New Provider Onboarded',
            description: 'Dr. Lisa Wang joined Cardiology department',
            time: '1 day ago',
            icon: 'person-add',
            color: colors.primary
          },
          {
            id: 3,
            type: 'quality',
            title: 'Patient Satisfaction Survey Complete',
            description: 'Q2 2024 survey results: 4.7/5.0 average rating',
            time: '2 days ago',
            icon: 'star',
            color: colors.warning
          },
          {
            id: 4,
            type: 'compliance',
            title: 'HIPAA Audit Passed',
            description: 'Annual compliance audit completed successfully',
            time: '3 days ago',
            icon: 'shield-checkmark',
            color: colors.success
          },
        ],
        alerts: [
          {
            id: 1,
            severity: 'high',
            title: 'Insurance Claims Backlog',
            description: '15 claims pending over 30 days - review required',
            action: 'Review Claims',
            screen: 'ClaimsTracking'
          },
          {
            id: 2,
            severity: 'medium',
            title: 'Staff Utilization Below Target',
            description: 'Front desk utilization at 78% (target: 85%)',
            action: 'View Schedule',
            screen: 'StaffSchedule'
          },
          {
            id: 3,
            severity: 'low',
            title: 'Equipment Maintenance Due',
            description: '3 devices scheduled for maintenance next week',
            action: 'View Equipment',
            screen: 'Equipment'
          },
        ],
        upcomingTasks: [
          {
            id: 1,
            title: 'Board Meeting Preparation',
            description: 'Prepare Q2 financial presentation',
            dueDate: '2025-01-20T10:00:00Z',
            priority: 'high',
            category: 'Financial'
          },
          {
            id: 2,
            title: 'Staff Performance Reviews',
            description: 'Complete annual reviews for 6 staff members',
            dueDate: '2025-01-25T17:00:00Z',
            priority: 'medium',
            category: 'HR'
          },
          {
            id: 3,
            title: 'Insurance Contract Renewal',
            description: 'Review and renew contracts with major insurers',
            dueDate: '2025-01-30T12:00:00Z',
            priority: 'high',
            category: 'Business'
          },
        ],
      };
      
      setDashboardData(mockData);
    } catch (error) {
      errorHandler.logError(error, { operation: 'load dashboard data', screen: 'OwnerDashboard' });
      Alert.alert('Error', 'Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const getRevenueChartData = () => ({
    labels: dashboardData.revenueChart.map(item => item.month),
    datasets: [
      {
        data: dashboardData.revenueChart.map(item => item.revenue / 1000),
        color: (opacity = 1) => colors.primary,
        strokeWidth: 3,
      },
      {
        data: dashboardData.revenueChart.map(item => item.profit / 1000),
        color: (opacity = 1) => colors.success,
        strokeWidth: 2,
      },
    ],
    legend: ['Revenue (K)', 'Profit (K)'],
  });

  const chartConfig = {
    backgroundColor: colors.primary,
    backgroundGradientFrom: colors.primary,
    backgroundGradientTo: colors.primary + '80',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
    style: {
      borderRadius: 16,
    },
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading owner dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Navigation Header */}
      <NavigationHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        clinicName="ExpoJane Clinic"
        userName="Dr. Jane Smith"
        userInitials="JS"
        onHelpPress={() => console.log('Help pressed')}
        onProfilePress={() => console.log('Profile pressed')}
        onLogout={() => console.log('Logout pressed')}
      />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Owner Dashboard</Text>
          <Text style={styles.subtitle}>Business overview and key metrics</Text>
        </View>
        
        <TouchableOpacity
          style={styles.settingsButton}
          onPress={() => navigation.navigate('Settings')}
        >
          <Ionicons name="settings-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Key Business Metrics */}
        <View style={styles.metricsSection}>
          <Text style={styles.sectionTitle}>Key Business Metrics</Text>
          
          <View style={styles.metricsGrid}>
            <Card style={[styles.metricCard, styles.primaryMetric]}>
              <Card.Content>
                <View style={styles.metricHeader}>
                  <Ionicons name="trending-up" size={24} color={colors.primary} />
                  <Text style={styles.metricLabel}>Monthly Revenue</Text>
                </View>
                <Text style={styles.metricValue}>
                  {formatCurrency(dashboardData.businessMetrics.monthlyRevenue)}
                </Text>
                <View style={styles.metricChange}>
                  <Ionicons 
                    name="arrow-up" 
                    size={14} 
                    color={colors.success} 
                  />
                  <Text style={[styles.metricChangeText, { color: colors.success }]}>
                    {formatPercentage(dashboardData.businessMetrics.monthlyGrowth)} this month
                  </Text>
                </View>
              </Card.Content>
            </Card>
            
            <Card style={styles.metricCard}>
              <Card.Content>
                <View style={styles.metricHeader}>
                  <Ionicons name="people" size={20} color={colors.primary} />
                  <Text style={styles.metricLabel}>Patients</Text>
                </View>
                <Text style={styles.metricValue}>
                  {dashboardData.businessMetrics.patientCount.toLocaleString()}
                </Text>
                <View style={styles.metricChange}>
                  <Ionicons 
                    name="arrow-up" 
                    size={14} 
                    color={colors.success} 
                  />
                  <Text style={[styles.metricChangeText, { color: colors.success }]}>
                    {formatPercentage(dashboardData.businessMetrics.patientGrowth)}
                  </Text>
                </View>
              </Card.Content>
            </Card>
            
            <Card style={styles.metricCard}>
              <Card.Content>
                <View style={styles.metricHeader}>
                  <Ionicons name="calendar" size={20} color={colors.primary} />
                  <Text style={styles.metricLabel}>Appointments</Text>
                </View>
                <Text style={styles.metricValue}>
                  {dashboardData.businessMetrics.appointmentCount.toLocaleString()}
                </Text>
                <Text style={styles.metricSubtext}>
                  {dashboardData.businessMetrics.utilizationRate.toFixed(1)}% utilization
                </Text>
              </Card.Content>
            </Card>
            
            <Card style={styles.metricCard}>
              <Card.Content>
                <View style={styles.metricHeader}>
                  <Ionicons name="medical" size={20} color={colors.primary} />
                  <Text style={styles.metricLabel}>Active Staff</Text>
                </View>
                <Text style={styles.metricValue}>
                  {dashboardData.businessMetrics.staffCount}
                </Text>
                <Text style={styles.metricSubtext}>
                  {dashboardData.businessMetrics.activeProviders} providers
                </Text>
              </Card.Content>
            </Card>
          </View>
        </View>

        {/* Financial Summary */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Financial Summary</Text>
            
            <View style={styles.financialGrid}>
              <View style={styles.financialItem}>
                <Text style={styles.financialLabel}>Total Revenue</Text>
                <Text style={styles.financialValue}>
                  {formatCurrency(dashboardData.financialSummary.totalRevenue)}
                </Text>
              </View>
              
              <View style={styles.financialItem}>
                <Text style={styles.financialLabel}>Total Expenses</Text>
                <Text style={styles.financialValue}>
                  {formatCurrency(dashboardData.financialSummary.totalExpenses)}
                </Text>
              </View>
              
              <View style={styles.financialItem}>
                <Text style={styles.financialLabel}>Net Profit</Text>
                <Text style={[styles.financialValue, { color: colors.success }]}>
                  {formatCurrency(dashboardData.financialSummary.netProfit)}
                </Text>
              </View>
              
              <View style={styles.financialItem}>
                <Text style={styles.financialLabel}>Profit Margin</Text>
                <Text style={[styles.financialValue, { color: colors.success }]}>
                  {dashboardData.financialSummary.profitMargin.toFixed(1)}%
                </Text>
              </View>
            </View>
            
            <View style={styles.collectionsInfo}>
              <View style={styles.collectionsItem}>
                <Text style={styles.collectionsLabel}>Outstanding Amount</Text>
                <Text style={styles.collectionsValue}>
                  {formatCurrency(dashboardData.financialSummary.outstandingAmount)}
                </Text>
              </View>
              <View style={styles.collectionsItem}>
                <Text style={styles.collectionsLabel}>Collections Rate</Text>
                <Text style={[styles.collectionsValue, { color: colors.success }]}>
                  {dashboardData.financialSummary.collectionsRate.toFixed(1)}%
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Revenue Trends Chart */}
        <Card style={styles.chartCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Revenue & Profit Trends</Text>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chartContainer}>
                <LineChart
                  data={getRevenueChartData()}
                  width={screenWidth + 100}
                  height={220}
                  chartConfig={chartConfig}
                  bezier
                  style={styles.chart}
                />
              </View>
            </ScrollView>
            
            <View style={styles.chartLegend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendColor, { backgroundColor: colors.primary }]} />
                <Text style={styles.legendText}>Revenue</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendColor, { backgroundColor: colors.success }]} />
                <Text style={styles.legendText}>Profit</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Department Performance */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Department Performance</Text>
            
            {dashboardData.departmentPerformance.map((dept, index) => (
              <Surface key={index} style={styles.departmentItem}>
                <View style={styles.departmentHeader}>
                  <Text style={styles.departmentName}>{dept.dept}</Text>
                  <Text style={styles.departmentRevenue}>{formatCurrency(dept.revenue)}</Text>
                </View>
                
                <View style={styles.departmentMetrics}>
                  <View style={styles.departmentMetric}>
                    <Text style={styles.departmentMetricLabel}>Utilization</Text>
                    <Text style={styles.departmentMetricValue}>{dept.utilization.toFixed(1)}%</Text>
                  </View>
                  
                  <View style={styles.departmentMetric}>
                    <Text style={styles.departmentMetricLabel}>Satisfaction</Text>
                    <Text style={styles.departmentMetricValue}>{dept.satisfaction.toFixed(1)}★</Text>
                  </View>
                  
                  <View style={styles.departmentMetric}>
                    <Text style={styles.departmentMetricLabel}>Providers</Text>
                    <Text style={styles.departmentMetricValue}>{dept.providers}</Text>
                  </View>
                </View>
                
                <ProgressBar
                  progress={dept.utilization / 100}
                  color={dept.utilization >= 90 ? colors.success : 
                         dept.utilization >= 80 ? colors.primary : colors.warning}
                  style={styles.departmentProgress}
                />
              </Surface>
            ))}
          </Card.Content>
        </Card>

        {/* Top Performers */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Top Performing Providers</Text>
            
            {dashboardData.topPerformers.map((provider, index) => (
              <View key={index} style={styles.performerItem}>
                <Avatar.Icon
                  size={48}
                  icon="doctor"
                  style={styles.performerAvatar}
                />
                
                <View style={styles.performerInfo}>
                  <Text style={styles.performerName}>{provider.name}</Text>
                  <Text style={styles.performerSpecialty}>{provider.specialty}</Text>
                  <Text style={styles.performerStats}>
                    {provider.patients} patients • {provider.satisfaction.toFixed(1)}★ rating
                  </Text>
                </View>
                
                <View style={styles.performerRevenue}>
                  <Text style={styles.performerRevenueValue}>
                    {formatCurrency(provider.revenue)}
                  </Text>
                  <Text style={styles.performerRevenueLabel}>Revenue</Text>
                </View>
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Alerts & Notifications */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Alerts & Notifications</Text>
            
            {dashboardData.alerts.map((alert, index) => (
              <Surface key={alert.id} style={[
                styles.alertItem,
                {
                  borderLeftColor: alert.severity === 'high' ? colors.error :
                                  alert.severity === 'medium' ? colors.warning : colors.primary,
                }
              ]}>
                <View style={styles.alertContent}>
                  <View style={styles.alertHeader}>
                    <Text style={styles.alertTitle}>{alert.title}</Text>
                    <Chip
                      mode="flat"
                      style={[
                        styles.severityChip,
                        {
                          backgroundColor: alert.severity === 'high' ? colors.error + '20' :
                                          alert.severity === 'medium' ? colors.warning + '20' :
                                          colors.primary + '20'
                        }
                      ]}
                      textStyle={[
                        styles.severityChipText,
                        {
                          color: alert.severity === 'high' ? colors.error :
                                 alert.severity === 'medium' ? colors.warning : colors.primary
                        }
                      ]}
                    >
                      {alert.severity.toUpperCase()}
                    </Chip>
                  </View>
                  
                  <Text style={styles.alertDescription}>{alert.description}</Text>
                  
                  <TouchableOpacity
                    style={styles.alertAction}
                    onPress={() => navigation.navigate(alert.screen)}
                  >
                    <Text style={styles.alertActionText}>{alert.action}</Text>
                    <Ionicons name="arrow-forward" size={16} color={colors.primary} />
                  </TouchableOpacity>
                </View>
              </Surface>
            ))}
          </Card.Content>
        </Card>

        {/* Recent Activities */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Recent Activities</Text>
            
            {dashboardData.recentActivities.map((activity) => (
              <View key={activity.id} style={styles.activityItem}>
                <View style={[styles.activityIcon, { backgroundColor: activity.color + '20' }]}>
                  <Ionicons name={activity.icon} size={20} color={activity.color} />
                </View>
                
                <View style={styles.activityContent}>
                  <Text style={styles.activityTitle}>{activity.title}</Text>
                  <Text style={styles.activityDescription}>{activity.description}</Text>
                  <Text style={styles.activityTime}>{activity.time}</Text>
                </View>
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Upcoming Tasks */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Upcoming Tasks</Text>
            
            {dashboardData.upcomingTasks.map((task) => (
              <View key={task.id} style={styles.taskItem}>
                <View style={styles.taskHeader}>
                  <Text style={styles.taskTitle}>{task.title}</Text>
                  <Chip
                    mode="flat"
                    style={[
                      styles.priorityChip,
                      {
                        backgroundColor: task.priority === 'high' ? colors.error + '20' :
                                        task.priority === 'medium' ? colors.warning + '20' :
                                        colors.primary + '20'
                      }
                    ]}
                    textStyle={[
                      styles.priorityChipText,
                      {
                        color: task.priority === 'high' ? colors.error :
                               task.priority === 'medium' ? colors.warning : colors.primary
                      }
                    ]}
                  >
                    {task.priority.toUpperCase()}
                  </Chip>
                </View>
                
                <Text style={styles.taskDescription}>{task.description}</Text>
                
                <View style={styles.taskFooter}>
                  <Text style={styles.taskCategory}>{task.category}</Text>
                  <Text style={styles.taskDueDate}>
                    Due: {new Date(task.dueDate).toLocaleDateString()}
                  </Text>
                </View>
              </View>
            ))}
          </Card.Content>
        </Card>

        <View style={{ height: 50 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: 16,
    color: colors.textSecondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  settingsButton: {
    padding: spacing.sm,
    backgroundColor: colors.primary + '20',
    borderRadius: 8,
  },
  content: {
    flex: 1,
  },
  metricsSection: {
    padding: spacing.md,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.lg,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  metricCard: {
    width: (screenWidth - spacing.md * 3) / 2,
    minHeight: 120,
  },
  primaryMetric: {
    width: screenWidth - spacing.md * 2,
    backgroundColor: colors.primary + '10',
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  metricLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  metricSubtext: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  metricChange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metricChangeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  sectionCard: {
    margin: spacing.md,
    marginTop: 0,
  },
  financialGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
    marginBottom: spacing.lg,
  },
  financialItem: {
    width: (screenWidth - spacing.md * 4) / 2,
  },
  financialLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  financialValue: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  collectionsInfo: {
    flexDirection: 'row',
    gap: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  collectionsItem: {
    flex: 1,
  },
  collectionsLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  collectionsValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  chartCard: {
    margin: spacing.md,
    marginTop: 0,
  },
  chartContainer: {
    alignItems: 'center',
  },
  chart: {
    marginVertical: spacing.sm,
    borderRadius: 16,
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
    marginTop: spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  legendText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  departmentItem: {
    padding: spacing.md,
    marginBottom: spacing.md,
    borderRadius: 8,
    elevation: 1,
  },
  departmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  departmentName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  departmentRevenue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  departmentMetrics: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  departmentMetric: {
    alignItems: 'center',
  },
  departmentMetricLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  departmentMetricValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  departmentProgress: {
    height: 6,
    borderRadius: 3,
  },
  performerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    gap: spacing.md,
  },
  performerAvatar: {
    backgroundColor: colors.primary + '20',
  },
  performerInfo: {
    flex: 1,
  },
  performerName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  performerSpecialty: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  performerStats: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  performerRevenue: {
    alignItems: 'flex-end',
  },
  performerRevenueValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.success,
  },
  performerRevenueLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  alertItem: {
    padding: spacing.md,
    marginBottom: spacing.md,
    borderRadius: 8,
    borderLeftWidth: 4,
    elevation: 1,
  },
  alertContent: {
    gap: spacing.sm,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
    marginRight: spacing.md,
  },
  severityChip: {
    height: 24,
  },
  severityChipText: {
    fontSize: 10,
    fontWeight: '500',
  },
  alertDescription: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  alertAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
  alertActionText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '500',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    gap: spacing.md,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  activityDescription: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    lineHeight: 16,
  },
  activityTime: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  taskItem: {
    padding: spacing.md,
    marginBottom: spacing.md,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
    marginRight: spacing.md,
  },
  priorityChip: {
    height: 24,
  },
  priorityChipText: {
    fontSize: 10,
    fontWeight: '500',
  },
  taskDescription: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
    marginBottom: spacing.md,
  },
  taskFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskCategory: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: '500',
  },
  taskDueDate: {
    fontSize: 11,
    color: colors.textSecondary,
  },
});