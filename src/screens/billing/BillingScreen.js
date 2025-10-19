import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Platform, Alert } from 'react-native';
import { Text, Card, Title, Paragraph, Chip, Searchbar, FAB, Portal, Modal, Button, TextInput, List, Divider } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import BillingController from '../../controllers/billing/BillingController';
import BaseView from '../../views/BaseView';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import NetInfo from '@react-native-community/netinfo';

class BillingScreen extends BaseView {
  constructor(props) {
    super(props);
    this.controller = new BillingController();
    this.state = {
      ...this.state,
      activeTab: 'overview',
      overview: null,
      invoices: [],
      payments: [],
      paymentMethods: [],
      paymentPlans: [],
      insurance: null,
      loading: false,
      refreshing: false,
      showPaymentModal: false,
      showPaymentMethodModal: false,
      showPaymentPlanModal: false,
      selectedInvoice: null,
      paymentAmount: '',
      selectedPaymentMethod: null,
      isOnline: true,
      syncing: false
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
    this.controller.on('billingInitialized', (overview) => this.setState({ overview }));
    this.controller.on('overviewLoaded', (overview) => this.setState({ overview }));
    this.controller.on('invoicesLoaded', (invoices) => this.setState({ invoices }));
    this.controller.on('paymentsLoaded', (payments) => this.setState({ payments }));
    this.controller.on('paymentMethodsLoaded', (methods) => this.setState({ paymentMethods: methods }));
    this.controller.on('paymentPlansLoaded', (plans) => this.setState({ paymentPlans: plans }));
    this.controller.on('insuranceLoaded', (insurance) => this.setState({ insurance }));
    this.controller.on('syncComplete', (count) => {
      this.setState({ syncing: false });
      this.showMessage(`${count} payments synced`, 'success');
    });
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
        this.syncOfflinePayments();
      }
    });
  }

  async loadInitialData() {
    try {
      const patientId = this.getCurrentPatientId();
      await this.controller.initializeBilling(patientId);
    } catch (error) {
      this.showMessage('Failed to load billing data', 'error');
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
        case 'invoices':
          await this.controller.loadInvoices(patientId);
          break;
        case 'payments':
          await this.controller.loadPaymentHistory(patientId);
          break;
        case 'methods':
          await this.controller.loadPaymentMethods(patientId);
          break;
        case 'plans':
          await this.controller.loadPaymentPlans(patientId);
          break;
        case 'insurance':
          await this.controller.loadInsuranceInfo(patientId);
          break;
      }
    } catch (error) {
      this.showMessage(`Failed to load ${tab} data`, 'error');
    }
  }

  handleRefresh = async () => {
    this.setState({ refreshing: true });
    await this.loadInitialData();
    this.setState({ refreshing: false });
  };

  handlePayInvoice = (invoice) => {
    this.setState({
      selectedInvoice: invoice,
      paymentAmount: invoice.amount.toString(),
      showPaymentModal: true
    });
  };

  handlePaymentSubmit = async () => {
    const { selectedInvoice, paymentAmount, selectedPaymentMethod } = this.state;

    if (!selectedPaymentMethod) {
      this.showMessage('Please select a payment method', 'warning');
      return;
    }

    if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
      this.showMessage('Please enter a valid payment amount', 'warning');
      return;
    }

    const patientId = this.getCurrentPatientId();

    try {
      await this.controller.processPayment(patientId, {
        invoiceId: selectedInvoice.id,
        amount: parseFloat(paymentAmount),
        paymentMethodId: selectedPaymentMethod.id,
        description: `Payment for invoice ${selectedInvoice.id}`
      });

      this.setState({
        showPaymentModal: false,
        selectedInvoice: null,
        paymentAmount: '',
        selectedPaymentMethod: null
      });
    } catch (error) {
      this.showMessage('Payment failed', 'error');
    }
  };

  handleDownloadInvoice = async (invoiceId) => {
    try {
      await this.controller.downloadInvoice(invoiceId);
    } catch (error) {
      this.showMessage('Failed to download invoice', 'error');
    }
  };

  syncOfflinePayments = async () => {
    this.setState({ syncing: true });
    await this.controller.syncOfflinePayments();
  };

  renderOverview() {
    const { overview } = this.state;

    if (!overview) {
      return (
        <View style={styles.loadingContainer}>
          <Text>Loading billing overview...</Text>
        </View>
      );
    }

    return (
      <ScrollView style={styles.scrollView}>
        <View style={styles.overviewContainer}>
          {/* Balance Summary */}
          <Card style={styles.summaryCard}>
            <Card.Content>
              <Title style={styles.balanceTitle}>Current Balance</Title>
              <Paragraph style={styles.balanceAmount}>{overview.formattedBalance}</Paragraph>
              {overview.overdueInvoices > 0 && (
                <Chip icon="alert-circle" style={styles.overdueChip}>
                  {overview.overdueInvoices} overdue
                </Chip>
              )}
            </Card.Content>
          </Card>

          {/* Quick Stats */}
          <View style={styles.statsContainer}>
            <Card style={styles.statCard}>
              <Card.Content>
                <Title style={styles.statNumber}>{overview.invoices?.length || 0}</Title>
                <Paragraph>Total Invoices</Paragraph>
              </Card.Content>
            </Card>
            <Card style={styles.statCard}>
              <Card.Content>
                <Title style={styles.statNumber}>{overview.formattedPaidThisYear}</Title>
                <Paragraph>Paid This Year</Paragraph>
              </Card.Content>
            </Card>
            <Card style={styles.statCard}>
              <Card.Content>
                <Title style={styles.statNumber}>{overview.formattedAverageMonthly}</Title>
                <Paragraph>Avg Monthly</Paragraph>
              </Card.Content>
            </Card>
          </View>

          {/* Recent Activity */}
          <Card style={styles.sectionCard}>
            <Card.Title title="Recent Invoices" />
            <Card.Content>
              {overview.recentInvoices?.slice(0, 3).map((invoice, index) => (
                <View key={index} style={styles.recentItem}>
                  <View style={styles.recentItemContent}>
                    <Text style={styles.recentItemTitle}>
                      Invoice #{invoice.id}
                    </Text>
                    <Text style={styles.recentItemDate}>
                      {this.controller.model.formatInvoiceDate(invoice.date)}
                    </Text>
                  </View>
                  <View style={styles.recentItemActions}>
                    <Text style={styles.recentItemAmount}>
                      {this.controller.formatCurrency(invoice.amount)}
                    </Text>
                    <Chip
                      size="small"
                      style={{ backgroundColor: invoice.statusColor }}
                    >
                      {invoice.status}
                    </Chip>
                  </View>
                </View>
              ))}
            </Card.Content>
          </Card>
        </View>
      </ScrollView>
    );
  }

  renderInvoices() {
    const { invoices } = this.state;

    return (
      <ScrollView style={styles.scrollView}>
        {invoices.map((invoice, index) => (
          <Card key={index} style={styles.invoiceCard}>
            <Card.Content>
              <View style={styles.invoiceHeader}>
                <View style={styles.invoiceInfo}>
                  <Title>Invoice #{invoice.id}</Title>
                  <Paragraph>{invoice.formattedDate}</Paragraph>
                  <Paragraph>Due: {this.controller.model.formatInvoiceDate(invoice.dueDate)}</Paragraph>
                </View>
                <View style={styles.invoiceAmount}>
                  <Text style={styles.amountText}>{invoice.formattedAmount}</Text>
                  <Chip
                    size="small"
                    style={{ backgroundColor: invoice.statusColor }}
                  >
                    {invoice.status}
                  </Chip>
                  {invoice.isOverdue && (
                    <Text style={styles.overdueText}>
                      {invoice.daysOverdue} days overdue
                    </Text>
                  )}
                </View>
              </View>

              <View style={styles.invoiceActions}>
                {invoice.status !== 'paid' && (
                  <Button
                    mode="contained"
                    onPress={() => this.handlePayInvoice(invoice)}
                    style={styles.payButton}
                  >
                    Pay Now
                  </Button>
                )}
                <Button
                  mode="outlined"
                  onPress={() => this.handleDownloadInvoice(invoice.id)}
                  style={styles.downloadButton}
                >
                  Download
                </Button>
              </View>
            </Card.Content>
          </Card>
        ))}
      </ScrollView>
    );
  }

  renderPayments() {
    const { payments } = this.state;

    return (
      <ScrollView style={styles.scrollView}>
        {payments.map((payment, index) => (
          <Card key={index} style={styles.paymentCard}>
            <Card.Content>
              <View style={styles.paymentHeader}>
                <MaterialCommunityIcons
                  name={payment.methodDisplay.icon}
                  size={24}
                  color="#1976D2"
                />
                <View style={styles.paymentInfo}>
                  <Text style={styles.paymentMethod}>
                    {payment.methodDisplay.label}
                  </Text>
                  <Text style={styles.paymentDate}>{payment.formattedDate}</Text>
                </View>
                <View style={styles.paymentAmount}>
                  <Text style={styles.amountText}>{payment.formattedAmount}</Text>
                  <Chip
                    size="small"
                    style={{ backgroundColor: payment.statusColor }}
                  >
                    {payment.status}
                  </Chip>
                </View>
              </View>
              {payment.description && (
                <Paragraph style={styles.paymentDescription}>
                  {payment.description}
                </Paragraph>
              )}
            </Card.Content>
          </Card>
        ))}
      </ScrollView>
    );
  }

  renderPaymentMethods() {
    const { paymentMethods } = this.state;

    return (
      <ScrollView style={styles.scrollView}>
        {paymentMethods.map((method, index) => (
          <Card key={index} style={styles.methodCard}>
            <Card.Content>
              <View style={styles.methodHeader}>
                <MaterialCommunityIcons
                  name={method.displayInfo.icon}
                  size={24}
                  color="#1976D2"
                />
                <View style={styles.methodInfo}>
                  <Text style={styles.methodLabel}>{method.displayInfo.label}</Text>
                  <Text style={styles.methodType}>{method.displayInfo.type}</Text>
                </View>
                <Chip
                  size="small"
                  style={method.isDefault ? styles.defaultChip : styles.secondaryChip}
                >
                  {method.isDefault ? 'Default' : 'Secondary'}
                </Chip>
              </View>
            </Card.Content>
          </Card>
        ))}

        <Button
          mode="outlined"
          onPress={() => this.setState({ showPaymentMethodModal: true })}
          style={styles.addMethodButton}
          icon="plus"
        >
          Add Payment Method
        </Button>
      </ScrollView>
    );
  }

  renderPaymentPlans() {
    const { paymentPlans } = this.state;

    return (
      <ScrollView style={styles.scrollView}>
        {paymentPlans.map((plan, index) => (
          <Card key={index} style={styles.planCard}>
            <Card.Content>
              <View style={styles.planHeader}>
                <View style={styles.planInfo}>
                  <Title>Payment Plan #{plan.id}</Title>
                  <Paragraph>{plan.description}</Paragraph>
                </View>
                <View style={styles.planAmount}>
                  <Text style={styles.totalAmount}>{plan.formattedTotalAmount}</Text>
                  <Text style={styles.monthlyAmount}>
                    {plan.formattedMonthlyPayment}/month
                  </Text>
                </View>
              </View>

              <View style={styles.planProgress}>
                <Text style={styles.progressText}>
                  {plan.completedInstallments} of {plan.installments?.length || 0} payments completed
                </Text>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${plan.progressPercentage}%` }
                    ]}
                  />
                </View>
              </View>
            </Card.Content>
          </Card>
        ))}

        <Button
          mode="outlined"
          onPress={() => this.setState({ showPaymentPlanModal: true })}
          style={styles.createPlanButton}
          icon="plus"
        >
          Create Payment Plan
        </Button>
      </ScrollView>
    );
  }

  renderInsurance() {
    const { insurance } = this.state;

    if (!insurance) {
      return (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="shield-account" size={64} color="#BDBDBD" />
          <Title style={styles.emptyTitle}>No Insurance Information</Title>
          <Paragraph style={styles.emptyText}>
            Insurance information will appear here when available.
          </Paragraph>
        </View>
      );
    }

    return (
      <ScrollView style={styles.scrollView}>
        <Card style={styles.insuranceCard}>
          <Card.Content>
            <Title>{insurance.providerName}</Title>
            <Paragraph>Policy #: {insurance.policyNumber}</Paragraph>
            <Paragraph>Group #: {insurance.groupNumber}</Paragraph>
            <Paragraph>Subscriber ID: {insurance.subscriberId}</Paragraph>

            <View style={styles.insuranceDetails}>
              <Text style={styles.detailLabel}>Coverage Type:</Text>
              <Text style={styles.detailValue}>{insurance.coverageType}</Text>

              <Text style={styles.detailLabel}>Effective Date:</Text>
              <Text style={styles.detailValue}>
                {new Date(insurance.effectiveDate).toLocaleDateString()}
              </Text>

              <Text style={styles.detailLabel}>Expiration Date:</Text>
              <Text style={styles.detailValue}>
                {new Date(insurance.expirationDate).toLocaleDateString()}
              </Text>
            </View>
          </Card.Content>
        </Card>
      </ScrollView>
    );
  }

  renderTabs() {
    const tabs = [
      { key: 'overview', label: 'Overview', icon: 'view-dashboard' },
      { key: 'invoices', label: 'Invoices', icon: 'receipt' },
      { key: 'payments', label: 'Payments', icon: 'payment' },
      { key: 'methods', label: 'Methods', icon: 'credit-card' },
      { key: 'plans', label: 'Plans', icon: 'calendar-clock' },
      { key: 'insurance', label: 'Insurance', icon: 'shield-account' }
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

  renderPaymentModal() {
    const { showPaymentModal, selectedInvoice, paymentAmount, paymentMethods, selectedPaymentMethod } = this.state;

    return (
      <Portal>
        <Modal
          visible={showPaymentModal}
          onDismiss={() => this.setState({
            showPaymentModal: false,
            selectedInvoice: null,
            paymentAmount: '',
            selectedPaymentMethod: null
          })}
          contentContainerStyle={styles.modalContainer}
        >
          <Title style={styles.modalTitle}>Make Payment</Title>

          {selectedInvoice && (
            <Card style={styles.invoiceSummary}>
              <Card.Content>
                <Text>Invoice #{selectedInvoice.id}</Text>
                <Text style={styles.invoiceAmount}>
                  Amount Due: {this.controller.formatCurrency(selectedInvoice.amount)}
                </Text>
              </Card.Content>
            </Card>
          )}

          <TextInput
            label="Payment Amount"
            value={paymentAmount}
            onChangeText={(text) => this.setState({ paymentAmount: text })}
            keyboardType="numeric"
            style={styles.amountInput}
          />

          <Text style={styles.sectionTitle}>Payment Method</Text>
          {paymentMethods.map((method) => (
            <Card
              key={method.id}
              style={[
                styles.methodSelectCard,
                selectedPaymentMethod?.id === method.id && styles.selectedMethodCard
              ]}
              onPress={() => this.setState({ selectedPaymentMethod: method })}
            >
              <Card.Content style={styles.methodSelectContent}>
                <MaterialCommunityIcons
                  name={method.displayInfo.icon}
                  size={24}
                  color="#1976D2"
                />
                <View style={styles.methodSelectInfo}>
                  <Text style={styles.methodSelectLabel}>
                    {method.displayInfo.label}
                  </Text>
                  <Text style={styles.methodSelectType}>
                    {method.displayInfo.type}
                  </Text>
                </View>
                {selectedPaymentMethod?.id === method.id && (
                  <MaterialCommunityIcons name="check-circle" size={24} color="#4CAF50" />
                )}
              </Card.Content>
            </Card>
          ))}

          <View style={styles.modalActions}>
            <Button
              onPress={() => this.setState({
                showPaymentModal: false,
                selectedInvoice: null,
                paymentAmount: '',
                selectedPaymentMethod: null
              })}
              style={styles.cancelButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={this.handlePaymentSubmit}
              disabled={!selectedPaymentMethod || !paymentAmount}
              style={styles.payButton}
            >
              Pay {paymentAmount ? this.controller.formatCurrency(parseFloat(paymentAmount)) : ''}
            </Button>
          </View>
        </Modal>
      </Portal>
    );
  }

  render() {
    const { loading, refreshing, isOnline, syncing } = this.state;

    return (
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Title style={styles.headerTitle}>Billing</Title>
          {!isOnline && (
            <Chip icon="wifi-off" style={styles.offlineChip}>
              Offline Mode
            </Chip>
          )}
          {syncing && (
            <Chip icon="sync" style={styles.syncingChip}>
              Syncing...
            </Chip>
          )}
        </View>

        {/* Tabs */}
        {this.renderTabs()}

        {/* Content */}
        <View style={styles.content}>
          {this.renderTabContent()}
        </View>

        {/* Payment Modal */}
        {this.renderPaymentModal()}

        {/* FAB for Quick Actions */}
        <FAB
          icon="plus"
          onPress={() => this.setState({ showPaymentModal: true })}
          style={styles.fab}
        />

        {/* Sync FAB for offline mode */}
        {!isOnline && (
          <FAB
            icon="sync"
            onPress={this.syncOfflinePayments}
            loading={syncing}
            style={styles.syncFab}
          />
        )}

        {/* Loading Overlay */}
        {loading && (
          <View style={styles.loadingOverlay}>
            <Text>Loading billing data...</Text>
          </View>
        )}
      </SafeAreaView>
    );
  }

  renderTabContent() {
    const { activeTab } = this.state;

    switch (activeTab) {
      case 'overview':
        return this.renderOverview();
      case 'invoices':
        return this.renderInvoices();
      case 'payments':
        return this.renderPayments();
      case 'methods':
        return this.renderPaymentMethods();
      case 'plans':
        return this.renderPaymentPlans();
      case 'insurance':
        return this.renderInsurance();
      default:
        return this.renderOverview();
    }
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
  syncingChip: {
    backgroundColor: '#E3F2FD',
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
  summaryCard: {
    marginBottom: 16,
    backgroundColor: '#E3F2FD',
  },
  balanceTitle: {
    color: '#1976D2',
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1976D2',
    marginTop: 8,
  },
  overdueChip: {
    backgroundColor: '#FFEBEE',
    marginTop: 8,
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  recentItemContent: {
    flex: 1,
  },
  recentItemTitle: {
    fontWeight: '500',
  },
  recentItemDate: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  recentItemActions: {
    alignItems: 'flex-end',
  },
  recentItemAmount: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  invoiceCard: {
    marginBottom: 12,
  },
  invoiceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  invoiceInfo: {
    flex: 1,
  },
  invoiceAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976D2',
  },
  overdueText: {
    fontSize: 12,
    color: '#F44336',
    marginTop: 4,
  },
  invoiceActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  payButton: {
    flex: 1,
    marginRight: 8,
  },
  downloadButton: {
    flex: 1,
    marginLeft: 8,
  },
  paymentCard: {
    marginBottom: 12,
  },
  paymentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentInfo: {
    flex: 1,
    marginLeft: 12,
  },
  paymentMethod: {
    fontSize: 16,
    fontWeight: '500',
  },
  paymentDate: {
    fontSize: 14,
    color: '#666',
  },
  paymentAmount: {
    alignItems: 'flex-end',
  },
  paymentDescription: {
    marginTop: 8,
    fontStyle: 'italic',
  },
  methodCard: {
    marginBottom: 12,
  },
  methodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  methodInfo: {
    flex: 1,
    marginLeft: 12,
  },
  methodLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  methodType: {
    fontSize: 14,
    color: '#666',
  },
  defaultChip: {
    backgroundColor: '#E8F5E8',
  },
  secondaryChip: {
    backgroundColor: '#F5F5F5',
  },
  addMethodButton: {
    marginTop: 16,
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
    marginTop: 12,
  },
  progressText: {
    fontSize: 14,
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
  },
  createPlanButton: {
    marginTop: 16,
  },
  insuranceCard: {
    marginBottom: 16,
  },
  insuranceDetails: {
    marginTop: 16,
  },
  detailLabel: {
    fontWeight: 'bold',
    marginTop: 8,
  },
  detailValue: {
    marginBottom: 8,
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
  },
  modalContainer: {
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
  invoiceSummary: {
    margin: 16,
    marginTop: 0,
  },
  invoiceAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976D2',
    marginTop: 8,
  },
  amountInput: {
    margin: 16,
    marginTop: 0,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    margin: 16,
    marginBottom: 8,
  },
  methodSelectCard: {
    marginHorizontal: 16,
    marginBottom: 8,
  },
  selectedMethodCard: {
    borderColor: '#2196F3',
    borderWidth: 2,
  },
  methodSelectContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  methodSelectInfo: {
    flex: 1,
    marginLeft: 12,
  },
  methodSelectLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  methodSelectType: {
    fontSize: 14,
    color: '#666',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
  },
  cancelButton: {
    flex: 1,
    marginRight: 8,
  },
  payButton: {
    flex: 1,
    marginLeft: 8,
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default BillingScreen;