import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert, Modal } from 'react-native';
import MasterLayout from '../layouts/MasterLayout';
import { AuthContext } from '../context/AuthContext';
import { getStaff, getTasks, createTask, updateTask, deleteTask } from '../services/api';

const JANE_CYAN = '#00C1CA';

export default function StaffPage() {
  const { user } = useContext(AuthContext);
  const [staff, setStaff] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Profile');
  const [showTasksSidebar, setShowTasksSidebar] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedStaff) {
      loadTasks();
    }
  }, [selectedStaff]);

  const loadData = async () => {
    try {
      setLoading(true);
      const staffData = await getStaff();
      setStaff(staffData);

      // Select current user by default
      if (user && staffData.length > 0) {
        const currentUserStaff = staffData.find(s => s.email === user.email) || staffData[0];
        setSelectedStaff(currentUserStaff);
      }
    } catch (error) {
      console.error('Error loading staff:', error);
      Alert.alert('Error', 'Failed to load staff');
    } finally {
      setLoading(false);
    }
  };

  const loadTasks = async () => {
    try {
      const tasksData = await getTasks({ assignedTo: selectedStaff?._id });
      setTasks(tasksData);
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  };

  const handleAddTask = async () => {
    if (!newTaskTitle.trim()) {
      Alert.alert('Error', 'Please enter a task title');
      return;
    }

    try {
      await createTask({
        title: newTaskTitle,
        assignedTo: selectedStaff._id,
        status: 'pending',
      });
      setNewTaskTitle('');
      loadTasks();
    } catch (error) {
      console.error('Error creating task:', error);
      Alert.alert('Error', 'Failed to create task');
    }
  };

  const handleToggleTask = async (task) => {
    try {
      const newStatus = task.status === 'completed' ? 'pending' : 'completed';
      await updateTask(task._id, { status: newStatus });
      loadTasks();
    } catch (error) {
      console.error('Error updating task:', error);
      Alert.alert('Error', 'Failed to update task');
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await deleteTask(taskId);
      loadTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
      Alert.alert('Error', 'Failed to delete task');
    }
  };

  const filteredStaff = staff.filter(s =>
    `${s.firstName} ${s.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const leftSidebar = (
    <View style={styles.sidebar}>
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Staff Search..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.resultsCount}>
        <Text style={styles.resultsText}>
          {filteredStaff.length} of {staff.length} staff members
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={JANE_CYAN} />
        </View>
      ) : (
        <ScrollView>
          {filteredStaff.map((staffMember) => (
            <TouchableOpacity
              key={staffMember._id}
              style={[
                styles.staffItem,
                selectedStaff?._id === staffMember._id && styles.staffItemActive
              ]}
              onPress={() => setSelectedStaff(staffMember)}
            >
              <View style={styles.staffAvatar}>
                <Text style={styles.avatarText}>
                  {staffMember.firstName[0]}{staffMember.lastName[0]}
                </Text>
              </View>
              <View style={styles.staffInfo}>
                <Text style={styles.staffName}>
                  {staffMember.firstName} {staffMember.lastName}
                </Text>
                <Text style={styles.staffRole}>{staffMember.role}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );

  const rightSidebar = showTasksSidebar ? (
    <View style={styles.tasksSidebar}>
      <View style={styles.tasksHeader}>
        <Text style={styles.tasksTitle}>Tasks</Text>
        <TouchableOpacity onPress={() => setShowTasksSidebar(false)}>
          <Text style={styles.closeButton}>✕</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tasksTabs}>
        <Text style={styles.tasksTabActive}>Assigned To Me</Text>
      </View>

      <View style={styles.addTaskContainer}>
        <TextInput
          style={styles.addTaskInput}
          placeholder="Add Task..."
          placeholderTextColor="#999"
          value={newTaskTitle}
          onChangeText={setNewTaskTitle}
          onSubmitEditing={handleAddTask}
        />
        <TouchableOpacity style={styles.addTaskButton} onPress={handleAddTask}>
          <Text style={styles.addTaskButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <ScrollView>
        {tasks.map((task) => (
          <View key={task._id} style={styles.taskItem}>
            <TouchableOpacity
              style={[
                styles.taskCheckbox,
                task.status === 'completed' && styles.taskCheckboxChecked
              ]}
              onPress={() => handleToggleTask(task)}
            >
              {task.status === 'completed' && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>
            <Text
              style={[
                styles.taskTitle,
                task.status === 'completed' && styles.taskTitleCompleted
              ]}
            >
              {task.title}
            </Text>
            <TouchableOpacity
              onPress={() => handleDeleteTask(task._id)}
              style={styles.deleteTaskButton}
            >
              <Text style={styles.deleteTaskText}>🗑</Text>
            </TouchableOpacity>
          </View>
        ))}
        {tasks.length === 0 && (
          <View style={styles.emptyTasks}>
            <Text style={styles.emptyTasksText}>No tasks assigned</Text>
          </View>
        )}
      </ScrollView>
    </View>
  ) : null;

  return (
    <MasterLayout
      currentPage="Staff"
      showLeftSidebar={true}
      leftSidebar={leftSidebar}
      showRightSidebar={showTasksSidebar}
      rightSidebar={rightSidebar}
    >
      {selectedStaff ? (
        <ScrollView style={styles.mainContent}>
          <View style={styles.staffHeader}>
            <View style={styles.headerAvatar}>
              <Text style={styles.headerAvatarText}>
                {selectedStaff.firstName[0]}{selectedStaff.lastName[0]}
              </Text>
            </View>
            <View style={styles.headerInfo}>
              <Text style={styles.staffHeaderName}>
                {selectedStaff.firstName} {selectedStaff.lastName}
              </Text>
              <Text style={styles.staffHeaderRole}>{selectedStaff.role}</Text>
            </View>
            <TouchableOpacity
              style={styles.tasksToggleButton}
              onPress={() => setShowTasksSidebar(!showTasksSidebar)}
            >
              <Text style={styles.tasksToggleText}>
                {showTasksSidebar ? 'Hide Tasks' : 'Show Tasks'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.tabs}>
            {['Profile', 'Edit / Settings', 'Treatments', 'Templates', 'Charts'].map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[styles.tab, tab === activeTab && styles.tabActive]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabText, tab === activeTab && styles.tabTextActive]}>
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {activeTab === 'Profile' && (
            <View style={styles.profileCard}>
              <Text style={styles.sectionTitle}>Staff Information</Text>
              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>Name</Text>
                <Text style={styles.profileValue}>
                  {selectedStaff.firstName} {selectedStaff.lastName}
                </Text>
              </View>
              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>Email</Text>
                <Text style={[styles.profileValue, styles.emailValue]}>
                  {selectedStaff.email}
                </Text>
              </View>
              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>Role</Text>
                <Text style={styles.profileValue}>{selectedStaff.role}</Text>
              </View>
              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>Status</Text>
                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedText}>Active</Text>
                </View>
              </View>
            </View>
          )}

          {activeTab === 'Edit / Settings' && (
            <View style={styles.tabContent}>
              <Text style={styles.emptyTabMessage}>Settings will appear here</Text>
            </View>
          )}

          {activeTab === 'Treatments' && (
            <View style={styles.tabContent}>
              <Text style={styles.emptyTabMessage}>Treatments will appear here</Text>
            </View>
          )}

          {activeTab === 'Templates' && (
            <View style={styles.tabContent}>
              <Text style={styles.emptyTabMessage}>Templates will appear here</Text>
            </View>
          )}

          {activeTab === 'Charts' && (
            <View style={styles.tabContent}>
              <Text style={styles.emptyTabMessage}>Charts will appear here</Text>
            </View>
          )}
        </ScrollView>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>👤</Text>
          <Text style={styles.emptyMessage}>Select a staff member to view details</Text>
        </View>
      )}
    </MasterLayout>
  );
}

const styles = StyleSheet.create({
  sidebar: { flex: 1, backgroundColor: 'white' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: '#333' },
  resultsCount: { padding: 8, backgroundColor: '#f5f5f5', borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  resultsText: { fontSize: 12, color: '#666', textAlign: 'center' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  staffItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  staffItemActive: { backgroundColor: '#e8f8f9', borderLeftWidth: 3, borderLeftColor: JANE_CYAN },
  staffAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: JANE_CYAN, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  avatarText: { color: 'white', fontSize: 14, fontWeight: 'bold' },
  staffInfo: { flex: 1 },
  staffName: { fontSize: 14, color: '#333', fontWeight: '500' },
  staffRole: { fontSize: 12, color: '#666', marginTop: 2 },

  mainContent: { flex: 1, backgroundColor: 'white' },
  staffHeader: { flexDirection: 'row', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#e0e0e0', gap: 16 },
  headerAvatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: JANE_CYAN, justifyContent: 'center', alignItems: 'center' },
  headerAvatarText: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  headerInfo: { flex: 1 },
  staffHeaderName: { fontSize: 28, fontWeight: '600', color: '#333' },
  staffHeaderRole: { fontSize: 16, color: '#666', marginTop: 4, textTransform: 'capitalize' },
  tasksToggleButton: { paddingHorizontal: 16, paddingVertical: 10, backgroundColor: JANE_CYAN, borderRadius: 4 },
  tasksToggleText: { color: 'white', fontSize: 13, fontWeight: '600' },

  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#e0e0e0', paddingHorizontal: 20 },
  tab: { paddingHorizontal: 16, paddingVertical: 12, marginRight: 8 },
  tabActive: { borderBottomWidth: 2, borderBottomColor: JANE_CYAN },
  tabText: { fontSize: 13, color: '#666' },
  tabTextActive: { color: JANE_CYAN, fontWeight: '500' },

  profileCard: { padding: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 16 },
  profileRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  profileLabel: { width: 120, fontSize: 14, color: '#666', fontWeight: '600' },
  profileValue: { flex: 1, fontSize: 14, color: '#333' },
  emailValue: { color: JANE_CYAN },
  verifiedBadge: { paddingHorizontal: 8, paddingVertical: 4, backgroundColor: '#28a745', borderRadius: 4 },
  verifiedText: { fontSize: 11, color: 'white', fontWeight: '600' },

  tabContent: { padding: 40 },
  emptyTabMessage: { textAlign: 'center', fontSize: 16, color: '#999', fontStyle: 'italic' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyMessage: { fontSize: 18, color: '#666' },

  tasksSidebar: { flex: 1, backgroundColor: 'white' },
  tasksHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  tasksTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
  closeButton: { fontSize: 20, color: '#666' },
  tasksTabs: { borderBottomWidth: 1, borderBottomColor: '#e0e0e0', padding: 12 },
  tasksTabActive: { fontSize: 13, color: JANE_CYAN, fontWeight: '500' },
  addTaskContainer: { flexDirection: 'row', padding: 12, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  addTaskInput: { flex: 1, fontSize: 14, color: '#333', paddingRight: 8 },
  addTaskButton: { width: 32, height: 32, backgroundColor: JANE_CYAN, borderRadius: 4, justifyContent: 'center', alignItems: 'center' },
  addTaskButtonText: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  taskItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  taskCheckbox: { width: 20, height: 20, borderRadius: 3, borderWidth: 2, borderColor: '#ccc', marginRight: 12, justifyContent: 'center', alignItems: 'center' },
  taskCheckboxChecked: { backgroundColor: JANE_CYAN, borderColor: JANE_CYAN },
  checkmark: { color: 'white', fontSize: 14, fontWeight: 'bold' },
  taskTitle: { flex: 1, fontSize: 14, color: '#333' },
  taskTitleCompleted: { textDecorationLine: 'line-through', color: '#999' },
  deleteTaskButton: { padding: 4 },
  deleteTaskText: { fontSize: 16 },
  emptyTasks: { padding: 40, alignItems: 'center' },
  emptyTasksText: { fontSize: 14, color: '#999', fontStyle: 'italic' },
});
