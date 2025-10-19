import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import JaneLayout from '../components/JaneLayout';
import api from '../services/api';

const JANE_CYAN = '#00C1CA';

export default function JaneTasksScreen() {
  const [tasks, setTasks] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('Assigned To Me');
  const [newTaskTitle, setNewTaskTitle] = useState('');

  useEffect(() => {
    fetchTasks();
  }, [selectedFilter]);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data || []);
    } catch (error) {
      console.log('Error fetching tasks:', error);
      // Mock data
      setTasks([
        { id: 1, title: 'Send Password Reset Email', completed: false, assignedTo: 'Me' },
        { id: 2, title: 'Send Welcome Email', completed: false, assignedTo: 'Me' },
        { id: 3, title: 'Follow up with patient John Smith', completed: false, assignedTo: 'Me' },
        { id: 4, title: 'Update billing information', completed: true, assignedTo: 'Me' },
      ]);
    }
  };

  const toggleTask = (taskId) => {
    setTasks(tasks.map(task =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    ));
  };

  const addTask = () => {
    if (newTaskTitle.trim()) {
      const newTask = {
        id: Date.now(),
        title: newTaskTitle,
        completed: false,
        assignedTo: 'Me'
      };
      setTasks([...tasks, newTask]);
      setNewTaskTitle('');
    }
  };

  const renderLeftSidebar = () => {
    return (
      <View style={styles.sidebar}>
        <View style={styles.sidebarHeader}>
          <Text style={styles.sidebarTitle}>Task Filters</Text>
        </View>

        <TouchableOpacity
          style={[styles.filterItem, selectedFilter === 'Assigned To Me' && styles.filterItemActive]}
          onPress={() => setSelectedFilter('Assigned To Me')}
        >
          <Text style={styles.filterText}>📋 Assigned To Me</Text>
          <View style={styles.filterBadge}>
            <Text style={styles.filterBadgeText}>{tasks.filter(t => !t.completed).length}</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterItem, selectedFilter === 'Created By Me' && styles.filterItemActive]}
          onPress={() => setSelectedFilter('Created By Me')}
        >
          <Text style={styles.filterText}>✏️ Created By Me</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterItem, selectedFilter === 'Complete' && styles.filterItemActive]}
          onPress={() => setSelectedFilter('Complete')}
        >
          <Text style={styles.filterText}>✅ Complete</Text>
          <View style={styles.filterBadge}>
            <Text style={styles.filterBadgeText}>{tasks.filter(t => t.completed).length}</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.sidebarDivider} />

        <TouchableOpacity style={styles.filterItem}>
          <Text style={styles.filterText}>📅 Overdue</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.filterItem}>
          <Text style={styles.filterText}>⏰ Due Today</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.filterItem}>
          <Text style={styles.filterText}>📆 Due This Week</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const filteredTasks = tasks.filter(task => {
    if (selectedFilter === 'Complete') return task.completed;
    if (selectedFilter === 'Assigned To Me') return !task.completed;
    return true;
  });

  return (
    <JaneLayout
      currentPage="Tasks"
      showLeftSidebar={true}
      leftSidebarContent={renderLeftSidebar()}
    >
      <View style={styles.mainContainer}>
        {/* Tasks Header */}
        <View style={styles.tasksHeader}>
          <Text style={styles.tasksTitle}>Tasks</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerButton}>
              <Text style={styles.headerButtonText}>⚙️ Settings</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.headerButton, styles.headerButtonPrimary]}>
              <Text style={styles.headerButtonPrimaryText}>+ New Task</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Filter Tabs */}
        <View style={styles.tabsContainer}>
          {['Assigned To Me', 'Created By Me', 'Complete'].map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, selectedFilter === tab && styles.tabActive]}
              onPress={() => setSelectedFilter(tab)}
            >
              <Text style={[styles.tabText, selectedFilter === tab && styles.tabTextActive]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Add Task Input */}
        <View style={styles.addTaskContainer}>
          <TextInput
            style={styles.addTaskInput}
            placeholder="Add Task..."
            placeholderTextColor="#999"
            value={newTaskTitle}
            onChangeText={setNewTaskTitle}
            onSubmitEditing={addTask}
          />
          <TouchableOpacity style={styles.addTaskButton} onPress={addTask}>
            <Text style={styles.addTaskButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Tasks List */}
        <ScrollView style={styles.tasksList}>
          {filteredTasks.length > 0 ? (
            filteredTasks.map(task => (
              <View key={task.id} style={styles.taskItem}>
                <TouchableOpacity
                  style={[styles.taskCheckbox, task.completed && styles.taskCheckboxChecked]}
                  onPress={() => toggleTask(task.id)}
                >
                  {task.completed && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>
                <View style={styles.taskContent}>
                  <Text style={[styles.taskTitle, task.completed && styles.taskTitleCompleted]}>
                    {task.title}
                  </Text>
                  <Text style={styles.taskMeta}>Assigned to {task.assignedTo}</Text>
                </View>
                <TouchableOpacity style={styles.taskMenu}>
                  <Text style={styles.taskMenuIcon}>⋮</Text>
                </TouchableOpacity>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>✓</Text>
              <Text style={styles.emptyMessage}>No tasks to display</Text>
              <Text style={styles.emptySubtext}>
                {selectedFilter === 'Complete'
                  ? 'No completed tasks yet'
                  : 'You\'re all caught up!'}
              </Text>
            </View>
          )}
        </ScrollView>
      </View>
    </JaneLayout>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    flex: 1,
    backgroundColor: 'white',
  },
  sidebarHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  sidebarTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
  },
  filterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  filterItemActive: {
    backgroundColor: '#e8f8f9',
    borderLeftWidth: 3,
    borderLeftColor: JANE_CYAN,
  },
  filterText: {
    fontSize: 14,
    color: '#333',
  },
  filterBadge: {
    backgroundColor: JANE_CYAN,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 24,
    alignItems: 'center',
  },
  filterBadgeText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
  },
  sidebarDivider: {
    height: 8,
    backgroundColor: '#f5f5f5',
  },
  mainContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  tasksHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tasksTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 10,
  },
  headerButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  headerButtonText: {
    fontSize: 13,
    color: '#333',
  },
  headerButtonPrimary: {
    backgroundColor: JANE_CYAN,
    borderColor: JANE_CYAN,
  },
  headerButtonPrimaryText: {
    fontSize: 13,
    color: 'white',
    fontWeight: '600',
  },
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingHorizontal: 20,
  },
  tab: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginRight: 8,
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: JANE_CYAN,
  },
  tabText: {
    fontSize: 13,
    color: '#666',
  },
  tabTextActive: {
    color: JANE_CYAN,
    fontWeight: '500',
  },
  addTaskContainer: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    gap: 10,
  },
  addTaskInput: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  addTaskButton: {
    width: 40,
    height: 40,
    backgroundColor: JANE_CYAN,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addTaskButtonText: {
    fontSize: 24,
    color: 'white',
    fontWeight: '300',
  },
  tasksList: {
    flex: 1,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  taskCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 3,
    borderWidth: 2,
    borderColor: '#ccc',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  taskCheckboxChecked: {
    backgroundColor: JANE_CYAN,
    borderColor: JANE_CYAN,
  },
  checkmark: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  taskMeta: {
    fontSize: 12,
    color: '#666',
  },
  taskMenu: {
    padding: 8,
  },
  taskMenuIcon: {
    fontSize: 18,
    color: '#666',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    paddingTop: 80,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyMessage: {
    fontSize: 18,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});
