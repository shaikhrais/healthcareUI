import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Platform, Alert } from 'react-native';
import { Text, Card, Title, Paragraph, Button, Chip, Divider, List } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import BillingController from '../../controllers/billing/BillingController';
import BaseView from '../../views/BaseView';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';

class InvoiceDetailScreen extends BaseView {
  constructor(props) {
    super(props);
    this.controller = new BillingController();
    this.state = {
      ...this.state,
      invoice: null,
      loading: false,
      invoiceId: this.props.route?.params?.invoiceId,
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.setupController();
    if (this.state.invoiceId) {
      this.loadInvoiceDetails();
    }
  }

  setupController() {
    this.controller.on('loading', (loading) => this.setState({ loading }));
    this.controller.on('invoiceDetailsLoaded', (invoice) => this.setState({ invoice }));
    this.controller.on('paymentProcessed', (payment) => {
      this.showMessage('Payment processed successfully', 'success');
      this.loadInvoiceDetails(); // Refresh invoice data
    });
    this.controller.on('invoiceDownloaded', (result) => {
      this.showMessage('Invoice downloaded successfully', 'success');
    });
    this.controller.on('showMessage', (message) => this.showMessage(message.message, message.type));
  }

  async loadInvoiceDetails() {
    try {
      const patientId = this.getCurrentPatientId();
      await this.controller.loadInvoiceDetails(patientId, this.state.invoiceId);
    } catch (error) {
      this.showMessage('Failed to load invoice details', 'error');
    }
  }

  getCurrentPatientId() {
    return this.props.route?.params?.patientId || 'current_patient';
  }

  handlePayInvoice = () => {
    const { invoice } = this.state;
    if (!invoice) return;

    // Navigate to payment screen or show payment modal
    this.props.navigation?.navigate('Billing', {
      screen: 'Payment',
      params: {
        invoiceId: invoice.id,
        amount: invoice.amount,
        patientId: this.getCurrentPatientId()
      }
    });
  };

  handleDownloadInvoice = async () => {
    try {
      await this.controller.downloadInvoice(this.state.invoiceId);
    } catch (error) {
      this.showMessage('Failed to download invoice', 'error');
    }
  };

  handleContactSupport = () => {
    // Navigate to support/contact screen
    this.props.navigation?.navigate('Support', {
      context: 'billing',
      invoiceId: this.state.invoiceId
    });
  };

  handleDisputeInvoice = () => {
    Alert.alert(
      'Dispute Invoice',
      'Are you sure you want to dispute this invoice? Our billing team will review your claim.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Dispute',
          onPress: () => {
            // Navigate to dispute form
            this.props.navigation?.navigate('DisputeForm', {
              invoiceId: this.state.invoiceId,
              patientId: this.getCurrentPatientId()
            });
          }
        }
      ]
    );
  };

  renderInvoiceHeader() {
    const { invoice } = this.state;
    if (!invoice) return null;

    return (
      <Card style={styles.headerCard}>
        <Card.Content>
          <View style={styles.headerTop}>
            <View style={styles.headerInfo}>
              <Title>Invoice #{invoice.id}</Title>
              <Paragraph>Issued: {this.controller.model.formatInvoiceDate(invoice.issueDate)}</Paragraph>
              <Paragraph>Due: {this.controller.model.formatInvoiceDate(invoice.dueDate)}</Paragraph>
            </View>
            <View style={styles.headerAmount}>
              <Text style={styles.amountText}>
                {this.controller.formatCurrency(invoice.amount)}
              </Text>
              <Chip
                size="small"
                style={{
                  backgroundColor: invoice.statusColor,
                  marginTop: 8
                }}
              >
                {invoice.status}
              </Chip>
            </View>
          </View>

          {invoice.isOverdue && (
            <View style={styles.overdueNotice}>
              <MaterialCommunityIcons name="alert-circle" size={20} color="#F44336" />
              <Text style={styles.overdueText}>
                This invoice is {invoice.daysOverdue} days overdue
              </Text>
            </View>
          )}
        </Card.Content>
      </Card>
    );
  }

  renderInvoiceDetails() {
    const { invoice } = this.state;
    if (!invoice) return null;

    return (
      <Card style={styles.detailsCard}>
        <Card.Title title="Invoice Details" />
        <Card.Content>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Patient:</Text>
            <Text style={styles.detailValue}>{invoice.patientName}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Provider:</Text>
            <Text style={styles.detailValue}>{invoice.providerName}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Service Period:</Text>
            <Text style={styles.detailValue}>
              {this.controller.model.formatInvoiceDate(invoice.serviceStartDate)} - {this.controller.model.formatInvoiceDate(invoice.serviceEndDate)}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Insurance Applied:</Text>
            <Text style={styles.detailValue}>
              {invoice.insuranceApplied ? this.controller.formatCurrency(invoice.insuranceApplied) : 'None'}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Patient Responsibility:</Text>
            <Text style={styles.detailValue}>
              {this.controller.formatCurrency(invoice.patientResponsibility)}
            </Text>
          </View>

          {invoice.adjustments && invoice.adjustments.length > 0 && (
            <View style={styles.adjustmentsSection}>
              <Text style={styles.sectionTitle}>Adjustments</Text>
              {invoice.adjustments.map((adjustment, index) => (
                <View key={index} style={styles.adjustmentRow}>
                  <Text style={styles.adjustmentDescription}>{adjustment.description}</Text>
                  <Text style={styles.adjustmentAmount}>
                    {adjustment.type === 'credit' ? '-' : '+'}{this.controller.formatCurrency(adjustment.amount)}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </Card.Content>
      </Card>
    );
  }

  renderLineItems() {
    const { invoice } = this.state;
    if (!invoice || !invoice.lineItems) return null;

    return (
      <Card style={styles.lineItemsCard}>
        <Card.Title title="Services & Charges" />
        <Card.Content>
          {invoice.lineItems.map((item, index) => (
            <View key={index} style={styles.lineItem}>
              <View style={styles.lineItemInfo}>
                <Text style={styles.lineItemCode}>{item.code}</Text>
                <Text style={styles.lineItemDescription}>{item.description}</Text>
                <Text style={styles.lineItemDate}>
                  {this.controller.model.formatInvoiceDate(item.serviceDate)}
                </Text>
              </View>
              <View style={styles.lineItemAmount}>
                <Text style={styles.lineItemQuantity}>Qty: {item.quantity}</Text>
                <Text style={styles.lineItemUnitPrice}>
                  {this.controller.formatCurrency(item.unitPrice)}
                </Text>
                <Text style={styles.lineItemTotal}>
                  {this.controller.formatCurrency(item.total)}
                </Text>
              </View>
            </View>
          ))}

          <Divider style={styles.divider} />

          <View style={styles.totalsSection}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal:</Text>
              <Text style={styles.totalValue}>
                {this.controller.formatCurrency(invoice.subtotal)}
              </Text>
            </View>

            {invoice.tax > 0 && (
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Tax:</Text>
                <Text style={styles.totalValue}>
                  {this.controller.formatCurrency(invoice.tax)}
                </Text>
              </View>
            )}

            {invoice.insuranceApplied > 0 && (
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Insurance Adjustment:</Text>
                <Text style={styles.totalValue}>
                  -{this.controller.formatCurrency(invoice.insuranceApplied)}
                </Text>
              </View>
            )}

            <Divider style={styles.divider} />

            <View style={styles.totalRow}>
              <Text style={styles.finalTotalLabel}>Total Amount Due:</Text>
              <Text style={styles.finalTotalValue}>
                {this.controller.formatCurrency(invoice.amount)}
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>
    );
  }

  renderPaymentHistory() {
    const { invoice } = this.state;
    if (!invoice || !invoice.payments || invoice.payments.length === 0) return null;

    return (
      <Card style={styles.paymentsCard}>
        <Card.Title title="Payment History" />
        <Card.Content>
          {invoice.payments.map((payment, index) => (
            <View key={index} style={styles.paymentItem}>
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentMethod}>
                  {payment.methodDisplay.label}
                </Text>
                <Text style={styles.paymentDate}>
                  {this.controller.model.formatInvoiceDate(payment.date)}
                </Text>
                <Text style={styles.paymentReference}>
                  Ref: {payment.referenceNumber}
                </Text>
              </View>
              <View style={styles.paymentAmount}>
                <Text style={styles.paymentAmountText}>
                  {this.controller.formatCurrency(payment.amount)}
                </Text>
                <Chip
                  size="small"
                  style={{
                    backgroundColor: payment.status === 'completed' ? '#E8F5E8' : '#FFF3E0'
                  }}
                >
                  {payment.status}
                </Chip>
              </View>
            </View>
          ))}
        </Card.Content>
      </Card>
    );
  }

  renderInsuranceInfo() {
    const { invoice } = this.state;
    if (!invoice || !invoice.insuranceInfo) return null;

    return (
      <Card style={styles.insuranceCard}>
        <Card.Title title="Insurance Information" />
        <Card.Content>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Insurance Provider:</Text>
            <Text style={styles.detailValue}>{invoice.insuranceInfo.providerName}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Policy Number:</Text>
            <Text style={styles.detailValue}>{invoice.insuranceInfo.policyNumber}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Claim Number:</Text>
            <Text style={styles.detailValue}>{invoice.insuranceInfo.claimNumber}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Coverage Applied:</Text>
            <Text style={styles.detailValue}>
              {this.controller.formatCurrency(invoice.insuranceApplied)}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Status:</Text>
            <Chip
              size="small"
              style={{
                backgroundColor: invoice.insuranceInfo.status === 'approved' ? '#E8F5E8' :
                               invoice.insuranceInfo.status === 'pending' ? '#FFF3E0' : '#FFEBEE'
              }}
            >
              {invoice.insuranceInfo.status}
            </Chip>
          </View>
        </Card.Content>
      </Card>
    );
  }

  renderActionButtons() {
    const { invoice } = this.state;
    if (!invoice) return null;

    return (
      <Card style={styles.actionsCard}>
        <Card.Content>
          <View style={styles.actionButtons}>
            {invoice.status !== 'paid' && (
              <Button
                mode="contained"
                onPress={this.handlePayInvoice}
                style={styles.payButton}
                icon="credit-card"
              >
                Pay Invoice
              </Button>
            )}

            <Button
              mode="outlined"
              onPress={this.handleDownloadInvoice}
              style={styles.downloadButton}
              icon="download"
            >
              Download PDF
            </Button>
          </View>

          <View style={styles.secondaryActions}>
            <Button
              mode="text"
              onPress={this.handleContactSupport}
              style={styles.supportButton}
              icon="phone"
            >
              Contact Support
            </Button>

            <Button
              mode="text"
              onPress={this.handleDisputeInvoice}
              style={styles.disputeButton}
              icon="alert-circle"
            >
              Dispute Invoice
            </Button>
          </View>
        </Card.Content>
      </Card>
    );
  }

  render() {
    const { invoice, loading } = this.state;

    if (loading && !invoice) {
      return (
        <SafeAreaView style={styles.container}>
          <View style={styles.loadingContainer}>
            <Text>Loading invoice details...</Text>
          </View>
        </SafeAreaView>
      );
    }

    if (!invoice) {
      return (
        <SafeAreaView style={styles.container}>
          <View style={styles.errorContainer}>
            <MaterialCommunityIcons name="file-document-outline" size={64} color="#BDBDBD" />
            <Title style={styles.errorTitle}>Invoice Not Found</Title>
            <Paragraph style={styles.errorText}>
              The requested invoice could not be found.
            </Paragraph>
            <Button
              mode="contained"
              onPress={() => this.props.navigation?.goBack()}
              style={styles.backButton}
            >
              Go Back
            </Button>
          </View>
        </SafeAreaView>
      );
    }

    return (
      <SafeAreaView style={styles.container}>
        <ScrollView style={styles.scrollView}>
          {this.renderInvoiceHeader()}
          {this.renderInvoiceDetails()}
          {this.renderLineItems()}
          {this.renderPaymentHistory()}
          {this.renderInsuranceInfo()}
          {this.renderActionButtons()}
        </ScrollView>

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
  scrollView: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  backButton: {
    marginTop: 16,
  },
  headerCard: {
    marginBottom: 16,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headerInfo: {
    flex: 1,
  },
  headerAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1976D2',
  },
  overdueNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    padding: 12,
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
  },
  overdueText: {
    marginLeft: 8,
    color: '#F44336',
    fontWeight: '500',
  },
  detailsCard: {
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
  adjustmentsSection: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  adjustmentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  adjustmentDescription: {
    flex: 1,
    fontSize: 14,
  },
  adjustmentAmount: {
    fontSize: 14,
    fontWeight: '500',
  },
  lineItemsCard: {
    marginBottom: 16,
  },
  lineItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  lineItemInfo: {
    flex: 1,
  },
  lineItemCode: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  lineItemDescription: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 4,
  },
  lineItemDate: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  lineItemAmount: {
    alignItems: 'flex-end',
  },
  lineItemQuantity: {
    fontSize: 14,
    color: '#666',
  },
  lineItemUnitPrice: {
    fontSize: 14,
    color: '#666',
  },
  lineItemTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
  },
  totalsSection: {
    marginTop: 16,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  totalValue: {
    fontSize: 16,
  },
  finalTotalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  finalTotalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1976D2',
  },
  divider: {
    marginVertical: 8,
  },
  paymentsCard: {
    marginBottom: 16,
  },
  paymentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  paymentInfo: {
    flex: 1,
  },
  paymentMethod: {
    fontSize: 16,
    fontWeight: '500',
  },
  paymentDate: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  paymentReference: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  paymentAmount: {
    alignItems: 'flex-end',
  },
  paymentAmountText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  insuranceCard: {
    marginBottom: 16,
  },
  actionsCard: {
    marginBottom: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  payButton: {
    flex: 1,
    marginRight: 8,
  },
  downloadButton: {
    flex: 1,
    marginLeft: 8,
  },
  secondaryActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  supportButton: {
    flex: 1,
    marginRight: 8,
  },
  disputeButton: {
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

export default InvoiceDetailScreen;