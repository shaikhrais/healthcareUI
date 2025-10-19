import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  ActivityIndicator,
  TextInput,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const WaitlistManager = ({ visible, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [waitlistEntries, setWaitlistEntries] = useState([]);
  const [filteredEntries, setFilteredEntries] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showMatchingSlots, setShowMatchingSlots] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [matchingSlots, setMatchingSlots] = useState([]);

  const statusOptions = [
    { value: 'all', label: 'All', color: '#666' },
    { value: 'active', label: 'Active', color: '#4CAF50' },
    { value: 'contacted', label: 'Contacted', color: '#FF9800' },
    { value: 'booked', label: 'Booked', color: '#2196F3' },
    { value: 'expired', label: 'Expired', color: '#999' },
    { value: 'cancelled', label: 'Cancelled', color: '#F44336' },
  ];

  const priorityColors = {
    low: '#4CAF50',
    medium: '#FF9800',
    high: '#F44336',
    urgent: '#9C27B0',
  };

  useEffect(() => {
    if (visible) {
      loadWaitlistEntries();
    }
  }, [visible]);

  useEffect(() => {
    filterEntries();
  }, [waitlistEntries, searchQuery, statusFilter]);

  const loadWaitlistEntries = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/waitlist?sort=createdAt&order=desc', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      const result = await response.json();
      if (result.success) {
        setWaitlistEntries(result.data);
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      console.error('Failed to load waitlist:', error);
      Alert.alert('Error', 'Failed to load waitlist entries');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadWaitlistEntries();
    setRefreshing(false);
  };

  const filterEntries = () => {
    let filtered = [...waitlistEntries];

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(entry => entry.status === statusFilter);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(entry => 
        entry.patient?.firstName?.toLowerCase().includes(query) ||
        entry.patient?.lastName?.toLowerCase().includes(query) ||
        entry.patient?.email?.toLowerCase().includes(query) ||
        entry.treatment?.name?.toLowerCase().includes(query) ||
        entry.preferredPractitioner?.firstName?.toLowerCase().includes(query) ||
        entry.preferredPractitioner?.lastName?.toLowerCase().includes(query)
      );
    }

    setFilteredEntries(filtered);
  };

  const updateEntryStatus = async (entryId, newStatus) => {
    try {
      const response = await fetch(`/api/waitlist/${entryId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const result = await response.json();
      if (result.success) {
        await loadWaitlistEntries();
        Alert.alert('Success', 'Status updated successfully');
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update status');
    }
  };

  const markAsNotified = async (entryId) => {
    try {
      const response = await fetch(`/api/waitlist/${entryId}/notify`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      const result = await response.json();
      if (result.success) {
        await loadWaitlistEntries();
        Alert.alert('Success', 'Marked as notified');
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to mark as notified');
    }
  };

  const loadMatchingSlots = async (entry) => {
    setSelectedEntry(entry);
    setShowMatchingSlots(true);
    setLoading(true);

    try {
      const response = await fetch(`/api/waitlist/${entry._id}/matching-slots`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      const result = await response.json();
      if (result.success) {
        setMatchingSlots(result.data);
      } else {
        Alert.alert('Error', result.message);
        setMatchingSlots([]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load matching slots');
      setMatchingSlots([]);
    } finally {
      setLoading(false);
    }
  };

  const bookSlot = async (slot) => {
    Alert.alert(
      'Book Appointment',
      `Book ${selectedEntry.patient.firstName} ${selectedEntry.patient.lastName} for ${slot.date} at ${slot.time}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Book',
          onPress: async () => {
            try {
              // Create appointment from waitlist
              const appointmentData = {
                patient: selectedEntry.patient._id,
                practitioner: slot.practitioner._id,
                treatment: selectedEntry.treatment._id,
                date: slot.date,
                startTime: slot.time,
                duration: selectedEntry.treatment.duration,
                status: 'confirmed',
                notes: `Booked from waitlist: ${selectedEntry.reason || ''}`,
                waitlistEntry: selectedEntry._id,
              };

              const response = await fetch('/api/appointments', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify(appointmentData),
              });

              const result = await response.json();
              if (result.success) {
                // Update waitlist entry status
                await updateEntryStatus(selectedEntry._id, 'booked');
                setShowMatchingSlots(false);
                Alert.alert('Success', 'Appointment booked successfully!');
              } else {
                Alert.alert('Error', result.message);
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to book appointment');
            }
          }
        }
      ]
    );
  };

  const getStatusColor = (status) => {
    return statusOptions.find(opt => opt.value === status)?.color || '#666';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDaysWaiting = (createdAt) => {
    const now = new Date();
    const created = new Date(createdAt);
    const diffTime = Math.abs(now - created);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const renderWaitlistEntry = (entry) => (
    <View key={entry._id} style={styles.entryCard}>
      <View style={styles.entryHeader}>
        <View style={styles.patientInfo}>
          <Text style={styles.patientName}>
            {entry.patient?.firstName} {entry.patient?.lastName}
          </Text>
          <Text style={styles.treatmentName}>
            {entry.treatment?.name}
          </Text>
          {entry.preferredPractitioner && (
            <Text style={styles.preferredPractitioner}>
              Prefers: {entry.preferredPractitioner.firstName} {entry.preferredPractitioner.lastName}
            </Text>
          )}
        </View>

        <View style={styles.entryMeta}>
          <View style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(entry.status) }
          ]}>
            <Text style={styles.statusText}>{entry.status.toUpperCase()}</Text>
          </View>

          {entry.priority && (
            <View style={[
              styles.priorityBadge,
              { backgroundColor: priorityColors[entry.priority] || '#999' }
            ]}>
              <Text style={styles.priorityText}>{entry.priority.toUpperCase()}</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.entryDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={14} color="#666" />
          <Text style={styles.detailText}>
            Added: {formatDate(entry.createdAt)} ({getDaysWaiting(entry.createdAt)} days ago)
          </Text>
        </View>

        {entry.preferredDays && entry.preferredDays.length > 0 && (
          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={14} color="#666" />
            <Text style={styles.detailText}>
              Days: {entry.preferredDays.map(day => 
                ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][day]
              ).join(', ')}
            </Text>
          </View>
        )}

        {entry.preferredTimeOfDay && entry.preferredTimeOfDay !== 'any' && (
          <View style={styles.detailRow}>
            <Ionicons name="sunny-outline" size={14} color="#666" />
            <Text style={styles.detailText}>
              Time: {entry.preferredTimeOfDay}
            </Text>
          </View>
        )}

        {entry.reason && (
          <View style={styles.detailRow}>
            <Ionicons name="chatbubble-outline" size={14} color="#666" />
            <Text style={styles.detailText}>
              Reason: {entry.reason}
            </Text>
          </View>
        )}

        {entry.notifiedAt && (
          <View style={styles.detailRow}>
            <Ionicons name="checkmark-circle-outline" size={14} color="#4CAF50" />
            <Text style={[styles.detailText, { color: '#4CAF50' }]}>
              Notified: {formatDate(entry.notifiedAt)}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.entryActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => loadMatchingSlots(entry)}
        >
          <Ionicons name="search" size={16} color="#2196F3" />
          <Text style={styles.actionButtonText}>Find Slots</Text>
        </TouchableOpacity>

        {entry.status === 'active' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.notifyButton]}
            onPress={() => markAsNotified(entry._id)}
          >
            <Ionicons name="notifications" size={16} color="#FF9800" />
            <Text style={styles.actionButtonText}>Notify</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.actionButton, styles.statusButton]}
          onPress={() => {
            // Show status update options
            Alert.alert(
              'Update Status',
              'Select new status:',
              [
                { text: 'Cancel', style: 'cancel' },
                ...statusOptions.slice(1).map(option => ({
                  text: option.label,
                  onPress: () => updateEntryStatus(entry._id, option.value),
                }))
              ]
            );
          }}
        >
          <Ionicons name="flag" size={16} color="#666" />
          <Text style={styles.actionButtonText}>Status</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderMatchingSlot = (slot, index) => (
    <TouchableOpacity
      key={index}
      style={styles.slotCard}
      onPress={() => bookSlot(slot)}
    >
      <View style={styles.slotInfo}>
        <Text style={styles.slotDate}>{formatDate(slot.date)}</Text>
        <Text style={styles.slotTime}>{slot.time}</Text>
        <Text style={styles.slotPractitioner}>
          {slot.practitioner.firstName} {slot.practitioner.lastName}
        </Text>
      </View>

      <View style={styles.slotAction}>
        <Ionicons name="chevron-forward" size={20} color="#2196F3" />
      </View>
    </TouchableOpacity>
  );

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Waitlist Management</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <View style={styles.controls}>
            {/* Search */}
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color="#666" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search patients, treatments, practitioners..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCapitalize="none"
              />
            </View>

            {/* Status Filter */}
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.filterContainer}
            >
              {statusOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.filterButton,
                    statusFilter === option.value && styles.filterButtonActive,
                    { borderColor: option.color }
                  ]}
                  onPress={() => setStatusFilter(option.value)}
                >
                  <Text style={[
                    styles.filterButtonText,
                    statusFilter === option.value && styles.filterButtonTextActive,
                    { color: option.color }
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <ScrollView 
            style={styles.entriesList}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
            }
          >
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2196F3" />
                <Text style={styles.loadingText}>Loading waitlist...</Text>
              </View>
            ) : filteredEntries.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="list-outline" size={64} color="#CCC" />
                <Text style={styles.emptyStateText}>
                  {searchQuery || statusFilter !== 'all' 
                    ? 'No entries match your filters' 
                    : 'No waitlist entries'
                  }
                </Text>
              </View>
            ) : (
              filteredEntries.map(renderWaitlistEntry)
            )}
          </ScrollView>
        </View>

        {/* Matching Slots Modal */}
        <Modal
          visible={showMatchingSlots}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowMatchingSlots(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.slotsModal}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  Available Slots for {selectedEntry?.patient?.firstName} {selectedEntry?.patient?.lastName}
                </Text>
                <TouchableOpacity
                  onPress={() => setShowMatchingSlots(false)}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.slotsContent}>
                {loading ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#2196F3" />
                    <Text style={styles.loadingText}>Finding matching slots...</Text>
                  </View>
                ) : matchingSlots.length === 0 ? (
                  <View style={styles.emptyState}>
                    <Ionicons name="calendar-outline" size={48} color="#CCC" />
                    <Text style={styles.emptyStateText}>
                      No matching slots found
                    </Text>
                    <Text style={styles.emptyStateSubtext}>
                      Try adjusting the patient's preferences or check again later
                    </Text>
                  </View>
                ) : (
                  <>
                    <Text style={styles.slotsHeader}>
                      Found {matchingSlots.length} matching slot{matchingSlots.length !== 1 ? 's' : ''}
                    </Text>
                    {matchingSlots.map(renderMatchingSlot)}
                  </>
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '95%',
    height: '90%',
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  controls: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: '#333',
  },
  filterContainer: {
    flexDirection: 'row',
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 8,
    backgroundColor: 'white',
  },
  filterButtonActive: {
    backgroundColor: '#F0F8FF',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  filterButtonTextActive: {
    fontWeight: '600',
  },
  entriesList: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  emptyStateSubtext: {
    marginTop: 8,
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  entryCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  treatmentName: {
    fontSize: 14,
    color: '#2196F3',
    marginTop: 2,
    fontWeight: '500',
  },
  preferredPractitioner: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  entryMeta: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 4,
  },
  statusText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  priorityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  priorityText: {
    color: 'white',
    fontSize: 9,
    fontWeight: '600',
  },
  entryDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 6,
    flex: 1,
  },
  entryActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#F5F5F5',
  },
  notifyButton: {
    backgroundColor: '#FFF3E0',
  },
  statusButton: {
    backgroundColor: '#F8F9FA',
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
    color: '#666',
  },

  // Slots Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  slotsModal: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 16,
  },
  slotsContent: {
    flex: 1,
    padding: 20,
  },
  slotsHeader: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  slotCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
  },
  slotInfo: {
    flex: 1,
  },
  slotDate: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  slotTime: {
    fontSize: 14,
    color: '#2196F3',
    marginTop: 2,
    fontWeight: '500',
  },
  slotPractitioner: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  slotAction: {
    marginLeft: 16,
  },
});

export default WaitlistManager;