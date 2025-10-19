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
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

const ShiftManagement = ({ visible, onClose, practitionerId }) => {
  const [loading, setLoading] = useState(false);
  const [shifts, setShifts] = useState([]);
  const [showAddShift, setShowAddShift] = useState(false);
  const [showRecurringShift, setShowRecurringShift] = useState(false);
  const [selectedShift, setSelectedShift] = useState(null);
  const [practitioners, setPractitioners] = useState([]);
  
  // Form states
  const [shiftForm, setShiftForm] = useState({
    practitioner: practitionerId || '',
    date: new Date(),
    startTime: new Date(),
    endTime: new Date(),
    type: 'regular',
    status: 'scheduled',
    bookable: true,
    bufferBefore: 15,
    bufferAfter: 15,
    breaks: [],
  });

  const [recurringForm, setRecurringForm] = useState({
    practitioner: practitionerId || '',
    startDate: new Date(),
    endDate: new Date(),
    pattern: 'weekly',
    daysOfWeek: [],
    startTime: new Date(),
    endTime: new Date(),
    type: 'regular',
    bufferBefore: 15,
    bufferAfter: 15,
    breaks: [],
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerMode, setDatePickerMode] = useState('date');
  const [datePickerTarget, setDatePickerTarget] = useState(null);

  const shiftTypes = [
    { value: 'regular', label: 'Regular' },
    { value: 'on-call', label: 'On-call' },
    { value: 'overtime', label: 'Overtime' },
  ];

  const recurrencePatterns = [
    { value: 'weekly', label: 'Weekly' },
    { value: 'biweekly', label: 'Bi-weekly' },
    { value: 'monthly', label: 'Monthly' },
  ];

  const daysOfWeek = [
    { value: 0, label: 'Sunday' },
    { value: 1, label: 'Monday' },
    { value: 2, label: 'Tuesday' },
    { value: 3, label: 'Wednesday' },
    { value: 4, label: 'Thursday' },
    { value: 5, label: 'Friday' },
    { value: 6, label: 'Saturday' },
  ];

  useEffect(() => {
    if (visible) {
      loadShifts();
      loadPractitioners();
    }
  }, [visible, practitionerId]);

  const loadShifts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (practitionerId) params.append('practitioner', practitionerId);
      params.append('limit', '50');
      
      const response = await fetch(`/api/shifts?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      const result = await response.json();
      if (result.success) {
        setShifts(result.data);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load shifts');
    } finally {
      setLoading(false);
    }
  };

  const loadPractitioners = async () => {
    try {
      const response = await fetch('/api/staff', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      const result = await response.json();
      if (result.success) {
        const practitionerList = result.data.filter(staff => 
          staff.role === 'practitioner' || staff.role === 'doctor'
        );
        setPractitioners(practitionerList);
      }
    } catch (error) {
      console.error('Failed to load practitioners:', error);
    }
  };

  const handleCreateShift = async () => {
    if (!shiftForm.practitioner) {
      Alert.alert('Error', 'Please select a practitioner');
      return;
    }

    setLoading(true);
    try {
      const shiftData = {
        practitioner: shiftForm.practitioner,
        date: shiftForm.date.toISOString().split('T')[0],
        startTime: formatTimeForAPI(shiftForm.startTime),
        endTime: formatTimeForAPI(shiftForm.endTime),
        type: shiftForm.type,
        status: shiftForm.status,
        bookable: shiftForm.bookable,
        bufferBefore: shiftForm.bufferBefore,
        bufferAfter: shiftForm.bufferAfter,
        breaks: shiftForm.breaks,
      };

      const response = await fetch('/api/shifts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(shiftData),
      });

      const result = await response.json();
      if (result.success) {
        setShowAddShift(false);
        resetShiftForm();
        await loadShifts();
        Alert.alert('Success', 'Shift created successfully');
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create shift');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRecurringShift = async () => {
    if (!recurringForm.practitioner) {
      Alert.alert('Error', 'Please select a practitioner');
      return;
    }

    if (recurringForm.daysOfWeek.length === 0) {
      Alert.alert('Error', 'Please select at least one day of the week');
      return;
    }

    setLoading(true);
    try {
      const recurringData = {
        practitioner: recurringForm.practitioner,
        startDate: recurringForm.startDate.toISOString().split('T')[0],
        endDate: recurringForm.endDate.toISOString().split('T')[0],
        pattern: recurringForm.pattern,
        daysOfWeek: recurringForm.daysOfWeek,
        startTime: formatTimeForAPI(recurringForm.startTime),
        endTime: formatTimeForAPI(recurringForm.endTime),
        type: recurringForm.type,
        bufferBefore: recurringForm.bufferBefore,
        bufferAfter: recurringForm.bufferAfter,
        breaks: recurringForm.breaks,
      };

      const response = await fetch('/api/shifts/recurring', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(recurringData),
      });

      const result = await response.json();
      if (result.success) {
        setShowRecurringShift(false);
        resetRecurringForm();
        await loadShifts();
        Alert.alert('Success', `Created ${result.data.length} recurring shifts`);
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create recurring shifts');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteShift = async (shiftId) => {
    Alert.alert(
      'Delete Shift',
      'Are you sure you want to delete this shift?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`/api/shifts/${shiftId}`, {
                method: 'DELETE',
                headers: {
                  'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
              });

              const result = await response.json();
              if (result.success) {
                await loadShifts();
                Alert.alert('Success', 'Shift deleted');
              } else {
                Alert.alert('Error', result.message);
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to delete shift');
            }
          }
        }
      ]
    );
  };

  const formatTimeForAPI = (date) => {
    return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  const resetShiftForm = () => {
    setShiftForm({
      practitioner: practitionerId || '',
      date: new Date(),
      startTime: new Date(),
      endTime: new Date(),
      type: 'regular',
      status: 'scheduled',
      bookable: true,
      bufferBefore: 15,
      bufferAfter: 15,
      breaks: [],
    });
  };

  const resetRecurringForm = () => {
    setRecurringForm({
      practitioner: practitionerId || '',
      startDate: new Date(),
      endDate: new Date(),
      pattern: 'weekly',
      daysOfWeek: [],
      startTime: new Date(),
      endTime: new Date(),
      type: 'regular',
      bufferBefore: 15,
      bufferAfter: 15,
      breaks: [],
    });
  };

  const handleDateTimeChange = (event, selectedDate) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }

    if (selectedDate && datePickerTarget) {
      const [formType, field] = datePickerTarget.split('.');
      
      if (formType === 'shift') {
        setShiftForm(prev => ({ ...prev, [field]: selectedDate }));
      } else if (formType === 'recurring') {
        setRecurringForm(prev => ({ ...prev, [field]: selectedDate }));
      }
    }

    if (Platform.OS === 'ios') {
      // Keep picker open for iOS
    } else {
      setDatePickerTarget(null);
    }
  };

  const openDateTimePicker = (target, mode = 'date') => {
    setDatePickerTarget(target);
    setDatePickerMode(mode);
    setShowDatePicker(true);
  };

  const toggleDayOfWeek = (dayValue) => {
    setRecurringForm(prev => ({
      ...prev,
      daysOfWeek: prev.daysOfWeek.includes(dayValue)
        ? prev.daysOfWeek.filter(day => day !== dayValue)
        : [...prev.daysOfWeek, dayValue].sort()
    }));
  };

  const renderShift = (shift) => (
    <View key={shift._id} style={styles.shiftCard}>
      <View style={styles.shiftHeader}>
        <View style={styles.shiftInfo}>
          <Text style={styles.shiftPractitioner}>
            {shift.practitioner?.firstName} {shift.practitioner?.lastName}
          </Text>
          <Text style={styles.shiftDate}>
            {new Date(shift.date).toLocaleDateString()}
          </Text>
          <Text style={styles.shiftTime}>
            {shift.startTime} - {shift.endTime}
          </Text>
        </View>
        
        <View style={styles.shiftMeta}>
          <View style={[
            styles.statusBadge,
            { backgroundColor: shift.status === 'scheduled' ? '#4CAF50' : '#999' }
          ]}>
            <Text style={styles.statusText}>{shift.status}</Text>
          </View>
          
          <View style={styles.shiftActions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => setSelectedShift(shift)}
            >
              <Ionicons name="eye" size={16} color="#2196F3" />
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={() => handleDeleteShift(shift._id)}
            >
              <Ionicons name="trash" size={16} color="#F44336" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.shiftDetails}>
        <Text style={styles.shiftDetailText}>
          Type: {shift.type} • Bookable: {shift.bookable ? 'Yes' : 'No'}
        </Text>
        {shift.breaks && shift.breaks.length > 0 && (
          <Text style={styles.shiftDetailText}>
            Breaks: {shift.breaks.length}
          </Text>
        )}
      </View>
    </View>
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
            <Text style={styles.title}>Shift Management</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowAddShift(true)}
            >
              <Ionicons name="add" size={20} color="white" />
              <Text style={styles.addButtonText}>Add Shift</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.addButton, styles.recurringButton]}
              onPress={() => setShowRecurringShift(true)}
            >
              <Ionicons name="repeat" size={20} color="white" />
              <Text style={styles.addButtonText}>Recurring</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.shiftsList}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2196F3" />
                <Text style={styles.loadingText}>Loading shifts...</Text>
              </View>
            ) : shifts.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="calendar-outline" size={64} color="#CCC" />
                <Text style={styles.emptyStateText}>No shifts scheduled</Text>
              </View>
            ) : (
              shifts.map(renderShift)
            )}
          </ScrollView>
        </View>

        {/* Add Shift Modal */}
        <Modal
          visible={showAddShift}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowAddShift(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.formModal}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Add Shift</Text>
                <TouchableOpacity
                  onPress={() => setShowAddShift(false)}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.formContent}>
                {/* Practitioner Selection */}
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Practitioner</Text>
                  {/* Simplified - in real app would use picker */}
                  <TextInput
                    style={styles.formInput}
                    placeholder="Select practitioner"
                    value={
                      practitioners.find(p => p._id === shiftForm.practitioner)?.firstName + ' ' +
                      practitioners.find(p => p._id === shiftForm.practitioner)?.lastName || ''
                    }
                    editable={false}
                  />
                </View>

                {/* Date Selection */}
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Date</Text>
                  <TouchableOpacity
                    style={styles.dateButton}
                    onPress={() => openDateTimePicker('shift.date', 'date')}
                  >
                    <Text style={styles.dateButtonText}>
                      {shiftForm.date.toLocaleDateString()}
                    </Text>
                    <Ionicons name="calendar" size={20} color="#666" />
                  </TouchableOpacity>
                </View>

                {/* Time Selection */}
                <View style={styles.timeRow}>
                  <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                    <Text style={styles.formLabel}>Start Time</Text>
                    <TouchableOpacity
                      style={styles.dateButton}
                      onPress={() => openDateTimePicker('shift.startTime', 'time')}
                    >
                      <Text style={styles.dateButtonText}>
                        {formatTimeForAPI(shiftForm.startTime)}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
                    <Text style={styles.formLabel}>End Time</Text>
                    <TouchableOpacity
                      style={styles.dateButton}
                      onPress={() => openDateTimePicker('shift.endTime', 'time')}
                    >
                      <Text style={styles.dateButtonText}>
                        {formatTimeForAPI(shiftForm.endTime)}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.formActions}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => setShowAddShift(false)}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.submitButton}
                    onPress={handleCreateShift}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator size="small" color="white" />
                    ) : (
                      <Text style={styles.submitButtonText}>Create Shift</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Recurring Shift Modal */}
        <Modal
          visible={showRecurringShift}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowRecurringShift(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.formModal}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Recurring Shifts</Text>
                <TouchableOpacity
                  onPress={() => setShowRecurringShift(false)}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.formContent}>
                {/* Days of Week Selection */}
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Days of Week</Text>
                  <View style={styles.daysOfWeekContainer}>
                    {daysOfWeek.map((day) => (
                      <TouchableOpacity
                        key={day.value}
                        style={[
                          styles.dayButton,
                          recurringForm.daysOfWeek.includes(day.value) && styles.dayButtonSelected
                        ]}
                        onPress={() => toggleDayOfWeek(day.value)}
                      >
                        <Text style={[
                          styles.dayButtonText,
                          recurringForm.daysOfWeek.includes(day.value) && styles.dayButtonTextSelected
                        ]}>
                          {day.label.substring(0, 3)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.formActions}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => setShowRecurringShift(false)}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.submitButton}
                    onPress={handleCreateRecurringShift}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator size="small" color="white" />
                    ) : (
                      <Text style={styles.submitButtonText}>Create Shifts</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Date Time Picker */}
        {showDatePicker && (
          <DateTimePicker
            value={
              datePickerTarget?.includes('shift') 
                ? shiftForm[datePickerTarget.split('.')[1]] 
                : recurringForm[datePickerTarget?.split('.')[1]]
            }
            mode={datePickerMode}
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleDateTimeChange}
          />
        )}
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
  actionButtons: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2196F3',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  recurringButton: {
    backgroundColor: '#FF9800',
  },
  addButtonText: {
    color: 'white',
    fontWeight: '600',
    marginLeft: 6,
  },
  shiftsList: {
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
  shiftCard: {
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
  shiftHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  shiftInfo: {
    flex: 1,
  },
  shiftPractitioner: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  shiftDate: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  shiftTime: {
    fontSize: 14,
    color: '#2196F3',
    marginTop: 2,
    fontWeight: '600',
  },
  shiftMeta: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  shiftActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: '#F5F5F5',
  },
  deleteButton: {
    backgroundColor: '#FFEBEE',
  },
  shiftDetails: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 12,
  },
  shiftDetailText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  formModal: {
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
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  formContent: {
    flex: 1,
    padding: 20,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  formInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#F8F9FA',
  },
  dateButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: 'white',
  },
  dateButtonText: {
    fontSize: 16,
    color: '#333',
  },
  timeRow: {
    flexDirection: 'row',
  },
  daysOfWeekContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dayButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: 'white',
  },
  dayButtonSelected: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  dayButtonText: {
    fontSize: 14,
    color: '#666',
  },
  dayButtonTextSelected: {
    color: 'white',
  },
  formActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ShiftManagement;