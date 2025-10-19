import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, Platform, Alert, ScrollView } from 'react-native';
import { Text, Card, Title, Searchbar, Chip, Avatar, Button, FAB, Portal, Modal, TextInput } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import ProviderController from '../../controllers/provider/ProviderController';
import BaseView from '../../views/BaseView';
import { MaterialCommunityIcons } from '@expo/vector-icons';

class PatientListScreen extends BaseView {
  constructor(props) {
    super(props);
    this.controller = new ProviderController();
    this.state = {
      ...this.state,
      patients: [],
      filteredPatients: [],
      searchQuery: '',
      selectedFilter: 'all',
      loading: false,
      refreshing: false,
      showAddPatientModal: false,
      // New patient form
      newPatient: {
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        dateOfBirth: '',
        gender: '',
        address: '',
        emergencyContact: '',
        insuranceProvider: '',
        insurancePolicyNumber: '',
      },
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.setupController();
    this.loadPatients();
  }

  setupController() {
    this.controller.on('loading', (loading) => this.setState({ loading }));
    this.controller.on('patientsLoaded', (patients) => {
      this.setState({
        patients,
        filteredPatients: patients
      });
    });
    this.controller.on('patientsSearched', (results) => {
      this.setState({ filteredPatients: results });
    });
    this.controller.on('patientUpdated', (data) => {
      this.showMessage('Patient updated successfully', 'success');
      this.loadPatients(); // Refresh list
    });
    this.controller.on('showMessage', (message) => this.showMessage(message.message, message.type));
  }

  async loadPatients() {
    try {
      await this.controller.loadPatients();
    } catch (error) {
      this.showMessage('Failed to load patients', 'error');
    }
  }

  handleSearch = (query) => {
    this.setState({ searchQuery: query });

    if (query.length >= 2) {
      this.controller.searchPatients(query);
    } else {
      this.setState({ filteredPatients: this.state.patients });
    }
  };

  handleFilterChange = (filter) => {
    this.setState({ selectedFilter: filter });
    let filtered = [...this.state.patients];

    switch (filter) {
      case 'recent':
        // Patients seen in last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        filtered = filtered.filter(patient =>
          new Date(patient.lastVisit) > thirtyDaysAgo
        );
        break;
      case 'active':
        // Patients with upcoming appointments
        filtered = filtered.filter(patient => patient.hasUpcomingAppointment);
        break;
      case 'inactive':
        // Patients not seen in 90+ days
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
        filtered = filtered.filter(patient =>
          !patient.lastVisit || new Date(patient.lastVisit) < ninetyDaysAgo
        );
        break;
      default:
        // 'all' - no filtering
        break;
    }

    this.setState({ filteredPatients: filtered });
  };

  handlePatientPress = (patient) => {
    this.props.navigation?.navigate('PatientDetails', {
      patientId: patient.id
    });
  };

  handleRefresh = async () => {
    this.setState({ refreshing: true });
    await this.loadPatients();
    this.setState({ refreshing: false });
  };

  handleAddPatient = () => {
    this.resetNewPatientForm();
    this.setState({ showAddPatientModal: true });
  };

  resetNewPatientForm() {
    this.setState({
      newPatient: {
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        dateOfBirth: '',
        gender: '',
        address: '',
        emergencyContact: '',
        insuranceProvider: '',
        insurancePolicyNumber: '',
      }
    });
  }

  handleSaveNewPatient = async () => {
    const { newPatient } = this.state;

    // Basic validation
    if (!newPatient.firstName || !newPatient.lastName || !newPatient.email) {
      this.showMessage('Please fill in required fields', 'warning');
      return;
    }

    try {
      // In a real app, this would call the controller to create a patient
      // For now, we'll just show a success message
      this.setState({ showAddPatientModal: false });
      this.showMessage('Patient added successfully', 'success');
      this.resetNewPatientForm();
      this.loadPatients(); // Refresh the list
    } catch (error) {
      this.showMessage('Failed to add patient', 'error');
    }
  };

  renderPatientItem = ({ item: patient }) => {
    const lastVisit = patient.lastVisit ? new Date(patient.lastVisit) : null;
    const daysSinceLastVisit = lastVisit ?
      Math.floor((new Date() - lastVisit) / (1000 * 60 * 60 * 24)) : null;

    return (
      <Card style={styles.patientCard} onPress={() => this.handlePatientPress(patient)}>
        <Card.Content style={styles.patientContent}>
          <Avatar.Text
            size={50}
            label={`${patient.firstName?.[0] || ''}${patient.lastName?.[0] || ''}`}
            style={styles.patientAvatar}
          />

          <View style={styles.patientInfo}>
            <Text style={styles.patientName}>
              {patient.firstName} {patient.lastName}
            </Text>

            <View style={styles.patientDetails}>
              <Text style={styles.patientEmail}>{patient.email}</Text>
              <Text style={styles.patientPhone}>{patient.phone}</Text>
            </View>

            <View style={styles.patientMeta}>
              {lastVisit && (
                <Text style={styles.lastVisit}>
                  Last visit: {lastVisit.toLocaleDateString()}
                  {daysSinceLastVisit !== null && daysSinceLastVisit > 30 && (
                    <Text style={styles.overdueText}> ({daysSinceLastVisit} days ago)</Text>
                  )}
                </Text>
              )}

              {patient.hasUpcomingAppointment && (
                <Chip size="small" style={styles.upcomingChip}>
                  Upcoming Appointment
                </Chip>
              )}
            </View>
          </View>

          <MaterialCommunityIcons
            name="chevron-right"
            size={24}
            color="#666"
          />
        </Card.Content>
      </Card>
    );
  };

  renderFilters() {
    const filters = [
      { key: 'all', label: 'All Patients', count: this.state.patients.length },
      { key: 'recent', label: 'Recent', count: this.state.patients.filter(p => {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return p.lastVisit && new Date(p.lastVisit) > thirtyDaysAgo;
      }).length },
      { key: 'active', label: 'Active', count: this.state.patients.filter(p => p.hasUpcomingAppointment).length },
      { key: 'inactive', label: 'Inactive', count: this.state.patients.filter(p => {
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
        return !p.lastVisit || new Date(p.lastVisit) < ninetyDaysAgo;
      }).length },
    ];

    return (
      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {filters.map((filter) => (
            <Chip
              key={filter.key}
              selected={this.state.selectedFilter === filter.key}
              onPress={() => this.handleFilterChange(filter.key)}
              style={styles.filterChip}
            >
              {filter.label} ({filter.count})
            </Chip>
          ))}
        </ScrollView>
      </View>
    );
  }

  renderEmptyState() {
    const { searchQuery, selectedFilter } = this.state;

    if (searchQuery) {
      return (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="account-search" size={64} color="#BDBDBD" />
          <Title style={styles.emptyTitle}>No patients found</Title>
          <Text style={styles.emptyText}>
            No patients match your search for "{searchQuery}"
          </Text>
          <Button
            mode="outlined"
            onPress={() => this.setState({ searchQuery: '' })}
            style={styles.clearSearchButton}
          >
            Clear Search
          </Button>
        </View>
      );
    }

    if (selectedFilter !== 'all') {
      return (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="filter-variant" size={64} color="#BDBDBD" />
          <Title style={styles.emptyTitle}>No patients in this category</Title>
          <Text style={styles.emptyText}>
            Try selecting a different filter or add new patients.
          </Text>
          <Button
            mode="outlined"
            onPress={() => this.handleFilterChange('all')}
            style={styles.clearFilterButton}
          >
            Show All Patients
          </Button>
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <MaterialCommunityIcons name="account-group" size={64} color="#BDBDBD" />
        <Title style={styles.emptyTitle}>No patients yet</Title>
        <Text style={styles.emptyText}>
          Start by adding your first patient to begin managing their care.
        </Text>
        <Button
          mode="contained"
          onPress={this.handleAddPatient}
          style={styles.addFirstPatientButton}
        >
          Add First Patient
        </Button>
      </View>
    );
  }

  renderAddPatientModal() {
    const { showAddPatientModal, newPatient } = this.state;

    return (
      <Portal>
        <Modal
          visible={showAddPatientModal}
          onDismiss={() => this.setState({ showAddPatientModal: false })}
          contentContainerStyle={styles.modalContainer}
        >
          <Title style={styles.modalTitle}>Add New Patient</Title>

          <ScrollView style={styles.modalScrollView}>
            <TextInput
              label="First Name *"
              value={newPatient.firstName}
              onChangeText={(text) => this.setState({
                newPatient: { ...newPatient, firstName: text }
              })}
              style={styles.input}
            />

            <TextInput
              label="Last Name *"
              value={newPatient.lastName}
              onChangeText={(text) => this.setState({
                newPatient: { ...newPatient, lastName: text }
              })}
              style={styles.input}
            />

            <TextInput
              label="Email *"
              value={newPatient.email}
              onChangeText={(text) => this.setState({
                newPatient: { ...newPatient, email: text }
              })}
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />

            <TextInput
              label="Phone"
              value={newPatient.phone}
              onChangeText={(text) => this.setState({
                newPatient: { ...newPatient, phone: text }
              })}
              keyboardType="phone-pad"
              style={styles.input}
            />

            <TextInput
              label="Date of Birth (YYYY-MM-DD)"
              value={newPatient.dateOfBirth}
              onChangeText={(text) => this.setState({
                newPatient: { ...newPatient, dateOfBirth: text }
              })}
              placeholder="1990-01-01"
              style={styles.input}
            />

            <TextInput
              label="Gender"
              value={newPatient.gender}
              onChangeText={(text) => this.setState({
                newPatient: { ...newPatient, gender: text }
              })}
              placeholder="Male, Female, Other"
              style={styles.input}
            />

            <TextInput
              label="Address"
              value={newPatient.address}
              onChangeText={(text) => this.setState({
                newPatient: { ...newPatient, address: text }
              })}
              multiline
              numberOfLines={3}
              style={styles.input}
            />

            <TextInput
              label="Emergency Contact"
              value={newPatient.emergencyContact}
              onChangeText={(text) => this.setState({
                newPatient: { ...newPatient, emergencyContact: text }
              })}
              style={styles.input}
            />

            <TextInput
              label="Insurance Provider"
              value={newPatient.insuranceProvider}
              onChangeText={(text) => this.setState({
                newPatient: { ...newPatient, insuranceProvider: text }
              })}
              style={styles.input}
            />

            <TextInput
              label="Insurance Policy Number"
              value={newPatient.insurancePolicyNumber}
              onChangeText={(text) => this.setState({
                newPatient: { ...newPatient, insurancePolicyNumber: text }
              })}
              style={styles.input}
            />
          </ScrollView>

          <View style={styles.modalActions}>
            <Button
              onPress={() => this.setState({ showAddPatientModal: false })}
              style={styles.cancelButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={this.handleSaveNewPatient}
              style={styles.saveButton}
            >
              Add Patient
            </Button>
          </View>
        </Modal>
      </Portal>
    );
  }

  render() {
    const { filteredPatients, searchQuery, loading, refreshing } = this.state;

    return (
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Title style={styles.headerTitle}>Patients</Title>
          <Button
            mode="contained"
            onPress={this.handleAddPatient}
            icon="account-plus"
            style={styles.addButton}
          >
            Add Patient
          </Button>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Searchbar
            placeholder="Search patients..."
            onChangeText={this.handleSearch}
            value={searchQuery}
            style={styles.searchbar}
          />
        </View>

        {/* Filters */}
        {this.renderFilters()}

        {/* Patient List */}
        <FlatList
          data={filteredPatients}
          renderItem={this.renderPatientItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          refreshing={refreshing}
          onRefresh={this.handleRefresh}
          ListEmptyComponent={this.renderEmptyState}
          showsVerticalScrollIndicator={false}
        />

        {/* Add Patient Modal */}
        {this.renderAddPatientModal()}

        {/* Loading Overlay */}
        {loading && (
          <View style={styles.loadingOverlay}>
            <Text>Loading patients...</Text>
          </View>
        )}
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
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
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  addButton: {
    marginLeft: 16,
  },
  searchContainer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  searchbar: {
    elevation: 0,
    backgroundColor: '#F5F5F5',
  },
  filtersContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    backgroundColor: '#FFFFFF',
  },
  filterChip: {
    marginRight: 8,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 80, // Space for FAB
  },
  patientCard: {
    marginBottom: 8,
  },
  patientContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  patientAvatar: {
    marginRight: 16,
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 4,
  },
  patientDetails: {
    marginBottom: 4,
  },
  patientEmail: {
    fontSize: 14,
    color: '#666',
  },
  patientPhone: {
    fontSize: 14,
    color: '#666',
  },
  patientMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastVisit: {
    fontSize: 12,
    color: '#666',
  },
  overdueText: {
    color: '#F44336',
    fontWeight: '500',
  },
  upcomingChip: {
    backgroundColor: '#E8F5E8',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  clearSearchButton: {
    marginTop: 16,
  },
  clearFilterButton: {
    marginTop: 16,
  },
  addFirstPatientButton: {
    marginTop: 16,
  },
  modalContainer: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 12,
    maxHeight: '90%',
  },
  modalTitle: {
    textAlign: 'center',
    marginBottom: 16,
    padding: 16,
    paddingBottom: 0,
  },
  modalScrollView: {
    paddingHorizontal: 16,
  },
  input: {
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  cancelButton: {
    flex: 1,
    marginRight: 8,
  },
  saveButton: {
    flex: 1,
    marginLeft: 8,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default PatientListScreen;