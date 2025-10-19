import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import JaneLayout from '../components/JaneLayout';
import api from '../services/api';

const JANE_CYAN = '#00C1CA';

const ATTRIBUTION_MODELS = {
  firstTouch: 'First Touch',
  lastTouch: 'Last Touch',
  linear: 'Linear',
  timeDecay: 'Time Decay',
  positionBased: 'Position Based',
  custom: 'Custom Weighted',
};

const CHANNEL_COLORS = {
  organic_search: '#34d399',
  paid_search: '#3b82f6',
  social_organic: '#8b5cf6',
  social_paid: '#ec4899',
  email: '#f59e0b',
  direct: '#6b7280',
  referral: '#10b981',
  review_sites: '#06b6d4',
  marketplace: JANE_CYAN,
};

export default function AttributionReportingScreen() {
  const [view, setView] = useState('dashboard'); // dashboard, channels, paths, comparison
  const [loading, setLoading] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [selectedModel, setSelectedModel] = useState('lastTouch');
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [modelComparison, setModelComparison] = useState(null);
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    end: new Date(),
  });

  useEffect(() => {
    if (view === 'dashboard') {
      fetchDashboardData();
    } else if (view === 'comparison') {
      fetchModelComparison();
    }
  }, [view, dateRange]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await api.get(
        `/api/analytics/attribution/dashboard?startDate=${dateRange.start.toISOString()}&endDate=${dateRange.end.toISOString()}`
      );
      if (response.data.success) {
        setDashboardData(response.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchModelComparison = async () => {
    try {
      setLoading(true);
      const response = await api.get(
        `/api/analytics/attribution/comparison?startDate=${dateRange.start.toISOString()}&endDate=${dateRange.end.toISOString()}`
      );
      if (response.data.success) {
        setModelComparison(response.data);
      }
    } catch (error) {
      console.error('Error fetching comparison:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderLeftSidebar = () => {
    return (
      <View style={styles.sidebar}>
        <View style={styles.sidebarHeader}>
          <Text style={styles.sidebarTitle}>Attribution Reporting</Text>
        </View>

        <View style={styles.navList}>
          <TouchableOpacity
            style={[styles.navItem, view === 'dashboard' && styles.navItemActive]}
            onPress={() => setView('dashboard')}
          >
            <Text style={styles.navIcon}>📊</Text>
            <Text style={styles.navText}>Dashboard</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navItem, view === 'channels' && styles.navItemActive]}
            onPress={() => setView('channels')}
          >
            <Text style={styles.navIcon}>📡</Text>
            <Text style={styles.navText}>Channel Analysis</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navItem, view === 'paths' && styles.navItemActive]}
            onPress={() => setView('paths')}
          >
            <Text style={styles.navIcon}>🛤️</Text>
            <Text style={styles.navText}>Conversion Paths</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navItem, view === 'comparison' && styles.navItemActive]}
            onPress={() => setView('comparison')}
          >
            <Text style={styles.navIcon}>⚖️</Text>
            <Text style={styles.navText}>Model Comparison</Text>
          </TouchableOpacity>
        </View>

        {dashboardData && (
          <View style={styles.quickStats}>
            <Text style={styles.quickStatsTitle}>Quick Stats</Text>
            <View style={styles.quickStatItem}>
              <Text style={styles.quickStatLabel}>Total Conversions</Text>
              <Text style={styles.quickStatValue}>{dashboardData.summary?.totalConversions || 0}</Text>
            </View>
            <View style={styles.quickStatItem}>
              <Text style={styles.quickStatLabel}>Total Revenue</Text>
              <Text style={styles.quickStatValue}>
                ${(dashboardData.summary?.totalRevenue || 0).toLocaleString()}
              </Text>
            </View>
            <View style={styles.quickStatItem}>
              <Text style={styles.quickStatLabel}>Conversion Rate</Text>
              <Text style={styles.quickStatValue}>{dashboardData.summary?.conversionRate || 0}%</Text>
            </View>
          </View>
        )}
      </View>
    );
  };

  const renderDashboardView = () => {
    if (loading && !dashboardData) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={JANE_CYAN} />
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      );
    }

    return (
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>📊 Attribution Dashboard</Text>
            <Text style={styles.headerSubtitle}>
              Track marketing ROI and conversion journeys
            </Text>
          </View>
          <TouchableOpacity style={styles.primaryButton} onPress={fetchDashboardData}>
            <Text style={styles.primaryButtonText}>🔄 Refresh</Text>
          </TouchableOpacity>
        </View>

        {dashboardData && (
          <>
            <View style={styles.summaryGrid}>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryCardLabel}>Total Conversions</Text>
                <Text style={styles.summaryCardValue}>{dashboardData.summary.totalConversions}</Text>
                <Text style={styles.summaryCardSubtext}>Last 30 days</Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryCardLabel}>Total Revenue</Text>
                <Text style={[styles.summaryCardValue, { color: '#10b981' }]}>
                  ${dashboardData.summary.totalRevenue.toLocaleString()}
                </Text>
                <Text style={styles.summaryCardSubtext}>Patient lifetime value</Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryCardLabel}>Conversion Rate</Text>
                <Text style={[styles.summaryCardValue, { color: JANE_CYAN }]}>
                  {dashboardData.summary.conversionRate}%
                </Text>
                <Text style={styles.summaryCardSubtext}>Journey to booking</Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryCardLabel}>Avg Journey Length</Text>
                <Text style={styles.summaryCardValue}>{dashboardData.summary.avgJourneyLength}</Text>
                <Text style={styles.summaryCardSubtext}>touchpoints</Text>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Top Performing Channels</Text>
              <View style={styles.channelsList}>
                {dashboardData.channelPerformance.map((channel, index) => (
                  <View
                    key={index}
                    style={[styles.channelCard, { borderLeftColor: CHANNEL_COLORS[channel.channel] || '#6b7280' }]}
                  >
                    <View style={styles.channelHeader}>
                      <Text style={styles.channelName}>{formatChannelName(channel.channel)}</Text>
                      <Text style={styles.channelRevenue}>${channel.revenue.toLocaleString()}</Text>
                    </View>
                    <View style={styles.channelMetrics}>
                      <View style={styles.channelMetric}>
                        <Text style={styles.metricLabel}>Conversions</Text>
                        <Text style={styles.metricValue}>{Math.round(channel.attributedConversions)}</Text>
                      </View>
                      <View style={styles.channelMetric}>
                        <Text style={styles.metricLabel}>Touchpoints</Text>
                        <Text style={styles.metricValue}>{channel.touchPoints}</Text>
                      </View>
                      <View style={styles.channelMetric}>
                        <Text style={styles.metricLabel}>ROI</Text>
                        <Text style={[styles.metricValue, { color: channel.roi > 2 ? '#10b981' : '#f59e0b' }]}>
                          {channel.roi.toFixed(1)}x
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Top Conversion Paths</Text>
              <View style={styles.pathsList}>
                {dashboardData.topConversionPaths.map((path, index) => (
                  <View key={index} style={styles.pathCard}>
                    <View style={styles.pathRank}>
                      <Text style={styles.pathRankText}>{index + 1}</Text>
                    </View>
                    <View style={styles.pathContent}>
                      <Text style={styles.pathText}>{path._id}</Text>
                      <View style={styles.pathMetrics}>
                        <Text style={styles.pathMetric}>{path.count} conversions</Text>
                        <Text style={styles.pathMetric}>
                          ${Math.round(path.avgRevenue).toLocaleString()} avg revenue
                        </Text>
                        <Text style={styles.pathMetric}>{Math.round(path.avgDuration)} days avg</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Conversion Funnel</Text>
              <View style={styles.funnelContainer}>
                <View style={styles.funnelStage}>
                  <View style={[styles.funnelBar, { width: '100%', backgroundColor: '#3b82f6' }]}>
                    <Text style={styles.funnelBarText}>
                      Total Journeys: {dashboardData.funnel.totalJourneys}
                    </Text>
                  </View>
                </View>
                <View style={styles.funnelStage}>
                  <View
                    style={[
                      styles.funnelBar,
                      {
                        width: `${dashboardData.funnel.multiTouchRate}%`,
                        backgroundColor: '#8b5cf6',
                      },
                    ]}
                  >
                    <Text style={styles.funnelBarText}>
                      Multi-Touch: {dashboardData.funnel.multiTouchRate.toFixed(1)}%
                    </Text>
                  </View>
                </View>
                <View style={styles.funnelStage}>
                  <View
                    style={[
                      styles.funnelBar,
                      {
                        width: `${dashboardData.funnel.conversionRate}%`,
                        backgroundColor: '#10b981',
                      },
                    ]}
                  >
                    <Text style={styles.funnelBarText}>
                      Converted: {dashboardData.funnel.conversionRate.toFixed(1)}%
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    );
  };

  const renderModelComparisonView = () => {
    if (loading && !modelComparison) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={JANE_CYAN} />
          <Text style={styles.loadingText}>Loading comparison...</Text>
        </View>
      );
    }

    return (
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>⚖️ Attribution Model Comparison</Text>
          <Text style={styles.headerSubtitle}>
            Compare how different models credit marketing channels
          </Text>
        </View>

        {modelComparison && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Channel Performance Across Models</Text>
            {Object.entries(modelComparison.formattedComparison.channels).map(([channel, models]) => (
              <View key={channel} style={styles.comparisonCard}>
                <Text style={styles.comparisonChannelName}>{formatChannelName(channel)}</Text>
                <View style={styles.comparisonGrid}>
                  {Object.entries(ATTRIBUTION_MODELS).map(([modelKey, modelName]) => {
                    const modelData = models[modelKey] || { conversions: 0, revenue: 0 };
                    return (
                      <View key={modelKey} style={styles.comparisonCell}>
                        <Text style={styles.comparisonModelName}>{modelName}</Text>
                        <Text style={styles.comparisonConversions}>
                          {Math.round(modelData.conversions)} conv
                        </Text>
                        <Text style={styles.comparisonRevenue}>
                          ${Math.round(modelData.revenue).toLocaleString()}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    );
  };

  const formatChannelName = (channel) => {
    return channel
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <JaneLayout currentPage="Attribution Reporting" showLeftSidebar={true} leftSidebarContent={renderLeftSidebar()}>
      {view === 'dashboard' && renderDashboardView()}
      {view === 'comparison' && renderModelComparisonView()}
      {(view === 'channels' || view === 'paths') && (
        <View style={styles.content}>
          <Text style={styles.comingSoonText}>Coming Soon: {view === 'channels' ? 'Channel Analysis' : 'Conversion Paths'}</Text>
        </View>
      )}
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
  },
  navList: {
    paddingVertical: 8,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    paddingLeft: 16,
  },
  navItemActive: {
    backgroundColor: '#e8f8f9',
    borderLeftWidth: 3,
    borderLeftColor: JANE_CYAN,
  },
  navIcon: {
    fontSize: 16,
    marginRight: 10,
  },
  navText: {
    fontSize: 14,
    color: '#333',
  },
  quickStats: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    marginTop: 20,
  },
  quickStatsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  quickStatItem: {
    marginBottom: 12,
  },
  quickStatLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  quickStatValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  header: {
    backgroundColor: 'white',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  primaryButton: {
    backgroundColor: JANE_CYAN,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
  },
  primaryButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  summaryGrid: {
    flexDirection: 'row',
    padding: 20,
    gap: 16,
    backgroundColor: '#f5f5f5',
  },
  summaryCard: {
    flex: 1,
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  summaryCardLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  summaryCardValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  summaryCardSubtext: {
    fontSize: 12,
    color: '#999',
  },
  section: {
    backgroundColor: 'white',
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  channelsList: {
    gap: 12,
  },
  channelCard: {
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
    borderLeftWidth: 4,
  },
  channelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  channelName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  channelRevenue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10b981',
  },
  channelMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  channelMetric: {
    flex: 1,
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  pathsList: {
    gap: 12,
  },
  pathCard: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
  },
  pathRank: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: JANE_CYAN,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  pathRankText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  pathContent: {
    flex: 1,
  },
  pathText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
  },
  pathMetrics: {
    flexDirection: 'row',
    gap: 12,
  },
  pathMetric: {
    fontSize: 12,
    color: '#666',
  },
  funnelContainer: {
    gap: 16,
  },
  funnelStage: {
    height: 60,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  funnelBar: {
    height: '100%',
    justifyContent: 'center',
    paddingLeft: 16,
  },
  funnelBarText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  comparisonCard: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  comparisonChannelName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  comparisonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  comparisonCell: {
    flex: 1,
    minWidth: '30%',
    padding: 12,
    backgroundColor: 'white',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  comparisonModelName: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
  },
  comparisonConversions: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  comparisonRevenue: {
    fontSize: 13,
    color: '#10b981',
  },
  comingSoonText: {
    textAlign: 'center',
    fontSize: 18,
    color: '#999',
    marginTop: 60,
  },
});
