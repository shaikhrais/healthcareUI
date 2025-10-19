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
  ProgressBar,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { PieChart, BarChart, LineChart } from 'react-native-chart-kit';
import { spacing, colors } from '../../theme/janeTheme';
import NavigationHeader from '../../components/NavigationHeader';

const { width: screenWidth } = Dimensions.get('window');

export default function ClaimsAnalyticsScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('analytics');
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedInsurer, setSelectedInsurer] = useState('all');
  
  const [claimsData, setClaimsData] = useState({
    summary: {
      totalClaims: 0,
      approvalRate: 0,
      avgProcessingTime: 0,
      totalAmount: 0,
      approvedAmount: 0,
      deniedAmount: 0,
      pendingAmount: 0,
    },
    statusDistribution: [],
    insurerBreakdown: [],
    monthlyTrends: [],
    denialReasons: [],
    processingTimeByInsurer: [],
    topDeniedServices: [],
    agingAnalysis: [],
  });
  
  const [menuVisible, setMenuVisible] = useState({
    period: false,
    insurer: false,
    export: false,
  });

  useEffect(() => {
    loadClaimsData();
  }, [selectedPeriod, selectedInsurer]);

  const loadClaimsData = async () => {
    try {
      setLoading(true);
      
      // Mock claims data - replace with actual API call
      const mockData = {
        summary: {
          totalClaims: 2847,
          approvalRate: 87.3,
          avgProcessingTime: 12.5,
          totalAmount: 485600,
          approvedAmount: 423950,
          deniedAmount: 38420,
          pendingAmount: 23230,
        },
        statusDistribution: [
          { status: 'Approved', count: 2486, amount: 423950, percentage: 87.3, color: '#4CAF50' },
          { status: 'Denied', count: 267, amount: 38420, percentage: 9.4, color: '#F44336' },
          { status: 'Pending', count: 94, amount: 23230, percentage: 3.3, color: '#FF9800' },
        ],
        insurerBreakdown: [
          {
            name: 'Blue Cross Blue Shield',
            totalClaims: 1142,
            approvedClaims: 1034,
            deniedClaims: 89,
            pendingClaims: 19,
            totalAmount: 194800,
            approvalRate: 90.5,
            avgProcessingTime: 10.2,
          },
          {
            name: 'Aetna',
            totalClaims: 698,
            approvedClaims: 592,
            deniedClaims: 87,
            pendingClaims: 19,
            totalAmount: 119400,
            approvalRate: 84.8,
            avgProcessingTime: 14.1,
          },
          {
            name: 'UnitedHealth',
            totalClaims: 523,
            approvedClaims: 456,
            deniedClaims: 52,
            pendingClaims: 15,
            totalAmount: 89600,
            approvalRate: 87.2,
            avgProcessingTime: 11.8,
          },
          {
            name: 'Medicare',
            totalClaims: 342,
            approvedClaims: 298,
            deniedClaims: 32,
            pendingClaims: 12,
            totalAmount: 58400,
            approvalRate: 87.1,
            avgProcessingTime: 15.3,
          },
          {
            name: 'Medicaid',
            totalClaims: 142,
            approvedClaims: 106,
            deniedClaims: 7,
            pendingClaims: 29,
            totalAmount: 23400,
            approvalRate: 74.6,
            avgProcessingTime: 18.9,
          },
        ],
        monthlyTrends: [
          { month: 'Jan', submitted: 234, approved: 198, denied: 28, pending: 8, avgTime: 11.2 },
          { month: 'Feb', submitted: 267, approved: 231, denied: 24, pending: 12, avgTime: 10.8 },
          { month: 'Mar', submitted: 245, approved: 218, denied: 19, pending: 8, avgTime: 12.1 },
          { month: 'Apr', submitted: 289, approved: 258, denied: 23, pending: 8, avgTime: 11.5 },
          { month: 'May', submitted: 298, approved: 264, denied: 26, pending: 8, avgTime: 13.2 },
          { month: 'Jun', submitted: 312, approved: 275, denied: 28, pending: 9, avgTime: 12.8 },
          { month: 'Jul', submitted: 287, approved: 249, denied: 31, pending: 7, avgTime: 14.1 },
          { month: 'Aug', submitted: 295, approved: 257, denied: 29, pending: 9, avgTime: 13.5 },
          { month: 'Sep', submitted: 308, approved: 268, denied: 33, pending: 7, avgTime: 11.9 },
          { month: 'Oct', submitted: 324, approved: 282, denied: 35, pending: 7, avgTime: 12.4 },
          { month: 'Nov', submitted: 298, approved: 261, denied: 30, pending: 7, avgTime: 10.6 },
          { month: 'Dec', submitted: 290, approved: 255, denied: 28, pending: 7, avgTime: 11.8 },
        ],
        denialReasons: [
          { reason: 'Prior Authorization Required', count: 89, percentage: 33.3, impact: 'High' },
          { reason: 'Service Not Covered', count: 67, percentage: 25.1, impact: 'High' },
          { reason: 'Incomplete Documentation', count: 45, percentage: 16.9, impact: 'Medium' },
          { reason: 'Duplicate Claim', count: 28, percentage: 10.5, impact: 'Low' },
          { reason: 'Incorrect Coding', count: 23, percentage: 8.6, impact: 'Medium' },
          { reason: 'Patient Not Eligible', count: 15, percentage: 5.6, impact: 'High' },
        ],
        processingTimeByInsurer: [
          { insurer: 'BCBS', avgTime: 10.2, target: 14, performance: 'Excellent' },
          { insurer: 'UnitedHealth', avgTime: 11.8, target: 14, performance: 'Good' },
          { insurer: 'Aetna', avgTime: 14.1, target: 14, performance: 'Fair' },
          { insurer: 'Medicare', avgTime: 15.3, target: 21, performance: 'Good' },
          { insurer: 'Medicaid', avgTime: 18.9, target: 30, performance: 'Excellent' },
        ],
        topDeniedServices: [
          { code: '99214', service: 'Office Visit Level 4', denials: 34, totalSubmitted: 289, denialRate: 11.8 },
          { code: '93306', service: 'Echocardiogram', denials: 28, totalSubmitted: 142, denialRate: 19.7 },
          { code: '99213', service: 'Office Visit Level 3', denials: 23, totalSubmitted: 567, denialRate: 4.1 },
          { code: '73721', service: 'MRI Lower Extremity', denials: 19, totalSubmitted: 78, denialRate: 24.4 },
          { code: '90834', service: 'Psychotherapy 45 min', denials: 18, totalSubmitted: 234, denialRate: 7.7 },
        ],
        agingAnalysis: [
          { range: '0-30 days', count: 2456, amount: 418200, percentage: 86.3 },
          { range: '31-60 days', count: 289, amount: 49300, percentage: 10.2 },
          { range: '61-90 days', count: 67, amount: 11400, percentage: 2.4 },
          { range: '90+ days', count: 35, amount: 6700, percentage: 1.2 },
        ],
      };
      
      setClaimsData(mockData);
    } catch (error) {
      console.error('Error loading claims data:', error);
      Alert.alert('Error', 'Failed to load claims data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadClaimsData();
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
    return `${value.toFixed(1)}%`;
  };

  const getStatusPieData = () =>
    claimsData.statusDistribution.map(status => ({
      name: status.status,
      population: status.count,
      color: status.color,
      legendFontColor: colors.text,
      legendFontSize: 12,
    }));

  const getMonthlyTrendsData = () => ({
    labels: claimsData.monthlyTrends.map(item => item.month),
    datasets: [
      {
        data: claimsData.monthlyTrends.map(item => item.submitted),
        color: (opacity = 1) => colors.primary,
        strokeWidth: 2,
      },
      {
        data: claimsData.monthlyTrends.map(item => item.approved),
        color: (opacity = 1) => colors.success,
        strokeWidth: 2,
      },
    ],
    legend: ['Submitted', 'Approved'],
  });

  const getProcessingTimeData = () => ({
    labels: claimsData.processingTimeByInsurer.map(item => item.insurer),
    datasets: [
      {
        data: claimsData.processingTimeByInsurer.map(item => item.avgTime),
      },
    ],
  });

  const chartConfig = {
    backgroundColor: colors.primary,
    backgroundGradientFrom: colors.primary,
    backgroundGradientTo: colors.primary + '80',
    decimalPlaces: 1,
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
        <Text style={styles.loadingText}>Loading claims analytics...</Text>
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
          <Text style={styles.title}>Claims Analytics</Text>
          <Text style={styles.subtitle}>Insurance claims performance insights</Text>
        </View>
        
        <View style={styles.headerActions}>
          <Menu
            visible={menuVisible.insurer}
            onDismiss={() => toggleMenu('insurer')}
            anchor={
              <TouchableOpacity
                style={styles.filterButton}
                onPress={() => toggleMenu('insurer')}
              >
                <Text style={styles.filterButtonText}>
                  {selectedInsurer === 'all' ? 'All Insurers' : selectedInsurer}
                </Text>
                <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
              </TouchableOpacity>
            }
          >
            <Menu.Item
              onPress={() => {
                setSelectedInsurer('all');
                toggleMenu('insurer');
              }}
              title="All Insurers"
            />
            {claimsData.insurerBreakdown.map(insurer => (
              <Menu.Item
                key={insurer.name}
                onPress={() => {
                  setSelectedInsurer(insurer.name);
                  toggleMenu('insurer');
                }}
                title={insurer.name}
              />
            ))}
          </Menu>
          
          <TouchableOpacity
            style={styles.exportButton}
            onPress={() => console.log('Export claims report')}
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
              <Text style={styles.metricLabel}>Total Claims</Text>
              <Text style={styles.metricValue}>{claimsData.summary.totalClaims.toLocaleString()}</Text>
              <Text style={styles.metricSubtext}>
                {formatCurrency(claimsData.summary.totalAmount)} total value
              </Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.metricCard}>
            <Card.Content>
              <Text style={styles.metricLabel}>Approval Rate</Text>
              <Text style={styles.metricValue}>{formatPercentage(claimsData.summary.approvalRate)}</Text>
              <View style={styles.metricChange}>
                <Ionicons name="trending-up" size={14} color={colors.success} />
                <Text style={[styles.metricChangeText, { color: colors.success }]}>+2.1% vs last month</Text>
              </View>
            </Card.Content>
          </Card>
          
          <Card style={styles.metricCard}>
            <Card.Content>
              <Text style={styles.metricLabel}>Avg Processing</Text>
              <Text style={styles.metricValue}>{claimsData.summary.avgProcessingTime.toFixed(1)} days</Text>
              <Text style={styles.metricSubtext}>Target: 14 days</Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.metricCard}>
            <Card.Content>
              <Text style={styles.metricLabel}>Approved Amount</Text>
              <Text style={styles.metricValue}>{formatCurrency(claimsData.summary.approvedAmount)}</Text>
              <Text style={styles.metricSubtext}>
                {formatPercentage((claimsData.summary.approvedAmount / claimsData.summary.totalAmount) * 100)} of total
              </Text>
            </Card.Content>
          </Card>
        </View>

        {/* Claims Status Distribution */}
        <Card style={styles.chartCard}>
          <Card.Content>
            <Text style={styles.chartTitle}>Claims Status Distribution</Text>
            
            <View style={styles.pieChartContainer}>
              <PieChart
                data={getStatusPieData()}
                width={screenWidth - 80}
                height={200}
                chartConfig={chartConfig}
                accessor="population"
                backgroundColor="transparent"
                paddingLeft="15"
                absolute
              />
            </View>
            
            <View style={styles.statusBreakdown}>
              {claimsData.statusDistribution.map((status, index) => (
                <View key={index} style={styles.statusItem}>
                  <View style={[styles.statusColor, { backgroundColor: status.color }]} />
                  <View style={styles.statusDetails}>
                    <Text style={styles.statusName}>{status.status}</Text>
                    <Text style={styles.statusAmount}>{formatCurrency(status.amount)}</Text>
                  </View>
                  <View style={styles.statusStats}>
                    <Text style={styles.statusCount}>{status.count} claims</Text>
                    <Text style={styles.statusPercentage}>{formatPercentage(status.percentage)}</Text>
                  </View>
                </View>
              ))}
            </View>
          </Card.Content>
        </Card>

        {/* Monthly Trends */}
        <Card style={styles.chartCard}>
          <Card.Content>
            <Text style={styles.chartTitle}>Monthly Claims Trends</Text>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chartContainer}>
                <LineChart
                  data={getMonthlyTrendsData()}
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
                <Text style={styles.legendText}>Submitted</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendColor, { backgroundColor: colors.success }]} />
                <Text style={styles.legendText}>Approved</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Insurer Breakdown */}
        <Card style={styles.dataCard}>
          <Card.Content>
            <Text style={styles.chartTitle}>Insurance Company Performance</Text>
            
            {claimsData.insurerBreakdown.map((insurer, index) => (
              <Surface key={index} style={styles.insurerItem}>
                <View style={styles.insurerHeader}>
                  <Text style={styles.insurerName}>{insurer.name}</Text>
                  <Text style={styles.insurerTotal}>{insurer.totalClaims} claims</Text>
                </View>
                
                <View style={styles.insurerMetrics}>
                  <View style={styles.insurerMetric}>
                    <Text style={styles.insurerMetricValue}>{formatPercentage(insurer.approvalRate)}</Text>
                    <Text style={styles.insurerMetricLabel}>Approval Rate</Text>
                  </View>
                  
                  <View style={styles.insurerMetric}>
                    <Text style={styles.insurerMetricValue}>{insurer.avgProcessingTime.toFixed(1)}d</Text>
                    <Text style={styles.insurerMetricLabel}>Avg Processing</Text>
                  </View>
                  
                  <View style={styles.insurerMetric}>
                    <Text style={styles.insurerMetricValue}>{formatCurrency(insurer.totalAmount)}</Text>
                    <Text style={styles.insurerMetricLabel}>Total Amount</Text>
                  </View>
                </View>
                
                <View style={styles.insurerBreakdown}>
                  <View style={styles.insurerBreakdownItem}>
                    <View style={[styles.breakdownBar, styles.approvedBar, { flex: insurer.approvedClaims }]} />
                    <Text style={styles.breakdownText}>{insurer.approvedClaims} Approved</Text>
                  </View>
                  
                  <View style={styles.insurerBreakdownItem}>
                    <View style={[styles.breakdownBar, styles.deniedBar, { flex: insurer.deniedClaims }]} />
                    <Text style={styles.breakdownText}>{insurer.deniedClaims} Denied</Text>
                  </View>
                  
                  <View style={styles.insurerBreakdownItem}>
                    <View style={[styles.breakdownBar, styles.pendingBar, { flex: insurer.pendingClaims }]} />
                    <Text style={styles.breakdownText}>{insurer.pendingClaims} Pending</Text>
                  </View>
                </View>
              </Surface>
            ))}
          </Card.Content>
        </Card>

        {/* Processing Time Analysis */}
        <Card style={styles.chartCard}>
          <Card.Content>
            <Text style={styles.chartTitle}>Processing Time by Insurer</Text>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chartContainer}>
                <BarChart
                  data={getProcessingTimeData()}
                  width={screenWidth + 50}
                  height={220}
                  chartConfig={chartConfig}
                  style={styles.chart}
                  showValuesOnTopOfBars
                />
              </View>
            </ScrollView>
            
            <View style={styles.processingTimeDetails}>
              {claimsData.processingTimeByInsurer.map((item, index) => (
                <View key={index} style={styles.processingTimeItem}>
                  <Text style={styles.processingTimeInsurer}>{item.insurer}</Text>
                  <View style={styles.processingTimeStats}>
                    <Text style={styles.processingTimeValue}>{item.avgTime.toFixed(1)} days</Text>
                    <Chip
                      mode="flat"
                      style={[
                        styles.performanceChip,
                        {
                          backgroundColor: item.performance === 'Excellent' ? colors.success + '20' :
                                          item.performance === 'Good' ? colors.primary + '20' :
                                          colors.warning + '20'
                        }
                      ]}
                      textStyle={[
                        styles.performanceChipText,
                        {
                          color: item.performance === 'Excellent' ? colors.success :
                                 item.performance === 'Good' ? colors.primary :
                                 colors.warning
                        }
                      ]}
                    >
                      {item.performance}
                    </Chip>
                  </View>
                </View>
              ))}
            </View>
          </Card.Content>
        </Card>

        {/* Denial Analysis */}
        <Card style={styles.dataCard}>
          <Card.Content>
            <Text style={styles.chartTitle}>Top Denial Reasons</Text>
            
            {claimsData.denialReasons.map((reason, index) => (
              <View key={index} style={styles.denialReasonItem}>
                <View style={styles.denialReasonHeader}>
                  <Text style={styles.denialReasonText}>{reason.reason}</Text>
                  <Chip
                    mode="flat"
                    style={[
                      styles.impactChip,
                      {
                        backgroundColor: reason.impact === 'High' ? colors.error + '20' :
                                        reason.impact === 'Medium' ? colors.warning + '20' :
                                        colors.success + '20'
                      }
                    ]}
                    textStyle={[
                      styles.impactChipText,
                      {
                        color: reason.impact === 'High' ? colors.error :
                               reason.impact === 'Medium' ? colors.warning :
                               colors.success
                      }
                    ]}
                  >
                    {reason.impact} Impact
                  </Chip>
                </View>
                
                <View style={styles.denialReasonStats}>
                  <View style={styles.denialProgress}>
                    <ProgressBar
                      progress={reason.percentage / 100}
                      color={reason.impact === 'High' ? colors.error : 
                             reason.impact === 'Medium' ? colors.warning : colors.primary}
                      style={styles.denialProgressBar}
                    />
                  </View>
                  <Text style={styles.denialReasonCount}>
                    {reason.count} denials ({formatPercentage(reason.percentage)})
                  </Text>
                </View>
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Top Denied Services */}
        <Card style={styles.dataCard}>
          <Card.Content>
            <Text style={styles.chartTitle}>Services with Highest Denial Rates</Text>
            
            {claimsData.topDeniedServices.map((service, index) => (
              <View key={index} style={styles.deniedServiceItem}>
                <View style={styles.deniedServiceHeader}>
                  <View>
                    <Text style={styles.serviceCode}>{service.code}</Text>
                    <Text style={styles.serviceDescription}>{service.service}</Text>
                  </View>
                  <Text style={styles.denialRate}>{formatPercentage(service.denialRate)}</Text>
                </View>
                
                <View style={styles.deniedServiceStats}>
                  <Text style={styles.deniedServiceStat}>
                    {service.denials} denied of {service.totalSubmitted} submitted
                  </Text>
                  <ProgressBar
                    progress={service.denialRate / 100}
                    color={service.denialRate > 15 ? colors.error : 
                           service.denialRate > 10 ? colors.warning : colors.primary}
                    style={styles.denialRateBar}
                  />
                </View>
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Aging Analysis */}
        <Card style={styles.dataCard}>
          <Card.Content>
            <Text style={styles.chartTitle}>Claims Aging Analysis</Text>
            
            {claimsData.agingAnalysis.map((range, index) => (
              <View key={index} style={styles.agingItem}>
                <View style={styles.agingHeader}>
                  <Text style={styles.agingRange}>{range.range}</Text>
                  <Text style={styles.agingAmount}>{formatCurrency(range.amount)}</Text>
                </View>
                
                <View style={styles.agingStats}>
                  <ProgressBar
                    progress={range.percentage / 100}
                    color={index === 0 ? colors.success : 
                           index === 1 ? colors.primary :
                           index === 2 ? colors.warning : colors.error}
                    style={styles.agingProgressBar}
                  />
                  <Text style={styles.agingPercentage}>
                    {range.count} claims ({formatPercentage(range.percentage)})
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
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  pieChartContainer: {
    alignItems: 'center',
    marginVertical: spacing.md,
  },
  statusBreakdown: {
    gap: spacing.md,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  statusColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  statusDetails: {
    flex: 1,
  },
  statusName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  statusAmount: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  statusStats: {
    alignItems: 'flex-end',
  },
  statusCount: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  statusPercentage: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginTop: spacing.xs,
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
  insurerItem: {
    padding: spacing.md,
    marginBottom: spacing.md,
    borderRadius: 8,
    elevation: 1,
  },
  insurerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  insurerName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  insurerTotal: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  insurerMetrics: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  insurerMetric: {
    alignItems: 'center',
  },
  insurerMetricValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  insurerMetricLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  insurerBreakdown: {
    gap: spacing.sm,
  },
  insurerBreakdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  breakdownBar: {
    height: 4,
    borderRadius: 2,
    minWidth: 20,
  },
  approvedBar: {
    backgroundColor: colors.success,
  },
  deniedBar: {
    backgroundColor: colors.error,
  },
  pendingBar: {
    backgroundColor: colors.warning,
  },
  breakdownText: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  processingTimeDetails: {
    marginTop: spacing.md,
    gap: spacing.md,
  },
  processingTimeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  processingTimeInsurer: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  processingTimeStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  processingTimeValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  performanceChip: {
    height: 24,
  },
  performanceChipText: {
    fontSize: 10,
    fontWeight: '500',
  },
  denialReasonItem: {
    marginBottom: spacing.lg,
  },
  denialReasonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  denialReasonText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    flex: 1,
    marginRight: spacing.md,
  },
  impactChip: {
    height: 24,
  },
  impactChipText: {
    fontSize: 10,
    fontWeight: '500',
  },
  denialReasonStats: {
    gap: spacing.sm,
  },
  denialProgress: {
    flex: 1,
  },
  denialProgressBar: {
    height: 6,
    borderRadius: 3,
  },
  denialReasonCount: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  deniedServiceItem: {
    marginBottom: spacing.lg,
  },
  deniedServiceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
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
  denialRate: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.error,
  },
  deniedServiceStats: {
    gap: spacing.sm,
  },
  deniedServiceStat: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  denialRateBar: {
    height: 6,
    borderRadius: 3,
  },
  agingItem: {
    marginBottom: spacing.lg,
  },
  agingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  agingRange: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  agingAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  agingStats: {
    gap: spacing.sm,
  },
  agingProgressBar: {
    height: 6,
    borderRadius: 3,
  },
  agingPercentage: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});