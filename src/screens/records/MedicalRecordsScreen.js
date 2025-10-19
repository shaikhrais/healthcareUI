import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Platform } from 'react-native';
import { Text, Card, Title, Paragraph, Chip, Searchbar, FAB, Portal, Modal, Button, TextInput, Menu, Divider } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import MedicalRecordsController from '../../controllers/records/MedicalRecordsController';
import BaseView from '../../views/BaseView';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import NetInfo from '@react-native-community/netinfo';

class MedicalRecordsScreen extends BaseView {
  constructor(props) {
    super(props);
    this.controller = new MedicalRecordsController();
    this.state = {
      ...this.state,
      activeTab: 'overview',
      records: [],
      visits: [],
      testResults: [],
      prescriptions: [],
      documents: [],
      imaging: [],
      vaccinations: [],
      allergies: [],
      loading: false,
      refreshing: false,
      searchQuery: '',
      filters: {},
      showUploadModal: false,
      showFiltersModal: false,
      uploading: false,
      syncing: false,
      isOnline: true
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.setupController();
    this.checkNetworkStatus();
    this.loadInitialData();
  }

  setupController() {
    this.controller.on('loading', (loading) => this.setState({ loading }));
    this.controller.on('recordsLoaded', (records) => this.setState({ records }));
    this.controller.on('visitsLoaded', (visits) => this.setState({ visits }));
    this.controller.on('testResultsLoaded', (testResults) => this.setState({ testResults }));
    this.controller.on('prescriptionsLoaded', (prescriptions) => this.setState({ prescriptions }));
    this.controller.on('documentsLoaded', (documents) => this.setState({ documents }));
    this.controller.on('imagingLoaded', (imaging) => this.setState({ imaging }));
    this.controller.on('vaccinationsLoaded', (vaccinations) => this.setState({ vaccinations }));
    this.controller.on('allergiesLoaded', (allergies) => this.setState({ allergies }));
    this.controller.on('uploading', (uploading) => this.setState({ uploading }));
    this.controller.on('syncing', (syncing) => this.setState({ syncing }));
    this.controller.on('showMessage', (message) => this.showMessage(message.message, message.type));
  }

  async checkNetworkStatus() {
    const networkState = await NetInfo.fetch();
    this.setState({ isOnline: networkState.isConnected });

    // Listen for network changes
    this.unsubscribe = NetInfo.addEventListener(state => {
      this.setState({ isOnline: state.isConnected });
      if (state.isConnected && !this.state.syncing) {
        // Auto-sync when coming back online
        this.controller.syncOfflineRecords();
      }
    });
  }

  async loadInitialData() {
    try {
      const patientId = this.getCurrentPatientId();
      await this.controller.initializeMedicalRecords(patientId);
    } catch (error) {
      this.showMessage('Failed to load medical records', 'error');
    }
  }

  getCurrentPatientId() {
    // Get from auth context or navigation params
    return this.props.route?.params?.patientId || 'current_patient';
  }

  handleTabChange = (tab) => {
    this.setState({ activeTab: tab });
    this.loadTabData(tab);
  };

  async loadTabData(tab) {
    const patientId = this.getCurrentPatientId();

    try {
      switch (tab) {
        case 'visits':
          await this.controller.loadVisitHistory(patientId);
          break;
        case 'tests':
          await this.controller.loadTestResults(patientId);
          break;
        case 'prescriptions':
          await this.controller.loadPrescriptions(patientId);
          break;
        case 'documents':
          await this.controller.loadDocuments(patientId);
          break;
        case 'imaging':
          await this.controller.loadImagingStudies(patientId);
          break;
        case 'vaccinations':
          await this.controller.loadVaccinations(patientId);
          break;
        case 'allergies':
          await this.controller.loadAllergies(patientId);
          break;
      }
    } catch (error) {
      this.showMessage(`Failed to load ${tab} data`, 'error');
    }
  }

  handleSearch = async (query) => {
    this.setState({ searchQuery: query });
    const patientId = this.getCurrentPatientId();

    try {
      await this.controller.searchRecords(patientId, query);
    } catch (error) {
      this.showMessage('Search failed', 'error');
    }
  };

  handleRefresh = async () => {
    this.setState({ refreshing: true });
    await this.loadInitialData();
    this.setState({ refreshing: false });
  };

  handleUploadFromCamera = async () => {
    this.setState({ showUploadModal: false });
    const patientId = this.getCurrentPatientId();
    await this.controller.uploadFromCamera(patientId);
  };

  handleUploadFromDevice = async () => {
    this.setState({ showUploadModal: false });
    const patientId = this.getCurrentPatientId();
    await this.controller.uploadFromDevice(patientId);
  };

  handleSyncOffline = async () => {
    await this.controller.syncOfflineRecords();
  };

  renderTabContent() {
    const { activeTab, visits, testResults, prescriptions, documents, imaging, vaccinations, allergies } = this.state;

    switch (activeTab) {
      case 'overview':
        return this.renderOverview();
      case 'visits':
        return this.renderVisits(visits);
      case 'tests':
        return this.renderTestResults(testResults);
      case 'prescriptions':
        return this.renderPrescriptions(prescriptions);
      case 'documents':
        return this.renderDocuments(documents);
      case 'imaging':
        return this.renderImaging(imaging);
      case 'vaccinations':
        return this.renderVaccinations(vaccinations);
      case 'allergies':
        return this.renderAllergies(allergies);
      default:
        return this.renderOverview();
    }
  }

  renderOverview() {
    const { records, visits, testResults, prescriptions, documents } = this.state;

    return (
      <ScrollView style={styles.scrollView}>
        <View style={styles.overviewContainer}>
          {/* Quick Stats */}
          <View style={styles.statsContainer}>
            <Card style={styles.statCard}>
              <Card.Content>
                <Title style={styles.statNumber}>{visits.length}</Title>
                <Paragraph>Visits</Paragraph>
              </Card.Content>
            </Card>
            <Card style={styles.statCard}>
              <Card.Content>
                <Title style={styles.statNumber}>{testResults.length}</Title>
                <Paragraph>Test Results</Paragraph>
              </Card.Content>
            </Card>
            <Card style={styles.statCard}>
              <Card.Content>
                <Title style={styles.statNumber}>{prescriptions.length}</Title>
                <Paragraph>Prescriptions</Paragraph>
              </Card.Content>
            </Card>
            <Card style={styles.statCard}>
              <Card.Content>
                <Title style={styles.statNumber}>{documents.length}</Title>
                <Paragraph>Documents</Paragraph>
              </Card.Content>
            </Card>
          </View>

          {/* Recent Activity */}
          <Card style={styles.sectionCard}>
            <Card.Title title="Recent Activity" />
            <Card.Content>
              {records.slice(0, 5).map((record, index) => (
                <View key={index} style={styles.recentItem}>
                  <MaterialIcons name="medical-services" size={24} color="#1976D2" />
                  <View style={styles.recentItemContent}>
                    <Text style={styles.recentItemTitle}>{record.title}</Text>
                    <Text style={styles.recentItemDate}>
                      {new Date(record.date).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
              ))}
            </Card.Content>
          </Card>
        </View>
      </ScrollView>
    );
  }

  renderVisits(visits) {
    return (
      <ScrollView style={styles.scrollView}>
        {visits.map((visit, index) => (
          <Card key={index} style={styles.recordCard}>
            <Card.Content>
              <View style={styles.visitHeader}>
                <MaterialCommunityIcons name="calendar-clock" size={24} color="#1976D2" />
                <View style={styles.visitInfo}>
                  <Title>{visit.providerName}</Title>
                  <Paragraph>{new Date(visit.date).toLocaleDateString()}</Paragraph>
                </View>
              </View>
              <Paragraph style={styles.visitNotes}>{visit.chiefComplaint}</Paragraph>
              <View style={styles.visitActions}>
                <Chip icon="file-document" onPress={() => this.viewClinicalNotes(visit.id)}>
                  View Notes
                </Chip>
              </View>
            </Card.Content>
          </Card>
        ))}
      </ScrollView>
    );
  }

  renderTestResults(testResults) {
    return (
      <ScrollView style={styles.scrollView}>
        {testResults.map((result, index) => (
          <Card key={index} style={styles.recordCard}>
            <Card.Content>
              <View style={styles.testHeader}>
                <MaterialCommunityIcons name="test-tube" size={24} color="#1976D2" />
                <View style={styles.testInfo}>
                  <Title>{result.testName}</Title>
                  <Paragraph>{result.category} • {new Date(result.date).toLocaleDateString()}</Paragraph>
                </View>
                <Chip
                  mode="outlined"
                  style={[
                    styles.statusChip,
                    result.status === 'normal' ? styles.normalChip :
                    result.status === 'abnormal' ? styles.abnormalChip : styles.pendingChip
                  ]}
                >
                  {result.status}
                </Chip>
              </View>
              {result.results && (
                <View style={styles.testResults}>
                  {result.results.map((item, idx) => (
                    <View key={idx} style={styles.testResultItem}>
                      <Text style={styles.testResultName}>{item.name}</Text>
                      <Text style={styles.testResultValue}>{item.value} {item.unit}</Text>
                      <Text style={[
                        styles.testResultRange,
                        item.abnormal ? styles.abnormalText : styles.normalText
                      ]}>
                        {item.range}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </Card.Content>
          </Card>
        ))}
      </ScrollView>
    );
  }

  renderPrescriptions(prescriptions) {
    return (
      <ScrollView style={styles.scrollView}>
        {prescriptions.map((prescription, index) => (
          <Card key={index} style={styles.recordCard}>
            <Card.Content>
              <View style={styles.prescriptionHeader}>
                <MaterialCommunityIcons name="pill" size={24} color="#1976D2" />
                <View style={styles.prescriptionInfo}>
                  <Title>{prescription.medicationName}</Title>
                  <Paragraph>{prescription.dosage} • {prescription.frequency}</Paragraph>
                  <Paragraph>Dr. {prescription.providerName} • {new Date(prescription.datePrescribed).toLocaleDateString()}</Paragraph>
                </View>
                <Chip
                  mode="outlined"
                  style={[
                    styles.statusChip,
                    prescription.status === 'active' ? styles.activeChip : styles.inactiveChip
                  ]}
                >
                  {prescription.status}
                </Chip>
              </View>
              {prescription.instructions && (
                <Paragraph style={styles.prescriptionInstructions}>
                  Instructions: {prescription.instructions}
                </Paragraph>
              )}
            </Card.Content>
          </Card>
        ))}
      </ScrollView>
    );
  }

  renderDocuments(documents) {
    return (
      <ScrollView style={styles.scrollView}>
        {documents.map((document, index) => (
          <Card key={index} style={styles.recordCard}>
            <Card.Content>
              <View style={styles.documentHeader}>
                <MaterialCommunityIcons name="file-document" size={24} color="#1976D2" />
                <View style={styles.documentInfo}>
                  <Title>{document.fileName}</Title>
                  <Paragraph>{document.category} • {new Date(document.uploadDate).toLocaleDateString()}</Paragraph>
                </View>
                <Button
                  mode="outlined"
                  onPress={() => this.controller.downloadRecord(document.id)}
                  style={styles.downloadButton}
                >
                  Download
                </Button>
              </View>
              {document.description && (
                <Paragraph style={styles.documentDescription}>{document.description}</Paragraph>
              )}
            </Card.Content>
          </Card>
        ))}
      </ScrollView>
    );
  }

  renderImaging(imaging) {
    return (
      <ScrollView style={styles.scrollView}>
        {imaging.map((study, index) => (
          <Card key={index} style={styles.recordCard}>
            <Card.Content>
              <View style={styles.imagingHeader}>
                <MaterialCommunityIcons name="radiology-box" size={24} color="#1976D2" />
                <View style={styles.imagingInfo}>
                  <Title>{study.studyDescription}</Title>
                  <Paragraph>{study.modality} • {study.bodyPart} • {new Date(study.studyDate).toLocaleDateString()}</Paragraph>
                </View>
              </View>
              <Paragraph style={styles.imagingReport}>{study.impression}</Paragraph>
            </Card.Content>
          </Card>
        ))}
      </ScrollView>
    );
  }

  renderVaccinations(vaccinations) {
    return (
      <ScrollView style={styles.scrollView}>
        {vaccinations.map((vaccination, index) => (
          <Card key={index} style={styles.recordCard}>
            <Card.Content>
              <View style={styles.vaccinationHeader}>
                <MaterialCommunityIcons name="needle" size={24} color="#1976D2" />
                <View style={styles.vaccinationInfo}>
                  <Title>{vaccination.vaccineName}</Title>
                  <Paragraph>Administered: {new Date(vaccination.administrationDate).toLocaleDateString()}</Paragraph>
                  <Paragraph>Provider: {vaccination.providerName}</Paragraph>
                </View>
              </View>
              {vaccination.lotNumber && (
                <Paragraph style={styles.vaccinationDetails}>Lot #: {vaccination.lotNumber}</Paragraph>
              )}
            </Card.Content>
          </Card>
        ))}
      </ScrollView>
    );
  }

  renderAllergies(allergies) {
    return (
      <ScrollView style={styles.scrollView}>
        {allergies.map((allergy, index) => (
          <Card key={index} style={styles.recordCard}>
            <Card.Content>
              <View style={styles.allergyHeader}>
                <MaterialCommunityIcons name="alert-circle" size={24} color="#F44336" />
                <View style={styles.allergyInfo}>
                  <Title>{allergy.allergen}</Title>
                  <Paragraph>Reaction: {allergy.reaction}</Paragraph>
                  <Paragraph>Severity: {allergy.severity}</Paragraph>
                </View>
                <Chip
                  mode="outlined"
                  style={[
                    styles.severityChip,
                    allergy.severity === 'severe' ? styles.severeChip :
                    allergy.severity === 'moderate' ? styles.moderateChip : styles.mildChip
                  ]}
                >
                  {allergy.severity}
                </Chip>
              </View>
            </Card.Content>
          </Card>
        ))}
      </ScrollView>
    );
  }

  renderTabs() {
    const tabs = [
      { key: 'overview', label: 'Overview', icon: 'view-dashboard' },
      { key: 'visits', label: 'Visits', icon: 'calendar-clock' },
      { key: 'tests', label: 'Tests', icon: 'test-tube' },
      { key: 'prescriptions', label: 'Rx', icon: 'pill' },
      { key: 'documents', label: 'Docs', icon: 'file-document' },
      { key: 'imaging', label: 'Imaging', icon: 'radiology-box' },
      { key: 'vaccinations', label: 'Vaccines', icon: 'needle' },
      { key: 'allergies', label: 'Allergies', icon: 'alert-circle' }
    ];

    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsContainer}>
        {tabs.map((tab) => (
          <Chip
            key={tab.key}
            mode={this.state.activeTab === tab.key ? 'flat' : 'outlined'}
            selected={this.state.activeTab === tab.key}
            onPress={() => this.handleTabChange(tab.key)}
            icon={tab.icon}
            style={styles.tabChip}
          >
            {tab.label}
          </Chip>
        ))}
      </ScrollView>
    );
  }

  renderUploadModal() {
    return (
      <Portal>
        <Modal
          visible={this.state.showUploadModal}
          onDismiss={() => this.setState({ showUploadModal: false })}
          contentContainerStyle={styles.modalContainer}
        >
          <Title style={styles.modalTitle}>Upload Document</Title>
          <Button
            mode="outlined"
            onPress={this.handleUploadFromCamera}
            style={styles.uploadButton}
            icon="camera"
          >
            Take Photo
          </Button>
          <Button
            mode="outlined"
            onPress={this.handleUploadFromDevice}
            style={styles.uploadButton}
            icon="file-upload"
          >
            Choose File
          </Button>
          <Button
            onPress={() => this.setState({ showUploadModal: false })}
            style={styles.cancelButton}
          >
            Cancel
          </Button>
        </Modal>
      </Portal>
    );
  }

  render() {
    const { loading, refreshing, searchQuery, isOnline, syncing } = this.state;

    return (
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Title style={styles.headerTitle}>Medical Records</Title>
          {!isOnline && (
            <Chip icon="wifi-off" style={styles.offlineChip}>
              Offline Mode
            </Chip>
          )}
        </View>

        {/* Search Bar */}
        <Searchbar
          placeholder="Search medical records..."
          onChangeText={this.handleSearch}
          value={searchQuery}
          style={styles.searchBar}
        />

        {/* Tabs */}
        {this.renderTabs()}

        {/* Content */}
        <View style={styles.content}>
          {this.renderTabContent()}
        </View>

        {/* Upload Modal */}
        {this.renderUploadModal()}

        {/* FAB for Upload */}
        <FAB
          icon="plus"
          onPress={() => this.setState({ showUploadModal: true })}
          style={styles.fab}
        />

        {/* Sync FAB for offline mode */}
        {!isOnline && (
          <FAB
            icon="sync"
            onPress={this.handleSyncOffline}
            loading={syncing}
            style={styles.syncFab}
          />
        )}

        {/* Loading Overlay */}
        {loading && (
          <View style={styles.loadingOverlay}>
            <Text>Loading...</Text>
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
  offlineChip: {
    backgroundColor: '#FFF3E0',
  },
  searchBar: {
    margin: 16,
    marginTop: 8,
    marginBottom: 8,
  },
  tabsContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  tabChip: {
    marginRight: 8,
  },
  content: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  overviewContainer: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#1976D2',
  },
  sectionCard: {
    marginBottom: 16,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  recentItemContent: {
    marginLeft: 12,
    flex: 1,
  },
  recentItemTitle: {
    fontWeight: '500',
  },
  recentItemDate: {
    fontSize: 12,
    color: '#666',
  },
  recordCard: {
    marginBottom: 12,
  },
  visitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  visitInfo: {
    marginLeft: 12,
    flex: 1,
  },
  visitNotes: {
    marginBottom: 8,
  },
  visitActions: {
    flexDirection: 'row',
  },
  testHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  testInfo: {
    marginLeft: 12,
    flex: 1,
  },
  statusChip: {
    marginLeft: 8,
  },
  normalChip: {
    backgroundColor: '#E8F5E8',
    borderColor: '#4CAF50',
  },
  abnormalChip: {
    backgroundColor: '#FFEBEE',
    borderColor: '#F44336',
  },
  pendingChip: {
    backgroundColor: '#FFF3E0',
    borderColor: '#FF9800',
  },
  testResults: {
    marginTop: 8,
  },
  testResultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  testResultName: {
    flex: 1,
    fontWeight: '500',
  },
  testResultValue: {
    flex: 1,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  testResultRange: {
    flex: 1,
    textAlign: 'right',
    fontSize: 12,
  },
  normalText: {
    color: '#4CAF50',
  },
  abnormalText: {
    color: '#F44336',
  },
  prescriptionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  prescriptionInfo: {
    marginLeft: 12,
    flex: 1,
  },
  activeChip: {
    backgroundColor: '#E8F5E8',
    borderColor: '#4CAF50',
  },
  inactiveChip: {
    backgroundColor: '#F5F5F5',
    borderColor: '#9E9E9E',
  },
  prescriptionInstructions: {
    marginTop: 8,
    fontStyle: 'italic',
  },
  documentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  documentInfo: {
    marginLeft: 12,
    flex: 1,
  },
  downloadButton: {
    marginLeft: 8,
  },
  documentDescription: {
    marginTop: 8,
  },
  imagingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  imagingInfo: {
    marginLeft: 12,
    flex: 1,
  },
  imagingReport: {
    marginTop: 8,
  },
  vaccinationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  vaccinationInfo: {
    marginLeft: 12,
    flex: 1,
  },
  vaccinationDetails: {
    marginTop: 8,
    fontSize: 12,
    color: '#666',
  },
  allergyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  allergyInfo: {
    marginLeft: 12,
    flex: 1,
  },
  severityChip: {
    marginLeft: 8,
  },
  severeChip: {
    backgroundColor: '#FFEBEE',
    borderColor: '#F44336',
  },
  moderateChip: {
    backgroundColor: '#FFF3E0',
    borderColor: '#FF9800',
  },
  mildChip: {
    backgroundColor: '#FFFDE7',
    borderColor: '#FFEB3B',
  },
  modalContainer: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 8,
  },
  modalTitle: {
    textAlign: 'center',
    marginBottom: 20,
  },
  uploadButton: {
    marginBottom: 12,
  },
  cancelButton: {
    marginTop: 12,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  syncFab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 80,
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

export default MedicalRecordsScreen;