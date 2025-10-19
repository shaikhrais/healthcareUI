import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Platform, Alert } from 'react-native';
import { Text, Card, Title, Paragraph, Button, TextInput, Portal, Modal, RadioButton, Chip, ProgressBar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import BillingController from '../../controllers/billing/BillingController';
import BaseView from '../../views/BaseView';
import { MaterialCommunityIcons } from '@expo/vector-icons';

class PaymentPlanScreen extends BaseView {
  constructor(props) {
    super(props);
    this.controller = new BillingController();
    this.state = {
      ...this.state,
      paymentPlans: [],
      showCreateModal: false,
      showDetailModal: false,
      selectedPlan: null,
      loading: false,
      // Create plan form
      invoiceId: '',
      totalAmount: '',
      numberOfInstallments: '',
      startDate: '',
      description: '',
      // Available invoices for plan creation
      availableInvoices: [],
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.setupController();
    this.loadPaymentPlans();
    this.loadAvailableInvoices();
  }

  setupController() {
    this.controller.on('loading', (loading) => this.setState({ loading }));
    this.controller.on('paymentPlansLoaded', (plans) => this.setState({ paymentPlans: plans }));
    this.controller.on('paymentPlanCreated', (plan) => {
      this.setState({ showCreateModal: false });
      this.resetForm();
      this.showMessage('Payment plan created successfully', 'success');
    });
    this.controller.on('paymentPlanUpdated', (plan) => {
      this.showMessage('Payment plan updated successfully', 'success');
    });
    this.controller.on('invoicesLoaded', (invoices) => this.setState({ availableInvoices: invoices }));
    this.controller.on('showMessage', (message) => this.showMessage(message.message, message.type));
  }

  async loadPaymentPlans() {
    try {
      const patientId = this.getCurrentPatientId();
      await this.controller.loadPaymentPlans(patientId);
    } catch (error) {
      this.showMessage('Failed to load payment plans', 'error');
    }
  }

  async loadAvailableInvoices() {
    try {
      const patientId = this.getCurrentPatientId();
      await this.controller.loadInvoices(patientId);
    } catch (error) {
      // Invoices might not be available, that's ok
    }
  }

  getCurrentPatientId() {
    return this.props.route?.params?.patientId || 'current_patient';
  }

  resetForm() {
    this.setState({
      invoiceId: '',
      totalAmount: '',
      numberOfInstallments: '',
      startDate: '',
      description: '',
    });
  }

  handleCreatePlan = () => {
    this.resetForm();
    this.setState({ showCreateModal: true });
  };

  handleViewPlanDetails = (plan) => {
    this.setState({ selectedPlan: plan, showDetailModal: true });
  };

  handleCreatePlanSubmit = async () => {
    const { invoiceId, totalAmount, numberOfInstallments, startDate, description } = this.state;

    if (!invoiceId || !totalAmount || !numberOfInstallments) {
      this.showMessage('Please fill in all required fields', 'warning');
      return;
    }

    const patientId = this.getCurrentPatientId();

    try {
      await this.controller.createPaymentPlan(patientId, {
        invoiceId,
        totalAmount: parseFloat(totalAmount),
        numberOfInstallments: parseInt(numberOfInstallments),
        startDate: startDate || new Date().toISOString().split('T')[0],
        description: description || `Payment plan for invoice ${invoiceId}`,
      });
    } catch (error) {
      this.showMessage('Failed to create payment plan', 'error');
    }
  };

  handleMakePayment = async (planId, installmentId) => {
    try {
      const patientId = this.getCurrentPatientId();
      await this.controller.makeInstallmentPayment(patientId, planId, installmentId);
    } catch (error) {
      this.showMessage('Failed to process payment', 'error');
    }
  };

  handleCancelPlan = async (planId) => {
    Alert.alert(
      'Cancel Payment Plan',
      'Are you sure you want to cancel this payment plan? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          style: 'destructive',
          onPress: async () => {
            try {
              const patientId = this.getCurrentPatientId();
              await this.controller.cancelPaymentPlan(patientId, planId);
            } catch (error) {
              this.showMessage('Failed to cancel payment plan', 'error');
            }
          }
        }
      ]
    );
  };

  calculateMonthlyPayment = () => {
    const { totalAmount, numberOfInstallments } = this.state;
    if (totalAmount && numberOfInstallments) {
      const amount = parseFloat(totalAmount);
      const installments = parseInt(numberOfInstallments);
      return (amount / installments).toFixed(2);
    }
    return '0.00';
  };

  renderPaymentPlans() {
    const { paymentPlans } = this.state;

    if (paymentPlans.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="calendar-clock" size={64} color="#BDBDBD" />
          <Title style={styles.emptyTitle}>No Payment Plans</Title>
          <Paragraph style={styles.emptyText}>
            Create a payment plan to spread out large medical bills over time.
          </Paragraph>
          <Button
            mode="contained"
            onPress={this.handleCreatePlan}
            style={styles.createFirstButton}
          >
            Create Payment Plan
          </Button>
        </View>
      );
    }

    return (
      <ScrollView style={styles.scrollView}>
        {paymentPlans.map((plan, index) => (
          <Card key={index} style={styles.planCard}>
            <Card.Content>
              <View style={styles.planHeader}>
                <View style={styles.planInfo}>
                  <Title>Payment Plan #{plan.id}</Title>
                  <Paragraph>{plan.description}</Paragraph>
                  <Text style={styles.planDates}>
                    Started: {new Date(plan.startDate).toLocaleDateString()}
                  </Text>
                </View>
                <View style={styles.planAmount}>
                  <Text style={styles.totalAmount}>
                    {this.controller.formatCurrency(plan.totalAmount)}
                  </Text>
                  <Text style={styles.monthlyAmount}>
                    {this.controller.formatCurrency(plan.monthlyPayment)}/month
                  </Text>
                </View>
              </View>

              <View style={styles.planProgress}>
                <View style={styles.progressHeader}>
                  <Text style={styles.progressText}>
                    {plan.completedInstallments} of {plan.installments?.length || 0} payments completed
                  </Text>
                  <Text style={styles.progressPercent}>
                    {plan.progressPercentage}%
                  </Text>
                </View>
                <ProgressBar
                  progress={plan.progressPercentage / 100}
                  color="#4CAF50"
                  style={styles.progressBar}
                />
              </View>

              <View style={styles.planStatus}>
                <Chip
                  size="small"
                  style={{
                    backgroundColor: plan.status === 'active' ? '#E8F5E8' :
                                   plan.status === 'completed' ? '#E3F2FD' : '#FFEBEE'
                  }}
                >
                  {plan.status.charAt(0).toUpperCase() + plan.status.slice(1)}
                </Chip>
                {plan.nextPaymentDate && (
                  <Text style={styles.nextPayment}>
                    Next payment: {new Date(plan.nextPaymentDate).toLocaleDateString()}
                  </Text>
                )}
              </View>

              <View style={styles.planActions}>
                <Button
                  mode="outlined"
                  onPress={() => this.handleViewPlanDetails(plan)}
                  style={styles.viewButton}
                >
                  View Details
                </Button>
                {plan.status === 'active' && (
                  <Button
                    mode="outlined"
                    onPress={() => this.handleCancelPlan(plan.id)}
                    style={styles.cancelButton}
                  >
                    Cancel Plan
                  </Button>
                )}
              </View>
            </Card.Content>
          </Card>
        ))}
      </ScrollView>
    );
  }

  renderCreatePlanModal() {
    const { showCreateModal, availableInvoices } = this.state;

    return (
      <Portal>
        <Modal
          visible={showCreateModal}
          onDismiss={() => this.setState({ showCreateModal: false })}
          contentContainerStyle={styles.modalContainer}
        >
          <Title style={styles.modalTitle}>Create Payment Plan</Title>

          <ScrollView style={styles.modalScrollView}>
            {/* Invoice Selection */}
            <Text style={styles.sectionTitle}>Select Invoice</Text>
            {availableInvoices.filter(inv => inv.status !== 'paid').map((invoice) => (
              <Card
                key={invoice.id}
                style={[
                  styles.invoiceSelectCard,
                  this.state.invoiceId === invoice.id.toString() && styles.selectedInvoiceCard
                ]}
                onPress={() => this.setState({
                  invoiceId: invoice.id.toString(),
                  totalAmount: invoice.amount.toString()
                })}
              >
                <Card.Content style={styles.invoiceSelectContent}>
                  <View style={styles.invoiceSelectInfo}>
                    <Text style={styles.invoiceSelectTitle}>Invoice #{invoice.id}</Text>
                    <Text style={styles.invoiceSelectDate}>
                      Due: {this.controller.model.formatInvoiceDate(invoice.dueDate)}
                    </Text>
                  </View>
                  <Text style={styles.invoiceSelectAmount}>
                    {this.controller.formatCurrency(invoice.amount)}
                  </Text>
                </Card.Content>
              </Card>
            ))}

            {/* Plan Details */}
            <TextInput
              label="Total Amount"
              value={this.state.totalAmount}
              onChangeText={(text) => this.setState({ totalAmount: text })}
              keyboardType="numeric"
              style={styles.input}
              editable={false} // Auto-filled from invoice
            />

            <TextInput
              label="Number of Installments"
              value={this.state.numberOfInstallments}
              onChangeText={(text) => this.setState({ numberOfInstallments: text.replace(/\D/g, '') })}
              keyboardType="numeric"
              style={styles.input}
              placeholder="e.g., 12"
            />

            {this.state.totalAmount && this.state.numberOfInstallments && (
              <Card style={styles.calculationCard}>
                <Card.Content>
                  <Text style={styles.calculationText}>
                    Monthly Payment: {this.controller.formatCurrency(parseFloat(this.calculateMonthlyPayment()))}
                  </Text>
                  <Text style={styles.calculationSubtext}>
                    Total of {this.state.numberOfInstallments} payments
                  </Text>
                </Card.Content>
              </Card>
            )}

            <TextInput
              label="Start Date (Optional)"
              value={this.state.startDate}
              onChangeText={(text) => this.setState({ startDate: text })}
              placeholder="YYYY-MM-DD"
              style={styles.input}
            />

            <TextInput
              label="Description (Optional)"
              value={this.state.description}
              onChangeText={(text) => this.setState({ description: text })}
              multiline
              numberOfLines={3}
              style={styles.input}
            />
          </ScrollView>

          <View style={styles.modalActions}>
            <Button
              onPress={() => this.setState({ showCreateModal: false })}
              style={styles.cancelButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={this.handleCreatePlanSubmit}
              disabled={!this.state.invoiceId || !this.state.totalAmount || !this.state.numberOfInstallments}
              style={styles.createButton}
            >
              Create Plan
            </Button>
          </View>
        </Modal>
      </Portal>
    );
  }

  renderPlanDetailModal() {
    const { showDetailModal, selectedPlan } = this.state;

    if (!selectedPlan) return null;

    return (
      <Portal>
        <Modal
          visible={showDetailModal}
          onDismiss={() => this.setState({ showDetailModal: false, selectedPlan: null })}
          contentContainerStyle={styles.detailModalContainer}
        >
          <Title style={styles.modalTitle}>Payment Plan Details</Title>

          <ScrollView style={styles.modalScrollView}>
            {/* Plan Summary */}
            <Card style={styles.summaryCard}>
              <Card.Content>
                <Title>Plan #{selectedPlan.id}</Title>
                <Paragraph>{selectedPlan.description}</Paragraph>
                <View style={styles.summaryDetails}>
                  <Text style={styles.summaryLabel}>Total Amount:</Text>
                  <Text style={styles.summaryValue}>
                    {this.controller.formatCurrency(selectedPlan.totalAmount)}
                  </Text>
                </View>
                <View style={styles.summaryDetails}>
                  <Text style={styles.summaryLabel}>Monthly Payment:</Text>
                  <Text style={styles.summaryValue}>
                    {this.controller.formatCurrency(selectedPlan.monthlyPayment)}
                  </Text>
                </View>
                <View style={styles.summaryDetails}>
                  <Text style={styles.summaryLabel}>Start Date:</Text>
                  <Text style={styles.summaryValue}>
                    {new Date(selectedPlan.startDate).toLocaleDateString()}
                  </Text>
                </View>
                <View style={styles.summaryDetails}>
                  <Text style={styles.summaryLabel}>Status:</Text>
                  <Chip
                    size="small"
                    style={{
                      backgroundColor: selectedPlan.status === 'active' ? '#E8F5E8' :
                                     selectedPlan.status === 'completed' ? '#E3F2FD' : '#FFEBEE'
                    }}
                  >
                    {selectedPlan.status.charAt(0).toUpperCase() + selectedPlan.status.slice(1)}
                  </Chip>
                </View>
              </Card.Content>
            </Card>

            {/* Installments */}
            <Text style={styles.sectionTitle}>Payment Schedule</Text>
            {selectedPlan.installments?.map((installment, index) => (
              <Card key={index} style={styles.installmentCard}>
                <Card.Content>
                  <View style={styles.installmentHeader}>
                    <View style={styles.installmentInfo}>
                      <Text style={styles.installmentTitle}>
                        Payment {index + 1}
                      </Text>
                      <Text style={styles.installmentDate}>
                        Due: {new Date(installment.dueDate).toLocaleDateString()}
                      </Text>
                    </View>
                    <View style={styles.installmentAmount}>
                      <Text style={styles.amountText}>
                        {this.controller.formatCurrency(installment.amount)}
                      </Text>
                      <Chip
                        size="small"
                        style={{
                          backgroundColor: installment.status === 'paid' ? '#E8F5E8' :
                                         installment.status === 'overdue' ? '#FFEBEE' : '#FFF3E0'
                        }}
                      >
                        {installment.status}
                      </Chip>
                    </View>
                  </View>
                  {installment.status === 'pending' && selectedPlan.status === 'active' && (
                    <Button
                      mode="contained"
                      onPress={() => this.handleMakePayment(selectedPlan.id, installment.id)}
                      style={styles.payButton}
                    >
                      Pay Now
                    </Button>
                  )}
                  {installment.paidDate && (
                    <Text style={styles.paidDate}>
                      Paid on: {new Date(installment.paidDate).toLocaleDateString()}
                    </Text>
                  )}
                </Card.Content>
              </Card>
            ))}
          </ScrollView>

          <View style={styles.modalActions}>
            <Button
              onPress={() => this.setState({ showDetailModal: false, selectedPlan: null })}
              style={styles.closeButton}
            >
              Close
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
          <Title style={styles.headerTitle}>Payment Plans</Title>
          <Button
            mode="contained"
            onPress={this.handleCreatePlan}
            icon="plus"
            style={styles.createButton}
          >
            Create Plan
          </Button>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {this.renderPaymentPlans()}
        </View>

        {/* Modals */}
        {this.renderCreatePlanModal()}
        {this.renderPlanDetailModal()}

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
  createButton: {
    marginLeft: 16,
  },
  content: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  planCard: {
    marginBottom: 12,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  planInfo: {
    flex: 1,
  },
  planDates: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  planAmount: {
    alignItems: 'flex-end',
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976D2',
  },
  monthlyAmount: {
    fontSize: 14,
    color: '#666',
  },
  planProgress: {
    marginBottom: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressText: {
    fontSize: 14,
  },
  progressPercent: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  progressBar: {
    height: 8,
  },
  planStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  nextPayment: {
    fontSize: 14,
    color: '#666',
  },
  planActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  viewButton: {
    flex: 1,
    marginRight: 8,
  },
  cancelButton: {
    flex: 1,
    marginLeft: 8,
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
  createFirstButton: {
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
    maxHeight: '95%',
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  invoiceSelectCard: {
    marginBottom: 8,
  },
  selectedInvoiceCard: {
    borderColor: '#2196F3',
    borderWidth: 2,
  },
  invoiceSelectContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  invoiceSelectInfo: {
    flex: 1,
  },
  invoiceSelectTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  invoiceSelectDate: {
    fontSize: 14,
    color: '#666',
  },
  invoiceSelectAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
  },
  input: {
    marginBottom: 12,
  },
  calculationCard: {
    marginBottom: 12,
    backgroundColor: '#E3F2FD',
  },
  calculationText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976D2',
  },
  calculationSubtext: {
    fontSize: 14,
    color: '#666',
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
  createButton: {
    flex: 1,
    marginLeft: 8,
  },
  closeButton: {
    flex: 1,
  },
  summaryCard: {
    marginBottom: 16,
  },
  summaryDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  summaryLabel: {
    fontWeight: '500',
  },
  summaryValue: {
    color: '#1976D2',
  },
  installmentCard: {
    marginBottom: 8,
  },
  installmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  installmentInfo: {
    flex: 1,
  },
  installmentTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  installmentDate: {
    fontSize: 14,
    color: '#666',
  },
  installmentAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
  },
  payButton: {
    marginTop: 8,
  },
  paidDate: {
    fontSize: 14,
    color: '#4CAF50',
    marginTop: 8,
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

export default PaymentPlanScreen;