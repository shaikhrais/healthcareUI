import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import ResourceBookingCalendar from '../components/ResourceManagement/ResourceBookingCalendar';

const ResourceManagementScreen = ({ navigation }) => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all', 'rooms', 'equipment'
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    loadResources();
  }, [filter]);

  const loadResources = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/resources', {
        params: {
          type: filter !== 'all' ? filter : undefined,
          includeUtilization: true,
        },
      });
      setResources(response.data || []);
    } catch (error) {
      console.error('Error loading resources:', error);
      Alert.alert('Error', 'Failed to load resources');
    } finally {
      setLoading(false);
    }
  };

  const getResourceIcon = (type, category) => {
    const icons = {
      room: {
        exam: 'medical',
        treatment: 'fitness',
        consultation: 'chatbubbles',
        procedure: 'build',
        surgery: 'cut',
        emergency: 'warning',
      },
      equipment: {
        xray: 'scan',
        ultrasound: 'pulse',
        ecg: 'heart',
        mri: 'magnet',
        lab: 'flask',
        laser: 'flash',
        dental: 'happy',
        ventilator: 'car',
      },
    };
    
    return icons[type]?.[category] || (type === 'room' ? 'bed' : 'construct');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'available':
        return '#4CAF50';
      case 'occupied':
        return '#FF9800';
      case 'maintenance':
        return '#F44336';
      case 'out_of_order':
        return '#9E9E9E';
      default:
        return '#CCC';
    }
  };

  const getUtilizationColor = (rate) => {
    if (rate >= 90) return '#F44336';
    if (rate >= 70) return '#FF9800';
    if (rate >= 50) return '#4CAF50';
    return '#2196F3';
  };

  const filteredResources = resources.filter(resource =>
    resource.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    resource.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderResourceCard = ({ item }) => {
    const utilizationRate = item.dailyUtilization || 0;
    const todayBookings = item.todayBookings || 0;
    
    return (
      <TouchableOpacity
        style={styles.resourceCard}
        onPress={() => {
          setSelectedResource(item);
          setShowBookingModal(true);
        }}
      >
        <View style={styles.cardHeader}>
          <View style={styles.iconContainer}>
            <Ionicons
              name={getResourceIcon(item.type, item.category)}
              size={32}
              color="#00C1CA"
            />
          </View>
          
          <View style={styles.cardInfo}>
            <Text style={styles.resourceName}>{item.name}</Text>
            <Text style={styles.resourceCategory}>
              {item.type} • {item.category}
            </Text>
            {item.location && (
              <Text style={styles.location}>📍 {item.location}</Text>
            )}
          </View>

          <View style={styles.cardStatus}>
            <View style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(item.status) }
            ]}>
              <Text style={styles.statusText}>
                {item.status.replace('_', ' ').toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{todayBookings}</Text>
            <Text style={styles.statLabel}>Today's Bookings</Text>
          </View>
          
          <View style={styles.statDivider} />
          
          <View style={styles.statItem}>
            <Text style={[
              styles.statValue,
              { color: getUtilizationColor(utilizationRate) }
            ]}>
              {utilizationRate}%
            </Text>
            <Text style={styles.statLabel}>Utilization</Text>
          </View>

          {item.nextMaintenance && (
            <>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Ionicons name="construct" size={16} color="#FF9800" />
                <Text style={styles.maintenanceText}>
                  {new Date(item.nextMaintenance).toLocaleDateString()}
                </Text>
              </View>
            </>
          )}
        </View>

        {/* Capabilities tags */}
        {item.capabilities && item.capabilities.length > 0 && (
          <View style={styles.capabilitiesContainer}>
            {item.capabilities.slice(0, 3).map((capability, index) => (
              <View key={index} style={styles.capabilityTag}>
                <Text style={styles.capabilityText}>{capability}</Text>
              </View>
            ))}
            {item.capabilities.length > 3 && (
              <Text style={styles.moreCapabilities}>
                +{item.capabilities.length - 3} more
              </Text>
            )}
          </View>
        )}

        {/* Quick actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={(e) => {
              e.stopPropagation();
              // Navigate to booking calendar
              setSelectedResource(item);
              setShowBookingModal(true);
            }}
          >
            <Ionicons name="calendar" size={16} color="#00C1CA" />
            <Text style={styles.actionText}>Book</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={(e) => {
              e.stopPropagation();
              navigation.navigate('ResourceDetails', { resourceId: item._id });
            }}
          >
            <Ionicons name="information-circle" size={16} color="#666" />
            <Text style={styles.actionText}>Details</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={(e) => {
              e.stopPropagation();
              // Handle maintenance scheduling
              Alert.alert(
                'Schedule Maintenance',
                `Schedule maintenance for ${item.name}?`,
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Schedule', onPress: () => scheduleMaintenance(item._id) },
                ]
              );
            }}
          >
            <Ionicons name="construct" size={16} color="#FF9800" />
            <Text style={styles.actionText}>Maintenance</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const scheduleMaintenance = async (resourceId) => {
    try {
      await axios.post(`/api/resources/${resourceId}/maintenance`, {
        scheduledDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Next week
        type: 'routine',
        notes: 'Scheduled via mobile app',
      });
      
      Alert.alert('Success', 'Maintenance scheduled successfully');
      loadResources(); // Refresh data
    } catch (error) {
      console.error('Error scheduling maintenance:', error);
      Alert.alert('Error', 'Failed to schedule maintenance');
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>Resource Management</Text>
      
      {/* Search bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search resources..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Filter tabs */}
      <View style={styles.filterTabs}>
        {[
          { key: 'all', label: 'All', icon: 'apps' },
          { key: 'rooms', label: 'Rooms', icon: 'bed' },
          { key: 'equipment', label: 'Equipment', icon: 'construct' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.filterTab,
              filter === tab.key && styles.filterTabActive,
            ]}
            onPress={() => setFilter(tab.key)}
          >
            <Ionicons
              name={tab.icon}
              size={20}
              color={filter === tab.key ? '#FFF' : '#666'}
            />
            <Text style={[
              styles.filterTabText,
              filter === tab.key && styles.filterTabTextActive,
            ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Summary stats */}
      <View style={styles.summaryStats}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>
            {filteredResources.filter(r => r.status === 'available').length}
          </Text>
          <Text style={styles.summaryLabel}>Available</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>
            {filteredResources.filter(r => r.status === 'occupied').length}
          </Text>
          <Text style={styles.summaryLabel}>In Use</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>
            {filteredResources.filter(r => r.status === 'maintenance').length}
          </Text>
          <Text style={styles.summaryLabel}>Maintenance</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>
            {Math.round(
              filteredResources.reduce((acc, r) => acc + (r.dailyUtilization || 0), 0) /
              Math.max(filteredResources.length, 1)
            )}%
          </Text>
          <Text style={styles.summaryLabel}>Avg. Utilization</Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredResources}
        renderItem={renderResourceCard}
        keyExtractor={(item) => item._id}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.listContent}
        refreshing={loading}
        onRefresh={loadResources}
        showsVerticalScrollIndicator={false}
      />

      {/* Add Resource FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowAddModal(true)}
      >
        <Ionicons name="add" size={24} color="#FFF" />
      </TouchableOpacity>

      {/* Resource Booking Calendar Modal */}
      <ResourceBookingCalendar
        visible={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        selectedDate={selectedDate}
        resourceType={selectedResource?.type}
      />

      {/* Add Resource Modal - Placeholder */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="formSheet"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add New Resource</Text>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>
          <View style={styles.modalContent}>
            <Text style={styles.comingSoonText}>
              Add Resource Feature Coming Soon
            </Text>
            <Text style={styles.comingSoonDesc}>
              This feature will allow you to add new rooms and equipment to your resource inventory.
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  listContent: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
  },
  filterTabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FFF',
    borderRadius: 20,
    gap: 6,
  },
  filterTabActive: {
    backgroundColor: '#00C1CA',
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  filterTabTextActive: {
    color: '#FFF',
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00C1CA',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  resourceCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0F9FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardInfo: {
    flex: 1,
  },
  resourceName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  resourceCategory: {
    fontSize: 14,
    color: '#666',
    textTransform: 'capitalize',
  },
  location: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  cardStatus: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFF',
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    marginBottom: 12,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 8,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  maintenanceText: {
    fontSize: 11,
    color: '#FF9800',
    marginTop: 2,
  },
  capabilitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  capabilityTag: {
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  capabilityText: {
    fontSize: 11,
    color: '#00C1CA',
    fontWeight: '500',
  },
  moreCapabilities: {
    fontSize: 11,
    color: '#666',
    fontStyle: 'italic',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F8F8F8',
    borderRadius: 16,
    gap: 4,
  },
  actionText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#00C1CA',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  modalContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  comingSoonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  comingSoonDesc: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default ResourceManagementScreen;