import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import JaneLayout from '../components/JaneLayout';

const JANE_CYAN = '#00C1CA';

export default function JaneStaffScreen() {
  const [activeTab, setActiveTab] = useState('Profile');
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Send Password Reset Email', completed: false },
    { id: 2, title: 'Send Welcome Email', completed: false },
  ]);
  const [newTask, setNewTask] = useState('');

  // Left Sidebar Content (Staff List)
  const renderLeftSidebar = () => {
    return (
      <View style={styles.sidebar}>
        {/* Staff Search */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Staff Search..."
            placeholderTextColor="#999"
          />
        </View>

        {/* All Staff Dropdown */}
        <TouchableOpacity style={styles.staffDropdown}>
          <Text style={styles.dropdownText}>All Staff</Text>
          <Text style={styles.dropdownArrow}>▼</Text>
        </TouchableOpacity>

        {/* Staff Member */}
        <TouchableOpacity style={[styles.staffMember, styles.staffMemberActive]}>
          <View style={styles.staffName}>
            <Text style={styles.staffNameText}>Mohammedrais</Text>
            <Text style={styles.staffNameBold}>Shaikh</Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  // Right Sidebar Content (Tasks Panel)
  const renderRightSidebar = () => {
    return (
      <View style={styles.tasksSidebar}>
        {/* Tasks Header */}
        <View style={styles.tasksHeader}>
          <Text style={styles.tasksTitle}>Tasks</Text>
          <TouchableOpacity>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Tasks Tabs */}
        <View style={styles.tasksTabs}>
          <TouchableOpacity style={[styles.tasksTab, styles.tasksTabActive]}>
            <Text style={[styles.tasksTabText, styles.tasksTabTextActive]}>
              Assigned To Me
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tasksTab}>
            <Text style={styles.tasksTabText}>Created By Me</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tasksTab}>
            <Text style={styles.tasksTabText}>Complete</Text>
          </TouchableOpacity>
        </View>

        {/* Add Task Input */}
        <View style={styles.addTaskContainer}>
          <Text style={styles.addTaskIcon}>○</Text>
          <TextInput
            style={styles.addTaskInput}
            placeholder="Add Task..."
            placeholderTextColor="#999"
            value={newTask}
            onChangeText={setNewTask}
            onSubmitEditing={() => {
              if (newTask.trim()) {
                setTasks([...tasks, { id: Date.now(), title: newTask, completed: false }]);
                setNewTask('');
              }
            }}
          />
        </View>

        {/* Tasks List */}
        <ScrollView style={styles.tasksList}>
          {tasks.map(task => (
            <View key={task.id} style={styles.taskItem}>
              <TouchableOpacity
                style={styles.taskCheckbox}
                onPress={() => {
                  setTasks(tasks.map(t =>
                    t.id === task.id ? { ...t, completed: !t.completed } : t
                  ));
                }}
              >
                <Text style={styles.taskCheckboxText}>
                  {task.completed ? '✓' : ''}
                </Text>
              </TouchableOpacity>
              <Text style={[styles.taskTitle, task.completed && styles.taskTitleCompleted]}>
                {task.title}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>
    );
  };

  const tabs = [
    'Profile',
    'Edit / Settings',
    'Treatments, Classes & Group Appointments',
    'Templates',
    'Charts',
    'Communications',
    'Tasks',
    'Phrases',
    'Billing',
    'Timesheets',
  ];

  return (
    <JaneLayout
      currentPage="Staff"
      showLeftSidebar={true}
      leftSidebarContent={renderLeftSidebar()}
    >
      <View style={styles.container}>
        {/* Main Content */}
        <View style={styles.mainContent}>
          {/* Staff Name Header */}
          <View style={styles.staffHeader}>
            <Text style={styles.staffHeaderName}>Mohammedrais Shaikh</Text>
          </View>

          {/* Tabs */}
          <ScrollView
            horizontal
            style={styles.tabsContainer}
            showsHorizontalScrollIndicator={false}
          >
            {tabs.map(tab => (
              <TouchableOpacity
                key={tab}
                style={[styles.tab, activeTab === tab && styles.tabActive]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Profile Content */}
          <ScrollView style={styles.profileContent}>
            <View style={styles.profileCard}>
              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>Name</Text>
                <Text style={styles.profileValue}>Mohammedrais Shaikh</Text>
              </View>

              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>Discipline</Text>
                <Text style={styles.profileValue}>Massage Therapy</Text>
              </View>

              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>Email</Text>
                <View style={styles.profileEmailContainer}>
                  <Text style={[styles.profileValue, styles.profileEmail]}>
                    itpro.mohammed@gmail.com
                  </Text>
                  <View style={styles.verifiedBadge}>
                    <Text style={styles.verifiedText}>Verified</Text>
                  </View>
                </View>
              </View>

              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>Username / Logins</Text>
                <View>
                  <View style={styles.googleBadge}>
                    <Text style={styles.googleText}>Google</Text>
                  </View>
                  <View style={styles.usernameBadge}>
                    <Text style={styles.usernameText}>
                      Username: itpro.mohammed@gmail.com
                    </Text>
                  </View>
                  <Text style={styles.lastLogin}>
                    Last Login: Monday, October 6, 2025 10:13 PM
                  </Text>
                </View>
              </View>

              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>Mobile</Text>
                <Text style={styles.profileValue}>📱 (289) 887-3200</Text>
              </View>

              <View style={styles.profileRow}>
                <Text style={styles.profileLabel}>Address</Text>
                <View>
                  <Text style={styles.profileValue}>Burlington ON</Text>
                  <Text style={styles.profileValue}>CA</Text>
                </View>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.actionButton}>
                <Text style={styles.actionButtonText}>View Schedule</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButton}>
                <Text style={styles.actionButtonText}>View Day Sheet</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButtonOutline}>
                <Text style={styles.actionButtonOutlineText}>Edit</Text>
              </TouchableOpacity>
            </View>

            {/* Calendars Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Calendars</Text>
            </View>
          </ScrollView>
        </View>

        {/* Right Tasks Sidebar */}
        {renderRightSidebar()}
      </View>
    </JaneLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    flex: 1,
    backgroundColor: 'white',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchIcon: {
    marginRight: 8,
    fontSize: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  staffDropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  dropdownText: {
    fontSize: 14,
    color: '#333',
  },
  dropdownArrow: {
    fontSize: 12,
    color: '#666',
  },
  staffMember: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  staffMemberActive: {
    backgroundColor: '#e8f8f9',
  },
  staffName: {
    flexDirection: 'row',
    gap: 4,
  },
  staffNameText: {
    fontSize: 14,
    color: '#333',
  },
  staffNameBold: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  mainContent: {
    flex: 1,
    backgroundColor: 'white',
  },
  staffHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  staffHeaderName: {
    fontSize: 28,
    fontWeight: '300',
    color: '#888',
  },
  tabsContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 12,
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
  profileContent: {
    flex: 1,
    padding: 20,
  },
  profileCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 20,
    gap: 20,
  },
  profileRow: {
    flexDirection: 'row',
    gap: 40,
  },
  profileLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
    width: 140,
  },
  profileValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  profileEmailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  profileEmail: {
    color: JANE_CYAN,
  },
  verifiedBadge: {
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  verifiedText: {
    fontSize: 11,
    color: '#666',
  },
  googleBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  googleText: {
    fontSize: 11,
    color: 'white',
    fontWeight: '600',
  },
  usernameBadge: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  usernameText: {
    fontSize: 11,
    color: '#666',
  },
  lastLogin: {
    fontSize: 12,
    color: '#999',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  actionButtonText: {
    fontSize: 13,
    color: '#333',
  },
  actionButtonOutline: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: 'white',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  actionButtonOutlineText: {
    fontSize: 13,
    color: '#333',
  },
  section: {
    marginTop: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  tasksSidebar: {
    width: 320,
    backgroundColor: 'white',
    borderLeftWidth: 1,
    borderLeftColor: '#e0e0e0',
  },
  tasksHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tasksTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    fontSize: 20,
    color: '#666',
  },
  tasksTabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingHorizontal: 16,
  },
  tasksTab: {
    paddingVertical: 12,
    marginRight: 16,
  },
  tasksTabActive: {
    borderBottomWidth: 2,
    borderBottomColor: JANE_CYAN,
  },
  tasksTabText: {
    fontSize: 12,
    color: '#666',
  },
  tasksTabTextActive: {
    color: JANE_CYAN,
    fontWeight: '500',
  },
  addTaskContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  addTaskIcon: {
    fontSize: 20,
    color: '#ccc',
    marginRight: 12,
  },
  addTaskInput: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  tasksList: {
    flex: 1,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  taskCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ddd',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  taskCheckboxText: {
    fontSize: 12,
    color: JANE_CYAN,
    fontWeight: 'bold',
  },
  taskTitle: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
});
