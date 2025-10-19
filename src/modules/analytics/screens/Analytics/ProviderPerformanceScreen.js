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
  Menu,
  Chip,
  Surface,
  Avatar,
  ProgressBar,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { BarChart, LineChart } from 'react-native-chart-kit';
import { spacing, colors } from '../../theme/janeTheme';
import NavigationHeader from '../../components/NavigationHeader';

const { width: screenWidth } = Dimensions.get('window');

export default function ProviderPerformanceScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('analytics');
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedProvider, setSelectedProvider] = useState('all');
  
  const [performanceData, setPerformanceData] = useState({
    providers: [],
    selectedProviderDetails: null,
    departmentMetrics: [],
    productivityTrends: [],
    patientSatisfaction: [],
    qualityMetrics: [],
    scheduleEfficiency: [],
  });
  
  const [menuVisible, setMenuVisible] = useState({
    period: false,
    provider: false,
    export: false,
  });

  useEffect(() => {
    loadPerformanceData();
  }, [selectedPeriod, selectedProvider]);

  const loadPerformanceData = async () => {
    try {
      setLoading(true);
      
      // Mock performance data - replace with actual API call
      const mockData = {
        providers: [
          {
            id: 'PROV-001',
            name: 'Dr. Sarah Johnson',
            specialty: 'Family Medicine',
            avatar: null,
            metrics: {
              revenue: 145600,
              patients: 423,
              visits: 892,
              avgVisitValue: 163.23,
              productivity: 87.5,
              satisfaction: 4.8,
              noShowRate: 8.2,
              scheduleUtilization: 92.3,
              newPatients: 67,
              followUps: 825,
              referralsGiven: 34,
              referralsReceived: 12,
            },
            monthlyTrends: [
              { month: 'Jan', visits: 72, revenue: 11750, satisfaction: 4.7 },
              { month: 'Feb', visits: 78, revenue: 12840, satisfaction: 4.8 },
              { month: 'Mar', visits: 69, revenue: 11320, satisfaction: 4.6 },
              { month: 'Apr', visits: 81, revenue: 13290, satisfaction: 4.9 },
              { month: 'May', visits: 85, revenue: 13960, satisfaction: 4.8 },
              { month: 'Jun', visits: 74, revenue: 12150, satisfaction: 4.7 },
            ],
          },
          {
            id: 'PROV-002',
            name: 'Dr. Michael Chen',
            specialty: 'Internal Medicine',
            avatar: null,
            metrics: {
              revenue: 132400,
              patients: 398,
              visits: 834,
              avgVisitValue: 158.87,
              productivity: 92.1,
              satisfaction: 4.9,
              noShowRate: 6.8,
              scheduleUtilization: 96.2,
              newPatients: 52,
              followUps: 782,
              referralsGiven: 28,
              referralsReceived: 19,
            },
            monthlyTrends: [
              { month: 'Jan', visits: 68, revenue: 10800, satisfaction: 4.8 },
              { month: 'Feb', visits: 72, revenue: 11450, satisfaction: 4.9 },
              { month: 'Mar', visits: 75, revenue: 11920, satisfaction: 4.9 },
              { month: 'Apr', visits: 69, revenue: 10960, satisfaction: 4.8 },
              { month: 'May', visits: 73, revenue: 11600, satisfaction: 5.0 },
              { month: 'Jun', visits: 71, revenue: 11280, satisfaction: 4.9 },
            ],
          },
          {
            id: 'PROV-003',
            name: 'Dr. Emily Rodriguez',
            specialty: 'Cardiology',
            avatar: null,
            metrics: {
              revenue: 108900,
              patients: 334,
              visits: 697,
              avgVisitValue: 156.24,
              productivity: 85.3,
              satisfaction: 4.7,
              noShowRate: 11.4,
              scheduleUtilization: 88.7,
              newPatients: 45,
              followUps: 652,
              referralsGiven: 89,
              referralsReceived: 167,
            },
            monthlyTrends: [
              { month: 'Jan', visits: 56, revenue: 8750, satisfaction: 4.6 },
              { month: 'Feb', visits: 61, revenue: 9530, satisfaction: 4.7 },
              { month: 'Mar', visits: 58, revenue: 9060, satisfaction: 4.7 },
              { month: 'Apr', visits: 59, revenue: 9220, satisfaction: 4.8 },
              { month: 'May', visits: 62, revenge: 9680, satisfaction: 4.7 },
              { month: 'Jun', visits: 57, revenue: 8900, satisfaction: 4.6 },
            ],
          },
          {
            id: 'PROV-004',
            name: 'Dr. David Kim',
            specialty: 'Pediatrics',
            avatar: null,
            metrics: {
              revenue: 98700,
              patients: 298,
              visits: 623,
              avgVisitValue: 158.46,
              productivity: 89.7,
              satisfaction: 4.9,
              noShowRate: 5.2,
              scheduleUtilization: 94.8,
              newPatients: 78,
              followUps: 545,
              referralsGiven: 45,
              referralsReceived: 8,
            },
            monthlyTrends: [
              { month: 'Jan', visits: 48, revenue: 7600, satisfaction: 4.8 },
              { month: 'Feb', visits: 52, revenue: 8240, satisfaction: 4.9 },
              { month: 'Mar', visits: 49, revenue: 7770, satisfaction: 4.9 },
              { month: 'Apr', visits: 54, revenue: 8560, satisfaction: 5.0 },
              { month: 'May', visits: 56, revenue: 8880, satisfaction: 4.9 },
              { month: 'Jun', visits: 51, revenue: 8090, satisfaction: 4.8 },
            ],
          },
        ],
        departmentMetrics: [
          { department: 'Family Medicine', providers: 3, avgRevenue: 125600, avgSatisfaction: 4.7, utilization: 89.2 },
          { department: 'Internal Medicine', providers: 2, avgRevenue: 118200, avgSatisfaction: 4.8, utilization: 91.5 },
          { department: 'Cardiology', providers: 2, avgRevenue: 104800, avgSatisfaction: 4.6, utilization: 86.3 },
          { department: 'Pediatrics', providers: 2, avgRevenue: 95400, avgSatisfaction: 4.9, utilization: 92.1 },
          { department: 'Orthopedics', providers: 1, avgRevenue: 142300, avgSatisfaction: 4.5, utilization: 88.7 },
        ],
        qualityMetrics: [
          { metric: 'Patient Satisfaction', target: 4.5, actual: 4.7, trend: 'up' },
          { metric: 'Schedule Utilization', target: 85, actual: 91.2, trend: 'up' },
          { metric: 'No-Show Rate', target: 10, actual: 7.9, trend: 'down' },
          { metric: 'Avg Visit Value', target: 150, actual: 159.2, trend: 'up' },
          { metric: 'New Patient Rate', target: 20, actual: 18.4, trend: 'down' },
        ],
      };
      
      // Set selected provider details if specific provider is selected
      if (selectedProvider !== 'all') {
        mockData.selectedProviderDetails = mockData.providers.find(p => p.id === selectedProvider);
      }
      
      setPerformanceData(mockData);
    } catch (error) {
      console.error('Error loading performance data:', error);
      Alert.alert('Error', 'Failed to load performance data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadPerformanceData();
  };

  const toggleMenu = (menuName) => {
    setMenuVisible(prev => ({
      ...prev,
      [menuName]: !prev[menuName],
    }));
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getProviderChartData = (provider) => ({
    labels: provider.monthlyTrends.map(item => item.month),
    datasets: [
      {
        data: provider.monthlyTrends.map(item => item.visits),
        color: (opacity = 1) => colors.primary,
        strokeWidth: 2,
      },
    ],
  });

  const getDepartmentChartData = () => ({
    labels: performanceData.departmentMetrics.map(dept => dept.department.split(' ')[0]),
    datasets: [
      {
        data: performanceData.departmentMetrics.map(dept => dept.avgRevenue / 1000),
      },
    ],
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
        <Text style={styles.loadingText}>Loading performance analytics...</Text>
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
        userName="Administrator"
        userInitials="AD"
        onHelpPress={() => console.log('Help pressed')}
        onProfilePress={() => console.log('Profile pressed')}
        onLogout={() => console.log('Logout pressed')}
      />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Provider Performance</Text>
          <Text style={styles.subtitle}>Individual and department analytics</Text>
        </View>
        
        <View style={styles.headerActions}>
          <Menu
            visible={menuVisible.provider}
            onDismiss={() => toggleMenu('provider')}
            anchor={
              <TouchableOpacity
                style={styles.filterButton}
                onPress={() => toggleMenu('provider')}
              >
                <Text style={styles.filterButtonText}>
                  {selectedProvider === 'all' ? 'All Providers' : 
                   performanceData.providers.find(p => p.id === selectedProvider)?.name || 'Select Provider'}
                </Text>
                <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
              </TouchableOpacity>
            }
          >
            <Menu.Item
              onPress={() => {
                setSelectedProvider('all');
                toggleMenu('provider');
              }}
              title="All Providers"
            />
            {performanceData.providers.map(provider => (
              <Menu.Item
                key={provider.id}
                onPress={() => {
                  setSelectedProvider(provider.id);
                  toggleMenu('provider');
                }}
                title={provider.name}
              />
            ))}
          </Menu>
          
          <TouchableOpacity
            style={styles.exportButton}
            onPress={() => console.log('Export performance report')}
          >
            <Ionicons name="download-outline" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Quality Metrics Overview */}
        <Card style={styles.metricsCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Quality Metrics Overview</Text>
            
            {performanceData.qualityMetrics.map((metric, index) => (
              <View key={index} style={styles.qualityMetricItem}>
                <View style={styles.qualityMetricHeader}>
                  <Text style={styles.qualityMetricName}>{metric.metric}</Text>
                  <View style={styles.qualityMetricTrend}>
                    <Ionicons 
                      name={
                        metric.trend === 'up' ? "trending-up" : 
                        metric.trend === 'down' ? "trending-down" : "remove"
                      } 
                      size={16} 
                      color={
                        metric.trend === 'up' ? colors.success : 
                        metric.trend === 'down' ? colors.error : colors.textSecondary
                      } 
                    />
                    <Text style={[
                      styles.qualityMetricValue,
                      { 
                        color: metric.trend === 'up' ? colors.success : 
                               metric.trend === 'down' ? colors.error : colors.text 
                      }
                    ]}>
                      {metric.actual}{metric.metric.includes('Rate') || metric.metric.includes('Utilization') ? '%' : 
                       metric.metric.includes('Satisfaction') ? '/5.0' : ''}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.qualityMetricProgress}>
                  <ProgressBar
                    progress={Math.min(metric.actual / Math.max(metric.target, metric.actual), 1)}
                    color={
                      metric.actual >= metric.target ? colors.success : 
                      metric.actual >= metric.target * 0.8 ? colors.warning : colors.error
                    }
                    style={styles.progressBar}
                  />
                  <Text style={styles.qualityMetricTarget}>
                    Target: {metric.target}{metric.metric.includes('Rate') || metric.metric.includes('Utilization') ? '%' : 
                            metric.metric.includes('Satisfaction') ? '/5.0' : ''}
                  </Text>
                </View>
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Individual Provider Details */}
        {selectedProvider !== 'all' && performanceData.selectedProviderDetails && (
          <Card style={styles.providerCard}>
            <Card.Content>
              <View style={styles.providerHeader}>
                <Avatar.Icon
                  size={64}
                  icon="doctor"
                  style={styles.providerAvatar}
                />
                <View style={styles.providerInfo}>
                  <Text style={styles.providerName}>
                    {performanceData.selectedProviderDetails.name}
                  </Text>
                  <Text style={styles.providerSpecialty}>
                    {performanceData.selectedProviderDetails.specialty}
                  </Text>
                  <View style={styles.providerRating}>
                    <Ionicons name="star" size={16} color="#FFD700" />
                    <Text style={styles.providerRatingText}>
                      {performanceData.selectedProviderDetails.metrics.satisfaction.toFixed(1)} satisfaction
                    </Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.providerMetricsGrid}>
                <View style={styles.providerMetric}>
                  <Text style={styles.providerMetricValue}>
                    {formatCurrency(performanceData.selectedProviderDetails.metrics.revenue)}
                  </Text>
                  <Text style={styles.providerMetricLabel}>Total Revenue</Text>
                </View>
                
                <View style={styles.providerMetric}>
                  <Text style={styles.providerMetricValue}>
                    {performanceData.selectedProviderDetails.metrics.visits}
                  </Text>
                  <Text style={styles.providerMetricLabel}>Total Visits</Text>
                </View>
                
                <View style={styles.providerMetric}>
                  <Text style={styles.providerMetricValue}>
                    {performanceData.selectedProviderDetails.metrics.patients}
                  </Text>
                  <Text style={styles.providerMetricLabel}>Active Patients</Text>
                </View>
                
                <View style={styles.providerMetric}>
                  <Text style={styles.providerMetricValue}>
                    {formatCurrency(performanceData.selectedProviderDetails.metrics.avgVisitValue)}
                  </Text>
                  <Text style={styles.providerMetricLabel}>Avg Visit Value</Text>
                </View>
              </View>
              
              {/* Provider Monthly Trends */}
              <View style={styles.chartSection}>
                <Text style={styles.chartTitle}>Monthly Visit Trends</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.chartContainer}>
                    <LineChart
                      data={getProviderChartData(performanceData.selectedProviderDetails)}
                      width={screenWidth + 50}
                      height={200}
                      chartConfig={chartConfig}
                      bezier
                      style={styles.chart}
                    />
                  </View>
                </ScrollView>
              </View>
              
              {/* Detailed Metrics */}
              <View style={styles.detailedMetrics}>
                <Text style={styles.detailedMetricsTitle}>Performance Details</Text>
                
                <View style={styles.metricRow}>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricItemLabel}>Productivity Score</Text>
                    <Text style={styles.metricItemValue}>
                      {performanceData.selectedProviderDetails.metrics.productivity.toFixed(1)}%
                    </Text>
                  </View>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricItemLabel}>Schedule Utilization</Text>
                    <Text style={styles.metricItemValue}>
                      {performanceData.selectedProviderDetails.metrics.scheduleUtilization.toFixed(1)}%
                    </Text>
                  </View>
                </View>
                
                <View style={styles.metricRow}>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricItemLabel}>No-Show Rate</Text>
                    <Text style={styles.metricItemValue}>
                      {performanceData.selectedProviderDetails.metrics.noShowRate.toFixed(1)}%
                    </Text>
                  </View>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricItemLabel}>New Patients</Text>
                    <Text style={styles.metricItemValue}>
                      {performanceData.selectedProviderDetails.metrics.newPatients}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.metricRow}>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricItemLabel}>Referrals Given</Text>
                    <Text style={styles.metricItemValue}>
                      {performanceData.selectedProviderDetails.metrics.referralsGiven}
                    </Text>
                  </View>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricItemLabel}>Referrals Received</Text>
                    <Text style={styles.metricItemValue}>
                      {performanceData.selectedProviderDetails.metrics.referralsReceived}
                    </Text>
                  </View>
                </View>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* All Providers Overview */}
        {selectedProvider === 'all' && (
          <>
            {/* Department Performance Chart */}
            <Card style={styles.chartCard}>
              <Card.Content>
                <Text style={styles.chartTitle}>Department Revenue Performance</Text>
                
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.chartContainer}>
                    <BarChart
                      data={getDepartmentChartData()}
                      width={screenWidth + 100}
                      height={220}
                      chartConfig={chartConfig}
                      style={styles.chart}
                      showValuesOnTopOfBars
                    />
                  </View>
                </ScrollView>
              </Card.Content>
            </Card>

            {/* Provider Comparison List */}
            <Card style={styles.providersCard}>
              <Card.Content>
                <Text style={styles.sectionTitle}>Provider Comparison</Text>
                
                {performanceData.providers.map((provider, index) => (
                  <Surface key={provider.id} style={styles.providerComparisonItem}>
                    <View style={styles.providerComparisonHeader}>
                      <Avatar.Icon
                        size={48}
                        icon="doctor"
                        style={styles.comparisonAvatar}
                      />
                      <View style={styles.comparisonInfo}>
                        <Text style={styles.comparisonName}>{provider.name}</Text>
                        <Text style={styles.comparisonSpecialty}>{provider.specialty}</Text>
                      </View>
                      <TouchableOpacity
                        style={styles.viewDetailsButton}
                        onPress={() => setSelectedProvider(provider.id)}
                      >
                        <Text style={styles.viewDetailsText}>View Details</Text>
                      </TouchableOpacity>
                    </View>
                    
                    <View style={styles.comparisonMetrics}>
                      <View style={styles.comparisonMetric}>
                        <Text style={styles.comparisonMetricValue}>
                          {formatCurrency(provider.metrics.revenue)}
                        </Text>
                        <Text style={styles.comparisonMetricLabel}>Revenue</Text>
                      </View>
                      
                      <View style={styles.comparisonMetric}>
                        <Text style={styles.comparisonMetricValue}>
                          {provider.metrics.visits}
                        </Text>
                        <Text style={styles.comparisonMetricLabel}>Visits</Text>
                      </View>
                      
                      <View style={styles.comparisonMetric}>
                        <Text style={styles.comparisonMetricValue}>
                          {provider.metrics.satisfaction.toFixed(1)}★
                        </Text>
                        <Text style={styles.comparisonMetricLabel}>Rating</Text>
                      </View>
                      
                      <View style={styles.comparisonMetric}>
                        <Text style={styles.comparisonMetricValue}>
                          {provider.metrics.productivity.toFixed(0)}%
                        </Text>
                        <Text style={styles.comparisonMetricLabel}>Productivity</Text>
                      </View>
                    </View>
                    
                    {/* Performance indicators */}
                    <View style={styles.performanceIndicators}>
                      <View style={[
                        styles.performanceIndicator,
                        { backgroundColor: provider.metrics.productivity >= 90 ? colors.success + '20' : 
                                          provider.metrics.productivity >= 80 ? colors.warning + '20' : colors.error + '20' }
                      ]}>
                        <Text style={[
                          styles.performanceIndicatorText,
                          { color: provider.metrics.productivity >= 90 ? colors.success : 
                                   provider.metrics.productivity >= 80 ? colors.warning : colors.error }
                        ]}>
                          {provider.metrics.productivity >= 90 ? 'High Performer' : 
                           provider.metrics.productivity >= 80 ? 'Good Performer' : 'Needs Improvement'}
                        </Text>
                      </View>
                    </View>
                  </Surface>
                ))}
              </Card.Content>
            </Card>

            {/* Department Overview */}
            <Card style={styles.departmentsCard}>
              <Card.Content>
                <Text style={styles.sectionTitle}>Department Overview</Text>
                
                {performanceData.departmentMetrics.map((dept, index) => (
                  <View key={index} style={styles.departmentItem}>
                    <View style={styles.departmentHeader}>
                      <Text style={styles.departmentName}>{dept.department}</Text>
                      <Text style={styles.departmentProviders}>{dept.providers} providers</Text>
                    </View>
                    
                    <View style={styles.departmentMetrics}>
                      <View style={styles.departmentMetric}>
                        <Text style={styles.departmentMetricValue}>
                          {formatCurrency(dept.avgRevenue)}
                        </Text>
                        <Text style={styles.departmentMetricLabel}>Avg Revenue</Text>
                      </View>
                      
                      <View style={styles.departmentMetric}>
                        <Text style={styles.departmentMetricValue}>
                          {dept.avgSatisfaction.toFixed(1)}★
                        </Text>
                        <Text style={styles.departmentMetricLabel}>Satisfaction</Text>
                      </View>
                      
                      <View style={styles.departmentMetric}>
                        <Text style={styles.departmentMetricValue}>
                          {dept.utilization.toFixed(1)}%
                        </Text>
                        <Text style={styles.departmentMetricLabel}>Utilization</Text>
                      </View>
                    </View>
                    
                    <ProgressBar
                      progress={dept.utilization / 100}
                      color={dept.utilization >= 90 ? colors.success : 
                             dept.utilization >= 80 ? colors.warning : colors.error}
                      style={styles.departmentProgress}
                    />
                  </View>
                ))}
              </Card.Content>
            </Card>
          </>
        )}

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
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    gap: spacing.xs,
    maxWidth: 200,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    flex: 1,
  },
  exportButton: {
    padding: spacing.sm,
    backgroundColor: colors.primary + '20',
    borderRadius: 8,
  },
  content: {
    flex: 1,
  },
  metricsCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.lg,
  },
  qualityMetricItem: {
    marginBottom: spacing.lg,
  },
  qualityMetricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  qualityMetricName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  qualityMetricTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  qualityMetricValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  qualityMetricProgress: {
    gap: spacing.xs,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
  },
  qualityMetricTarget: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  providerCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
  },
  providerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  providerAvatar: {
    backgroundColor: colors.primary + '20',
  },
  providerInfo: {
    flex: 1,
  },
  providerName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  providerSpecialty: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  providerRating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  providerRatingText: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  providerMetricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  providerMetric: {
    width: (screenWidth - spacing.md * 6) / 2,
    padding: spacing.md,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    alignItems: 'center',
  },
  providerMetricValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  },
  providerMetricLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  chartSection: {
    marginVertical: spacing.lg,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  chartContainer: {
    alignItems: 'center',
  },
  chart: {
    marginVertical: spacing.sm,
    borderRadius: 16,
  },
  detailedMetrics: {
    marginTop: spacing.lg,
  },
  detailedMetricsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  metricRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  metricItem: {
    flex: 1,
    padding: spacing.md,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  metricItemLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  metricItemValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  chartCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
  },
  providersCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
  },
  providerComparisonItem: {
    padding: spacing.md,
    marginBottom: spacing.md,
    borderRadius: 8,
    elevation: 1,
  },
  providerComparisonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  comparisonAvatar: {
    backgroundColor: colors.primary + '20',
  },
  comparisonInfo: {
    flex: 1,
  },
  comparisonName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  comparisonSpecialty: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  viewDetailsButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary + '20',
    borderRadius: 6,
  },
  viewDetailsText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '500',
  },
  comparisonMetrics: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  comparisonMetric: {
    flex: 1,
    alignItems: 'center',
  },
  comparisonMetricValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  comparisonMetricLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  performanceIndicators: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  performanceIndicator: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  performanceIndicatorText: {
    fontSize: 10,
    fontWeight: '500',
  },
  departmentsCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
  },
  departmentItem: {
    marginBottom: spacing.lg,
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
  departmentProviders: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  departmentMetrics: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  departmentMetric: {
    alignItems: 'center',
  },
  departmentMetricValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  departmentMetricLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  departmentProgress: {
    height: 6,
    borderRadius: 3,
  },
});