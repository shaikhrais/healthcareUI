/**
 * Visit History Screen
 * View patient's medical visit history and appointment records
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Platform,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import CoreLibrary from '../../core/registry';
import { ErrorManager } from '../../shared/ErrorManager';

const VisitHistoryScreen = ({ navigation, route }) => {
  const { patientId } = route.params || {};

  const [visits, setVisits] = useState([]);
  const [filteredVisits, setFilteredVisits] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all'); // all, past, upcoming
  const [sortBy, setSortBy] = useState('date'); // date, provider, type

  const scrollViewRef = useRef(null);

  useEffect(() => {
    loadVisitHistory();
  }, []);

  useEffect(() => {
    filterAndSortVisits();
  }, [visits, selectedFilter, sortBy]);

  const loadVisitHistory = async () => {
    setIsLoading(true);
    try {
      const visitsData = await CoreLibrary.getVisitHistory(patientId || 'current_patient');
      setVisits(visitsData);
    } catch (error) {
      ErrorManager.logError({
        component: 'VisitHistoryScreen',
        error: 'Failed to load visit history',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to load visit history. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadVisitHistory();
    setRefreshing(false);
  };

  const filterAndSortVisits = () => {
    let filtered = [...visits];

    // Filter by status
    const now = new Date();
    switch (selectedFilter) {
      case 'past':
        filtered = filtered.filter(visit => new Date(visit.dateTime) < now);
        break;
      case 'upcoming':
        filtered = filtered.filter(visit => new Date(visit.dateTime) >= now);
        break;
      default:
        // all visits
        break;
    }

    // Sort visits
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.dateTime) - new Date(a.dateTime);
        case 'provider':
          return a.providerName.localeCompare(b.providerName);
        case 'type':
          return a.visitType.localeCompare(b.visitType);
        default:
          return 0;
      }
    });

    setFilteredVisits(filtered);
  };

  const handleVisitPress = (visit) => {
    navigation.navigate('VisitDetails', { visitId: visit.id });
  };

  const handleRescheduleVisit = (visit) => {
    navigation.navigate('AppointmentReschedule', { appointmentId: visit.id });
  };

  const handleCancelVisit = (visit) => {
    Alert.alert(
      'Cancel Visit',
      'Are you sure you want to cancel this visit?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => cancelVisit(visit.id)
        }
      ]
    );
  };

  const cancelVisit = async (visitId) => {
    try {
      await CoreLibrary.cancelAppointment(visitId);
      Alert.alert('Success', 'Visit cancelled successfully');
      loadVisitHistory(); // Refresh the list
    } catch (error) {
      ErrorManager.logError({
        component: 'VisitHistoryScreen',
        error: 'Failed to cancel visit',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to cancel visit. Please try again.');
    }
  };

  const renderFilterTabs = () => (
    <View style={styles.filterTabs}>
      {[
        { key: 'all', label: 'All Visits' },
        { key: 'upcoming', label: 'Upcoming' },
        { key: 'past', label: 'Past Visits' },
      ].map((tab) => (
        <TouchableOpacity
          key={tab.key}
          style={[
            styles.filterTab,
            selectedFilter === tab.key && styles.filterTabActive
          ]}
          onPress={() => setSelectedFilter(tab.key)}
        >
          <Text style={[
            styles.filterTabText,
            selectedFilter === tab.key && styles.filterTabTextActive
          ]}>
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderSortOptions = () => (
    <View style={styles.sortContainer}>
      <Text style={styles.sortLabel}>Sort by:</Text>
      <View style={styles.sortOptions}>
        {[
          { key: 'date', label: 'Date' },
          { key: 'provider', label: 'Provider' },
          { key: 'type', label: 'Type' },
        ].map((option) => (
          <TouchableOpacity
            key={option.key}
            style={[
              styles.sortOption,
              sortBy === option.key && styles.sortOptionActive
            ]}
            onPress={() => setSortBy(option.key)}
          >
            <Text style={[
              styles.sortOptionText,
              sortBy === option.key && styles.sortOptionTextActive
            ]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderVisitCard = ({ item: visit }) => {
    const visitDate = new Date(visit.dateTime);
    const isUpcoming = visitDate >= new Date();
    const isToday = visitDate.toDateString() === new Date().toDateString();

    return (
      <TouchableOpacity
        style={styles.visitCard}
        onPress={() => handleVisitPress(visit)}
      >
        <View style={styles.visitHeader}>
          <View style={styles.visitDateContainer}>
            <Text style={styles.visitDate}>
              {visitDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric'
              })}
            </Text>
            <Text style={styles.visitYear}>
              {visitDate.getFullYear()}
            </Text>
          </View>

          <View style={styles.visitInfo}>
            <Text style={styles.visitType}>{visit.visitType}</Text>
            <Text style={styles.providerName}>{visit.providerName}</Text>
            <Text style={styles.visitTime}>
              {visitDate.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
              })}
            </Text>
          </View>

          <View style={styles.visitStatus}>
            {isToday && (
              <View style={styles.todayBadge}>
                <Text style={styles.todayText}>Today</Text>
              </View>
            )}
            <View style={[
              styles.statusBadge,
              { backgroundColor: isUpcoming ? '#28A745' : '#6C757D' }
            ]}>
              <Text style={styles.statusText}>
                {isUpcoming ? 'Upcoming' : 'Completed'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.visitDetails}>
          <View style={styles.detailRow}>
            <MaterialIcons name="location-on" size={16} color="#666" />
            <Text style={styles.detailText}>{visit.location}</Text>
          </View>

          {visit.reason && (
            <View style={styles.detailRow}>
              <MaterialIcons name="description" size={16} color="#666" />
              <Text style={styles.detailText}>{visit.reason}</Text>
            </View>
          )}

          {visit.notes && (
            <View style={styles.detailRow}>
              <MaterialIcons name="note" size={16} color="#666" />
              <Text style={styles.detailText} numberOfLines={2}>
                {visit.notes}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.visitActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleVisitPress(visit)}
          >
            <Text style={styles.actionButtonText}>View Details</Text>
            <MaterialIcons name="arrow-forward" size={16} color="#007AFF" />
          </TouchableOpacity>

          {isUpcoming && (
            <View style={styles.upcomingActions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.secondaryAction]}
                onPress={() => handleRescheduleVisit(visit)}
              >
                <MaterialIcons name="edit-calendar" size={16} color="#007AFF" />
                <Text style={styles.secondaryActionText}>Reschedule</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.dangerAction]}
                onPress={() => handleCancelVisit(visit)}
              >
                <MaterialIcons name="cancel" size={16} color="#DC3545" />
                <Text style={styles.dangerActionText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <MaterialIcons name="event-note" size={64} color="#CCC" />
      <Text style={styles.emptyTitle}>No visits found</Text>
      <Text style={styles.emptyText}>
        {selectedFilter === 'upcoming'
          ? "You don't have any upcoming visits scheduled."
          : selectedFilter === 'past'
          ? "You don't have any past visits in your history."
          : "Your visit history will appear here once you have appointments."
        }
      </Text>
      {selectedFilter === 'all' && (
        <TouchableOpacity
          style={styles.bookAppointmentButton}
          onPress={() => navigation.navigate('ProviderSelection')}
        >
          <Text style={styles.bookAppointmentText}>Book Your First Appointment</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Visit History</Text>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => {/* Toggle filter modal */}}
        >
          <MaterialIcons name="filter-list" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {/* Filters and Sort */}
      {renderFilterTabs()}
      {renderSortOptions()}

      {/* Visit List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading visit history...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredVisits}
          renderItem={renderVisitCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.visitsList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  filterButton: {
    padding: 8,
  },
  filterTabs: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
    borderRadius: 8,
    marginHorizontal: 4,
  },
  filterTabActive: {
    backgroundColor: '#007AFF',
  },
  filterTabText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filterTabTextActive: {
    color: '#FFF',
  },
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFF',
  },
  sortLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 12,
  },
  sortOptions: {
    flexDirection: 'row',
  },
  sortOption: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#F8F9FA',
    marginRight: 8,
  },
  sortOptionActive: {
    backgroundColor: '#007AFF',
  },
  sortOptionText: {
    fontSize: 12,
    color: '#666',
  },
  sortOptionTextActive: {
    color: '#FFF',
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  visitsList: {
    padding: 20,
  },
  visitCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  visitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  visitDateContainer: {
    alignItems: 'center',
    marginRight: 16,
  },
  visitDate: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  visitYear: {
    fontSize: 12,
    color: '#666',
  },
  visitInfo: {
    flex: 1,
  },
  visitType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  providerName: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  visitTime: {
    fontSize: 14,
    color: '#007AFF',
    marginTop: 2,
    fontWeight: '500',
  },
  visitStatus: {
    alignItems: 'flex-end',
  },
  todayBadge: {
    backgroundColor: '#FFF3CD',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  todayText: {
    fontSize: 12,
    color: '#856404',
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: '#FFF',
    fontWeight: '500',
  },
  visitDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
  visitActions: {
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
    paddingTop: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#F8F9FA',
  },
  actionButtonText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
    marginRight: 4,
  },
  upcomingActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  secondaryAction: {
    flex: 1,
    marginRight: 8,
    backgroundColor: '#E3F2FD',
  },
  secondaryActionText: {
    fontSize: 12,
    color: '#007AFF',
  },
  dangerAction: {
    flex: 1,
    marginLeft: 8,
    backgroundColor: '#F8D7DA',
  },
  dangerActionText: {
    fontSize: 12,
    color: '#DC3545',
  },
  separator: {
    height: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  bookAppointmentButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#28A745',
    borderRadius: 8,
  },
  bookAppointmentText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default VisitHistoryScreen;