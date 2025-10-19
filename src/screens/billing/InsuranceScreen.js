import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Platform, Alert } from 'react-native';
import { Text, Card, Title, Paragraph, Button, TextInput, Portal, Modal, Chip, Divider } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import BillingController from '../../controllers/billing/BillingController';
import BaseView from '../../views/BaseView';
import { MaterialCommunityIcons } from '@expo/vector-icons';

class InsuranceScreen extends BaseView {
  constructor(props) {
    super(props);
    this.controller = new BillingController();
    this.state = {
      ...this.state,
      insurance: null,
      claims: [],
      showAddInsuranceModal: false,
      showClaimDetailModal: false,
      selectedClaim: null,
      loading: false,
      // Insurance form
      providerName: '',
      policyNumber: '',
      groupNumber: '',
      subscriberId: '',
      coverageType: 'primary',
      effectiveDate: '',
      expirationDate: '',
      copayAmount: '',
      deductibleAmount: '',
      outOfPocketMax: '',
      networkType: 'ppo',
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.setupController();
    this.loadInsuranceInfo();
    this.loadClaims();
  }

  setupController() {
    this.controller.on('loading', (loading) => this.setState({ loading }));
    this.controller.on('insuranceLoaded', (insurance) => this.setState({ insurance }));
    this.controller.on('insuranceUpdated', (insurance) => {
      this.setState({ insurance, showAddInsuranceModal: false });
      this.resetForm();
      this.showMessage('Insurance information updated successfully', 'success');
    });
    this.controller.on('claimsLoaded', (claims) => this.setState({ claims }));
    this.controller.on('showMessage', (message) => this.showMessage(message.message, message.type));
  }

  async loadInsuranceInfo() {
    try {
      const patientId = this.getCurrentPatientId();
      await this.controller.loadInsuranceInfo(patientId);
    } catch (error) {
      // Insurance info might not be available, that's ok
    }
  }

  async loadClaims() {
    try {
      const patientId = this.getCurrentPatientId();
      await this.controller.loadInsuranceClaims(patientId);
    } catch (error) {
      // Claims might not be available, that's ok
    }
  }

  getCurrentPatientId() {
    return this.props.route?.params?.patientId || 'current_patient';
  }

  resetForm() {
    this.setState({
      providerName: '',
      policyNumber: '',
      groupNumber: '',
      subscriberId: '',
      coverageType: 'primary',
      effectiveDate: '',
      expirationDate: '',
      copayAmount: '',
      deductibleAmount: '',
      outOfPocketMax: '',
      networkType: 'ppo',
    });
  }

  handleAddInsurance = () => {
    this.resetForm();
    this.setState({ showAddInsuranceModal: true });
  };

  handleEditInsurance = () => {
    const { insurance } = this.state;
    if (!insurance) return;

    this.setState({
      showAddInsuranceModal: true,
      providerName: insurance.providerName || '',
      policyNumber: insurance.policyNumber || '',
      groupNumber: insurance.groupNumber || '',
      subscriberId: insurance.subscriberId || '',
      coverageType: insurance.coverageType || 'primary',
      effectiveDate: insurance.effectiveDate ? new Date(insurance.effectiveDate).toISOString().split('T')[0] : '',
      expirationDate: insurance.expirationDate ? new Date(insurance.expirationDate).toISOString().split('T')[0] : '',
      copayAmount: insurance.copayAmount?.toString() || '',
      deductibleAmount: insurance.deductibleAmount?.toString() || '',
      outOfPocketMax: insurance.outOfPocketMax?.toString() || '',
      networkType: insurance.networkType || 'ppo',
    });
  };

  handleSaveInsurance = async () => {
    const patientId = this.getCurrentPatientId();
    const insuranceData = {
      providerName: this.state.providerName,
      policyNumber: this.state.policyNumber,
      groupNumber: this.state.groupNumber,
      subscriberId: this.state.subscriberId,
      coverageType: this.state.coverageType,
      effectiveDate: this.state.effectiveDate,
      expirationDate: this.state.expirationDate,
      copayAmount: parseFloat(this.state.copayAmount) || 0,
      deductibleAmount: parseFloat(this.state.deductibleAmount) || 0,
      outOfPocketMax: parseFloat(this.state.outOfPocketMax) || 0,
      networkType: this.state.networkType,
    };

    try {
      if (this.state.insurance) {
        // Update existing insurance
        await this.controller.updateInsuranceInfo(patientId, insuranceData);
      } else {
        // Add new insurance
        await this.controller.addInsuranceInfo(patientId, insuranceData);
      }
    } catch (error) {
      this.showMessage('Failed to save insurance information', 'error');
    }
  };

  handleViewClaimDetail = (claim) => {
    this.setState({ selectedClaim: claim, showClaimDetailModal: true });
  };

  handleDownloadEOB = async (claimId) => {
    try {
      await this.controller.downloadExplanationOfBenefits(claimId);
    } catch (error) {
      this.showMessage('Failed to download EOB', 'error');
    }
  };

  validateInsuranceForm() {
    const { providerName, policyNumber, effectiveDate, expirationDate } = this.state;

    if (!providerName) return 'Please enter insurance provider name';
    if (!policyNumber) return 'Please enter policy number';
    if (!effectiveDate) return 'Please enter effective date';
    if (!expirationDate) return 'Please enter expiration date';

    return null;
  }

  renderInsuranceInfo() {
    const { insurance } = this.state;

    if (!insurance) {
      return (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="shield-account" size={64} color="#BDBDBD" />
          <Title style={styles.emptyTitle}>No Insurance Information</Title>
          <Paragraph style={styles.emptyText}>
            Add your insurance information to see coverage details and claims history.
          </Paragraph>
          <Button
            mode="contained"
            onPress={this.handleAddInsurance}
            style={styles.addInsuranceButton}
          >
            Add Insurance
          </Button>
        </View>
      );
    }

    return (
      <ScrollView style={styles.scrollView}>
        <Card style={styles.insuranceCard}>
          <Card.Title
            title="Insurance Information"
            right={(props) => (
              <Button
                mode="text"
                onPress={this.handleEditInsurance}
                {...props}
              >
                Edit
              </Button>
            )}
          />
          <Card.Content>
            <View style={styles.insuranceHeader}>
              <MaterialCommunityIcons name="shield-check" size={32} color="#4CAF50" />
              <View style={styles.insuranceBasic}>
                <Title>{insurance.providerName}</Title>
                <Paragraph>Policy #: {insurance.policyNumber}</Paragraph>
                <Chip
                  size="small"
                  style={{
                    backgroundColor: insurance.coverageType === 'primary' ? '#E8F5E8' : '#FFF3E0'
                  }}
                >
                  {insurance.coverageType} Coverage
                </Chip>
              </View>
            </View>

            <Divider style={styles.divider} />

            <View style={styles.insuranceDetails}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Group Number:</Text>
                <Text style={styles.detailValue}>{insurance.groupNumber}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Subscriber ID:</Text>
                <Text style={styles.detailValue}>{insurance.subscriberId}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Network Type:</Text>
                <Text style={styles.detailValue}>{insurance.networkType?.toUpperCase()}</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Effective Date:</Text>
                <Text style={styles.detailValue}>
                  {new Date(insurance.effectiveDate).toLocaleDateString()}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Expiration Date:</Text>
                <Text style={styles.detailValue}>
                  {new Date(insurance.expirationDate).toLocaleDateString()}
                </Text>
              </View>
            </View>

            <Divider style={styles.divider} />

            <Text style={styles.sectionTitle}>Coverage Details</Text>
            <View style={styles.coverageDetails}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Copay Amount:</Text>
                <Text style={styles.detailValue}>
                  {this.controller.formatCurrency(insurance.copayAmount)}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Deductible:</Text>
                <Text style={styles.detailValue}>
                  {this.controller.formatCurrency(insurance.deductibleAmount)}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Out of Pocket Max:</Text>
                <Text style={styles.detailValue}>
                  {this.controller.formatCurrency(insurance.outOfPocketMax)}
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>
      </ScrollView>
    );
  }

  renderClaimsHistory() {
    const { claims } = this.state;

    if (claims.length === 0) {
      return (
        <Card style={styles.claimsCard}>
          <Card.Content>
            <View style={styles.emptyClaims}>
              <MaterialCommunityIcons name="file-document-outline" size={48} color="#BDBDBD" />
              <Text style={styles.emptyClaimsText}>No claims history available</Text>
            </View>
          </Card.Content>
        </Card>
      );
    }

    return (
      <Card style={styles.claimsCard}>
        <Card.Title title="Recent Claims" />
        <Card.Content>
          {claims.slice(0, 5).map((claim, index) => (
            <View key={index} style={styles.claimItem}>
              <View style={styles.claimInfo}>
                <Text style={styles.claimNumber}>Claim #{claim.claimNumber}</Text>
                <Text style={styles.claimDate}>
                  {new Date(claim.serviceDate).toLocaleDateString()}
                </Text>
                <Text style={styles.claimProvider}>{claim.providerName}</Text>
              </View>
              <View style={styles.claimAmount}>
                <Text style={styles.claimAmountText}>
                  {this.controller.formatCurrency(claim.totalCharged)}
                </Text>
                <Chip
                  size="small"
                  style={{
                    backgroundColor: claim.status === 'approved' ? '#E8F5E8' :
                                   claim.status === 'pending' ? '#FFF3E0' :
                                   claim.status === 'denied' ? '#FFEBEE' : '#F5F5F5'
                  }}
                >
                  {claim.status}
                </Chip>
              </View>
              <Button
                mode="text"
                onPress={() => this.handleViewClaimDetail(claim)}
                style={styles.viewClaimButton}
              >
                View
              </Button>
            </View>
          ))}

          {claims.length > 5 && (
            <Button
              mode="outlined"
              onPress={() => this.props.navigation?.navigate('ClaimsHistory')}
              style={styles.viewAllButton}
            >
              View All Claims
            </Button>
          )}
        </Card.Content>
      </Card>
    );
  }

  renderAddInsuranceModal() {
    const { showAddInsuranceModal } = this.state;

    return (
      <Portal>
        <Modal
          visible={showAddInsuranceModal}
          onDismiss={() => this.setState({ showAddInsuranceModal: false })}
          contentContainerStyle={styles.modalContainer}
        >
          <Title style={styles.modalTitle}>
            {this.state.insurance ? 'Edit Insurance' : 'Add Insurance'}
          </Title>

          <ScrollView style={styles.modalScrollView}>
            <TextInput
              label="Insurance Provider"
              value={this.state.providerName}
              onChangeText={(text) => this.setState({ providerName: text })}
              style={styles.input}
              placeholder="e.g., Blue Cross Blue Shield"
            />

            <TextInput
              label="Policy Number"
              value={this.state.policyNumber}
              onChangeText={(text) => this.setState({ policyNumber: text })}
              style={styles.input}
            />

            <TextInput
              label="Group Number (Optional)"
              value={this.state.groupNumber}
              onChangeText={(text) => this.setState({ groupNumber: text })}
              style={styles.input}
            />

            <TextInput
              label="Subscriber ID"
              value={this.state.subscriberId}
              onChangeText={(text) => this.setState({ subscriberId: text })}
              style={styles.input}
            />

            <Text style={styles.sectionTitle}>Coverage Type</Text>
            <View style={styles.radioGroup}>
              <Button
                mode={this.state.coverageType === 'primary' ? 'contained' : 'outlined'}
                onPress={() => this.setState({ coverageType: 'primary' })}
                style={styles.radioButton}
              >
                Primary
              </Button>
              <Button
                mode={this.state.coverageType === 'secondary' ? 'contained' : 'outlined'}
                onPress={() => this.setState({ coverageType: 'secondary' })}
                style={styles.radioButton}
              >
                Secondary
              </Button>
            </View>

            <Text style={styles.sectionTitle}>Network Type</Text>
            <View style={styles.radioGroup}>
              <Button
                mode={this.state.networkType === 'ppo' ? 'contained' : 'outlined'}
                onPress={() => this.setState({ networkType: 'ppo' })}
                style={styles.radioButton}
              >
                PPO
              </Button>
              <Button
                mode={this.state.networkType === 'hmo' ? 'contained' : 'outlined'}
                onPress={() => this.setState({ networkType: 'hmo' })}
                style={styles.radioButton}
              >
                HMO
              </Button>
              <Button
                mode={this.state.networkType === 'epo' ? 'contained' : 'outlined'}
                onPress={() => this.setState({ networkType: 'epo' })}
                style={styles.radioButton}
              >
                EPO
              </Button>
            </View>

            <TextInput
              label="Effective Date"
              value={this.state.effectiveDate}
              onChangeText={(text) => this.setState({ effectiveDate: text })}
              style={styles.input}
              placeholder="YYYY-MM-DD"
            />

            <TextInput
              label="Expiration Date"
              value={this.state.expirationDate}
              onChangeText={(text) => this.setState({ expirationDate: text })}
              style={styles.input}
              placeholder="YYYY-MM-DD"
            />

            <TextInput
              label="Copay Amount"
              value={this.state.copayAmount}
              onChangeText={(text) => this.setState({ copayAmount: text })}
              keyboardType="numeric"
              style={styles.input}
              placeholder="0.00"
            />

            <TextInput
              label="Deductible Amount"
              value={this.state.deductibleAmount}
              onChangeText={(text) => this.setState({ deductibleAmount: text })}
              keyboardType="numeric"
              style={styles.input}
              placeholder="0.00"
            />

            <TextInput
              label="Out of Pocket Maximum"
              value={this.state.outOfPocketMax}
              onChangeText={(text) => this.setState({ outOfPocketMax: text })}
              keyboardType="numeric"
              style={styles.input}
              placeholder="0.00"
            />
          </ScrollView>

          <View style={styles.modalActions}>
            <Button
              onPress={() => this.setState({ showAddInsuranceModal: false })}
              style={styles.cancelButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={this.handleSaveInsurance}
              disabled={!!this.validateInsuranceForm()}
              style={styles.saveButton}
            >
              {this.state.insurance ? 'Update' : 'Add'} Insurance
            </Button>
          </View>
        </Modal>
      </Portal>
    );
  }

  renderClaimDetailModal() {
    const { showClaimDetailModal, selectedClaim } = this.state;

    if (!selectedClaim) return null;

    return (
      <Portal>
        <Modal
          visible={showClaimDetailModal}
          onDismiss={() => this.setState({ showClaimDetailModal: false, selectedClaim: null })}
          contentContainerStyle={styles.detailModalContainer}
        >
          <Title style={styles.modalTitle}>Claim Details</Title>

          <ScrollView style={styles.modalScrollView}>
            <Card style={styles.claimDetailCard}>
              <Card.Content>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Claim Number:</Text>
                  <Text style={styles.detailValue}>{selectedClaim.claimNumber}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Service Date:</Text>
                  <Text style={styles.detailValue}>
                    {new Date(selectedClaim.serviceDate).toLocaleDateString()}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Provider:</Text>
                  <Text style={styles.detailValue}>{selectedClaim.providerName}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <Chip
                    size="small"
                    style={{
                      backgroundColor: selectedClaim.status === 'approved' ? '#E8F5E8' :
                                     selectedClaim.status === 'pending' ? '#FFF3E0' :
                                     selectedClaim.status === 'denied' ? '#FFEBEE' : '#F5F5F5'
                    }}
                  >
                    {selectedClaim.status}
                  </Chip>
                </View>

                <Divider style={styles.divider} />

                <Text style={styles.sectionTitle}>Charges & Payments</Text>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Total Charged:</Text>
                  <Text style={styles.detailValue}>
                    {this.controller.formatCurrency(selectedClaim.totalCharged)}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Insurance Approved:</Text>
                  <Text style={styles.detailValue}>
                    {this.controller.formatCurrency(selectedClaim.insuranceApproved)}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Patient Responsibility:</Text>
                  <Text style={styles.detailValue}>
                    {this.controller.formatCurrency(selectedClaim.patientResponsibility)}
                  </Text>
                </View>

                {selectedClaim.denialReason && (
                  <View style={styles.denialSection}>
                    <Text style={styles.denialTitle}>Denial Reason:</Text>
                    <Text style={styles.denialText}>{selectedClaim.denialReason}</Text>
                  </View>
                )}
              </Card.Content>
            </Card>
          </ScrollView>

          <View style={styles.modalActions}>
            <Button
              onPress={() => this.setState({ showClaimDetailModal: false, selectedClaim: null })}
              style={styles.closeButton}
            >
              Close
            </Button>
            <Button
              mode="outlined"
              onPress={() => this.handleDownloadEOB(selectedClaim.id)}
              style={styles.downloadButton}
            >
              Download EOB
            </Button>
          </View>
        </Modal>
      </Portal>
    );
  }

  render() {
    const { loading } = this.state;

    return (
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Title style={styles.headerTitle}>Insurance</Title>
          <Button
            mode="contained"
            onPress={this.handleAddInsurance}
            icon="plus"
            style={styles.addButton}
          >
            Add Insurance
          </Button>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {this.renderInsuranceInfo()}
          {this.renderClaimsHistory()}
        </View>

        {/* Modals */}
        {this.renderAddInsuranceModal()}
        {this.renderClaimDetailModal()}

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
  addButton: {
    marginLeft: 16,
  },
  content: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    padding: 16,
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
  addInsuranceButton: {
    marginTop: 16,
  },
  insuranceCard: {
    marginBottom: 16,
  },
  insuranceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  insuranceBasic: {
    flex: 1,
    marginLeft: 16,
  },
  divider: {
    marginVertical: 16,
  },
  insuranceDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontWeight: '500',
    flex: 1,
  },
  detailValue: {
    flex: 2,
    textAlign: 'right',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  coverageDetails: {
    marginTop: 8,
  },
  claimsCard: {
    marginBottom: 16,
  },
  emptyClaims: {
    alignItems: 'center',
    padding: 32,
  },
  emptyClaimsText: {
    fontSize: 16,
    color: '#999',
    marginTop: 8,
  },
  claimItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  claimInfo: {
    flex: 1,
  },
  claimNumber: {
    fontSize: 16,
    fontWeight: '500',
  },
  claimDate: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  claimProvider: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  claimAmount: {
    alignItems: 'flex-end',
    marginRight: 12,
  },
  claimAmountText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
  },
  viewClaimButton: {
    marginVertical: 0,
  },
  viewAllButton: {
    marginTop: 16,
  },
  modalContainer: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 12,
    maxHeight: '90%',
  },
  detailModalContainer: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 12,
    maxHeight: '80%',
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
  radioGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  radioButton: {
    flex: 1,
    marginHorizontal: 4,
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
  closeButton: {
    flex: 1,
  },
  downloadButton: {
    flex: 1,
    marginLeft: 8,
  },
  claimDetailCard: {
    marginBottom: 16,
  },
  denialSection: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
  },
  denialTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#F44336',
    marginBottom: 8,
  },
  denialText: {
    fontSize: 14,
    color: '#F44336',
    lineHeight: 20,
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

export default InsuranceScreen;