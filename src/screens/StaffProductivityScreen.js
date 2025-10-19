/**
 * Staff Productivity Screen
 *
 * Features:
 * - Team productivity dashboard
 * - Individual staff metrics
 * - Performance trends
 * - Goal tracking
 * - Leaderboards
 * - Manager reviews
 * - Team comparisons
 * - Productivity alerts
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import axios from 'axios';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Picker } from '@react-native-picker/picker';

const API_URL = 'http://localhost:3001/api';
const screenWidth = Dimensions.get('window').width;

const StaffProductivityScreen = ({ navigation, route }) => {
  // State
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard, individual, leaderboard, alerts

  // Dashboard data
  const [dashboardData, setDashboardData] = useState(null);
  const [teamProductivity, setTeamProductivity] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [teamAverages, setTeamAverages] = useState(null);

  // Individual staff data
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [staffMetrics, setStaffMetrics] = useState(null);
  const [staffTrends, setStaffTrends] = useState([]);

  // Filters
  const [periodType, setPeriodType] = useState('weekly');
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });
  const [roleFilter, setRoleFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [leaderboardMetric, setLeaderboardMetric] = useState('revenue');

  // Modals
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [selectedProductivity, setSelectedProductivity] = useState(null);
  const [reviewForm, setReviewForm] = useState({
    comments: '',
    rating: 3,
  });
  const [calculateModalVisible, setCalculateModalVisible] = useState(false);
  const [calculateForm, setCalculateForm] = useState({
    staffId: '',
    periodType: 'weekly',
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (activeTab === 'dashboard') {
      loadDashboard();
    } else if (activeTab === 'individual' && selectedStaff) {
      loadStaffMetrics();
    } else if (activeTab === 'leaderboard') {
      loadLeaderboard();
    } else if (activeTab === 'alerts') {
      loadAlerts();
    }
  }, [activeTab, periodType, dateRange, roleFilter, locationFilter, selectedStaff, leaderboardMetric]);

  // ==================== DATA LOADING ====================

  const loadInitialData = async () => {
    try {
      setLoading(true);

      // Load staff list for dropdown
      const token = 'your-auth-token'; // Get from auth context
      const staffResponse = await axios.get(`${API_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { role: 'practitioner,receptionist,nurse,therapist' },
      });
      setStaffList(staffResponse.data.data || []);

      await loadDashboard();

      setLoading(false);
    } catch (error) {
      console.error('Error loading initial data:', error);
      Alert.alert('Error', 'Failed to load productivity data');
      setLoading(false);
    }
  };

  const loadDashboard = async () => {
    try {
      const token = 'your-auth-token';
      const response = await axios.get(`${API_URL}/analytics/productivity/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          periodType,
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
          role: roleFilter !== 'all' ? roleFilter : undefined,
          locationId: locationFilter !== 'all' ? locationFilter : undefined,
        },
      });

      const data = response.data.data;
      setDashboardData(data);
      setTeamProductivity(data.teamProductivity || []);
      setLeaderboard(data.leaderboard || []);
      setAlerts(data.alerts || []);
      setTeamAverages(data.teamAverages || {});
    } catch (error) {
      console.error('Error loading dashboard:', error);
      Alert.alert('Error', 'Failed to load dashboard');
    }
  };

  const loadStaffMetrics = async () => {
    try {
      const token = 'your-auth-token';
      const [metricsResponse, trendsResponse] = await Promise.all([
        axios.get(`${API_URL}/analytics/productivity/staff/${selectedStaff}`, {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            periodType,
            startDate: dateRange.startDate,
            endDate: dateRange.endDate,
          },
        }),
        axios.get(`${API_URL}/analytics/productivity/staff/${selectedStaff}/trends`, {
          headers: { Authorization: `Bearer ${token}` },
          params: { count: 12 },
        }),
      ]);

      setStaffMetrics(metricsResponse.data.data);
      setStaffTrends(trendsResponse.data.data || []);
    } catch (error) {
      console.error('Error loading staff metrics:', error);
      Alert.alert('Error', 'Failed to load staff metrics');
    }
  };

  const loadLeaderboard = async () => {
    try {
      const token = 'your-auth-token';
      const response = await axios.get(`${API_URL}/analytics/productivity/leaderboard`, {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
          metric: leaderboardMetric,
        },
      });

      setLeaderboard(response.data.data || []);
    } catch (error) {
      console.error('Error loading leaderboard:', error);
      Alert.alert('Error', 'Failed to load leaderboard');
    }
  };

  const loadAlerts = async () => {
    try {
      const token = 'your-auth-token';
      const response = await axios.get(`${API_URL}/analytics/productivity/alerts`, {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
          severity: 'high,medium',
        },
      });

      setAlerts(response.data.data || []);
    } catch (error) {
      console.error('Error loading alerts:', error);
      Alert.alert('Error', 'Failed to load alerts');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (activeTab === 'dashboard') {
      await loadDashboard();
    } else if (activeTab === 'individual' && selectedStaff) {
      await loadStaffMetrics();
    } else if (activeTab === 'leaderboard') {
      await loadLeaderboard();
    } else if (activeTab === 'alerts') {
      await loadAlerts();
    }
    setRefreshing(false);
  };

  // ==================== ACTIONS ====================

  const handleCalculateProductivity = async () => {
    try {
      if (!calculateForm.staffId) {
        Alert.alert('Validation Error', 'Please select a staff member');
        return;
      }

      const token = 'your-auth-token';
      await axios.post(
        `${API_URL}/analytics/productivity/calculate`,
        {
          staffId: calculateForm.staffId,
          periodType: calculateForm.periodType,
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert('Success', 'Productivity calculated successfully');
      setCalculateModalVisible(false);
      onRefresh();
    } catch (error) {
      console.error('Error calculating productivity:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to calculate productivity');
    }
  };

  const handleAddReview = async () => {
    try {
      if (!reviewForm.comments.trim()) {
        Alert.alert('Validation Error', 'Please enter review comments');
        return;
      }

      const token = 'your-auth-token';
      await axios.post(
        `${API_URL}/analytics/productivity/${selectedProductivity._id}/review`,
        {
          comments: reviewForm.comments,
          rating: reviewForm.rating,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert('Success', 'Review added successfully');
      setReviewModalVisible(false);
      setReviewForm({ comments: '', rating: 3 });
      onRefresh();
    } catch (error) {
      console.error('Error adding review:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to add review');
    }
  };

  const handleExport = async (format) => {
    try {
      const token = 'your-auth-token';
      const response = await axios.get(`${API_URL}/analytics/productivity/export`, {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          format,
          periodType,
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
        },
        responseType: format === 'pdf' ? 'blob' : 'json',
      });

      Alert.alert('Success', `Report exported as ${format.toUpperCase()}`);
    } catch (error) {
      console.error('Error exporting:', error);
      Alert.alert('Error', 'Failed to export report');
    }
  };

  // ==================== RENDER HELPERS ====================

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>Staff Productivity</Text>
      <TouchableOpacity
        style={styles.calculateButton}
        onPress={() => setCalculateModalVisible(true)}
      >
        <Icon name="calculator" size={20} color="#fff" />
        <Text style={styles.calculateButtonText}>Calculate</Text>
      </TouchableOpacity>
    </View>
  );

  const renderTabs = () => (
    <View style={styles.tabs}>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'dashboard' && styles.activeTab]}
        onPress={() => setActiveTab('dashboard')}
      >
        <Icon name="view-dashboard" size={20} color={activeTab === 'dashboard' ? '#007AFF' : '#666'} />
        <Text style={[styles.tabText, activeTab === 'dashboard' && styles.activeTabText]}>
          Dashboard
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.tab, activeTab === 'individual' && styles.activeTab]}
        onPress={() => setActiveTab('individual')}
      >
        <Icon name="account" size={20} color={activeTab === 'individual' ? '#007AFF' : '#666'} />
        <Text style={[styles.tabText, activeTab === 'individual' && styles.activeTabText]}>
          Individual
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.tab, activeTab === 'leaderboard' && styles.activeTab]}
        onPress={() => setActiveTab('leaderboard')}
      >
        <Icon name="trophy" size={20} color={activeTab === 'leaderboard' ? '#007AFF' : '#666'} />
        <Text style={[styles.tabText, activeTab === 'leaderboard' && styles.activeTabText]}>
          Leaderboard
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.tab, activeTab === 'alerts' && styles.activeTab]}
        onPress={() => setActiveTab('alerts')}
      >
        <Icon name="alert" size={20} color={activeTab === 'alerts' ? '#007AFF' : '#666'} />
        <Text style={[styles.tabText, activeTab === 'alerts' && styles.activeTabText]}>
          Alerts
        </Text>
        {alerts.length > 0 && (
          <View style={styles.alertBadge}>
            <Text style={styles.alertBadgeText}>{alerts.length}</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderFilters = () => (
    <View style={styles.filters}>
      <View style={styles.filterRow}>
        <View style={styles.filterItem}>
          <Text style={styles.filterLabel}>Period</Text>
          <Picker
            selectedValue={periodType}
            style={styles.picker}
            onValueChange={(value) => setPeriodType(value)}
          >
            <Picker.Item label="Daily" value="daily" />
            <Picker.Item label="Weekly" value="weekly" />
            <Picker.Item label="Monthly" value="monthly" />
          </Picker>
        </View>

        <View style={styles.filterItem}>
          <Text style={styles.filterLabel}>Role</Text>
          <Picker
            selectedValue={roleFilter}
            style={styles.picker}
            onValueChange={(value) => setRoleFilter(value)}
          >
            <Picker.Item label="All Roles" value="all" />
            <Picker.Item label="Practitioners" value="practitioner" />
            <Picker.Item label="Receptionists" value="receptionist" />
            <Picker.Item label="Nurses" value="nurse" />
            <Picker.Item label="Therapists" value="therapist" />
          </Picker>
        </View>
      </View>
    </View>
  );

  const renderDashboard = () => {
    if (!dashboardData) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      );
    }

    return (
      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Team Averages */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Team Performance</Text>
          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <Icon name="calendar-check" size={24} color="#007AFF" />
              <Text style={styles.metricValue}>
                {teamAverages?.utilization?.toFixed(1) || 0}%
              </Text>
              <Text style={styles.metricLabel}>Avg Utilization</Text>
            </View>

            <View style={styles.metricCard}>
              <Icon name="star" size={24} color="#FFB800" />
              <Text style={styles.metricValue}>
                {teamAverages?.satisfaction?.toFixed(1) || 0}
              </Text>
              <Text style={styles.metricLabel}>Avg Satisfaction</Text>
            </View>

            <View style={styles.metricCard}>
              <Icon name="cash" size={24} color="#34C759" />
              <Text style={styles.metricValue}>
                ${teamAverages?.revenue?.toLocaleString() || 0}
              </Text>
              <Text style={styles.metricLabel}>Avg Revenue</Text>
            </View>

            <View style={styles.metricCard}>
              <Icon name="clock-check" size={24} color="#5856D6" />
              <Text style={styles.metricValue}>
                {teamAverages?.completionRate?.toFixed(1) || 0}%
              </Text>
              <Text style={styles.metricLabel}>Completion Rate</Text>
            </View>
          </View>
        </View>

        {/* Top Performers */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Top Performers</Text>
          {leaderboard.slice(0, 5).map((item, index) => (
            <View key={item._id} style={styles.leaderboardItem}>
              <View style={styles.leaderboardRank}>
                <Text style={styles.rankText}>{index + 1}</Text>
              </View>
              <View style={styles.leaderboardInfo}>
                <Text style={styles.leaderboardName}>
                  {item.staffId?.firstName} {item.staffId?.lastName}
                </Text>
                <Text style={styles.leaderboardRole}>{item.role}</Text>
              </View>
              <View style={styles.leaderboardValue}>
                <Text style={styles.leaderboardValueText}>
                  ${item.revenueMetrics?.totalRevenue?.toLocaleString() || 0}
                </Text>
                <Text style={styles.leaderboardValueLabel}>Revenue</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Team List */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Team Productivity</Text>
          {teamProductivity.map((item) => (
            <TouchableOpacity
              key={item._id}
              style={styles.staffItem}
              onPress={() => {
                setSelectedStaff(item.staffId?._id);
                setActiveTab('individual');
              }}
            >
              <View style={styles.staffInfo}>
                <Text style={styles.staffName}>
                  {item.staffId?.firstName} {item.staffId?.lastName}
                </Text>
                <Text style={styles.staffRole}>{item.role}</Text>
              </View>
              <View style={styles.staffMetrics}>
                <View style={styles.staffMetricItem}>
                  <Text style={styles.staffMetricValue}>
                    {item.appointmentMetrics?.completed || 0}
                  </Text>
                  <Text style={styles.staffMetricLabel}>Appointments</Text>
                </View>
                <View style={styles.staffMetricItem}>
                  <Text style={styles.staffMetricValue}>
                    {item.appointmentMetrics?.utilization?.toFixed(0) || 0}%
                  </Text>
                  <Text style={styles.staffMetricLabel}>Utilization</Text>
                </View>
                <View style={styles.staffMetricItem}>
                  <Text style={styles.staffMetricValue}>
                    {item.qualityMetrics?.avgPatientSatisfaction?.toFixed(1) || 0}
                  </Text>
                  <Text style={styles.staffMetricLabel}>Rating</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.reviewButton}
                onPress={() => {
                  setSelectedProductivity(item);
                  setReviewModalVisible(true);
                }}
              >
                <Icon name="pencil" size={18} color="#007AFF" />
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    );
  };

  const renderIndividual = () => {
    if (!selectedStaff) {
      return (
        <View style={styles.emptyState}>
          <Icon name="account-search" size={64} color="#ccc" />
          <Text style={styles.emptyStateText}>Select a staff member to view metrics</Text>
          <Picker
            selectedValue={selectedStaff}
            style={styles.staffPicker}
            onValueChange={(value) => setSelectedStaff(value)}
          >
            <Picker.Item label="Select Staff Member..." value={null} />
            {staffList.map((staff) => (
              <Picker.Item
                key={staff._id}
                label={`${staff.firstName} ${staff.lastName}`}
                value={staff._id}
              />
            ))}
          </Picker>
        </View>
      );
    }

    if (!staffMetrics) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      );
    }

    return (
      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Staff Picker */}
        <View style={styles.card}>
          <Picker
            selectedValue={selectedStaff}
            style={styles.staffPicker}
            onValueChange={(value) => setSelectedStaff(value)}
          >
            {staffList.map((staff) => (
              <Picker.Item
                key={staff._id}
                label={`${staff.firstName} ${staff.lastName}`}
                value={staff._id}
              />
            ))}
          </Picker>
        </View>

        {/* Current Metrics */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Current Period Performance</Text>
          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <Icon name="calendar" size={24} color="#007AFF" />
              <Text style={styles.metricValue}>
                {staffMetrics.appointmentMetrics?.completed || 0}
              </Text>
              <Text style={styles.metricLabel}>Appointments</Text>
            </View>

            <View style={styles.metricCard}>
              <Icon name="cash" size={24} color="#34C759" />
              <Text style={styles.metricValue}>
                ${staffMetrics.revenueMetrics?.totalRevenue?.toLocaleString() || 0}
              </Text>
              <Text style={styles.metricLabel}>Revenue</Text>
            </View>

            <View style={styles.metricCard}>
              <Icon name="account-group" size={24} color="#FF9500" />
              <Text style={styles.metricValue}>
                {staffMetrics.patientMetrics?.uniquePatients || 0}
              </Text>
              <Text style={styles.metricLabel}>Patients</Text>
            </View>

            <View style={styles.metricCard}>
              <Icon name="star" size={24} color="#FFB800" />
              <Text style={styles.metricValue}>
                {staffMetrics.qualityMetrics?.avgPatientSatisfaction?.toFixed(1) || 0}
              </Text>
              <Text style={styles.metricLabel}>Satisfaction</Text>
            </View>
          </View>

          {/* Additional Metrics */}
          <View style={styles.metricsList}>
            <View style={styles.metricsListItem}>
              <Text style={styles.metricsListLabel}>Utilization Rate</Text>
              <Text style={styles.metricsListValue}>
                {staffMetrics.appointmentMetrics?.utilization?.toFixed(1) || 0}%
              </Text>
            </View>
            <View style={styles.metricsListItem}>
              <Text style={styles.metricsListLabel}>Completion Rate</Text>
              <Text style={styles.metricsListValue}>
                {staffMetrics.appointmentMetrics?.completionRate?.toFixed(1) || 0}%
              </Text>
            </View>
            <View style={styles.metricsListItem}>
              <Text style={styles.metricsListLabel}>Revenue Per Hour</Text>
              <Text style={styles.metricsListValue}>
                ${staffMetrics.revenueMetrics?.revenuePerHour?.toFixed(2) || 0}
              </Text>
            </View>
            <View style={styles.metricsListItem}>
              <Text style={styles.metricsListLabel}>Appointments Per Day</Text>
              <Text style={styles.metricsListValue}>
                {staffMetrics.efficiencyMetrics?.appointmentsPerDay?.toFixed(1) || 0}
              </Text>
            </View>
          </View>
        </View>

        {/* Goals */}
        {staffMetrics.goals && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Goal Achievement</Text>
            {staffMetrics.goals.appointmentTarget && (
              <View style={styles.goalItem}>
                <Text style={styles.goalLabel}>Appointments</Text>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${Math.min(staffMetrics.goals.appointmentAchievement || 0, 100)}%` },
                    ]}
                  />
                </View>
                <Text style={styles.goalValue}>
                  {staffMetrics.goals.appointmentAchievement?.toFixed(0) || 0}%
                </Text>
              </View>
            )}
            {staffMetrics.goals.revenueTarget && (
              <View style={styles.goalItem}>
                <Text style={styles.goalLabel}>Revenue</Text>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${Math.min(staffMetrics.goals.revenueAchievement || 0, 100)}%` },
                    ]}
                  />
                </View>
                <Text style={styles.goalValue}>
                  {staffMetrics.goals.revenueAchievement?.toFixed(0) || 0}%
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Trends Chart */}
        {staffTrends.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Performance Trend</Text>
            <LineChart
              data={{
                labels: staffTrends.slice(0, 6).reverse().map((item) => {
                  const date = new Date(item.periodStart);
                  return `${date.getMonth() + 1}/${date.getDate()}`;
                }),
                datasets: [{
                  data: staffTrends.slice(0, 6).reverse().map((item) =>
                    item.revenueMetrics?.totalRevenue || 0
                  ),
                }],
              }}
              width={screenWidth - 60}
              height={220}
              chartConfig={{
                backgroundColor: '#fff',
                backgroundGradientFrom: '#fff',
                backgroundGradientTo: '#fff',
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
                style: { borderRadius: 16 },
              }}
              bezier
              style={styles.chart}
            />
          </View>
        )}

        {/* Alerts */}
        {staffMetrics.alerts && staffMetrics.alerts.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Performance Alerts</Text>
            {staffMetrics.alerts.map((alert, index) => (
              <View
                key={index}
                style={[
                  styles.alertItem,
                  alert.severity === 'high' && styles.alertItemHigh,
                  alert.severity === 'medium' && styles.alertItemMedium,
                ]}
              >
                <Icon
                  name={
                    alert.severity === 'high'
                      ? 'alert-circle'
                      : alert.severity === 'medium'
                      ? 'alert'
                      : 'information'
                  }
                  size={20}
                  color={
                    alert.severity === 'high'
                      ? '#FF3B30'
                      : alert.severity === 'medium'
                      ? '#FF9500'
                      : '#007AFF'
                  }
                />
                <Text style={styles.alertText}>{alert.message}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    );
  };

  const renderLeaderboard = () => (
    <ScrollView
      style={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.card}>
        <View style={styles.leaderboardHeader}>
          <Text style={styles.cardTitle}>Leaderboard</Text>
          <Picker
            selectedValue={leaderboardMetric}
            style={styles.metricPicker}
            onValueChange={(value) => setLeaderboardMetric(value)}
          >
            <Picker.Item label="Revenue" value="revenue" />
            <Picker.Item label="Appointments" value="appointments" />
            <Picker.Item label="Patients" value="patients" />
            <Picker.Item label="Satisfaction" value="satisfaction" />
          </Picker>
        </View>

        {leaderboard.map((item, index) => (
          <TouchableOpacity
            key={item._id}
            style={styles.leaderboardItem}
            onPress={() => {
              setSelectedStaff(item.staffId?._id);
              setActiveTab('individual');
            }}
          >
            <View style={[styles.leaderboardRank, index < 3 && styles.leaderboardRankTop]}>
              {index < 3 ? (
                <Icon
                  name={index === 0 ? 'trophy' : index === 1 ? 'medal' : 'medal'}
                  size={24}
                  color={index === 0 ? '#FFD700' : index === 1 ? '#C0C0C0' : '#CD7F32'}
                />
              ) : (
                <Text style={styles.rankText}>{index + 1}</Text>
              )}
            </View>
            <View style={styles.leaderboardInfo}>
              <Text style={styles.leaderboardName}>
                {item.staffId?.firstName} {item.staffId?.lastName}
              </Text>
              <Text style={styles.leaderboardRole}>{item.role}</Text>
            </View>
            <View style={styles.leaderboardValue}>
              <Text style={styles.leaderboardValueText}>
                {leaderboardMetric === 'revenue' &&
                  `$${item.revenueMetrics?.totalRevenue?.toLocaleString() || 0}`}
                {leaderboardMetric === 'appointments' &&
                  item.appointmentMetrics?.completed || 0}
                {leaderboardMetric === 'patients' &&
                  item.patientMetrics?.uniquePatients || 0}
                {leaderboardMetric === 'satisfaction' &&
                  item.qualityMetrics?.avgPatientSatisfaction?.toFixed(1) || 0}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );

  const renderAlerts = () => (
    <ScrollView
      style={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Performance Alerts</Text>
        {alerts.length === 0 ? (
          <View style={styles.emptyState}>
            <Icon name="check-circle" size={64} color="#34C759" />
            <Text style={styles.emptyStateText}>No alerts - Team is performing well!</Text>
          </View>
        ) : (
          alerts.map((item) => (
            <TouchableOpacity
              key={item._id}
              style={styles.alertCard}
              onPress={() => {
                setSelectedStaff(item.staffId?._id);
                setActiveTab('individual');
              }}
            >
              <View style={styles.alertCardHeader}>
                <View>
                  <Text style={styles.alertCardName}>
                    {item.staffId?.firstName} {item.staffId?.lastName}
                  </Text>
                  <Text style={styles.alertCardRole}>{item.role}</Text>
                </View>
                <Text style={styles.alertCardDate}>
                  {new Date(item.periodStart).toLocaleDateString()}
                </Text>
              </View>
              {item.alerts.map((alert, index) => (
                <View
                  key={index}
                  style={[
                    styles.alertItem,
                    alert.severity === 'high' && styles.alertItemHigh,
                    alert.severity === 'medium' && styles.alertItemMedium,
                  ]}
                >
                  <Icon
                    name={
                      alert.severity === 'high'
                        ? 'alert-circle'
                        : alert.severity === 'medium'
                        ? 'alert'
                        : 'information'
                    }
                    size={20}
                    color={
                      alert.severity === 'high'
                        ? '#FF3B30'
                        : alert.severity === 'medium'
                        ? '#FF9500'
                        : '#007AFF'
                    }
                  />
                  <View style={styles.alertContent}>
                    <Text style={styles.alertType}>{alert.type.replace(/_/g, ' ')}</Text>
                    <Text style={styles.alertText}>{alert.message}</Text>
                  </View>
                </View>
              ))}
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );

  const renderCalculateModal = () => (
    <Modal
      visible={calculateModalVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setCalculateModalVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Calculate Productivity</Text>
            <TouchableOpacity onPress={() => setCalculateModalVisible(false)}>
              <Icon name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <View style={styles.modalBody}>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Staff Member</Text>
              <Picker
                selectedValue={calculateForm.staffId}
                style={styles.formPicker}
                onValueChange={(value) =>
                  setCalculateForm({ ...calculateForm, staffId: value })
                }
              >
                <Picker.Item label="Select Staff Member..." value="" />
                {staffList.map((staff) => (
                  <Picker.Item
                    key={staff._id}
                    label={`${staff.firstName} ${staff.lastName}`}
                    value={staff._id}
                  />
                ))}
              </Picker>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Period Type</Text>
              <Picker
                selectedValue={calculateForm.periodType}
                style={styles.formPicker}
                onValueChange={(value) =>
                  setCalculateForm({ ...calculateForm, periodType: value })
                }
              >
                <Picker.Item label="Daily" value="daily" />
                <Picker.Item label="Weekly" value="weekly" />
                <Picker.Item label="Monthly" value="monthly" />
              </Picker>
            </View>
          </View>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.modalButtonSecondary}
              onPress={() => setCalculateModalVisible(false)}
            >
              <Text style={styles.modalButtonSecondaryText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalButtonPrimary}
              onPress={handleCalculateProductivity}
            >
              <Text style={styles.modalButtonPrimaryText}>Calculate</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderReviewModal = () => (
    <Modal
      visible={reviewModalVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setReviewModalVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Manager Review</Text>
            <TouchableOpacity onPress={() => setReviewModalVisible(false)}>
              <Icon name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <View style={styles.modalBody}>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Rating (1-5)</Text>
              <Picker
                selectedValue={reviewForm.rating}
                style={styles.formPicker}
                onValueChange={(value) => setReviewForm({ ...reviewForm, rating: value })}
              >
                <Picker.Item label="1 - Needs Improvement" value={1} />
                <Picker.Item label="2 - Below Expectations" value={2} />
                <Picker.Item label="3 - Meets Expectations" value={3} />
                <Picker.Item label="4 - Exceeds Expectations" value={4} />
                <Picker.Item label="5 - Outstanding" value={5} />
              </Picker>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Comments</Text>
              <TextInput
                style={styles.formTextArea}
                value={reviewForm.comments}
                onChangeText={(text) => setReviewForm({ ...reviewForm, comments: text })}
                placeholder="Enter review comments..."
                multiline
                numberOfLines={6}
              />
            </View>
          </View>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.modalButtonSecondary}
              onPress={() => setReviewModalVisible(false)}
            >
              <Text style={styles.modalButtonSecondaryText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalButtonPrimary}
              onPress={handleAddReview}
            >
              <Text style={styles.modalButtonPrimaryText}>Submit Review</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  // ==================== MAIN RENDER ====================

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading productivity data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderHeader()}
      {renderTabs()}
      {renderFilters()}

      {activeTab === 'dashboard' && renderDashboard()}
      {activeTab === 'individual' && renderIndividual()}
      {activeTab === 'leaderboard' && renderLeaderboard()}
      {activeTab === 'alerts' && renderAlerts()}

      {renderCalculateModal()}
      {renderReviewModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  calculateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  calculateButtonText: {
    color: '#fff',
    marginLeft: 8,
    fontWeight: '600',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#007AFF',
  },
  tabText: {
    marginLeft: 4,
    fontSize: 12,
    color: '#666',
  },
  activeTabText: {
    color: '#007AFF',
    fontWeight: '600',
  },
  alertBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  filters: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  filterItem: {
    flex: 1,
    marginHorizontal: 4,
  },
  filterLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  picker: {
    height: 40,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: '#666',
  },
  card: {
    backgroundColor: '#fff',
    margin: 16,
    marginBottom: 0,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  metricCard: {
    width: '50%',
    padding: 8,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 8,
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  metricsList: {
    marginTop: 16,
  },
  metricsListItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  metricsListLabel: {
    fontSize: 14,
    color: '#666',
  },
  metricsListValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  leaderboardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  leaderboardRank: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  leaderboardRankTop: {
    backgroundColor: '#FFF9E6',
  },
  rankText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  leaderboardInfo: {
    flex: 1,
  },
  leaderboardName: {
    fontSize: 16,
    fontWeight: '600',
  },
  leaderboardRole: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  leaderboardValue: {
    alignItems: 'flex-end',
  },
  leaderboardValueText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#34C759',
  },
  leaderboardValueLabel: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
  staffItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  staffInfo: {
    flex: 1,
  },
  staffName: {
    fontSize: 16,
    fontWeight: '600',
  },
  staffRole: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  staffMetrics: {
    flexDirection: 'row',
    marginRight: 12,
  },
  staffMetricItem: {
    alignItems: 'center',
    marginHorizontal: 8,
  },
  staffMetricValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  staffMetricLabel: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
  reviewButton: {
    padding: 8,
  },
  goalItem: {
    marginBottom: 16,
  },
  goalLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#34C759',
  },
  goalValue: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    marginBottom: 8,
  },
  alertItemHigh: {
    backgroundColor: '#FFE5E5',
  },
  alertItemMedium: {
    backgroundColor: '#FFF5E6',
  },
  alertContent: {
    flex: 1,
    marginLeft: 12,
  },
  alertType: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
    marginBottom: 2,
  },
  alertText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 12,
    flex: 1,
  },
  alertCard: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  alertCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  alertCardName: {
    fontSize: 16,
    fontWeight: '600',
  },
  alertCardRole: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  alertCardDate: {
    fontSize: 12,
    color: '#666',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
  staffPicker: {
    height: 50,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  leaderboardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  metricPicker: {
    width: 150,
    height: 40,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '90%',
    maxWidth: 500,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalBody: {
    padding: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  formPicker: {
    height: 50,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  formTextArea: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  modalButtonSecondary: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 8,
  },
  modalButtonSecondaryText: {
    color: '#666',
    fontWeight: '600',
  },
  modalButtonPrimary: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalButtonPrimaryText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default StaffProductivityScreen;
