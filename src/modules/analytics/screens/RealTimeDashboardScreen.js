/**
 * Real-Time Dashboard Screen
 *
 * Displays real-time metrics with WebSocket-based live updates
 * Features:
 * - Live metric cards (appointments, revenue, system health)
 * - WebSocket connection with auto-reconnect
 * - Metric subscription management
 * - Real-time alerts
 * - Practitioner utilization tracking
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const { width } = Dimensions.get('window');
const API_URL = 'http://localhost:3001/api';

const RealTimeDashboardScreen = ({ navigation }) => {
  // ==================== STATE ====================
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [connected, setConnected] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);

  // Metrics data
  const [overviewMetrics, setOverviewMetrics] = useState(null);
  const [practitionerMetrics, setPractitionerMetrics] = useState(null);
  const [systemHealth, setSystemHealth] = useState(null);

  // WebSocket connection
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const reconnectAttemptsRef = useRef(0);
  const [wsStats, setWsStats] = useState(null);

  // Subscriptions
  const [subscriptions, setSubscriptions] = useState([
    'overview',
    'practitioner_utilization',
    'system_health',
  ]);

  // ==================== WEBSOCKET MANAGEMENT ====================

  /**
   * Initialize WebSocket connection
   */
  const connectWebSocket = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');

      // Get WebSocket authentication token
      const response = await axios.get(`${API_URL}/analytics/dashboard/ws-token`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const { token: wsToken, wsUrl } = response.data;

      // Create WebSocket connection
      const ws = new WebSocket(`${wsUrl}?token=${wsToken}`);

      ws.onopen = () => {
        console.log('WebSocket connected');
        setConnected(true);
        setReconnecting(false);
        reconnectAttemptsRef.current = 0;

        // Subscribe to metrics
        subscriptions.forEach((metric) => {
          ws.send(JSON.stringify({
            type: 'subscribe',
            metrics: metric,
          }));
        });
      };

      ws.onmessage = (event) => {
        handleWebSocketMessage(JSON.parse(event.data));
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

      ws.onclose = () => {
        console.log('WebSocket disconnected');
        setConnected(false);
        handleReconnect();
      };

      wsRef.current = ws;
    } catch (error) {
      console.error('Error connecting to WebSocket:', error);
      handleReconnect();
    }
  };

  /**
   * Handle WebSocket reconnection with exponential backoff
   */
  const handleReconnect = () => {
    if (reconnectAttemptsRef.current >= 10) {
      Alert.alert(
        'Connection Error',
        'Unable to connect to real-time updates. Please check your connection and try again.',
        [{ text: 'Retry', onPress: () => {
          reconnectAttemptsRef.current = 0;
          connectWebSocket();
        }}]
      );
      return;
    }

    setReconnecting(true);
    const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000);
    reconnectAttemptsRef.current++;

    console.log(`Reconnecting in ${delay}ms (attempt ${reconnectAttemptsRef.current})`);

    reconnectTimeoutRef.current = setTimeout(() => {
      connectWebSocket();
    }, delay);
  };

  /**
   * Handle incoming WebSocket messages
   */
  const handleWebSocketMessage = (message) => {
    console.log('WebSocket message:', message.type);

    switch (message.type) {
      case 'connected':
        console.log('Connected:', message.message);
        break;

      case 'subscribed':
        console.log('Subscribed to:', message.metrics);
        break;

      case 'metric_update':
        handleMetricUpdate(message.metricType, message.data);
        break;

      case 'alert':
        handleAlert(message);
        break;

      case 'pong':
        console.log('Pong received');
        break;

      case 'error':
        console.error('WebSocket error:', message.message);
        break;

      default:
        console.log('Unknown message type:', message.type);
    }
  };

  /**
   * Handle metric updates from WebSocket
   */
  const handleMetricUpdate = (metricType, data) => {
    console.log(`Metric update: ${metricType}`);

    switch (metricType) {
      case 'overview':
      case 'appointments_today':
      case 'revenue_today':
      case 'patients_active':
        setOverviewMetrics(data);
        break;

      case 'practitioner_utilization':
        setPractitionerMetrics(data);
        break;

      case 'system_health':
        setSystemHealth(data);
        break;

      default:
        console.log('Unknown metric type:', metricType);
    }
  };

  /**
   * Handle system alerts
   */
  const handleAlert = (alert) => {
    Alert.alert(
      alert.title,
      alert.message,
      [{ text: 'OK' }],
      { cancelable: true }
    );
  };

  /**
   * Subscribe to a metric
   */
  const subscribeToMetric = (metricType) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'subscribe',
        metrics: metricType,
      }));

      setSubscriptions([...subscriptions, metricType]);
    }
  };

  /**
   * Unsubscribe from a metric
   */
  const unsubscribeFromMetric = (metricType) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'unsubscribe',
        metrics: metricType,
      }));

      setSubscriptions(subscriptions.filter(m => m !== metricType));
    }
  };

  /**
   * Send ping to keep connection alive
   */
  const sendPing = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'ping' }));
    }
  };

  // ==================== API CALLS ====================

  /**
   * Fetch initial dashboard data
   */
  const fetchDashboardData = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const headers = { Authorization: `Bearer ${token}` };

      const [overviewRes, practitionersRes, healthRes] = await Promise.all([
        axios.get(`${API_URL}/analytics/dashboard/overview`, { headers }),
        axios.get(`${API_URL}/analytics/dashboard/practitioners`, { headers }),
        axios.get(`${API_URL}/analytics/dashboard/system-health`, { headers }),
      ]);

      setOverviewMetrics(overviewRes.data.data);
      setPractitionerMetrics(practitionersRes.data.data);
      setSystemHealth(healthRes.data.data);

      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      Alert.alert('Error', 'Failed to load dashboard data');
      setLoading(false);
    }
  };

  /**
   * Force refresh metrics
   */
  const forceRefresh = async (metricType = null) => {
    try {
      const token = await AsyncStorage.getItem('userToken');

      await axios.post(
        `${API_URL}/analytics/dashboard/refresh`,
        { metricType },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert('Success', 'Metrics refreshed successfully');
    } catch (error) {
      console.error('Error refreshing metrics:', error);
      Alert.alert('Error', 'Failed to refresh metrics');
    }
  };

  /**
   * Get WebSocket connection stats
   */
  const fetchWsStats = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');

      const response = await axios.get(`${API_URL}/analytics/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setWsStats(response.data.stats);
    } catch (error) {
      console.error('Error fetching WebSocket stats:', error);
    }
  };

  // ==================== LIFECYCLE ====================

  useEffect(() => {
    fetchDashboardData();
    connectWebSocket();

    // Send ping every 30 seconds to keep connection alive
    const pingInterval = setInterval(sendPing, 30000);

    return () => {
      clearInterval(pingInterval);
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  // ==================== REFRESH HANDLER ====================

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    await fetchWsStats();
    setRefreshing(false);
  };

  // ==================== RENDER HELPERS ====================

  /**
   * Render connection status indicator
   */
  const renderConnectionStatus = () => (
    <View style={styles.connectionStatus}>
      <View style={[
        styles.statusDot,
        { backgroundColor: connected ? '#4CAF50' : reconnecting ? '#FFC107' : '#F44336' }
      ]} />
      <Text style={styles.statusText}>
        {connected ? 'Live' : reconnecting ? 'Reconnecting...' : 'Disconnected'}
      </Text>
      {wsStats && (
        <Text style={styles.statsText}>
          ({wsStats.totalConnections} connections, {wsStats.uniqueUsers} users)
        </Text>
      )}
    </View>
  );

  /**
   * Render metric card
   */
  const renderMetricCard = (title, value, subtitle, icon, color, trend) => (
    <View style={[styles.metricCard, { borderLeftColor: color }]}>
      <View style={styles.metricHeader}>
        <Ionicons name={icon} size={24} color={color} />
        <Text style={styles.metricTitle}>{title}</Text>
      </View>
      <Text style={styles.metricValue}>{value}</Text>
      {subtitle && <Text style={styles.metricSubtitle}>{subtitle}</Text>}
      {trend && (
        <View style={styles.trendContainer}>
          <Ionicons
            name={trend.direction === 'up' ? 'trending-up' : 'trending-down'}
            size={16}
            color={trend.direction === 'up' ? '#4CAF50' : '#F44336'}
          />
          <Text style={[
            styles.trendText,
            { color: trend.direction === 'up' ? '#4CAF50' : '#F44336' }
          ]}>
            {trend.percentage}%
          </Text>
        </View>
      )}
    </View>
  );

  /**
   * Render system health status
   */
  const renderSystemHealth = () => {
    if (!systemHealth) return null;

    const statusColors = {
      healthy: '#4CAF50',
      warning: '#FFC107',
      critical: '#F44336',
    };

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>System Health</Text>
        <View style={[styles.healthCard, { borderLeftColor: statusColors[systemHealth.status] }]}>
          <View style={styles.healthHeader}>
            <Ionicons
              name={systemHealth.status === 'healthy' ? 'checkmark-circle' : 'warning'}
              size={32}
              color={statusColors[systemHealth.status]}
            />
            <Text style={[styles.healthStatus, { color: statusColors[systemHealth.status] }]}>
              {systemHealth.status.toUpperCase()}
            </Text>
          </View>

          <View style={styles.healthMetrics}>
            <View style={styles.healthMetric}>
              <Text style={styles.healthMetricLabel}>Active Anomalies</Text>
              <Text style={styles.healthMetricValue}>{systemHealth.anomalies?.active || 0}</Text>
            </View>
            <View style={styles.healthMetric}>
              <Text style={styles.healthMetricLabel}>Critical</Text>
              <Text style={[styles.healthMetricValue, { color: '#F44336' }]}>
                {systemHealth.anomalies?.critical || 0}
              </Text>
            </View>
            <View style={styles.healthMetric}>
              <Text style={styles.healthMetricLabel}>Uptime</Text>
              <Text style={styles.healthMetricValue}>
                {Math.floor((systemHealth.uptime || 0) / 3600)}h
              </Text>
            </View>
            <View style={styles.healthMetric}>
              <Text style={styles.healthMetricLabel}>Memory</Text>
              <Text style={styles.healthMetricValue}>
                {Math.round(systemHealth.memory?.used || 0)}MB
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  /**
   * Render practitioner utilization
   */
  const renderPractitionerUtilization = () => {
    if (!practitionerMetrics || !practitionerMetrics.practitioners) return null;

    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Practitioner Utilization</Text>
          <Text style={styles.sectionSubtitle}>
            Avg: {Math.round(practitionerMetrics.avgUtilization || 0)}%
          </Text>
        </View>

        {practitionerMetrics.practitioners.slice(0, 5).map((practitioner, index) => (
          <View key={index} style={styles.practitionerCard}>
            <View style={styles.practitionerHeader}>
              <Text style={styles.practitionerName}>{practitioner.name}</Text>
              <Text style={styles.practitionerUtilization}>
                {Math.round(practitioner.utilization)}%
              </Text>
            </View>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(practitioner.utilization, 100)}%`,
                    backgroundColor: practitioner.utilization >= 80 ? '#4CAF50' :
                                   practitioner.utilization >= 50 ? '#FFC107' : '#F44336',
                  }
                ]}
              />
            </View>
            <Text style={styles.practitionerAppointments}>
              {practitioner.appointments} appointments ({practitioner.totalMinutes} min)
            </Text>
          </View>
        ))}
      </View>
    );
  };

  // ==================== MAIN RENDER ====================

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00C1CA" />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Real-Time Dashboard</Text>
        <TouchableOpacity onPress={fetchWsStats}>
          <Ionicons name="stats-chart" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      {/* Connection Status */}
      {renderConnectionStatus()}

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#00C1CA']} />
        }
      >
        {/* Overview Metrics */}
        {overviewMetrics && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Today's Overview</Text>
              <TouchableOpacity onPress={() => forceRefresh('overview')}>
                <Ionicons name="refresh" size={20} color="#00C1CA" />
              </TouchableOpacity>
            </View>

            <View style={styles.metricsGrid}>
              {renderMetricCard(
                'Appointments',
                overviewMetrics.appointmentsToday?.total || 0,
                `${overviewMetrics.appointmentsToday?.completed || 0} completed`,
                'calendar',
                '#00C1CA'
              )}

              {renderMetricCard(
                'Revenue',
                `$${(overviewMetrics.revenueToday?.total || 0).toFixed(2)}`,
                overviewMetrics.revenueToday?.currency || 'USD',
                'cash',
                '#4CAF50'
              )}

              {renderMetricCard(
                'Active Patients',
                overviewMetrics.patientsActive || 0,
                'Last 90 days',
                'people',
                '#FF9800'
              )}

              {renderMetricCard(
                'Week Total',
                overviewMetrics.appointmentsWeek || 0,
                'appointments',
                'time',
                '#9C27B0'
              )}
            </View>
          </View>
        )}

        {/* System Health */}
        {renderSystemHealth()}

        {/* Practitioner Utilization */}
        {renderPractitionerUtilization()}

        {/* Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Actions</Text>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => forceRefresh()}
          >
            <Ionicons name="refresh-circle" size={24} color="#00C1CA" />
            <Text style={styles.actionButtonText}>Force Refresh All Metrics</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              if (wsRef.current) wsRef.current.close();
              connectWebSocket();
            }}
          >
            <Ionicons name="sync-circle" size={24} color="#00C1CA" />
            <Text style={styles.actionButtonText}>Reconnect WebSocket</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Last updated: {new Date().toLocaleTimeString()}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

// ==================== STYLES ====================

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
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  connectionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  statsText: {
    fontSize: 12,
    color: '#999',
    marginLeft: 10,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    marginVertical: 10,
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricCard: {
    width: (width - 60) / 2,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    borderLeftWidth: 4,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  metricTitle: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  metricSubtitle: {
    fontSize: 12,
    color: '#999',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  trendText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  healthCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 15,
    borderLeftWidth: 4,
  },
  healthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  healthStatus: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  healthMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  healthMetric: {
    alignItems: 'center',
  },
  healthMetricLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  healthMetricValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  practitionerCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
  },
  practitionerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  practitionerName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  practitionerUtilization: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#00C1CA',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 5,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  practitionerAppointments: {
    fontSize: 12,
    color: '#999',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
  },
  actionButtonText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 10,
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#999',
  },
});

export default RealTimeDashboardScreen;
