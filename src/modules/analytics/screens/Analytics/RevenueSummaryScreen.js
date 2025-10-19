import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  ActivityIndicator,
  Menu,
  Chip,
  Surface,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { spacing, colors } from '../../theme/janeTheme';
import NavigationHeader from '../../components/NavigationHeader';

const { width: screenWidth } = Dimensions.get('window');

export default function RevenueSummaryScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('analytics');
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  
  // Revenue data state
  const [revenueData, setRevenueData] = useState({
    summary: {
      totalRevenue: 0,
      collectionsRate: 0,
      outstandingAmount: 0,
      averageVisitValue: 0,
      monthlyGrowth: 0,
      yearOverYearGrowth: 0,
    },
    monthlyTrends: [],
    paymentMethods: [],
    insuranceBreakdown: [],
    topServices: [],
    providersRevenue: [],
    dailyCollections: [],
  });
  
  const [menuVisible, setMenuVisible] = useState({
    period: false,
    year: false,
    export: false,
  });

  useEffect(() => {
    loadRevenueData();
  }, [selectedPeriod, selectedYear]);

  const loadRevenueData = async () => {
    try {
      setLoading(true);
      
      // Mock revenue data - replace with actual API call
      const mockData = {
        summary: {
          totalRevenue: 485600,
          collectionsRate: 92.5,
          outstandingAmount: 38450,
          averageVisitValue: 185,
          monthlyGrowth: 8.5,
          yearOverYearGrowth: 15.2,
        },
        monthlyTrends: [
          { month: 'Jan', revenue: 38200, collections: 35400, outstanding: 2800 },
          { month: 'Feb', revenue: 41300, collections: 38900, outstanding: 2400 },
          { month: 'Mar', revenue: 39800, collections: 37100, outstanding: 2700 },
          { month: 'Apr', revenue: 43500, collections: 40200, outstanding: 3300 },
          { month: 'May', revenue: 45200, collections: 41800, outstanding: 3400 },
          { month: 'Jun', revenue: 47600, collections: 43900, outstanding: 3700 },
          { month: 'Jul', revenue: 44300, collections: 41000, outstanding: 3300 },
          { month: 'Aug', revenue: 46800, collections: 43200, outstanding: 3600 },
          { month: 'Sep', revenue: 48900, collections: 45300, outstanding: 3600 },
          { month: 'Oct', revenue: 50200, collections: 46500, outstanding: 3700 },
          { month: 'Nov', revenue: 49800, collections: 46100, outstanding: 3700 },
          { month: 'Dec', revenue: 52000, collections: 48200, outstanding: 3800 },
        ],
        paymentMethods: [
          { name: 'Insurance', value: 320000, percentage: 65.9, color: '#00C1CA' },
          { name: 'Cash/Credit', value: 97400, percentage: 20.1, color: '#4CAF50' },
          { name: 'Copays', value: 48600, percentage: 10.0, color: '#FF9800' },
          { name: 'Other', value: 19600, percentage: 4.0, color: '#9E9E9E' },
        ],
        insuranceBreakdown: [
          { name: 'Blue Cross Blue Shield', amount: 145600, claims: 432, percentage: 45.5 },
          { name: 'Aetna', amount: 89200, claims: 298, percentage: 27.9 },
          { name: 'UnitedHealth', amount: 52400, claims: 189, percentage: 16.4 },
          { name: 'Medicare', amount: 21800, claims: 156, percentage: 6.8 },
          { name: 'Other', amount: 11000, claims: 87, percentage: 3.4 },
        ],
        topServices: [
          { code: '99213', description: 'Office Visit - Level 3', revenue: 89600, count: 548, avgValue: 163.5 },
          { code: '99214', description: 'Office Visit - Level 4', revenue: 67800, count: 298, avgValue: 227.5 },
          { code: '99212', description: 'Office Visit - Level 2', revenue: 45200, count: 412, avgValue: 109.7 },
          { code: '99215', description: 'Office Visit - Level 5', revenue: 38900, count: 143, avgValue: 272.0 },
          { code: '90834', description: 'Psychotherapy 45 min', revenue: 34200, count: 189, avgValue: 181.0 },
        ],
        providersRevenue: [
          { name: 'Dr. Sarah Johnson', revenue: 145600, patients: 423, visits: 892 },
          { name: 'Dr. Michael Chen', revenue: 132400, patients: 398, visits: 834 },
          { name: 'Dr. Emily Rodriguez', revenue: 108900, patients: 334, visits: 697 },
          { name: 'Dr. David Kim', revenue: 98700, patients: 298, visits: 623 },
        ],
        dailyCollections: [
          { date: '2025-01-01', collections: 2850 },
          { date: '2025-01-02', collections: 3200 },
          { date: '2025-01-03', collections: 2950 },
          { date: '2025-01-04', collections: 3400 },
          { date: '2025-01-05', collections: 2750 },
          { date: '2025-01-06', collections: 1850 }, // Weekend
          { date: '2025-01-07', collections: 1650 }, // Weekend
        ],
      };
      
      setRevenueData(mockData);
    } catch (error) {
      console.error('Error loading revenue data:', error);
      Alert.alert('Error', 'Failed to load revenue data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadRevenueData();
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

  const formatPercentage = (value) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const getLineChartData = () => ({
    labels: revenueData.monthlyTrends.map(item => item.month),
    datasets: [
      {
        data: revenueData.monthlyTrends.map(item => item.revenue / 1000),
        color: (opacity = 1) => colors.primary,
        strokeWidth: 3,
      },
      {
        data: revenueData.monthlyTrends.map(item => item.collections / 1000),
        color: (opacity = 1) => colors.success,
        strokeWidth: 2,
      },
    ],
    legend: ['Revenue (K)', 'Collections (K)'],
  });

  const getBarChartData = () => ({
    labels: revenueData.topServices.slice(0, 5).map(service => service.code),
    datasets: [
      {
        data: revenueData.topServices.slice(0, 5).map(service => service.revenue / 1000),
      },
    ],
  });

  const getPieChartData = () =>
    revenueData.paymentMethods.map(method => ({
      name: method.name,
      population: method.value,
      color: method.color,
      legendFontColor: colors.text,
      legendFontSize: 12,
    }));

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
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: colors.primary,
    },
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading revenue analytics...</Text>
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
          <Text style={styles.title}>Revenue Analytics</Text>
          <Text style={styles.subtitle}>Financial performance insights</Text>
        </View>
        
        <View style={styles.headerActions}>
          <Menu
            visible={menuVisible.period}
            onDismiss={() => toggleMenu('period')}
            anchor={
              <TouchableOpacity
                style={styles.periodButton}
                onPress={() => toggleMenu('period')}
              >
                <Text style={styles.periodButtonText}>
                  {selectedPeriod.charAt(0).toUpperCase() + selectedPeriod.slice(1)}
                </Text>
                <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
              </TouchableOpacity>
            }
          >
            {['week', 'month', 'quarter', 'year'].map(period => (
              <Menu.Item
                key={period}
                onPress={() => {
                  setSelectedPeriod(period);
                  toggleMenu('period');
                }}
                title={period.charAt(0).toUpperCase() + period.slice(1)}
              />
            ))}
          </Menu>
          
          <TouchableOpacity
            style={styles.exportButton}
            onPress={() => toggleMenu('export')}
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
        {/* Key Metrics Summary */}
        <View style={styles.metricsGrid}>
          <Card style={[styles.metricCard, styles.primaryMetric]}>
            <Card.Content>
              <Text style={styles.metricLabel}>Total Revenue</Text>
              <Text style={styles.metricValue}>
                {formatCurrency(revenueData.summary.totalRevenue)}
              </Text>
              <View style={styles.metricChange}>
                <Ionicons 
                  name={revenueData.summary.monthlyGrowth >= 0 ? "trending-up" : "trending-down"} 
                  size={14} 
                  color={revenueData.summary.monthlyGrowth >= 0 ? colors.success : colors.error} 
                />
                <Text style={[
                  styles.metricChangeText,
                  { color: revenueData.summary.monthlyGrowth >= 0 ? colors.success : colors.error }
                ]}>
                  {formatPercentage(revenueData.summary.monthlyGrowth)} this month
                </Text>
              </View>
            </Card.Content>
          </Card>
          
          <Card style={styles.metricCard}>
            <Card.Content>
              <Text style={styles.metricLabel}>Collections Rate</Text>
              <Text style={styles.metricValue}>
                {revenueData.summary.collectionsRate.toFixed(1)}%
              </Text>
              <Text style={styles.metricSubtext}>
                {formatCurrency(revenueData.summary.totalRevenue * (revenueData.summary.collectionsRate / 100))} collected
              </Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.metricCard}>
            <Card.Content>
              <Text style={styles.metricLabel}>Outstanding</Text>
              <Text style={styles.metricValue}>
                {formatCurrency(revenueData.summary.outstandingAmount)}
              </Text>
              <Text style={styles.metricSubtext}>
                {((revenueData.summary.outstandingAmount / revenueData.summary.totalRevenue) * 100).toFixed(1)}% of revenue
              </Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.metricCard}>
            <Card.Content>
              <Text style={styles.metricLabel}>Avg Visit Value</Text>
              <Text style={styles.metricValue}>
                {formatCurrency(revenueData.summary.averageVisitValue)}
              </Text>
              <View style={styles.metricChange}>
                <Ionicons 
                  name="trending-up" 
                  size={14} 
                  color={colors.success} 
                />
                <Text style={[styles.metricChangeText, { color: colors.success }]}>
                  +12.3% vs last year
                </Text>
              </View>
            </Card.Content>
          </Card>
        </View>

        {/* Revenue Trends Chart */}
        <Card style={styles.chartCard}>
          <Card.Content>
            <View style={styles.chartHeader}>
              <Text style={styles.chartTitle}>Monthly Revenue Trends</Text>
              <Chip mode="flat" style={styles.chartChip}>
                {selectedYear}
              </Chip>
            </View>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chartContainer}>
                <LineChart
                  data={getLineChartData()}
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
                <Text style={styles.legendText}>Collections</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Payment Methods Breakdown */}
        <Card style={styles.chartCard}>
          <Card.Content>
            <Text style={styles.chartTitle}>Revenue by Payment Method</Text>
            
            <View style={styles.pieChartContainer}>
              <PieChart
                data={getPieChartData()}
                width={screenWidth - 80}
                height={200}
                chartConfig={chartConfig}
                accessor="population"
                backgroundColor="transparent"
                paddingLeft="15"
                absolute
              />
            </View>
            
            <View style={styles.paymentBreakdown}>
              {revenueData.paymentMethods.map((method, index) => (
                <View key={index} style={styles.paymentItem}>
                  <View style={[styles.paymentColor, { backgroundColor: method.color }]} />
                  <View style={styles.paymentDetails}>
                    <Text style={styles.paymentName}>{method.name}</Text>
                    <Text style={styles.paymentAmount}>{formatCurrency(method.value)}</Text>
                  </View>
                  <Text style={styles.paymentPercentage}>{method.percentage.toFixed(1)}%</Text>
                </View>
              ))}
            </View>
          </Card.Content>
        </Card>

        {/* Top Services Performance */}
        <Card style={styles.chartCard}>
          <Card.Content>
            <Text style={styles.chartTitle}>Top Revenue Services</Text>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chartContainer}>
                <BarChart
                  data={getBarChartData()}
                  width={screenWidth + 50}
                  height={220}
                  chartConfig={chartConfig}
                  style={styles.chart}
                  showValuesOnTopOfBars
                />
              </View>
            </ScrollView>
            
            <View style={styles.servicesBreakdown}>
              {revenueData.topServices.map((service, index) => (
                <View key={index} style={styles.serviceItem}>
                  <View style={styles.serviceInfo}>
                    <Text style={styles.serviceCode}>{service.code}</Text>
                    <Text style={styles.serviceDescription}>{service.description}</Text>
                  </View>
                  <View style={styles.serviceMetrics}>
                    <Text style={styles.serviceRevenue}>{formatCurrency(service.revenue)}</Text>
                    <Text style={styles.serviceCount}>{service.count} visits</Text>
                    <Text style={styles.serviceAverage}>Avg: {formatCurrency(service.avgValue)}</Text>
                  </View>
                </View>
              ))}
            </View>
          </Card.Content>
        </Card>

        {/* Insurance Breakdown */}
        <Card style={styles.dataCard}>
          <Card.Content>
            <Text style={styles.chartTitle}>Insurance Revenue Breakdown</Text>
            
            {revenueData.insuranceBreakdown.map((insurance, index) => (
              <View key={index} style={styles.insuranceItem}>
                <View style={styles.insuranceHeader}>
                  <Text style={styles.insuranceName}>{insurance.name}</Text>
                  <Text style={styles.insuranceAmount}>{formatCurrency(insurance.amount)}</Text>
                </View>
                
                <View style={styles.insuranceDetails}>
                  <View style={styles.insuranceProgress}>
                    <View 
                      style={[
                        styles.insuranceProgressBar, 
                        { width: `${insurance.percentage}%` }
                      ]} 
                    />
                  </View>
                  <Text style={styles.insuranceStats}>
                    {insurance.claims} claims • {insurance.percentage.toFixed(1)}%
                  </Text>
                </View>
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Provider Performance */}
        <Card style={styles.dataCard}>
          <Card.Content>
            <Text style={styles.chartTitle}>Provider Revenue Performance</Text>
            
            {revenueData.providersRevenue.map((provider, index) => (
              <Surface key={index} style={styles.providerItem}>
                <View style={styles.providerHeader}>
                  <Text style={styles.providerName}>{provider.name}</Text>
                  <Text style={styles.providerRevenue}>{formatCurrency(provider.revenue)}</Text>
                </View>
                
                <View style={styles.providerStats}>
                  <View style={styles.providerStat}>
                    <Ionicons name="people-outline" size={14} color={colors.textSecondary} />
                    <Text style={styles.providerStatText}>{provider.patients} patients</Text>
                  </View>
                  <View style={styles.providerStat}>
                    <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
                    <Text style={styles.providerStatText}>{provider.visits} visits</Text>
                  </View>
                  <View style={styles.providerStat}>
                    <Ionicons name="trending-up-outline" size={14} color={colors.textSecondary} />
                    <Text style={styles.providerStatText}>
                      {formatCurrency(provider.revenue / provider.visits)} avg/visit
                    </Text>
                  </View>
                </View>
              </Surface>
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
  periodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    gap: spacing.xs,
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  exportButton: {
    padding: spacing.sm,
    backgroundColor: colors.primary + '20',
    borderRadius: 8,
  },
  content: {
    flex: 1,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.md,
    gap: spacing.md,
  },
  metricCard: {
    width: (screenWidth - spacing.md * 3) / 2,
    minHeight: 100,
  },
  primaryMetric: {
    width: screenWidth - spacing.md * 2,
    backgroundColor: colors.primary + '10',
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
    marginTop: spacing.xs,
  },
  metricSubtext: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  metricChange: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  metricChangeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  chartCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
  },
  dataCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  chartChip: {
    backgroundColor: colors.primary + '20',
    height: 28,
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
  pieChartContainer: {
    alignItems: 'center',
    marginVertical: spacing.md,
  },
  paymentBreakdown: {
    gap: spacing.md,
  },
  paymentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  paymentColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  paymentDetails: {
    flex: 1,
  },
  paymentName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  paymentAmount: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  paymentPercentage: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  servicesBreakdown: {
    gap: spacing.md,
    marginTop: spacing.md,
  },
  serviceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  serviceInfo: {
    flex: 1,
  },
  serviceCode: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  serviceDescription: {
    fontSize: 12,
    color: colors.text,
    marginTop: spacing.xs,
  },
  serviceMetrics: {
    alignItems: 'flex-end',
  },
  serviceRevenue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  serviceCount: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  serviceAverage: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  insuranceItem: {
    marginBottom: spacing.lg,
  },
  insuranceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  insuranceName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  insuranceAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  insuranceDetails: {
    gap: spacing.sm,
  },
  insuranceProgress: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  insuranceProgressBar: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  insuranceStats: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  providerItem: {
    padding: spacing.md,
    marginBottom: spacing.md,
    borderRadius: 8,
    elevation: 1,
  },
  providerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  providerName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  providerRevenue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  providerStats: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  providerStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  providerStatText: {
    fontSize: 11,
    color: colors.textSecondary,
  },
});