/**
 * Family Member Management Screen
 *
 * Features:
 * - View all family members
 * - Add new family members
 * - Edit member information
 * - Manage permissions
 * - Share insurance and payment methods
 * - Send invitations
 * - View member appointments
 * - Consent management
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  Switch,
  RefreshControl,
} from 'react-native';
import axios from 'axios';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';

const API_URL = 'http://localhost:3001/api';

const FamilyMemberScreen = ({ navigation, route }) => {
  // State
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);

  // Modals
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [permissionsModalVisible, setPermissionsModalVisible] = useState(false);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [sharedResourcesModalVisible, setSharedResourcesModalVisible] = useState(false);

  // Add Member Form
  const [addForm, setAddForm] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: new Date(),
    gender: '',
    email: '',
    phone: '',
    relationship: '',
    relationshipDetails: '',
  });
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Edit Form
  const [editForm, setEditForm] = useState({});

  // Permissions Form
  const [permissionsForm, setPermissionsForm] = useState({
    canScheduleAppointments: false,
    canViewMedicalRecords: false,
    canMakePayments: false,
    canUpdateProfile: false,
    canReceiveNotifications: true,
    canAccessPortal: false,
  });

  // Shared Resources Form
  const [sharedResourcesForm, setSharedResourcesForm] = useState({
    shareInsurance: false,
    sharePaymentMethods: false,
    shareAddress: true,
  });

  useEffect(() => {
    loadFamilyMembers();
    loadStatistics();
  }, []);

  // ==================== DATA LOADING ====================

  const loadFamilyMembers = async () => {
    try {
      const token = 'your-auth-token'; // Get from auth context
      const response = await axios.get(`${API_URL}/family-members`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setFamilyMembers(response.data.data || []);
      setLoading(false);
    } catch (error) {
      console.error('Error loading family members:', error);
      Alert.alert('Error', 'Failed to load family members');
      setLoading(false);
    }
  };

  const loadStatistics = async () => {
    try {
      const token = 'your-auth-token';
      const response = await axios.get(`${API_URL}/family-members/statistics`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setStatistics(response.data.data);
    } catch (error) {
      console.error('Error loading statistics:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadFamilyMembers(), loadStatistics()]);
    setRefreshing(false);
  };

  // ==================== ACTIONS ====================

  const handleAddMember = async () => {
    try {
      if (!addForm.firstName || !addForm.lastName || !addForm.relationship) {
        Alert.alert('Validation Error', 'First name, last name, and relationship are required');
        return;
      }

      setLoading(true);

      const token = 'your-auth-token';
      const response = await axios.post(
        `${API_URL}/family-members`,
        {
          ...addForm,
          dateOfBirth: addForm.dateOfBirth.toISOString(),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert('Success', 'Family member added successfully');
      setAddModalVisible(false);
      resetAddForm();
      await loadFamilyMembers();
      await loadStatistics();
      setLoading(false);
    } catch (error) {
      console.error('Error adding family member:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to add family member');
      setLoading(false);
    }
  };

  const handleUpdateMember = async () => {
    try {
      if (!editForm.firstName || !editForm.lastName) {
        Alert.alert('Validation Error', 'First name and last name are required');
        return;
      }

      setLoading(true);

      const token = 'your-auth-token';
      await axios.put(
        `${API_URL}/family-members/${selectedMember._id}`,
        editForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert('Success', 'Family member updated successfully');
      setEditModalVisible(false);
      await loadFamilyMembers();
      setLoading(false);
    } catch (error) {
      console.error('Error updating family member:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to update family member');
      setLoading(false);
    }
  };

  const handleDeleteMember = (member) => {
    Alert.alert(
      'Remove Family Member',
      `Are you sure you want to remove ${member.firstName} ${member.lastName} from your family?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = 'your-auth-token';
              await axios.delete(`${API_URL}/family-members/${member._id}`, {
                headers: { Authorization: `Bearer ${token}` },
                data: { reason: 'Removed by primary account holder' },
              });

              Alert.alert('Success', 'Family member removed successfully');
              await loadFamilyMembers();
              await loadStatistics();
            } catch (error) {
              console.error('Error removing family member:', error);
              Alert.alert('Error', 'Failed to remove family member');
            }
          },
        },
      ]
    );
  };

  const handleUpdatePermissions = async () => {
    try {
      setLoading(true);

      const token = 'your-auth-token';
      await axios.put(
        `${API_URL}/family-members/${selectedMember._id}/permissions`,
        { permissions: permissionsForm },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert('Success', 'Permissions updated successfully');
      setPermissionsModalVisible(false);
      await loadFamilyMembers();
      setLoading(false);
    } catch (error) {
      console.error('Error updating permissions:', error);
      Alert.alert('Error', 'Failed to update permissions');
      setLoading(false);
    }
  };

  const handleUpdateSharedResources = async () => {
    try {
      setLoading(true);

      const token = 'your-auth-token';
      await axios.put(
        `${API_URL}/family-members/${selectedMember._id}/shared-resources`,
        { sharedResources: sharedResourcesForm },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert('Success', 'Shared resources updated successfully');
      setSharedResourcesModalVisible(false);
      await loadFamilyMembers();
      setLoading(false);
    } catch (error) {
      console.error('Error updating shared resources:', error);
      Alert.alert('Error', 'Failed to update shared resources');
      setLoading(false);
    }
  };

  const handleSendInvitation = async (member) => {
    try {
      if (!member.email) {
        Alert.alert('Error', 'Email address is required to send invitation');
        return;
      }

      const token = 'your-auth-token';
      await axios.post(
        `${API_URL}/family-members/${member._id}/send-invitation`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert('Success', `Invitation sent to ${member.email}`);
      await loadFamilyMembers();
    } catch (error) {
      console.error('Error sending invitation:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to send invitation');
    }
  };

  const handleCreateAccount = async (member) => {
    Alert.alert(
      'Create Account',
      `Create a patient account for ${member.firstName} ${member.lastName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Create',
          onPress: async () => {
            try {
              const token = 'your-auth-token';
              await axios.post(
                `${API_URL}/family-members/${member._id}/create-account`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
              );

              Alert.alert('Success', 'Patient account created successfully');
              await loadFamilyMembers();
            } catch (error) {
              console.error('Error creating account:', error);
              Alert.alert('Error', error.response?.data?.message || 'Failed to create account');
            }
          },
        },
      ]
    );
  };

  const viewMemberAppointments = async (member) => {
    if (!member.patientId) {
      Alert.alert('No Account', 'This family member does not have a patient account yet');
      return;
    }

    navigation.navigate('Appointments', { patientId: member.patientId._id });
  };

  // ==================== HELPER FUNCTIONS ====================

  const resetAddForm = () => {
    setAddForm({
      firstName: '',
      lastName: '',
      dateOfBirth: new Date(),
      gender: '',
      email: '',
      phone: '',
      relationship: '',
      relationshipDetails: '',
    });
  };

  const openEditModal = (member) => {
    setSelectedMember(member);
    setEditForm({
      firstName: member.firstName,
      lastName: member.lastName,
      gender: member.gender,
      email: member.email || '',
      phone: member.phone || '',
      relationship: member.relationship,
      notes: member.notes || '',
    });
    setEditModalVisible(true);
  };

  const openPermissionsModal = (member) => {
    setSelectedMember(member);
    setPermissionsForm(member.permissions);
    setPermissionsModalVisible(true);
  };

  const openSharedResourcesModal = (member) => {
    setSelectedMember(member);
    setSharedResourcesForm(member.sharedResources);
    setSharedResourcesModalVisible(true);
  };

  const openDetailsModal = (member) => {
    setSelectedMember(member);
    setDetailsModalVisible(true);
  };

  const getRelationshipIcon = (relationship) => {
    const icons = {
      spouse: 'account-heart',
      partner: 'account-heart',
      child: 'baby-face',
      parent: 'account-supervisor',
      grandparent: 'account-supervisor-circle',
      grandchild: 'baby-carriage',
      sibling: 'account-multiple',
      other_dependent: 'account-child',
      other: 'account',
    };
    return icons[relationship] || 'account';
  };

  const calculateAge = (dateOfBirth) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  // ==================== RENDER HELPERS ====================

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Icon name="arrow-left" size={24} color="#007AFF" />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Family Members</Text>
      <TouchableOpacity onPress={() => setAddModalVisible(true)}>
        <Icon name="plus" size={24} color="#007AFF" />
      </TouchableOpacity>
    </View>
  );

  const renderStatistics = () => {
    if (!statistics) return null;

    return (
      <View style={styles.statisticsContainer}>
        <View style={styles.statCard}>
          <Icon name="account-group" size={24} color="#007AFF" />
          <Text style={styles.statValue}>{statistics.totalMembers}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>

        <View style={styles.statCard}>
          <Icon name="account-check" size={24} color="#34C759" />
          <Text style={styles.statValue}>{statistics.activeMembers}</Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>

        <View style={styles.statCard}>
          <Icon name="baby-face" size={24} color="#FF9500" />
          <Text style={styles.statValue}>{statistics.minors}</Text>
          <Text style={styles.statLabel}>Minors</Text>
        </View>

        <View style={styles.statCard}>
          <Icon name="email" size={24} color="#5856D6" />
          <Text style={styles.statValue}>{statistics.pendingInvitations}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
      </View>
    );
  };

  const renderMemberCard = (member) => (
    <View key={member._id} style={styles.memberCard}>
      <TouchableOpacity
        style={styles.memberCardContent}
        onPress={() => openDetailsModal(member)}
      >
        <View style={styles.memberIcon}>
          <Icon
            name={getRelationshipIcon(member.relationship)}
            size={32}
            color="#007AFF"
          />
        </View>

        <View style={styles.memberInfo}>
          <Text style={styles.memberName}>
            {member.firstName} {member.lastName}
          </Text>
          <Text style={styles.memberDetails}>
            {member.relationship.replace(/_/g, ' ')} • Age {calculateAge(member.dateOfBirth)}
          </Text>
          {member.email && (
            <Text style={styles.memberContact}>{member.email}</Text>
          )}

          <View style={styles.memberBadges}>
            {member.isMinor && (
              <View style={[styles.badge, styles.badgeWarning]}>
                <Icon name="baby-face" size={12} color="#FF9500" />
                <Text style={styles.badgeText}>Minor</Text>
              </View>
            )}
            {member.accountLinking.hasOwnAccount && (
              <View style={[styles.badge, styles.badgeSuccess]}>
                <Icon name="check-circle" size={12} color="#34C759" />
                <Text style={styles.badgeText}>Has Account</Text>
              </View>
            )}
            {member.invitation.status === 'sent' && (
              <View style={[styles.badge, styles.badgeInfo]}>
                <Icon name="email-outline" size={12} color="#5856D6" />
                <Text style={styles.badgeText}>Invited</Text>
              </View>
            )}
          </View>
        </View>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => openDetailsModal(member)}
        >
          <Icon name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>
      </TouchableOpacity>

      <View style={styles.memberActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => openEditModal(member)}
        >
          <Icon name="pencil" size={18} color="#007AFF" />
          <Text style={styles.actionButtonText}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => openPermissionsModal(member)}
        >
          <Icon name="shield-account" size={18} color="#34C759" />
          <Text style={styles.actionButtonText}>Permissions</Text>
        </TouchableOpacity>

        {!member.accountLinking.hasOwnAccount && member.email && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleSendInvitation(member)}
          >
            <Icon name="email-send" size={18} color="#5856D6" />
            <Text style={styles.actionButtonText}>Invite</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => viewMemberAppointments(member)}
        >
          <Icon name="calendar" size={18} color="#FF9500" />
          <Text style={styles.actionButtonText}>Appts</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderAddModal = () => (
    <Modal
      visible={addModalVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setAddModalVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Family Member</Text>
            <TouchableOpacity onPress={() => setAddModalVisible(false)}>
              <Icon name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody}>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>First Name *</Text>
              <TextInput
                style={styles.input}
                value={addForm.firstName}
                onChangeText={(text) => setAddForm({ ...addForm, firstName: text })}
                placeholder="Enter first name"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Last Name *</Text>
              <TextInput
                style={styles.input}
                value={addForm.lastName}
                onChangeText={(text) => setAddForm({ ...addForm, lastName: text })}
                placeholder="Enter last name"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Date of Birth *</Text>
              <TouchableOpacity
                style={styles.input}
                onPress={() => setShowDatePicker(true)}
              >
                <Text>{addForm.dateOfBirth.toLocaleDateString()}</Text>
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker
                  value={addForm.dateOfBirth}
                  mode="date"
                  onChange={(event, date) => {
                    setShowDatePicker(false);
                    if (date) setAddForm({ ...addForm, dateOfBirth: date });
                  }}
                />
              )}
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Gender</Text>
              <Picker
                selectedValue={addForm.gender}
                style={styles.picker}
                onValueChange={(value) => setAddForm({ ...addForm, gender: value })}
              >
                <Picker.Item label="Select gender..." value="" />
                <Picker.Item label="Male" value="male" />
                <Picker.Item label="Female" value="female" />
                <Picker.Item label="Other" value="other" />
                <Picker.Item label="Prefer not to say" value="prefer_not_to_say" />
              </Picker>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Relationship *</Text>
              <Picker
                selectedValue={addForm.relationship}
                style={styles.picker}
                onValueChange={(value) => setAddForm({ ...addForm, relationship: value })}
              >
                <Picker.Item label="Select relationship..." value="" />
                <Picker.Item label="Spouse" value="spouse" />
                <Picker.Item label="Partner" value="partner" />
                <Picker.Item label="Child" value="child" />
                <Picker.Item label="Parent" value="parent" />
                <Picker.Item label="Grandparent" value="grandparent" />
                <Picker.Item label="Grandchild" value="grandchild" />
                <Picker.Item label="Sibling" value="sibling" />
                <Picker.Item label="Other Dependent" value="other_dependent" />
                <Picker.Item label="Other" value="other" />
              </Picker>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Email</Text>
              <TextInput
                style={styles.input}
                value={addForm.email}
                onChangeText={(text) => setAddForm({ ...addForm, email: text })}
                placeholder="Enter email"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Phone</Text>
              <TextInput
                style={styles.input}
                value={addForm.phone}
                onChangeText={(text) => setAddForm({ ...addForm, phone: text })}
                placeholder="Enter phone number"
                keyboardType="phone-pad"
              />
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.modalButtonSecondary}
              onPress={() => setAddModalVisible(false)}
            >
              <Text style={styles.modalButtonSecondaryText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalButtonPrimary}
              onPress={handleAddMember}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.modalButtonPrimaryText}>Add Member</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderPermissionsModal = () => (
    <Modal
      visible={permissionsModalVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setPermissionsModalVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Permissions</Text>
            <TouchableOpacity onPress={() => setPermissionsModalVisible(false)}>
              <Icon name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody}>
            <View style={styles.permissionItem}>
              <View style={styles.permissionInfo}>
                <Icon name="calendar-plus" size={24} color="#007AFF" />
                <View style={styles.permissionText}>
                  <Text style={styles.permissionLabel}>Schedule Appointments</Text>
                  <Text style={styles.permissionDescription}>
                    Can book and manage appointments
                  </Text>
                </View>
              </View>
              <Switch
                value={permissionsForm.canScheduleAppointments}
                onValueChange={(value) =>
                  setPermissionsForm({ ...permissionsForm, canScheduleAppointments: value })
                }
              />
            </View>

            <View style={styles.permissionItem}>
              <View style={styles.permissionInfo}>
                <Icon name="file-document" size={24} color="#34C759" />
                <View style={styles.permissionText}>
                  <Text style={styles.permissionLabel}>View Medical Records</Text>
                  <Text style={styles.permissionDescription}>
                    Can access medical history
                  </Text>
                </View>
              </View>
              <Switch
                value={permissionsForm.canViewMedicalRecords}
                onValueChange={(value) =>
                  setPermissionsForm({ ...permissionsForm, canViewMedicalRecords: value })
                }
              />
            </View>

            <View style={styles.permissionItem}>
              <View style={styles.permissionInfo}>
                <Icon name="credit-card" size={24} color="#FF9500" />
                <View style={styles.permissionText}>
                  <Text style={styles.permissionLabel}>Make Payments</Text>
                  <Text style={styles.permissionDescription}>
                    Can process payments
                  </Text>
                </View>
              </View>
              <Switch
                value={permissionsForm.canMakePayments}
                onValueChange={(value) =>
                  setPermissionsForm({ ...permissionsForm, canMakePayments: value })
                }
              />
            </View>

            <View style={styles.permissionItem}>
              <View style={styles.permissionInfo}>
                <Icon name="account-edit" size={24} color="#5856D6" />
                <View style={styles.permissionText}>
                  <Text style={styles.permissionLabel}>Update Profile</Text>
                  <Text style={styles.permissionDescription}>
                    Can edit profile information
                  </Text>
                </View>
              </View>
              <Switch
                value={permissionsForm.canUpdateProfile}
                onValueChange={(value) =>
                  setPermissionsForm({ ...permissionsForm, canUpdateProfile: value })
                }
              />
            </View>

            <View style={styles.permissionItem}>
              <View style={styles.permissionInfo}>
                <Icon name="bell" size={24} color="#FFB800" />
                <View style={styles.permissionText}>
                  <Text style={styles.permissionLabel}>Receive Notifications</Text>
                  <Text style={styles.permissionDescription}>
                    Gets appointment reminders
                  </Text>
                </View>
              </View>
              <Switch
                value={permissionsForm.canReceiveNotifications}
                onValueChange={(value) =>
                  setPermissionsForm({ ...permissionsForm, canReceiveNotifications: value })
                }
              />
            </View>

            <View style={styles.permissionItem}>
              <View style={styles.permissionInfo}>
                <Icon name="web" size={24} color="#FF3B30" />
                <View style={styles.permissionText}>
                  <Text style={styles.permissionLabel}>Access Portal</Text>
                  <Text style={styles.permissionDescription}>
                    Can log into patient portal
                  </Text>
                </View>
              </View>
              <Switch
                value={permissionsForm.canAccessPortal}
                onValueChange={(value) =>
                  setPermissionsForm({ ...permissionsForm, canAccessPortal: value })
                }
              />
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.modalButtonSecondary}
              onPress={() => setPermissionsModalVisible(false)}
            >
              <Text style={styles.modalButtonSecondaryText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalButtonPrimary}
              onPress={handleUpdatePermissions}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.modalButtonPrimaryText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  // ==================== MAIN RENDER ====================

  if (loading && familyMembers.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading family members...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderHeader()}

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {renderStatistics()}

        <View style={styles.membersContainer}>
          <Text style={styles.sectionTitle}>Family Members</Text>

          {familyMembers.length === 0 ? (
            <View style={styles.emptyState}>
              <Icon name="account-multiple-plus" size={64} color="#ccc" />
              <Text style={styles.emptyStateText}>No family members added yet</Text>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => setAddModalVisible(true)}
              >
                <Icon name="plus" size={20} color="#fff" />
                <Text style={styles.primaryButtonText}>Add Family Member</Text>
              </TouchableOpacity>
            </View>
          ) : (
            familyMembers.map(renderMemberCard)
          )}
        </View>
      </ScrollView>

      {renderAddModal()}
      {renderPermissionsModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  statisticsContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  membersContainer: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  memberCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  memberCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  memberIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E5F2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  memberDetails: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
    textTransform: 'capitalize',
  },
  memberContact: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  memberBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginTop: 4,
  },
  badgeSuccess: {
    backgroundColor: '#E5F9ED',
  },
  badgeWarning: {
    backgroundColor: '#FFF5E6',
  },
  badgeInfo: {
    backgroundColor: '#F0EFFF',
  },
  badgeText: {
    fontSize: 11,
    marginLeft: 4,
    fontWeight: '600',
  },
  menuButton: {
    padding: 8,
  },
  memberActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRightWidth: 1,
    borderRightColor: '#f0f0f0',
  },
  actionButtonText: {
    fontSize: 12,
    marginLeft: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
    marginBottom: 24,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: '#666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '90%',
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalBody: {
    padding: 16,
    maxHeight: 400,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
  },
  picker: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    height: 50,
  },
  permissionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  permissionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  permissionText: {
    marginLeft: 12,
    flex: 1,
  },
  permissionLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  permissionDescription: {
    fontSize: 12,
    color: '#666',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  modalButtonSecondary: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    marginRight: 8,
  },
  modalButtonSecondaryText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalButtonPrimary: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
  },
  modalButtonPrimaryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default FamilyMemberScreen;
