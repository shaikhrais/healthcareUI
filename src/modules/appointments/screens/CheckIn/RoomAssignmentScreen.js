import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const RoomAssignmentScreen = ({ route, navigation }) => {
  const { checkInId, patientName } = route.params;

  const [rooms, setRooms] = useState([
    { id: 'room_1', name: 'Room 1', status: 'available', type: 'exam' },
    { id: 'room_2', name: 'Room 2', status: 'occupied', type: 'exam' },
    { id: 'room_3', name: 'Room 3', status: 'available', type: 'exam' },
    { id: 'room_4', name: 'Room 4', status: 'cleaning', type: 'exam' },
    { id: 'room_5', name: 'Room 5', status: 'available', type: 'exam' },
    { id: 'treatment_1', name: 'Treatment 1', status: 'available', type: 'treatment' },
    { id: 'treatment_2', name: 'Treatment 2', status: 'occupied', type: 'treatment' },
    { id: 'consultation_1', name: 'Consultation', status: 'available', type: 'consultation' },
  ]);

  const [selectedRoom, setSelectedRoom] = useState(null);

  const getRoomStatusColor = (status) => {
    switch (status) {
      case 'available':
        return '#4CAF50';
      case 'occupied':
        return '#F44336';
      case 'cleaning':
        return '#FF9800';
      case 'maintenance':
        return '#9E9E9E';
      default:
        return '#CCC';
    }
  };

  const getRoomTypeIcon = (type) => {
    switch (type) {
      case 'exam':
        return 'medical';
      case 'treatment':
        return 'fitness';
      case 'consultation':
        return 'chatbubbles';
      default:
        return 'bed';
    }
  };

  const handleAssignRoom = async () => {
    if (!selectedRoom) {
      Alert.alert('No Room Selected', 'Please select a room to assign the patient');
      return;
    }

    try {
      await axios.put(`/api/checkin/${checkInId}/room`, {
        room: selectedRoom.id,
        roomName: selectedRoom.name,
      });

      Alert.alert('Success', `Patient assigned to ${selectedRoom.name}`, [
        {
          text: 'OK',
          onPress: () => navigation.navigate('PatientCheckIn'),
        },
      ]);
    } catch (error) {
      console.error('Error assigning room:', error);
      Alert.alert('Error', 'Failed to assign room. Please try again.');
    }
  };

  const renderRoomCard = ({ item }) => {
    const isSelected = selectedRoom?.id === item.id;
    const isAvailable = item.status === 'available';

    return (
      <TouchableOpacity
        style={[
          styles.roomCard,
          isSelected && styles.roomCardSelected,
          !isAvailable && styles.roomCardDisabled,
        ]}
        onPress={() => isAvailable && setSelectedRoom(item)}
        disabled={!isAvailable}
      >
        <View style={styles.roomHeader}>
          <View style={styles.roomIconContainer}>
            <Ionicons name={getRoomTypeIcon(item.type)} size={28} color={isSelected ? '#FFF' : '#00C1CA'} />
          </View>
          <View style={styles.roomInfo}>
            <Text style={[styles.roomName, isSelected && styles.roomNameSelected]}>
              {item.name}
            </Text>
            <Text style={[styles.roomType, isSelected && styles.roomTypeSelected]}>
              {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
            </Text>
          </View>
        </View>

        <View style={styles.roomFooter}>
          <View style={[styles.statusBadge, { backgroundColor: getRoomStatusColor(item.status) }]}>
            <Text style={styles.statusText}>
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </Text>
          </View>
          {isSelected && (
            <Ionicons name="checkmark-circle" size={24} color="#FFF" />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const availableRooms = rooms.filter((r) => r.status === 'available');
  const occupiedRooms = rooms.filter((r) => r.status !== 'available');

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Assign Room</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Patient Info */}
      <View style={styles.patientCard}>
        <Ionicons name="person-circle" size={40} color="#00C1CA" />
        <View style={styles.patientInfo}>
          <Text style={styles.patientName}>{patientName}</Text>
          <Text style={styles.patientDetail}>Assign to exam/treatment room</Text>
        </View>
      </View>

      {/* Room Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{availableRooms.length}</Text>
          <Text style={styles.statLabel}>Available</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{occupiedRooms.length}</Text>
          <Text style={styles.statLabel}>Occupied</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{rooms.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
      </View>

      {/* Available Rooms Section */}
      {availableRooms.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Available Rooms</Text>
          <FlatList
            data={availableRooms}
            renderItem={renderRoomCard}
            keyExtractor={(item) => item.id}
            numColumns={2}
            contentContainerStyle={styles.roomGrid}
          />
        </>
      )}

      {/* Occupied Rooms Section */}
      {occupiedRooms.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Unavailable Rooms</Text>
          <FlatList
            data={occupiedRooms}
            renderItem={renderRoomCard}
            keyExtractor={(item) => item.id}
            numColumns={2}
            contentContainerStyle={styles.roomGrid}
          />
        </>
      )}

      {/* Assign Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.assignButton, !selectedRoom && styles.assignButtonDisabled]}
          onPress={handleAssignRoom}
          disabled={!selectedRoom}
        >
          <Text style={styles.assignButtonText}>
            {selectedRoom ? `Assign to ${selectedRoom.name}` : 'Select a Room'}
          </Text>
        </TouchableOpacity>
      </View>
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
  patientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 8,
  },
  patientInfo: {
    marginLeft: 12,
  },
  patientName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  patientDetail: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00C1CA',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 8,
    color: '#333',
  },
  roomGrid: {
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  roomCard: {
    flex: 1,
    backgroundColor: '#FFF',
    margin: 8,
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    minHeight: 120,
  },
  roomCardSelected: {
    backgroundColor: '#00C1CA',
    borderColor: '#00C1CA',
  },
  roomCardDisabled: {
    opacity: 0.6,
  },
  roomHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  roomIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E8F8F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  roomInfo: {
    marginLeft: 12,
    flex: 1,
  },
  roomName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  roomNameSelected: {
    color: '#FFF',
  },
  roomType: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  roomTypeSelected: {
    color: '#E8F8F9',
  },
  roomFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  footer: {
    padding: 16,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  assignButton: {
    backgroundColor: '#00C1CA',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  assignButtonDisabled: {
    backgroundColor: '#CCC',
  },
  assignButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default RoomAssignmentScreen;
