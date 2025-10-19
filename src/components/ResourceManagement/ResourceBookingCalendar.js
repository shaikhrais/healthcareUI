import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const ResourceBookingCalendar = ({ 
  visible, 
  onClose, 
  selectedDate, 
  appointmentId,
  resourceType = 'all' // 'room', 'equipment', 'all'
}) => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);
  const [bookings, setBookings] = useState({});

  const loadResources = useCallback(async () => {
    if (!visible) return;
    
    setLoading(true);
    try {
      const response = await axios.get('/api/resources', {
        params: {
          type: resourceType !== 'all' ? resourceType : undefined,
          date: selectedDate,
          includeAvailability: true,
        },
      });
      
      setResources(response.data.resources || []);
      setBookings(response.data.bookings || {});
    } catch (error) {
      console.error('Error loading resources:', error);
      Alert.alert('Error', 'Failed to load resources');
    } finally {
      setLoading(false);
    }
  }, [visible, resourceType, selectedDate]);

  useEffect(() => {
    loadResources();
  }, [loadResources]);

  const getResourceIcon = (type, category) => {
    const icons = {
      room: {
        exam: 'medical',
        treatment: 'fitness',
        consultation: 'chatbubbles',
        procedure: 'build',
        emergency: 'warning',
      },
      equipment: {
        xray: 'scan',
        ultrasound: 'pulse',
        ecg: 'heart',
        lab: 'flask',
        laser: 'flash',
        dental: 'happy',
      },
    };
    
    return icons[type]?.[category] || 'cube';
  };

  const getAvailabilityColor = (resourceId, timeSlot) => {
    const resourceBookings = bookings[resourceId] || [];
    const isBooked = resourceBookings.some(booking => {
      const start = new Date(booking.startTime);
      const end = new Date(booking.endTime);
      const slot = new Date(timeSlot);
      return slot >= start && slot < end;
    });

    return isBooked ? '#F44336' : '#4CAF50';
  };

  const handleResourceSelect = async (resource) => {
    if (!appointmentId) {
      setSelectedResource(resource);
      return;
    }

    try {
      await axios.post(`/api/appointments/${appointmentId}/resources`, {
        resourceId: resource._id,
        startTime: selectedDate,
        duration: 60, // Default 1 hour, should be from appointment
      });

      Alert.alert(
        'Success',
        `${resource.name} has been booked for this appointment`,
        [{ text: 'OK', onPress: onClose }]
      );
    } catch (error) {
      console.error('Error booking resource:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to book resource');
    }
  };

  const renderTimeSlots = (resource) => {
    const slots = [];
    const startHour = 8; // 8 AM
    const endHour = 18; // 6 PM
    
    for (let hour = startHour; hour < endHour; hour++) {
      const timeSlot = new Date(selectedDate);
      timeSlot.setHours(hour, 0, 0, 0);
      
      slots.push(
        <View
          key={hour}
          style={[
            styles.timeSlot,
            { backgroundColor: getAvailabilityColor(resource._id, timeSlot) }
          ]}
        >
          <Text style={styles.timeSlotText}>
            {hour}:00
          </Text>
        </View>
      );
    }
    
    return slots;
  };

  const renderResourceCard = ({ item }) => {
    const utilizationRate = item.utilizationRate || 0;
    const isAvailable = item.isAvailable !== false;
    
    return (
      <TouchableOpacity
        style={[
          styles.resourceCard,
          !isAvailable && styles.resourceCardDisabled,
          selectedResource?._id === item._id && styles.resourceCardSelected,
        ]}
        onPress={() => isAvailable && handleResourceSelect(item)}
        disabled={!isAvailable}
      >
        <View style={styles.resourceHeader}>
          <View style={styles.resourceIconContainer}>
            <Ionicons
              name={getResourceIcon(item.type, item.category)}
              size={32}
              color={isAvailable ? '#00C1CA' : '#999'}
            />
          </View>
          
          <View style={styles.resourceInfo}>
            <Text style={[
              styles.resourceName,
              !isAvailable && styles.resourceNameDisabled,
            ]}>
              {item.name}
            </Text>
            <Text style={[
              styles.resourceType,
              !isAvailable && styles.resourceTypeDisabled,
            ]}>
              {item.type} • {item.category}
            </Text>
            {item.location && (
              <Text style={styles.resourceLocation}>
                📍 {item.location}
              </Text>
            )}
          </View>

          <View style={styles.resourceStatus}>
            <Text style={[
              styles.statusBadge,
              isAvailable ? styles.statusAvailable : styles.statusUnavailable,
            ]}>
              {isAvailable ? 'Available' : item.unavailableReason || 'Unavailable'}
            </Text>
            
            {utilizationRate > 0 && (
              <Text style={styles.utilizationText}>
                {utilizationRate}% utilized
              </Text>
            )}
          </View>
        </View>

        {/* Time slots visualization */}
        <View style={styles.timeSlotsContainer}>
          <Text style={styles.timeSlotsTitle}>Today's Schedule</Text>
          <View style={styles.timeSlots}>
            {renderTimeSlots(item)}
          </View>
        </View>

        {/* Resource capabilities */}
        {item.capabilities && item.capabilities.length > 0 && (
          <View style={styles.capabilitiesContainer}>
            <Text style={styles.capabilitiesTitle}>Capabilities:</Text>
            <View style={styles.capabilitiesList}>
              {item.capabilities.map((capability, index) => (
                <Text key={index} style={styles.capabilityTag}>
                  {capability}
                </Text>
              ))}
            </View>
          </View>
        )}

        {/* Maintenance info */}
        {item.nextMaintenance && (
          <View style={styles.maintenanceContainer}>
            <Ionicons name="construct" size={16} color="#FF9800" />
            <Text style={styles.maintenanceText}>
              Next maintenance: {new Date(item.nextMaintenance).toLocaleDateString()}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>Resource Booking</Text>
      <Text style={styles.headerSubtitle}>
        {new Date(selectedDate).toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}
      </Text>
      
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, resourceType === 'all' && styles.filterButtonActive]}
          onPress={() => setResourceType('all')}
        >
          <Text style={styles.filterButtonText}>All</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, resourceType === 'room' && styles.filterButtonActive]}
          onPress={() => setResourceType('room')}
        >
          <Text style={styles.filterButtonText}>Rooms</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, resourceType === 'equipment' && styles.filterButtonActive]}
          onPress={() => setResourceType('equipment')}
        >
          <Text style={styles.filterButtonText}>Equipment</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#333" />
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00C1CA" />
            <Text style={styles.loadingText}>Loading resources...</Text>
          </View>
        ) : (
          <FlatList
            data={resources}
            renderItem={renderResourceCard}
            keyExtractor={(item) => item._id}
            ListHeaderComponent={renderHeader}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          />
        )}

        {selectedResource && !appointmentId && (
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={() => {
                // Handle manual resource selection
                Alert.alert(
                  'Resource Selected',
                  `${selectedResource.name} selected for booking`,
                  [{ text: 'OK', onPress: onClose }]
                );
              }}
            >
              <Text style={styles.confirmButtonText}>
                Select {selectedResource.name}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  closeButton: {
    padding: 8,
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
  listContainer: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  filterButtonActive: {
    backgroundColor: '#00C1CA',
    borderColor: '#00C1CA',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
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
  resourceCardDisabled: {
    opacity: 0.6,
  },
  resourceCardSelected: {
    borderWidth: 2,
    borderColor: '#00C1CA',
  },
  resourceHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  resourceIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0F9FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  resourceInfo: {
    flex: 1,
  },
  resourceName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  resourceNameDisabled: {
    color: '#999',
  },
  resourceType: {
    fontSize: 14,
    color: '#666',
    textTransform: 'capitalize',
  },
  resourceTypeDisabled: {
    color: '#999',
  },
  resourceLocation: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  resourceStatus: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    textAlign: 'center',
  },
  statusAvailable: {
    backgroundColor: '#E8F5E8',
    color: '#4CAF50',
  },
  statusUnavailable: {
    backgroundColor: '#FFE8E8',
    color: '#F44336',
  },
  utilizationText: {
    fontSize: 10,
    color: '#666',
    marginTop: 4,
  },
  timeSlotsContainer: {
    marginBottom: 12,
  },
  timeSlotsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  timeSlots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  timeSlot: {
    width: 45,
    height: 20,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeSlotText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#FFF',
  },
  capabilitiesContainer: {
    marginBottom: 12,
  },
  capabilitiesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  capabilitiesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  capabilityTag: {
    fontSize: 11,
    color: '#00C1CA',
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  maintenanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  maintenanceText: {
    fontSize: 12,
    color: '#FF9800',
  },
  footer: {
    padding: 16,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  confirmButton: {
    backgroundColor: '#00C1CA',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
});

export default ResourceBookingCalendar;