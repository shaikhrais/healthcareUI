import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import JaneLayout from '../components/JaneLayout';
import api from '../services/api';

const JANE_CYAN = '#00C1CA';
const RISK_COLORS = {
  Critical: '#dc3545',
  High: '#fd7e14',
  Medium: '#ffc107',
  Low: '#28a745',
};

export default function ChurnPredictionScreen() {
  const [view, setView] = useState('dashboard'); // dashboard, patient-search, analytics
  const [loading, setLoading] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [patientsAtRisk, setPatientsAtRisk] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientPrediction, setPatientPrediction] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [modelAccuracy, setModelAccuracy] = useState(null);

  useEffect(() => {
    if (view === 'dashboard') {
      fetchDashboardData();
      fetchPatientsAtRisk();
    } else if (view === 'analytics') {
      fetchModelAccuracy();
    }
  }, [view]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/analytics/churn/dashboard');
      if (response.data.success) {
        setDashboardData(response.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatientsAtRisk = async (riskLevel = null) => {
    try {
      const url = riskLevel
        ? `/api/analytics/churn/patients-at-risk?riskLevel=${riskLevel}&limit=20`
        : '/api/analytics/churn/patients-at-risk?limit=20';
      const response = await api.get(url);
      if (response.data.success) {
        setPatientsAtRisk(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching patients at risk:', error);
    }
  };

  const fetchModelAccuracy = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/analytics/churn/model-accuracy');
      if (response.data.success) {
        setModelAccuracy(response.data);
      }
    } catch (error) {
      console.error('Error fetching model accuracy:', error);
    } finally {
      setLoading(false);
    }
  };

  const generatePredictionForPatient = async (patientId) => {
    try {
      setLoading(true);
      const response = await api.post(`/api/analytics/churn/generate/${patientId}`);
      if (response.data.success) {
        setPatientPrediction(response.data.data);
      }
    } catch (error) {
      console.error('Error generating prediction:', error);
      alert('Failed to generate prediction: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const updateRetentionStrategy = async (predictionId, status, assignedTo = null) => {
    try {
      const response = await api.put(`/api/analytics/churn/${predictionId}/retention-strategy`, {
        status,
        assignedTo,
      });
      if (response.data.success) {
        alert('Retention strategy updated successfully');
        fetchPatientsAtRisk();
      }
    } catch (error) {
      console.error('Error updating retention strategy:', error);
      alert('Failed to update retention strategy');
    }
  };

  const renderLeftSidebar = () => {
    return (
      <View style={styles.sidebar}>
        <View style={styles.sidebarHeader}>
          <Text style={styles.sidebarTitle}>Churn Prediction</Text>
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
            style={[styles.navItem, view === 'patient-search' && styles.navItemActive]}
            onPress={() => setView('patient-search')}
          >
            <Text style={styles.navIcon}>🔍</Text>
            <Text style={styles.navText}>Patient Search</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navItem, view === 'analytics' && styles.navItemActive]}
            onPress={() => setView('analytics')}
          >
            <Text style={styles.navIcon}>📈</Text>
            <Text style={styles.navText}>Analytics</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Stats */}
        {dashboardData && (
          <View style={styles.quickStats}>
            <Text style={styles.quickStatsTitle}>Quick Stats</Text>
            <View style={styles.quickStatItem}>
              <Text style={styles.quickStatLabel}>High Risk Patients</Text>
              <Text style={[styles.quickStatValue, { color: RISK_COLORS.Critical }]}>
                {dashboardData.summary?.patientsAtHighRisk || 0}
              </Text>
            </View>
            <View style={styles.quickStatItem}>
              <Text style={styles.quickStatLabel}>Avg Churn Score</Text>
              <Text style={styles.quickStatValue}>{dashboardData.summary?.averageChurnScore || 0}</Text>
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
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>📊 Churn Prediction Dashboard</Text>
            <Text style={styles.headerSubtitle}>
              Predict and prevent patient churn with AI-powered insights
            </Text>
          </View>
          <TouchableOpacity style={styles.primaryButton} onPress={fetchDashboardData}>
            <Text style={styles.primaryButtonText}>🔄 Refresh</Text>
          </TouchableOpacity>
        </View>

        {/* Summary Cards */}
        {dashboardData && (
          <>
            <View style={styles.summaryGrid}>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryCardLabel}>Total Predictions</Text>
                <Text style={styles.summaryCardValue}>{dashboardData.summary.totalPredictions}</Text>
                <Text style={styles.summaryCardSubtext}>Last 30 days</Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryCardLabel}>Avg Churn Score</Text>
                <Text style={[styles.summaryCardValue, { color: getScoreColor(dashboardData.summary.averageChurnScore) }]}>
                  {dashboardData.summary.averageChurnScore}/100
                </Text>
                <Text style={styles.summaryCardSubtext}>Overall risk level</Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryCardLabel}>High Risk Patients</Text>
                <Text style={[styles.summaryCardValue, { color: RISK_COLORS.High }]}>
                  {dashboardData.summary.patientsAtHighRisk}
                </Text>
                <Text style={styles.summaryCardSubtext}>Require immediate attention</Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryCardLabel}>Actual Churn Rate</Text>
                <Text style={styles.summaryCardValue}>{dashboardData.summary.actualChurnRate}%</Text>
                <Text style={styles.summaryCardSubtext}>Validated outcomes</Text>
              </View>
            </View>

            {/* Risk Distribution */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Risk Level Distribution</Text>
              <View style={styles.riskDistribution}>
                {Object.entries(dashboardData.riskDistribution).map(([level, count]) => (
                  <TouchableOpacity
                    key={level}
                    style={[styles.riskCard, { borderLeftColor: RISK_COLORS[level] }]}
                    onPress={() => fetchPatientsAtRisk(level)}
                  >
                    <Text style={[styles.riskLevel, { color: RISK_COLORS[level] }]}>{level}</Text>
                    <Text style={styles.riskCount}>{count}</Text>
                    <Text style={styles.riskLabel}>patients</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Top Churn Indicators */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Top Churn Indicators</Text>
              <View style={styles.indicatorsList}>
                {dashboardData.topChurnIndicators?.map((indicator, index) => (
                  <View key={index} style={styles.indicatorItem}>
                    <View style={styles.indicatorRank}>
                      <Text style={styles.indicatorRankText}>{index + 1}</Text>
                    </View>
                    <View style={styles.indicatorContent}>
                      <Text style={styles.indicatorName}>{indicator.indicator}</Text>
                      <Text style={styles.indicatorCount}>{indicator.count} occurrences</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* Retention Strategies Status */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Retention Strategies</Text>
              <View style={styles.retentionGrid}>
                <View style={[styles.retentionCard, { borderTopColor: '#6c757d' }]}>
                  <Text style={styles.retentionCount}>{dashboardData.retentionStrategies.pending}</Text>
                  <Text style={styles.retentionLabel}>Pending</Text>
                </View>
                <View style={[styles.retentionCard, { borderTopColor: '#17a2b8' }]}>
                  <Text style={styles.retentionCount}>{dashboardData.retentionStrategies.in_progress}</Text>
                  <Text style={styles.retentionLabel}>In Progress</Text>
                </View>
                <View style={[styles.retentionCard, { borderTopColor: '#28a745' }]}>
                  <Text style={styles.retentionCount}>{dashboardData.retentionStrategies.completed}</Text>
                  <Text style={styles.retentionLabel}>Completed</Text>
                </View>
              </View>
            </View>
          </>
        )}

        {/* Patients at Risk Table */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>High Risk Patients</Text>
            <TouchableOpacity style={styles.secondaryButton} onPress={() => fetchPatientsAtRisk()}>
              <Text style={styles.secondaryButtonText}>View All</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderCell, { flex: 2 }]}>Patient</Text>
              <Text style={[styles.tableHeaderCell, { flex: 1.5 }]}>Risk Level</Text>
              <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Score</Text>
              <Text style={[styles.tableHeaderCell, { flex: 1.5 }]}>Days Since Appt</Text>
              <Text style={[styles.tableHeaderCell, { flex: 1.5 }]}>Strategy</Text>
              <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Actions</Text>
            </View>
            {patientsAtRisk.slice(0, 10).map((prediction, index) => (
              <View key={index} style={styles.tableRow}>
                <Text style={[styles.tableCell, { flex: 2 }]}>
                  {prediction.patient?.firstName} {prediction.patient?.lastName}
                </Text>
                <View style={[styles.tableCell, { flex: 1.5 }]}>
                  <View style={[styles.riskBadge, { backgroundColor: RISK_COLORS[prediction.churnRisk.level] }]}>
                    <Text style={styles.riskBadgeText}>{prediction.churnRisk.level}</Text>
                  </View>
                </View>
                <Text style={[styles.tableCell, { flex: 1, fontWeight: '600' }]}>
                  {prediction.churnRisk.score}
                </Text>
                <Text style={[styles.tableCell, { flex: 1.5 }]}>
                  {prediction.engagementFeatures.daysSinceLastAppointment} days
                </Text>
                <View style={[styles.tableCell, { flex: 1.5 }]}>
                  <View style={[styles.statusBadge, getStrategyStatusStyle(prediction.retentionStrategy.status)]}>
                    <Text style={styles.statusBadgeText}>{prediction.retentionStrategy.status}</Text>
                  </View>
                </View>
                <View style={[styles.tableCell, { flex: 1 }]}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => {
                      setSelectedPatient(prediction);
                      setPatientPrediction(prediction);
                      setView('patient-search');
                    }}
                  >
                    <Text style={styles.actionButtonText}>View</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderPatientSearchView = () => {
    return (
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🔍 Patient Churn Analysis</Text>
          <Text style={styles.headerSubtitle}>Search and analyze individual patient churn risk</Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchSection}>
          <TextInput
            style={styles.searchInput}
            placeholder="Enter Patient ID to generate prediction..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <TouchableOpacity
            style={styles.searchButton}
            onPress={() => searchQuery && generatePredictionForPatient(searchQuery)}
          >
            <Text style={styles.searchButtonText}>Generate Prediction</Text>
          </TouchableOpacity>
        </View>

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={JANE_CYAN} />
            <Text style={styles.loadingText}>Generating prediction...</Text>
          </View>
        )}

        {/* Patient Prediction Details */}
        {patientPrediction && !loading && (
          <>
            {/* Patient Info Card */}
            <View style={styles.patientCard}>
              <View style={styles.patientHeader}>
                <View>
                  <Text style={styles.patientName}>
                    {patientPrediction.patient?.firstName} {patientPrediction.patient?.lastName}
                  </Text>
                  <Text style={styles.patientEmail}>{patientPrediction.patient?.email}</Text>
                </View>
                <View style={[styles.riskBadgeLarge, { backgroundColor: RISK_COLORS[patientPrediction.churnRisk.level] }]}>
                  <Text style={styles.riskBadgeLargeText}>{patientPrediction.churnRisk.level}</Text>
                  <Text style={styles.riskScoreLarge}>{patientPrediction.churnRisk.score}/100</Text>
                </View>
              </View>
            </View>

            {/* Feature Categories */}
            <View style={styles.featuresGrid}>
              {/* Engagement Features */}
              <View style={styles.featureCard}>
                <Text style={styles.featureCardTitle}>💫 Engagement</Text>
                <View style={styles.featureItem}>
                  <Text style={styles.featureLabel}>Days Since Last Appointment</Text>
                  <Text style={styles.featureValue}>{patientPrediction.engagementFeatures.daysSinceLastAppointment}</Text>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureLabel}>Appointment Trend</Text>
                  <Text style={[styles.featureValue, styles.textCapitalize]}>
                    {patientPrediction.engagementFeatures.appointmentTrend}
                  </Text>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureLabel}>Total Appointments</Text>
                  <Text style={styles.featureValue}>{patientPrediction.engagementFeatures.totalLifetimeAppointments}</Text>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureLabel}>Appointment Frequency</Text>
                  <Text style={styles.featureValue}>{patientPrediction.engagementFeatures.appointmentFrequency.toFixed(1)}/month</Text>
                </View>
              </View>

              {/* Appointment Behavior */}
              <View style={styles.featureCard}>
                <Text style={styles.featureCardTitle}>📅 Behavior</Text>
                <View style={styles.featureItem}>
                  <Text style={styles.featureLabel}>Completion Rate</Text>
                  <Text style={styles.featureValue}>{patientPrediction.appointmentBehavior.completionRate.toFixed(1)}%</Text>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureLabel}>Cancellation Rate</Text>
                  <Text style={styles.featureValue}>{patientPrediction.appointmentBehavior.cancellationRate.toFixed(1)}%</Text>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureLabel}>No-Show Rate</Text>
                  <Text style={styles.featureValue}>{patientPrediction.appointmentBehavior.noShowRate.toFixed(1)}%</Text>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureLabel}>Booking Consistency</Text>
                  <Text style={[styles.featureValue, styles.textCapitalize]}>
                    {patientPrediction.appointmentBehavior.bookingConsistency}
                  </Text>
                </View>
              </View>

              {/* Payment Behavior */}
              <View style={styles.featureCard}>
                <Text style={styles.featureCardTitle}>💳 Payment</Text>
                <View style={styles.featureItem}>
                  <Text style={styles.featureLabel}>Total Revenue</Text>
                  <Text style={styles.featureValue}>${patientPrediction.paymentBehavior.totalRevenue.toFixed(2)}</Text>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureLabel}>Avg Payment</Text>
                  <Text style={styles.featureValue}>${patientPrediction.paymentBehavior.averagePaymentAmount.toFixed(2)}</Text>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureLabel}>Outstanding Balance</Text>
                  <Text style={[styles.featureValue, { color: patientPrediction.paymentBehavior.outstandingBalance > 0 ? '#dc3545' : '#28a745' }]}>
                    ${patientPrediction.paymentBehavior.outstandingBalance.toFixed(2)}
                  </Text>
                </View>
              </View>

              {/* Relationship Features */}
              <View style={styles.featureCard}>
                <Text style={styles.featureCardTitle}>🤝 Relationship</Text>
                <View style={styles.featureItem}>
                  <Text style={styles.featureLabel}>Patient Tenure</Text>
                  <Text style={styles.featureValue}>{Math.floor(patientPrediction.relationshipFeatures.patientTenure / 30)} months</Text>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureLabel}>Practitioner Changes</Text>
                  <Text style={styles.featureValue}>{patientPrediction.relationshipFeatures.practitionerChanges}</Text>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureLabel}>Practitioner Retention</Text>
                  <Text style={styles.featureValue}>{patientPrediction.relationshipFeatures.practitionerRetentionRate.toFixed(1)}%</Text>
                </View>
              </View>
            </View>

            {/* Red Flags */}
            {patientPrediction.churnIndicators.redFlags.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>🚩 Red Flags</Text>
                <View style={styles.flagsList}>
                  {patientPrediction.churnIndicators.redFlags.map((flag, index) => (
                    <View key={index} style={[styles.flagItem, { borderLeftColor: getSeverityColor(flag.severity) }]}>
                      <Text style={[styles.flagSeverity, { color: getSeverityColor(flag.severity) }]}>
                        {flag.severity.toUpperCase()}
                      </Text>
                      <Text style={styles.flagIndicator}>{flag.indicator}</Text>
                      <Text style={styles.flagDescription}>{flag.description}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Protective Factors */}
            {patientPrediction.churnIndicators.protectiveFactors.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>🛡️ Protective Factors</Text>
                <View style={styles.factorsList}>
                  {patientPrediction.churnIndicators.protectiveFactors.map((factor, index) => (
                    <View key={index} style={styles.factorItem}>
                      <Text style={[styles.factorStrength, { color: getStrengthColor(factor.strength) }]}>
                        {factor.strength.toUpperCase()}
                      </Text>
                      <Text style={styles.factorName}>{factor.factor}</Text>
                      <Text style={styles.factorDescription}>{factor.description}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Retention Strategy */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🎯 Recommended Retention Actions</Text>
              <View style={styles.actionsList}>
                {patientPrediction.retentionStrategy.recommendedActions.map((action, index) => (
                  <View key={index} style={styles.actionCard}>
                    <View style={styles.actionHeader}>
                      <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(action.priority) }]}>
                        <Text style={styles.priorityText}>{action.priority}</Text>
                      </View>
                      <Text style={styles.actionTimeline}>{action.timeline}</Text>
                    </View>
                    <Text style={styles.actionTitle}>{action.action}</Text>
                    <Text style={styles.actionDescription}>{action.description}</Text>
                    <Text style={styles.actionImpact}>Expected Impact: {action.expectedImpact}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Update Strategy Status */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Update Retention Strategy</Text>
              <View style={styles.strategyActions}>
                <TouchableOpacity
                  style={[styles.strategyButton, { backgroundColor: '#17a2b8' }]}
                  onPress={() => updateRetentionStrategy(patientPrediction._id, 'in_progress')}
                >
                  <Text style={styles.strategyButtonText}>Mark In Progress</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.strategyButton, { backgroundColor: '#28a745' }]}
                  onPress={() => updateRetentionStrategy(patientPrediction._id, 'completed')}
                >
                  <Text style={styles.strategyButtonText}>Mark Completed</Text>
                </TouchableOpacity>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    );
  };

  const renderAnalyticsView = () => {
    return (
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>📈 Model Analytics</Text>
          <Text style={styles.headerSubtitle}>Track prediction accuracy and model performance</Text>
        </View>

        {loading && !modelAccuracy ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={JANE_CYAN} />
            <Text style={styles.loadingText}>Loading analytics...</Text>
          </View>
        ) : modelAccuracy ? (
          <>
            <View style={styles.accuracySection}>
              <Text style={styles.sectionTitle}>Model Performance Metrics</Text>
              <View style={styles.metricsGrid}>
                <View style={styles.metricCard}>
                  <Text style={styles.metricLabel}>Accuracy</Text>
                  <Text style={styles.metricValue}>{modelAccuracy.metrics.accuracy.toFixed(1)}%</Text>
                </View>
                <View style={styles.metricCard}>
                  <Text style={styles.metricLabel}>Precision</Text>
                  <Text style={styles.metricValue}>{(modelAccuracy.metrics.precision * 100).toFixed(1)}%</Text>
                </View>
                <View style={styles.metricCard}>
                  <Text style={styles.metricLabel}>Recall</Text>
                  <Text style={styles.metricValue}>{(modelAccuracy.metrics.recall * 100).toFixed(1)}%</Text>
                </View>
                <View style={styles.metricCard}>
                  <Text style={styles.metricLabel}>F1 Score</Text>
                  <Text style={styles.metricValue}>{(modelAccuracy.metrics.f1Score * 100).toFixed(1)}%</Text>
                </View>
              </View>
            </View>

            <View style={styles.confusionMatrix}>
              <Text style={styles.sectionTitle}>Confusion Matrix</Text>
              <View style={styles.matrixGrid}>
                <View style={styles.matrixCell}>
                  <Text style={styles.matrixLabel}>True Positives</Text>
                  <Text style={styles.matrixValue}>{modelAccuracy.metrics.truePositives}</Text>
                </View>
                <View style={styles.matrixCell}>
                  <Text style={styles.matrixLabel}>False Positives</Text>
                  <Text style={styles.matrixValue}>{modelAccuracy.metrics.falsePositives}</Text>
                </View>
                <View style={styles.matrixCell}>
                  <Text style={styles.matrixLabel}>True Negatives</Text>
                  <Text style={styles.matrixValue}>{modelAccuracy.metrics.trueNegatives}</Text>
                </View>
                <View style={styles.matrixCell}>
                  <Text style={styles.matrixLabel}>False Negatives</Text>
                  <Text style={styles.matrixValue}>{modelAccuracy.metrics.falseNegatives}</Text>
                </View>
              </View>
            </View>

            <View style={styles.infoSection}>
              <Text style={styles.infoText}>
                Total validated predictions: {modelAccuracy.metrics.totalPredictions}
              </Text>
              <Text style={styles.infoText}>
                Period: {new Date(modelAccuracy.period.start).toLocaleDateString()} -{' '}
                {new Date(modelAccuracy.period.end).toLocaleDateString()}
              </Text>
            </View>
          </>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No validated predictions available yet</Text>
            <Text style={styles.emptySubtext}>Model accuracy will be calculated once predictions are validated</Text>
          </View>
        )}
      </ScrollView>
    );
  };

  const getScoreColor = (score) => {
    if (score >= 75) return RISK_COLORS.Critical;
    if (score >= 50) return RISK_COLORS.High;
    if (score >= 25) return RISK_COLORS.Medium;
    return RISK_COLORS.Low;
  };

  const getStrategyStatusStyle = (status) => {
    switch (status) {
      case 'completed':
        return { backgroundColor: '#d4edda', color: '#155724' };
      case 'in_progress':
        return { backgroundColor: '#d1ecf1', color: '#0c5460' };
      default:
        return { backgroundColor: '#f8d7da', color: '#721c24' };
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical':
        return '#dc3545';
      case 'high':
        return '#fd7e14';
      case 'medium':
        return '#ffc107';
      default:
        return '#6c757d';
    }
  };

  const getStrengthColor = (strength) => {
    switch (strength) {
      case 'strong':
        return '#28a745';
      case 'moderate':
        return '#17a2b8';
      default:
        return '#6c757d';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent':
        return '#dc3545';
      case 'high':
        return '#fd7e14';
      case 'medium':
        return '#ffc107';
      default:
        return '#6c757d';
    }
  };

  return (
    <JaneLayout currentPage="Churn Prediction" showLeftSidebar={true} leftSidebarContent={renderLeftSidebar()}>
      {view === 'dashboard' && renderDashboardView()}
      {view === 'patient-search' && renderPatientSearchView()}
      {view === 'analytics' && renderAnalyticsView()}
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  secondaryButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  secondaryButtonText: {
    fontSize: 13,
    color: '#333',
  },
  riskDistribution: {
    flexDirection: 'row',
    gap: 12,
  },
  riskCard: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
    borderLeftWidth: 4,
    alignItems: 'center',
  },
  riskLevel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  riskCount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  riskLabel: {
    fontSize: 12,
    color: '#666',
  },
  indicatorsList: {
    gap: 12,
  },
  indicatorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
  },
  indicatorRank: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: JANE_CYAN,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  indicatorRankText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  indicatorContent: {
    flex: 1,
  },
  indicatorName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  indicatorCount: {
    fontSize: 12,
    color: '#666',
  },
  retentionGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  retentionCard: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
    borderTopWidth: 4,
    alignItems: 'center',
  },
  retentionCount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  retentionLabel: {
    fontSize: 12,
    color: '#666',
  },
  table: {
    backgroundColor: 'white',
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#e0e0e0',
  },
  tableHeaderCell: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  tableCell: {
    fontSize: 14,
    color: '#333',
    justifyContent: 'center',
  },
  riskBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  riskBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: JANE_CYAN,
    borderRadius: 4,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  searchSection: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    gap: 12,
  },
  searchInput: {
    flex: 1,
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 14,
  },
  searchButton: {
    backgroundColor: JANE_CYAN,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 6,
    justifyContent: 'center',
  },
  searchButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  patientCard: {
    backgroundColor: 'white',
    margin: 20,
    marginBottom: 0,
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  patientHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  patientName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  patientEmail: {
    fontSize: 14,
    color: '#666',
  },
  riskBadgeLarge: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 120,
  },
  riskBadgeLargeText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  riskScoreLarge: {
    color: 'white',
    fontSize: 28,
    fontWeight: 'bold',
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 20,
    paddingTop: 10,
    gap: 12,
    backgroundColor: '#f5f5f5',
  },
  featureCard: {
    flex: 1,
    minWidth: '48%',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  featureCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  featureItem: {
    marginBottom: 12,
  },
  featureLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  featureValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  textCapitalize: {
    textTransform: 'capitalize',
  },
  flagsList: {
    gap: 12,
  },
  flagItem: {
    padding: 12,
    backgroundColor: '#fff5f5',
    borderRadius: 6,
    borderLeftWidth: 4,
  },
  flagSeverity: {
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  flagIndicator: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  flagDescription: {
    fontSize: 13,
    color: '#666',
  },
  factorsList: {
    gap: 12,
  },
  factorItem: {
    padding: 12,
    backgroundColor: '#f0f9ff',
    borderRadius: 6,
  },
  factorStrength: {
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  factorName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  factorDescription: {
    fontSize: 13,
    color: '#666',
  },
  actionsList: {
    gap: 12,
  },
  actionCard: {
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  actionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  priorityText: {
    color: 'white',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  actionTimeline: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  actionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  actionImpact: {
    fontSize: 12,
    color: '#999',
  },
  strategyActions: {
    flexDirection: 'row',
    gap: 12,
  },
  strategyButton: {
    flex: 1,
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  strategyButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  accuracySection: {
    margin: 20,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  metricValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: JANE_CYAN,
  },
  confusionMatrix: {
    margin: 20,
    marginTop: 0,
  },
  matrixGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  matrixCell: {
    flex: 1,
    minWidth: '48%',
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    alignItems: 'center',
  },
  matrixLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  matrixValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
  },
  infoSection: {
    margin: 20,
    marginTop: 0,
    padding: 16,
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});
