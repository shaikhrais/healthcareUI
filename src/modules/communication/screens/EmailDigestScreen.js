/**
 * Email Digest Management Screen
 *
 * Configure and manage executive summary email digests
 * Features:
 * - Create/edit/delete digests
 * - Configure schedules and recipients
 * - Preview emails
 * - View delivery history
 * - Send test digests
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

const EmailDigestScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [digests, setDigests] = useState([]);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchDigests();
    fetchStats();
  }, []);

  const fetchDigests = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.get(`${API_URL}/analytics/digests`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDigests(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching digests:', error);
      Alert.alert('Error', 'Failed to load email digests');
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.get(`${API_URL}/analytics/digests/stats/global`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(response.data.stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchDigests(), fetchStats()]);
    setRefreshing(false);
  };

  const toggleDigestStatus = async (digest) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const endpoint = digest.status === 'active' ? 'pause' : 'resume';

      await axios.post(
        `${API_URL}/analytics/digests/${digest._id}/${endpoint}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert('Success', `Digest ${endpoint}d successfully`);
      fetchDigests();
    } catch (error) {
      console.error('Error toggling digest:', error);
      Alert.alert('Error', 'Failed to update digest status');
    }
  };

  const sendTestDigest = async (digest) => {
    try {
      const token = await AsyncStorage.getItem('userToken');

      Alert.alert(
        'Send Test Digest',
        `Send "${digest.name}" now to all recipients?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Send',
            onPress: async () => {
              const response = await axios.post(
                `${API_URL}/analytics/digests/${digest._id}/send-now`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
              );

              Alert.alert(
                'Success',
                `Sent to ${response.data.results.successCount} recipient(s)`
              );
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error sending digest:', error);
      Alert.alert('Error', 'Failed to send digest');
    }
  };

  const deleteDigest = async (digestId) => {
    Alert.alert(
      'Delete Digest',
      'Are you sure you want to delete this digest? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('userToken');
              await axios.delete(`${API_URL}/analytics/digests/${digestId}`, {
                headers: { Authorization: `Bearer ${token}` },
              });

              Alert.alert('Success', 'Digest deleted successfully');
              fetchDigests();
            } catch (error) {
              console.error('Error deleting digest:', error);
              Alert.alert('Error', 'Failed to delete digest');
            }
          },
        },
      ]
    );
  };

  const renderStatsCard = () => {
    if (!stats) return null;

    return (
      <View style={styles.statsCard}>
        <Text style={styles.statsTitle}>Overview</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total Digests</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: '#4CAF50' }]}>{stats.active}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.totalSent}</Text>
            <Text style={styles.statLabel}>Total Sent</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{Math.round(stats.avgOpenRate)}%</Text>
            <Text style={styles.statLabel}>Avg Open Rate</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderDigestCard = (digest) => {
    const statusColors = {
      active: '#4CAF50',
      paused: '#FFC107',
      draft: '#999',
    };

    const frequencyLabels = {
      daily: 'Daily',
      weekly: 'Weekly',
      monthly: 'Monthly',
      custom: 'Custom',
    };

    return (
      <View key={digest._id} style={styles.digestCard}>
        <View style={styles.digestHeader}>
          <View style={styles.digestTitleRow}>
            <Text style={styles.digestName}>{digest.name}</Text>
            <View style={[styles.statusBadge, { backgroundColor: statusColors[digest.status] }]}>
              <Text style={styles.statusText}>{digest.status.toUpperCase()}</Text>
            </View>
          </View>
          {digest.description && (
            <Text style={styles.digestDescription}>{digest.description}</Text>
          )}
        </View>

        <View style={styles.digestDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={16} color="#666" />
            <Text style={styles.detailText}>
              {frequencyLabels[digest.frequency]} at {digest.schedule.time}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="people-outline" size={16} color="#666" />
            <Text style={styles.detailText}>{digest.recipients.length} recipient(s)</Text>
          </View>

          {digest.nextScheduled && (
            <View style={styles.detailRow}>
              <Ionicons name="time-outline" size={16} color="#666" />
              <Text style={styles.detailText}>
                Next: {new Date(digest.nextScheduled).toLocaleString()}
              </Text>
            </View>
          )}

          {digest.lastSent && (
            <View style={styles.detailRow}>
              <Ionicons name="checkmark-circle-outline" size={16} color="#4CAF50" />
              <Text style={styles.detailText}>
                Last sent: {new Date(digest.lastSent).toLocaleDateString()}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.digestStats}>
          <View style={styles.digestStatItem}>
            <Text style={styles.digestStatValue}>{digest.stats.totalSent}</Text>
            <Text style={styles.digestStatLabel}>Sent</Text>
          </View>
          <View style={styles.digestStatItem}>
            <Text style={styles.digestStatValue}>{digest.stats.totalOpens}</Text>
            <Text style={styles.digestStatLabel}>Opens</Text>
          </View>
          <View style={styles.digestStatItem}>
            <Text style={styles.digestStatValue}>
              {Math.round(digest.stats.avgOpenRate || 0)}%
            </Text>
            <Text style={styles.digestStatLabel}>Open Rate</Text>
          </View>
        </View>

        <View style={styles.digestActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => sendTestDigest(digest)}
          >
            <Ionicons name="send-outline" size={20} color="#00C1CA" />
            <Text style={styles.actionButtonText}>Send Now</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => toggleDigestStatus(digest)}
          >
            <Ionicons
              name={digest.status === 'active' ? 'pause-outline' : 'play-outline'}
              size={20}
              color="#00C1CA"
            />
            <Text style={styles.actionButtonText}>
              {digest.status === 'active' ? 'Pause' : 'Resume'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('DigestHistory', { digestId: digest._id })}
          >
            <Ionicons name="time-outline" size={20} color="#00C1CA" />
            <Text style={styles.actionButtonText}>History</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => deleteDigest(digest._id)}
          >
            <Ionicons name="trash-outline" size={20} color="#F44336" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00C1CA" />
        <Text style={styles.loadingText}>Loading digests...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Email Digests</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => navigation.navigate('CreateDigest')}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#00C1CA']} />
        }
      >
        {renderStatsCard()}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Configured Digests</Text>

          {digests.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="mail-outline" size={64} color="#ccc" />
              <Text style={styles.emptyStateText}>No email digests configured</Text>
              <Text style={styles.emptyStateSubtext}>
                Create your first digest to start sending automated reports
              </Text>
              <TouchableOpacity
                style={styles.emptyStateButton}
                onPress={() => navigation.navigate('CreateDigest')}
              >
                <Text style={styles.emptyStateButtonText}>Create Digest</Text>
              </TouchableOpacity>
            </View>
          ) : (
            digests.map(renderDigestCard)
          )}
        </View>
      </ScrollView>
    </View>
  );
};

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
  createButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#00C1CA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  statsCard: {
    backgroundColor: '#fff',
    margin: 15,
    padding: 20,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00C1CA',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 15,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  digestCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  digestHeader: {
    marginBottom: 12,
  },
  digestTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  digestName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginLeft: 10,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  digestDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  digestDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  digestStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    marginBottom: 12,
  },
  digestStatItem: {
    alignItems: 'center',
  },
  digestStatValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  digestStatLabel: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  digestActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 4,
    backgroundColor: '#f5f5f5',
  },
  actionButtonText: {
    fontSize: 12,
    color: '#00C1CA',
    marginLeft: 4,
    fontWeight: '500',
  },
  deleteButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#F44336',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 20,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  emptyStateButton: {
    marginTop: 20,
    backgroundColor: '#00C1CA',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyStateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default EmailDigestScreen;
