import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const QueueDisplayScreen = ({ navigation }) => {
  const [queue, setQueue] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all', 'waiting', 'in_room', 'with_practitioner'

  useEffect(() => {
    fetchQueue();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchQueue, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchQueue = async () => {
    try {
      const response = await axios.get('/api/checkin/queue');
      setQueue(response.data);
      setRefreshing(false);
    } catch (error) {
      console.error('Error fetching queue:', error);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchQueue();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'waiting':
        return '#F57C00';
      case 'in_room':
        return '#1976D2';
      case 'with_practitioner':
        return '#388E3C';
      case 'completed':
        return '#666';
      default:
        return '#999';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'waiting':
        return 'time';
      case 'in_room':
        return 'bed';
      case 'with_practitioner':
        return 'medical';
      case 'completed':
        return 'checkmark-circle';
      default:
        return 'help-circle';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'waiting':
        return 'Waiting';
      case 'in_room':
        return 'In Room';
      case 'with_practitioner':
        return 'With Provider';
      case 'completed':
        return 'Completed';
      default:
        return status;
    }
  };

  const getWaitTimeColor = (minutes) => {
    if (minutes > 45) return '#D32F2F';
    if (minutes > 30) return '#F57C00';
    return '#666';
  };

  const formatWaitTime = (checkIn) => {
    const now = new Date();
    const checkInTime = new Date(checkIn.checkInTime || checkIn.arrivalTime);
    const minutes = Math.round((now - checkInTime) / 60000);
    return minutes;
  };

  const filteredQueue = queue.filter((item) => {
    if (filter === 'all') {
      return ['waiting', 'in_room', 'with_practitioner'].includes(item.status);
    }
    return item.status === filter;
  });

  const renderQueueItem = ({ item }) => {
    const waitTime = formatWaitTime(item);
    const appointment = item.appointmentId || {};
    const patient = appointment.patientId || {};
    const practitioner = appointment.practitionerId || {};

    return (
      <TouchableOpacity
        style={styles.queueItem}
        onPress={() => navigation.navigate('CheckInForm', { appointment: appointment })}
      >
        {/* Status Indicator */}
        <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(item.status) }]}>
          <Ionicons name={getStatusIcon(item.status)} size={20} color="#FFF" />
        </View>

        {/* Patient Info */}
        <View style={styles.itemContent}>
          <View style={styles.itemHeader}>
            <Text style={styles.patientName}>
              {patient.firstName} {patient.lastName}
            </Text>
            {item.isWalkIn && (
              <View style={styles.walkInBadge}>
                <Text style={styles.walkInText}>Walk-in</Text>
              </View>
            )}
          </View>

          <View style={styles.itemDetails}>
            <View style={styles.detailRow}>
              <Ionicons name="person" size={14} color="#666" />
              <Text style={styles.detailText}>
                {practitioner.firstName} {practitioner.lastName}
              </Text>
            </View>

            {appointment.treatmentType && (
              <View style={styles.detailRow}>
                <Ionicons name="medical" size={14} color="#666" />
                <Text style={styles.detailText}>{appointment.treatmentType}</Text>
              </View>
            )}

            {item.room && item.room !== 'waiting_room' && (
              <View style={styles.detailRow}>
                <Ionicons name="location" size={14} color="#666" />
                <Text style={styles.detailText}>{item.room}</Text>
              </View>
            )}
          </View>

          {/* Wait Time */}
          <View style={styles.waitTimeContainer}>
            <Ionicons name="time" size={16} color={getWaitTimeColor(waitTime)} />
            <Text style={[styles.waitTimeText, { color: getWaitTimeColor(waitTime) }]}>
              Waiting {waitTime} min
            </Text>
          </View>

          {/* Urgency Indicator */}
          {item.urgency && item.urgency !== 'normal' && (
            <View
              style={[
                styles.urgencyBadge,
                item.urgency === 'emergency' && styles.urgencyEmergency,
                item.urgency === 'urgent' && styles.urgencyUrgent,
              ]}
            >
              <Ionicons name="warning" size={12} color="#FFF" />
              <Text style={styles.urgencyText}>{item.urgency.toUpperCase()}</Text>
            </View>
          )}
        </View>

        {/* Status Label */}
        <View style={styles.statusLabelContainer}>
          <Text style={[styles.statusLabel, { color: getStatusColor(item.status) }]}>
            {getStatusLabel(item.status)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {queue.filter((q) => q.status === 'waiting').length}
          </Text>
          <Text style={styles.statLabel}>Waiting</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {queue.filter((q) => q.status === 'in_room').length}
          </Text>
          <Text style={styles.statLabel}>In Room</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {queue.filter((q) => q.status === 'with_practitioner').length}
          </Text>
          <Text style={styles.statLabel}>With Provider</Text>
        </View>
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        {[
          { key: 'all', label: 'All', count: filteredQueue.length },
          { key: 'waiting', label: 'Waiting', count: queue.filter((q) => q.status === 'waiting').length },
          { key: 'in_room', label: 'In Room', count: queue.filter((q) => q.status === 'in_room').length },
          { key: 'with_practitioner', label: 'Active', count: queue.filter((q) => q.status === 'with_practitioner').length },
        ].map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterButton, filter === f.key && styles.filterButtonActive]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.filterButtonText, filter === f.key && styles.filterButtonTextActive]}>
              {f.label} ({f.count})
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Patient Queue</Text>
        <TouchableOpacity onPress={handleRefresh}>
          <Ionicons name="refresh" size={24} color="#00C1CA" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredQueue}
        renderItem={renderQueueItem}
        keyExtractor={(item) => item._id}
        ListHeaderComponent={renderHeader}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="checkmark-circle-outline" size={64} color="#CCC" />
            <Text style={styles.emptyText}>No patients in queue</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  listContent: {
    paddingBottom: 16,
  },
  headerContainer: {
    padding: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#00C1CA',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#FFF',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DDD',
  },
  filterButtonActive: {
    backgroundColor: '#00C1CA',
    borderColor: '#00C1CA',
  },
  filterButtonText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  filterButtonTextActive: {
    color: '#FFF',
  },
  queueItem: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statusIndicator: {
    width: 8,
  },
  itemContent: {
    flex: 1,
    padding: 12,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  patientName: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  walkInBadge: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  walkInText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  itemDetails: {
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  waitTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  waitTimeText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  urgencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginTop: 4,
  },
  urgencyUrgent: {
    backgroundColor: '#F57C00',
  },
  urgencyEmergency: {
    backgroundColor: '#D32F2F',
  },
  urgencyText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  statusLabelContainer: {
    justifyContent: 'center',
    paddingRight: 12,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
});

export default QueueDisplayScreen;
