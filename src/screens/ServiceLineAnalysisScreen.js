import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import JaneLayout from '../components/JaneLayout';
import { LineChart, BarChart, PieChart } from '../components/charts';

const JANE_CYAN = '#00C1CA';
const API_BASE_URL = 'http://localhost:3001/api';

export default function ServiceLineAnalysisScreen() {
  const [selectedServiceLine, setSelectedServiceLine] = useState(null);
  const [serviceLines, setServiceLines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analysisData, setAnalysisData] = useState(null);
  const [comparisonData, setComparisonData] = useState(null);
  const [trendsData, setTrendsData] = useState(null);
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  });

  // Fetch service lines on mount
  useEffect(() => {
    fetchServiceLines();
  }, []);

  // Fetch analysis when service line or date range changes
  useEffect(() => {
    if (selectedServiceLine) {
      fetchServiceLineAnalysis();
      fetchServiceLineTrends();
    }
  }, [selectedServiceLine, dateRange]);

  const fetchServiceLines = async () => {
    try {
      setLoading(true);
      const token = 'dummy-token'; // Replace with actual auth token
      const response = await fetch(`${API_BASE_URL}/analytics/service-lines`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setServiceLines(data.serviceLines);
      }
    } catch (error) {
      console.error('Error fetching service lines:', error);
      Alert.alert('Error', 'Failed to load service lines');
    } finally {
      setLoading(false);
    }
  };

  const fetchServiceLineAnalysis = async () => {
    try {
      setLoading(true);
      const token = 'dummy-token';

      // Generate analysis
      const response = await fetch(`${API_BASE_URL}/analytics/service-line/generate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          serviceLine: selectedServiceLine,
          periodStart: dateRange.start,
          periodEnd: dateRange.end,
          periodType: 'custom',
        }),
      });

      const data = await response.json();
      if (data.success) {
        setAnalysisData(data.data);
      }
    } catch (error) {
      console.error('Error fetching analysis:', error);
      Alert.alert('Error', 'Failed to generate analysis');
    } finally {
      setLoading(false);
    }
  };

  const fetchServiceLineTrends = async () => {
    try {
      const token = 'dummy-token';
      const response = await fetch(
        `${API_BASE_URL}/analytics/service-line-trends?serviceLine=${selectedServiceLine}&periodType=monthly`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();
      if (data.success) {
        setTrendsData(data.trends);
      }
    } catch (error) {
      console.error('Error fetching trends:', error);
    }
  };

  const fetchComparison = async () => {
    try {
      setLoading(true);
      const token = 'dummy-token';
      const response = await fetch(
        `${API_BASE_URL}/analytics/service-line-comparison?periodStart=${dateRange.start}&periodEnd=${dateRange.end}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();
      if (data.success) {
        setComparisonData(data);
      }
    } catch (error) {
      console.error('Error fetching comparison:', error);
      Alert.alert('Error', 'Failed to load comparison data');
    } finally {
      setLoading(false);
    }
  };

  const renderLeftSidebar = () => {
    return (
      <View style={styles.sidebar}>
        <View style={styles.sidebarHeader}>
          <Text style={styles.sidebarTitle}>Service Lines</Text>
          <TouchableOpacity
            style={styles.compareButton}
            onPress={fetchComparison}
          >
            <Text style={styles.compareButtonText}>Compare All</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.serviceLineList}>
          {loading && !serviceLines.length ? (
            <ActivityIndicator size="large" color={JANE_CYAN} style={{ marginTop: 20 }} />
          ) : (
            serviceLines.map((line) => (
              <TouchableOpacity
                key={line.name}
                style={[
                  styles.serviceLineItem,
                  selectedServiceLine === line.name && styles.serviceLineItemActive
                ]}
                onPress={() => setSelectedServiceLine(line.name)}
              >
                <Text style={styles.serviceLineName}>{line.name}</Text>
                <Text style={styles.serviceLineStats}>
                  {line.completedAppointments} / {line.totalAppointments} appts
                </Text>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </View>
    );
  };

  const renderMetricsCards = () => {
    if (!analysisData) return null;

    const metrics = [
      {
        label: 'Total Revenue',
        value: `$${(analysisData.revenueMetrics?.totalRevenue || 0).toLocaleString()}`,
        change: analysisData.revenueMetrics?.revenueGrowth || 0,
        icon: '💰',
      },
      {
        label: 'Appointments',
        value: analysisData.appointmentMetrics?.completed || 0,
        change: analysisData.appointmentMetrics?.completionRate || 0,
        suffix: '% complete',
        icon: '📅',
      },
      {
        label: 'Utilization',
        value: `${(analysisData.utilizationMetrics?.utilizationRate || 0).toFixed(1)}%`,
        change: analysisData.utilizationMetrics?.totalBookedHours || 0,
        suffix: ' hours',
        icon: '⏱️',
      },
      {
        label: 'Patients',
        value: analysisData.patientMetrics?.totalPatients || 0,
        change: analysisData.patientMetrics?.retentionRate || 0,
        suffix: '% retention',
        icon: '👥',
      },
    ];

    return (
      <View style={styles.metricsGrid}>
        {metrics.map((metric, index) => (
          <View key={index} style={styles.metricCard}>
            <Text style={styles.metricIcon}>{metric.icon}</Text>
            <Text style={styles.metricLabel}>{metric.label}</Text>
            <Text style={styles.metricValue}>{metric.value}</Text>
            <Text style={styles.metricChange}>
              {metric.change > 0 ? '↗' : metric.change < 0 ? '↘' : '→'} {metric.change.toFixed(1)}
              {metric.suffix || '%'}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  const renderRevenueBreakdown = () => {
    if (!analysisData?.revenueMetrics?.revenueByPaymentMethod) return null;

    const paymentData = analysisData.revenueMetrics.revenueByPaymentMethod;
    const chartData = [
      { label: 'Card', value: paymentData.card || 0, color: '#00C1CA' },
      { label: 'Cash', value: paymentData.cash || 0, color: '#28a745' },
      { label: 'Insurance', value: paymentData.insurance || 0, color: '#ffc107' },
      { label: 'Other', value: paymentData.other || 0, color: '#dc3545' },
    ].filter(item => item.value > 0);

    return (
      <View style={styles.chartSection}>
        <Text style={styles.chartTitle}>Revenue by Payment Method</Text>
        <View style={styles.chartContainer}>
          <PieChart data={chartData} width={300} height={200} />
        </View>
      </View>
    );
  };

  const renderPeakTimes = () => {
    if (!analysisData?.timeAnalysis?.peakDays) return null;

    const peakDays = analysisData.timeAnalysis.peakDays.slice(0, 5);

    return (
      <View style={styles.chartSection}>
        <Text style={styles.chartTitle}>Peak Days</Text>
        <View style={styles.peakTimesList}>
          {peakDays.map((day, index) => (
            <View key={index} style={styles.peakTimeItem}>
              <Text style={styles.peakTimeDay}>{day.day}</Text>
              <View style={styles.peakTimeBar}>
                <View
                  style={[
                    styles.peakTimeBarFill,
                    { width: `${(day.appointmentCount / peakDays[0].appointmentCount) * 100}%` }
                  ]}
                />
              </View>
              <Text style={styles.peakTimeCount}>{day.appointmentCount} appts</Text>
              <Text style={styles.peakTimeRevenue}>${day.revenue.toFixed(0)}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderTopPerformers = () => {
    if (!analysisData?.practitionerMetrics?.topPerformers?.length) return null;

    return (
      <View style={styles.chartSection}>
        <Text style={styles.chartTitle}>Top Performing Practitioners</Text>
        <View style={styles.performersList}>
          {analysisData.practitionerMetrics.topPerformers.map((performer, index) => (
            <View key={index} style={styles.performerItem}>
              <View style={styles.performerRank}>
                <Text style={styles.performerRankText}>#{index + 1}</Text>
              </View>
              <View style={styles.performerInfo}>
                <Text style={styles.performerName}>{performer.practitionerName}</Text>
                <Text style={styles.performerStats}>
                  {performer.appointmentsCompleted} appointments • ${performer.revenueGenerated.toFixed(0)} revenue
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderComparisonView = () => {
    if (!comparisonData) return null;

    return (
      <View style={styles.comparisonContainer}>
        <Text style={styles.comparisonTitle}>Service Line Comparison</Text>
        <Text style={styles.comparisonSubtitle}>
          {comparisonData.period.start} to {comparisonData.period.end}
        </Text>

        <View style={styles.comparisonSummary}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Revenue</Text>
            <Text style={styles.summaryValue}>${comparisonData.summary.totalRevenue.toLocaleString()}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Appointments</Text>
            <Text style={styles.summaryValue}>{comparisonData.summary.totalAppointments}</Text>
          </View>
        </View>

        <ScrollView style={styles.comparisonTable}>
          <View style={styles.comparisonTableHeader}>
            <Text style={[styles.comparisonTableHeaderCell, { flex: 2 }]}>Service Line</Text>
            <Text style={styles.comparisonTableHeaderCell}>Revenue</Text>
            <Text style={styles.comparisonTableHeaderCell}>Appts</Text>
            <Text style={styles.comparisonTableHeaderCell}>Avg $</Text>
          </View>
          {comparisonData.data.map((item, index) => (
            <View key={index} style={styles.comparisonTableRow}>
              <Text style={[styles.comparisonTableCell, { flex: 2, fontWeight: '600' }]}>
                {item.serviceLine}
              </Text>
              <Text style={styles.comparisonTableCell}>${item.revenue.toFixed(0)}</Text>
              <Text style={styles.comparisonTableCell}>{item.appointments}</Text>
              <Text style={styles.comparisonTableCell}>${item.averageRevenue.toFixed(0)}</Text>
            </View>
          ))}
        </ScrollView>
      </View>
    );
  };

  const renderContent = () => {
    if (comparisonData) {
      return renderComparisonView();
    }

    if (!selectedServiceLine) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📊</Text>
          <Text style={styles.emptyMessage}>Select a Service Line</Text>
          <Text style={styles.emptySubtext}>
            Choose a service line from the sidebar to view detailed analytics
          </Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={fetchComparison}
          >
            <Text style={styles.emptyButtonText}>View Comparison</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={JANE_CYAN} />
          <Text style={styles.loadingText}>Generating analysis...</Text>
        </View>
      );
    }

    return (
      <ScrollView style={styles.contentContainer}>
        <View style={styles.contentHeader}>
          <View>
            <Text style={styles.contentTitle}>{selectedServiceLine} Analysis</Text>
            <Text style={styles.contentSubtitle}>
              {dateRange.start} to {dateRange.end}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={fetchServiceLineAnalysis}
          >
            <Text style={styles.refreshButtonText}>🔄 Refresh</Text>
          </TouchableOpacity>
        </View>

        {renderMetricsCards()}

        <View style={styles.chartsRow}>
          <View style={styles.chartColumn}>
            {renderRevenueBreakdown()}
          </View>
          <View style={styles.chartColumn}>
            {renderPeakTimes()}
          </View>
        </View>

        {renderTopPerformers()}
      </ScrollView>
    );
  };

  return (
    <JaneLayout
      currentPage="Service Line Analysis"
      showLeftSidebar={true}
      leftSidebarContent={renderLeftSidebar()}
    >
      {renderContent()}
    </JaneLayout>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    flex: 1,
    backgroundColor: 'white',
  },
  sidebarHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  sidebarTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  compareButton: {
    backgroundColor: JANE_CYAN,
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  compareButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  serviceLineList: {
    flex: 1,
  },
  serviceLineItem: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  serviceLineItemActive: {
    backgroundColor: '#e8f8f9',
    borderLeftWidth: 3,
    borderLeftColor: JANE_CYAN,
  },
  serviceLineName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  serviceLineStats: {
    fontSize: 12,
    color: '#666',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#f5f5f5',
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  emptyMessage: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: JANE_CYAN,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 6,
  },
  emptyButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 15,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  contentContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  contentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  contentTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  contentSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  refreshButton: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  refreshButtonText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 16,
  },
  metricCard: {
    flex: 1,
    minWidth: 180,
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  metricIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metricValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  metricChange: {
    fontSize: 13,
    color: '#28a745',
  },
  chartsRow: {
    flexDirection: 'row',
    padding: 16,
    gap: 16,
  },
  chartColumn: {
    flex: 1,
  },
  chartSection: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  chartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  peakTimesList: {
    gap: 12,
  },
  peakTimeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  peakTimeDay: {
    width: 80,
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  peakTimeBar: {
    flex: 1,
    height: 24,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  peakTimeBarFill: {
    height: '100%',
    backgroundColor: JANE_CYAN,
  },
  peakTimeCount: {
    width: 80,
    fontSize: 13,
    color: '#666',
    textAlign: 'right',
  },
  peakTimeRevenue: {
    width: 80,
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    textAlign: 'right',
  },
  performersList: {
    gap: 12,
  },
  performerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    backgroundColor: 'white',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  performerRank: {
    width: 32,
    height: 32,
    backgroundColor: JANE_CYAN,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  performerRankText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  performerInfo: {
    flex: 1,
  },
  performerName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  performerStats: {
    fontSize: 12,
    color: '#666',
  },
  comparisonContainer: {
    flex: 1,
    backgroundColor: 'white',
    padding: 20,
  },
  comparisonTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  comparisonSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  comparisonSummary: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  summaryItem: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  comparisonTable: {
    flex: 1,
  },
  comparisonTableHeader: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#e0e0e0',
  },
  comparisonTableHeaderCell: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
  },
  comparisonTableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  comparisonTableCell: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
});
