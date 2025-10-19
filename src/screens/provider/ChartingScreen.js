import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Platform, Alert } from 'react-native';
import { Text, Card, Title, Button, TextInput, Chip, FAB, Portal, Modal, List, Divider } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import ProviderController from '../../controllers/provider/ProviderController';
import BaseView from '../../views/BaseView';
import { MaterialCommunityIcons } from '@expo/vector-icons';

class ChartingScreen extends BaseView {
  constructor(props) {
    super(props);
    this.controller = new ProviderController();
    this.patientId = this.props.route?.params?.patientId;
    this.state = {
      ...this.state,
      patient: null,
      currentChart: {
        chiefComplaint: '',
        historyOfPresentIllness: '',
        reviewOfSystems: '',
        physicalExam: '',
        assessment: '',
        plan: '',
        medications: [],
        allergies: [],
        vitals: {
          bloodPressure: '',
          heartRate: '',
          temperature: '',
          respiratoryRate: '',
          oxygenSaturation: '',
        },
      },
      templates: [],
      selectedTemplate: null,
      loading: false,
      showTemplateModal: false,
      showSaveModal: false,
      showMedicationModal: false,
      showAllergyModal: false,
      // New medication form
      newMedication: {
        name: '',
        dosage: '',
        frequency: '',
        duration: '',
        instructions: '',
      },
      // New allergy form
      newAllergy: {
        allergen: '',
        reaction: '',
        severity: 'mild',
      },
      // Save options
      saveOptions: {
        title: '',
        category: 'consultation',
        isDraft: false,
      },
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.setupController();
    if (this.patientId) {
      this.loadPatientData();
    }
    this.loadTemplates();
  }

  setupController() {
    this.controller.on('loading', (loading) => this.setState({ loading }));
    this.controller.on('patientLoaded', (patient) => {
      this.setState({ patient });
    });
    this.controller.on('chartLoaded', (chart) => {
      this.setState({ currentChart: chart });
    });
    this.controller.on('templatesLoaded', (templates) => {
      this.setState({ templates });
    });
    this.controller.on('chartSaved', (data) => {
      this.showMessage('Chart saved successfully', 'success');
      this.setState({ showSaveModal: false });
      this.resetSaveOptions();
    });
    this.controller.on('medicationAdded', (data) => {
      this.showMessage('Medication added successfully', 'success');
      this.setState({ showMedicationModal: false });
      this.resetNewMedicationForm();
      this.loadPatientData();
    });
    this.controller.on('allergyAdded', (data) => {
      this.showMessage('Allergy added successfully', 'success');
      this.setState({ showAllergyModal: false });
      this.resetNewAllergyForm();
      this.loadPatientData();
    });
    this.controller.on('showMessage', (message) => this.showMessage(message.message, message.type));
  }

  async loadPatientData() {
    try {
      await this.controller.loadPatientDetails(this.patientId);
      await this.controller.loadPatientChart(this.patientId);
    } catch (error) {
      this.showMessage('Failed to load patient data', 'error');
    }
  }

  async loadTemplates() {
    try {
      await this.controller.loadChartingTemplates();
    } catch (error) {
      this.showMessage('Failed to load templates', 'error');
    }
  }

  handleFieldChange = (field, value) => {
    this.setState({
      currentChart: {
        ...this.state.currentChart,
        [field]: value,
      }
    });
  };

  handleVitalsChange = (field, value) => {
    this.setState({
      currentChart: {
        ...this.state.currentChart,
        vitals: {
          ...this.state.currentChart.vitals,
          [field]: value,
        }
      }
    });
  };

  handleApplyTemplate = (template) => {
    this.setState({
      currentChart: {
        ...this.state.currentChart,
        ...template.content,
      },
      selectedTemplate: template,
      showTemplateModal: false,
    });
    this.showMessage(`Applied template: ${template.name}`, 'success');
  };

  handleSaveChart = () => {
    this.resetSaveOptions();
    this.setState({ showSaveModal: true });
  };

  resetSaveOptions() {
    this.setState({
      saveOptions: {
        title: '',
        category: 'consultation',
        isDraft: false,
      }
    });
  }

  handleConfirmSave = async () => {
    const { saveOptions } = this.state;

    if (!saveOptions.title) {
      this.showMessage('Please enter a title for the chart', 'warning');
      return;
    }

    try {
      await this.controller.savePatientChart(this.patientId, {
        ...this.state.currentChart,
        ...saveOptions,
      });
    } catch (error) {
      this.showMessage('Failed to save chart', 'error');
    }
  };

  handleAddMedication = () => {
    this.resetNewMedicationForm();
    this.setState({ showMedicationModal: true });
  };

  resetNewMedicationForm() {
    this.setState({
      newMedication: {
        name: '',
        dosage: '',
        frequency: '',
        duration: '',
        instructions: '',
      }
    });
  }

  handleSaveMedication = async () => {
    const { newMedication } = this.state;

    if (!newMedication.name || !newMedication.dosage) {
      this.showMessage('Please fill in medication name and dosage', 'warning');
      return;
    }

    try {
      await this.controller.addPatientMedication(this.patientId, newMedication);
    } catch (error) {
      this.showMessage('Failed to add medication', 'error');
    }
  };

  handleAddAllergy = () => {
    this.resetNewAllergyForm();
    this.setState({ showAllergyModal: true });
  };

  resetNewAllergyForm() {
    this.setState({
      newAllergy: {
        allergen: '',
        reaction: '',
        severity: 'mild',
      }
    });
  }

  handleSaveAllergy = async () => {
    const { newAllergy } = this.state;

    if (!newAllergy.allergen || !newAllergy.reaction) {
      this.showMessage('Please fill in allergen and reaction', 'warning');
      return;
    }

    try {
      await this.controller.addPatientAllergy(this.patientId, newAllergy);
    } catch (error) {
      this.showMessage('Failed to add allergy', 'error');
    }
  };

  renderVitalsSection() {
    const { currentChart } = this.state;

    return (
      <Card style={styles.sectionCard}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Vitals</Title>
          <View style={styles.vitalsGrid}>
            <TextInput
              label="Blood Pressure"
              value={currentChart.vitals.bloodPressure}
              onChangeText={(value) => this.handleVitalsChange('bloodPressure', value)}
              placeholder="120/80"
              style={styles.vitalInput}
            />
            <TextInput
              label="Heart Rate"
              value={currentChart.vitals.heartRate}
              onChangeText={(value) => this.handleVitalsChange('heartRate', value)}
              placeholder="72"
              keyboardType="numeric"
              style={styles.vitalInput}
            />
            <TextInput
              label="Temperature"
              value={currentChart.vitals.temperature}
              onChangeText={(value) => this.handleVitalsChange('temperature', value)}
              placeholder="98.6"
              keyboardType="numeric"
              style={styles.vitalInput}
            />
            <TextInput
              label="Respiratory Rate"
              value={currentChart.vitals.respiratoryRate}
              onChangeText={(value) => this.handleVitalsChange('respiratoryRate', value)}
              placeholder="16"
              keyboardType="numeric"
              style={styles.vitalInput}
            />
            <TextInput
              label="O2 Saturation"
              value={currentChart.vitals.oxygenSaturation}
              onChangeText={(value) => this.handleVitalsChange('oxygenSaturation', value)}
              placeholder="98"
              keyboardType="numeric"
              style={styles.vitalInput}
            />
          </View>
        </Card.Content>
      </Card>
    );
  }

  renderChartingSection() {
    const { currentChart } = this.state;

    return (
      <Card style={styles.sectionCard}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Charting</Title>

          <TextInput
            label="Chief Complaint"
            value={currentChart.chiefComplaint}
            onChangeText={(value) => this.handleFieldChange('chiefComplaint', value)}
            multiline
            numberOfLines={2}
            style={styles.chartInput}
          />

          <TextInput
            label="History of Present Illness"
            value={currentChart.historyOfPresentIllness}
            onChangeText={(value) => this.handleFieldChange('historyOfPresentIllness', value)}
            multiline
            numberOfLines={4}
            style={styles.chartInput}
          />

          <TextInput
            label="Review of Systems"
            value={currentChart.reviewOfSystems}
            onChangeText={(value) => this.handleFieldChange('reviewOfSystems', value)}
            multiline
            numberOfLines={3}
            style={styles.chartInput}
          />

          <TextInput
            label="Physical Exam"
            value={currentChart.physicalExam}
            onChangeText={(value) => this.handleFieldChange('physicalExam', value)}
            multiline
            numberOfLines={4}
            style={styles.chartInput}
          />

          <TextInput
            label="Assessment"
            value={currentChart.assessment}
            onChangeText={(value) => this.handleFieldChange('assessment', value)}
            multiline
            numberOfLines={3}
            style={styles.chartInput}
          />

          <TextInput
            label="Plan"
            value={currentChart.plan}
            onChangeText={(value) => this.handleFieldChange('plan', value)}
            multiline
            numberOfLines={4}
            style={styles.chartInput}
          />
        </Card.Content>
      </Card>
    );
  }

  renderMedicationsSection() {
    const { currentChart } = this.state;

    return (
      <Card style={styles.sectionCard}>
        <Card.Content>
          <View style={styles.sectionHeader}>
            <Title style={styles.sectionTitle}>Medications</Title>
            <Button
              mode="outlined"
              icon="plus"
              onPress={this.handleAddMedication}
              compact
            >
              Add
            </Button>
          </View>

          {currentChart.medications.length === 0 ? (
            <View style={styles.emptySection}>
              <MaterialCommunityIcons name="pill" size={32} color="#BDBDBD" />
              <Text style={styles.emptyText}>No medications prescribed</Text>
            </View>
          ) : (
            currentChart.medications.map((medication, index) => (
              <View key={index} style={styles.medicationItem}>
                <Text style={styles.medicationName}>{medication.name}</Text>
                <Text style={styles.medicationDetails}>
                  {medication.dosage} - {medication.frequency}
                  {medication.duration && ` for ${medication.duration}`}
                </Text>
                {medication.instructions && (
                  <Text style={styles.medicationInstructions}>
                    {medication.instructions}
                  </Text>
                )}
                <Divider style={styles.itemDivider} />
              </View>
            ))
          )}
        </Card.Content>
      </Card>
    );
  }

  renderAllergiesSection() {
    const { currentChart } = this.state;

    return (
      <Card style={styles.sectionCard}>
        <Card.Content>
          <View style={styles.sectionHeader}>
            <Title style={styles.sectionTitle}>Allergies</Title>
            <Button
              mode="outlined"
              icon="plus"
              onPress={this.handleAddAllergy}
              compact
            >
              Add
            </Button>
          </View>

          {currentChart.allergies.length === 0 ? (
            <View style={styles.emptySection}>
              <MaterialCommunityIcons name="shield-alert" size={32} color="#BDBDBD" />
              <Text style={styles.emptyText}>No allergies recorded</Text>
            </View>
          ) : (
            currentChart.allergies.map((allergy, index) => (
              <View key={index} style={styles.allergyItem}>
                <View style={styles.allergyHeader}>
                  <Text style={styles.allergyAllergen}>{allergy.allergen}</Text>
                  <Chip
                    size="small"
                    style={[
                      styles.severityChip,
                      allergy.severity === 'severe' && styles.severeChip,
                      allergy.severity === 'moderate' && styles.moderateChip,
                      allergy.severity === 'mild' && styles.mildChip,
                    ]}
                  >
                    {allergy.severity}
                  </Chip>
                </View>
                <Text style={styles.allergyReaction}>{allergy.reaction}</Text>
                <Divider style={styles.itemDivider} />
              </View>
            ))
          )}
        </Card.Content>
      </Card>
    );
  }

  renderTemplatesModal() {
    const { showTemplateModal, templates } = this.state;

    return (
      <Portal>
        <Modal
          visible={showTemplateModal}
          onDismiss={() => this.setState({ showTemplateModal: false })}
          contentContainerStyle={styles.modalContainer}
        >
          <Title style={styles.modalTitle}>Charting Templates</Title>

          <ScrollView style={styles.modalScrollView}>
            {templates.length === 0 ? (
              <View style={styles.emptyTemplates}>
                <MaterialCommunityIcons name="file-document-outline" size={48} color="#BDBDBD" />
                <Text style={styles.emptyTemplatesText}>No templates available</Text>
              </View>
            ) : (
              templates.map((template, index) => (
                <List.Item
                  key={index}
                  title={template.name}
                  description={template.description}
                  left={props => <List.Icon {...props} icon="file-document" />}
                  onPress={() => this.handleApplyTemplate(template)}
                />
              ))
            )}
          </ScrollView>

          <View style={styles.modalActions}>
            <Button
              onPress={() => this.setState({ showTemplateModal: false })}
              style={styles.cancelButton}
            >
              Close
            </Button>
          </View>
        </Modal>
      </Portal>
    );
  }

  renderSaveModal() {
    const { showSaveModal, saveOptions } = this.state;

    return (
      <Portal>
        <Modal
          visible={showSaveModal}
          onDismiss={() => this.setState({ showSaveModal: false })}
          contentContainerStyle={styles.modalContainer}
        >
          <Title style={styles.modalTitle}>Save Chart</Title>

          <ScrollView style={styles.modalScrollView}>
            <TextInput
              label="Chart Title *"
              value={saveOptions.title}
              onChangeText={(text) => this.setState({
                saveOptions: { ...saveOptions, title: text }
              })}
              placeholder="e.g., Annual Physical Exam"
              style={styles.input}
            />

            <TextInput
              label="Category"
              value={saveOptions.category}
              onChangeText={(text) => this.setState({
                saveOptions: { ...saveOptions, category: text }
              })}
              placeholder="consultation, follow-up, procedure, etc."
              style={styles.input}
            />

            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>Save as Draft</Text>
              <Switch
                value={saveOptions.isDraft}
                onValueChange={(value) => this.setState({
                  saveOptions: { ...saveOptions, isDraft: value }
                })}
              />
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <Button
              onPress={() => this.setState({ showSaveModal: false })}
              style={styles.cancelButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={this.handleConfirmSave}
              style={styles.saveButton}
            >
              Save Chart
            </Button>
          </View>
        </Modal>
      </Portal>
    );
  }

  renderMedicationModal() {
    const { showMedicationModal, newMedication } = this.state;

    return (
      <Portal>
        <Modal
          visible={showMedicationModal}
          onDismiss={() => this.setState({ showMedicationModal: false })}
          contentContainerStyle={styles.modalContainer}
        >
          <Title style={styles.modalTitle}>Add Medication</Title>

          <ScrollView style={styles.modalScrollView}>
            <TextInput
              label="Medication Name *"
              value={newMedication.name}
              onChangeText={(text) => this.setState({
                newMedication: { ...newMedication, name: text }
              })}
              style={styles.input}
            />

            <TextInput
              label="Dosage *"
              value={newMedication.dosage}
              onChangeText={(text) => this.setState({
                newMedication: { ...newMedication, dosage: text }
              })}
              placeholder="e.g., 10mg, 500mg"
              style={styles.input}
            />

            <TextInput
              label="Frequency"
              value={newMedication.frequency}
              onChangeText={(text) => this.setState({
                newMedication: { ...newMedication, frequency: text }
              })}
              placeholder="e.g., twice daily, every 8 hours"
              style={styles.input}
            />

            <TextInput
              label="Duration"
              value={newMedication.duration}
              onChangeText={(text) => this.setState({
                newMedication: { ...newMedication, duration: text }
              })}
              placeholder="e.g., 7 days, 2 weeks"
              style={styles.input}
            />

            <TextInput
              label="Instructions"
              value={newMedication.instructions}
              onChangeText={(text) => this.setState({
                newMedication: { ...newMedication, instructions: text }
              })}
              multiline
              numberOfLines={3}
              placeholder="Special instructions or notes"
              style={styles.input}
            />
          </ScrollView>

          <View style={styles.modalActions}>
            <Button
              onPress={() => this.setState({ showMedicationModal: false })}
              style={styles.cancelButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={this.handleSaveMedication}
              style={styles.saveButton}
            >
              Add Medication
            </Button>
          </View>
        </Modal>
      </Portal>
    );
  }

  renderAllergyModal() {
    const { showAllergyModal, newAllergy } = this.state;

    return (
      <Portal>
        <Modal
          visible={showAllergyModal}
          onDismiss={() => this.setState({ showAllergyModal: false })}
          contentContainerStyle={styles.modalContainer}
        >
          <Title style={styles.modalTitle}>Add Allergy</Title>

          <ScrollView style={styles.modalScrollView}>
            <TextInput
              label="Allergen *"
              value={newAllergy.allergen}
              onChangeText={(text) => this.setState({
                newAllergy: { ...newAllergy, allergen: text }
              })}
              placeholder="e.g., Penicillin, Peanuts"
              style={styles.input}
            />

            <TextInput
              label="Reaction *"
              value={newAllergy.reaction}
              onChangeText={(text) => this.setState({
                newAllergy: { ...newAllergy, reaction: text }
              })}
              placeholder="e.g., Rash, Hives, Anaphylaxis"
              style={styles.input}
            />

            <View style={styles.severityOptions}>
              <Text style={styles.severityLabel}>Severity:</Text>
              {['mild', 'moderate', 'severe'].map((severity) => (
                <Chip
                  key={severity}
                  selected={newAllergy.severity === severity}
                  onPress={() => this.setState({
                    newAllergy: { ...newAllergy, severity }
                  })}
                  style={styles.severityOption}
                >
                  {severity.charAt(0).toUpperCase() + severity.slice(1)}
                </Chip>
              ))}
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <Button
              onPress={() => this.setState({ showAllergyModal: false })}
              style={styles.cancelButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={this.handleSaveAllergy}
              style={styles.saveButton}
            >
              Add Allergy
            </Button>
          </View>
        </Modal>
      </Portal>
    );
  }

  render() {
    const { patient, loading } = this.state;

    if (!patient) {
      return (
        <SafeAreaView style={styles.container}>
          <View style={styles.loadingContainer}>
            <Text>Loading patient chart...</Text>
          </View>
        </SafeAreaView>
      );
    }

    return (
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Button
            mode="text"
            onPress={() => this.props.navigation?.goBack()}
            icon="arrow-left"
            style={styles.backButton}
          >
            Back
          </Button>
          <Title style={styles.headerTitle}>
            Chart: {patient.firstName} {patient.lastName}
          </Title>
          <View style={styles.headerActions}>
            <Button
              mode="text"
              icon="file-document"
              onPress={() => this.setState({ showTemplateModal: true })}
              compact
            >
              Templates
            </Button>
            <Button
              mode="contained"
              icon="content-save"
              onPress={this.handleSaveChart}
              style={styles.saveButton}
            >
              Save
            </Button>
          </View>
        </View>

        <ScrollView style={styles.scrollContainer}>
          {/* Vitals */}
          {this.renderVitalsSection()}

          {/* Charting */}
          {this.renderChartingSection()}

          {/* Medications */}
          {this.renderMedicationsSection()}

          {/* Allergies */}
          {this.renderAllergiesSection()}
        </ScrollView>

        {/* Modals */}
        {this.renderTemplatesModal()}
        {this.renderSaveModal()}
        {this.renderMedicationModal()}
        {this.renderAllergyModal()}

        {/* Loading Overlay */}
        {loading && (
          <View style={styles.loadingOverlay}>
            <Text>Saving...</Text>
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
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  backButton: {
    marginRight: 8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  saveButton: {
    marginLeft: 8,
  },
  scrollContainer: {
    flex: 1,
    padding: 16,
  },
  sectionCard: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  vitalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  vitalInput: {
    width: '48%',
    marginBottom: 12,
  },
  chartInput: {
    marginBottom: 16,
  },
  emptySection: {
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
    textAlign: 'center',
  },
  medicationItem: {
    marginBottom: 12,
  },
  medicationName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  medicationDetails: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  medicationInstructions: {
    fontSize: 14,
    color: '#333',
    fontStyle: 'italic',
  },
  allergyItem: {
    marginBottom: 12,
  },
  allergyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  allergyAllergen: {
    fontSize: 16,
    fontWeight: '500',
  },
  severityChip: {
    backgroundColor: '#E0E0E0',
  },
  mildChip: {
    backgroundColor: '#FFF3CD',
  },
  moderateChip: {
    backgroundColor: '#FFEAA7',
  },
  severeChip: {
    backgroundColor: '#FAB1A0',
  },
  allergyReaction: {
    fontSize: 14,
    color: '#666',
  },
  itemDivider: {
    marginTop: 12,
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
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    marginBottom: 12,
  },
  switchLabel: {
    fontSize: 16,
  },
  severityOptions: {
    marginBottom: 12,
  },
  severityLabel: {
    fontSize: 16,
    marginBottom: 8,
  },
  severityOption: {
    marginRight: 8,
    marginBottom: 8,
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
  emptyTemplates: {
    alignItems: 'center',
    padding: 32,
  },
  emptyTemplatesText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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

export default ChartingScreen;