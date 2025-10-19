/**
 * Patient Surveys Screen
 * TASK-14.14 - Patient surveys Module
 *
 * Main screen for managing patient satisfaction surveys
 * Features:
 * - Survey list and management
 * - Create/edit surveys
 * - View responses and analytics
 * - NPS tracking
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const API_BASE_URL = 'http://localhost:3001/api';

const PatientSurveysScreen = ({ navigation }) => {
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [selectedTab, setSelectedTab] = useState('active');
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchSurveys();
    fetchStats();
  }, [selectedTab]);

  const fetchSurveys = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${API_BASE_URL}/patient-surveys?status=${selectedTab}`
      );
      const data = await response.json();

      if (data.success) {
        setSurveys(data.data);
      }
    } catch (error) {
      console.error('Error fetching surveys:', error);
      Alert.alert('Error', 'Failed to fetch surveys');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/patient-surveys/stats`);
      const data = await response.json();

      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handlePublishSurvey = async (surveyId) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/patient-surveys/${surveyId}/publish`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        }
      );

      const data = await response.json();

      if (data.success) {
        Alert.alert('Success', 'Survey published successfully');
        fetchSurveys();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to publish survey');
    }
  };

  const handlePauseSurvey = async (surveyId) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/patient-surveys/${surveyId}/pause`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        }
      );

      const data = await response.json();

      if (data.success) {
        Alert.alert('Success', 'Survey paused successfully');
        fetchSurveys();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pause survey');
    }
  };

  const handleCreateDefaultSurvey = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/patient-surveys/default`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert('Success', 'Default survey created successfully');
        setShowCreateModal(false);
        fetchSurveys();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create survey');
    }
  };

  const renderSurveyCard = ({ item: survey }) => (
    <TouchableOpacity
      style={styles.surveyCard}
      onPress={() => navigation.navigate('SurveyDetail', { surveyId: survey._id })}
    >
      <View style={styles.surveyHeader}>
        <Text style={styles.surveyTitle}>{survey.title}</Text>
        <View style={[styles.statusBadge, styles[`status${survey.status}`]]}>
          <Text style={styles.statusText}>{survey.status.toUpperCase()}</Text>
        </View>
      </View>

      <Text style={styles.surveyDescription} numberOfLines={2}>
        {survey.description}
      </Text>

      <View style={styles.surveyMetrics}>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{survey.analytics?.totalSent || 0}</Text>
          <Text style={styles.metricLabel}>Sent</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>
            {survey.analytics?.totalResponses || 0}
          </Text>
          <Text style={styles.metricLabel}>Responses</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>
            {survey.analytics?.responseRate?.toFixed(1) || 0}%
          </Text>
          <Text style={styles.metricLabel}>Response Rate</Text>
        </View>
        {survey.analytics?.npsScore !== undefined && (
          <View style={styles.metric}>
            <Text style={[styles.metricValue, styles.npsScore]}>
              {survey.analytics.npsScore.toFixed(0)}
            </Text>
            <Text style={styles.metricLabel}>NPS</Text>
          </View>
        )}
      </View>

      <View style={styles.surveyActions}>
        {survey.status === 'draft' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.publishButton]}
            onPress={() => handlePublishSurvey(survey._id)}
          >
            <Text style={styles.actionButtonText}>Publish</Text>
          </TouchableOpacity>
        )}
        {survey.status === 'active' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.pauseButton]}
            onPress={() => handlePauseSurvey(survey._id)}
          >
            <Text style={styles.actionButtonText}>Pause</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.actionButton, styles.viewButton]}
          onPress={() =>
            navigation.navigate('SurveyResponses', { surveyId: survey._id })
          }
        >
          <Text style={styles.actionButtonText}>View Responses</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderStatsSection = () => {
    if (!stats) return null;

    return (
      <View style={styles.statsContainer}>
        <Text style={styles.statsTitle}>Overview</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total Surveys</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.active}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.totalSent}</Text>
            <Text style={styles.statLabel}>Total Sent</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.totalResponses}</Text>
            <Text style={styles.statLabel}>Responses</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {stats.avgResponseRate?.toFixed(1) || 0}%
            </Text>
            <Text style={styles.statLabel}>Avg Response Rate</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, styles.scoreValue]}>
              {stats.avgScore?.toFixed(0) || 0}
            </Text>
            <Text style={styles.statLabel}>Avg Score</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderCreateModal = () => (
    <Modal
      visible={showCreateModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowCreateModal(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Create Survey</Text>

          <TouchableOpacity
            style={styles.modalOption}
            onPress={handleCreateDefaultSurvey}
          >
            <Text style={styles.modalOptionTitle}>Default Post-Appointment Survey</Text>
            <Text style={styles.modalOptionDescription}>
              Pre-configured survey with standard questions
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.modalOption}
            onPress={() => {
              setShowCreateModal(false);
              navigation.navigate('CreateSurvey');
            }}
          >
            <Text style={styles.modalOptionTitle}>Custom Survey</Text>
            <Text style={styles.modalOptionDescription}>
              Build your own survey from scratch
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.modalCancelButton}
            onPress={() => setShowCreateModal(false)}
          >
            <Text style={styles.modalCancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Patient Surveys</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Text style={styles.createButtonText}>+ Create Survey</Text>
        </TouchableOpacity>
      </View>

      {renderStatsSection()}

      <View style={styles.tabContainer}>
        {['active', 'draft', 'paused', 'archived'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, selectedTab === tab && styles.activeTab]}
            onPress={() => setSelectedTab(tab)}
          >
            <Text
              style={[styles.tabText, selectedTab === tab && styles.activeTabText]}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#00C1CA" />
        </View>
      ) : surveys.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No {selectedTab} surveys found</Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => setShowCreateModal(true)}
          >
            <Text style={styles.emptyButtonText}>Create Your First Survey</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={surveys}
          renderItem={renderSurveyCard}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}

      {renderCreateModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  createButton: {
    backgroundColor: '#00C1CA',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  statsContainer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginBottom: 8,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '31%',
    backgroundColor: '#F9F9F9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00C1CA',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  scoreValue: {
    color: '#4CAF50',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#00C1CA',
  },
  tabText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#00C1CA',
    fontWeight: '600',
  },
  listContainer: {
    padding: 16,
  },
  surveyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  surveyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  surveyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusdraft: {
    backgroundColor: '#FFF3CD',
  },
  statusactive: {
    backgroundColor: '#D4EDDA',
  },
  statuspaused: {
    backgroundColor: '#F8D7DA',
  },
  statusarchived: {
    backgroundColor: '#E2E3E5',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  surveyDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  surveyMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    marginBottom: 12,
  },
  metric: {
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  metricLabel: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
  },
  npsScore: {
    color: '#4CAF50',
  },
  surveyActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginLeft: 8,
  },
  publishButton: {
    backgroundColor: '#4CAF50',
  },
  pauseButton: {
    backgroundColor: '#FF9800',
  },
  viewButton: {
    backgroundColor: '#00C1CA',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginBottom: 16,
    textAlign: 'center',
  },
  emptyButton: {
    backgroundColor: '#00C1CA',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    width: '85%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  modalOption: {
    padding: 16,
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  modalOptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  modalOptionDescription: {
    fontSize: 14,
    color: '#666',
  },
  modalCancelButton: {
    padding: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  modalCancelText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
});

export default PatientSurveysScreen;
