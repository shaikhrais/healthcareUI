import BaseController from '../BaseController.js';
import BillingModel from '../billing/BillingModel.js';
import { Platform } from 'react-native';
import NetInfo from '@react-native-community/netinfo';

class BillingController extends BaseController {
  constructor() {
    super();
    this.model = new BillingModel();
    this.currentFilters = {
      status: null,
      dateFrom: null,
      dateTo: null,
      amountMin: null,
      amountMax: null
    };
  }

  // Initialize billing system
  async initializeBilling(patientId) {
    try {
      this.emit('loading', true);

      // Check network status
      const networkState = await NetInfo.fetch();
      this.isOnline = networkState.isConnected;

      // Load billing overview
      const overview = await this.loadBillingOverview(patientId);

      this.emit('billingInitialized', overview);
      this.emit('loading', false);

      return overview;
    } catch (error) {
      this.handleError(error, 'Failed to initialize billing');
      this.emit('loading', false);
      throw error;
    }
  }

  // Load billing overview
  async loadBillingOverview(patientId) {
    try {
      const overview = await this.model.getBillingOverview(patientId);

      // Enhance overview with formatted data
      const enhancedOverview = {
        ...overview,
        formattedBalance: this.model.formatCurrency(overview.totalBalance),
        formattedPaidThisYear: this.model.formatCurrency(overview.paidThisYear),
        formattedAverageMonthly: this.model.formatCurrency(overview.averageMonthlySpend),
        overdueInvoices: overview.invoices?.filter(inv =>
          inv.status === this.model.invoiceStatus.OVERDUE
        ).length || 0
      };

      this.emit('overviewLoaded', enhancedOverview);
      return enhancedOverview;
    } catch (error) {
      throw this.handleError(error, 'Failed to load billing overview');
    }
  }

  // Load invoices with current filters
  async loadInvoices(patientId, filters = {}) {
    try {
      this.currentFilters = { ...this.currentFilters, ...filters };

      const invoices = await this.model.getInvoices(patientId, this.currentFilters);

      // Enhance invoices with additional data
      const enhancedInvoices = invoices.map(invoice => ({
        ...invoice,
        formattedAmount: this.model.formatCurrency(invoice.amount),
        formattedDate: this.model.formatInvoiceDate(invoice.date),
        daysOverdue: this.model.calculateDaysOverdue(invoice.dueDate),
        statusColor: this.model.getInvoiceStatusColor(invoice.status),
        isOverdue: invoice.status === this.model.invoiceStatus.OVERDUE
      }));

      this.emit('invoicesLoaded', enhancedInvoices);
      return enhancedInvoices;
    } catch (error) {
      throw this.handleError(error, 'Failed to load invoices');
    }
  }

  // Load payment history
  async loadPaymentHistory(patientId, page = 1) {
    try {
      this.emit('loading', true);

      const payments = await this.model.getPaymentHistory(patientId, page);

      // Enhance payments with formatted data
      const enhancedPayments = payments.map(payment => ({
        ...payment,
        formattedAmount: this.model.formatCurrency(payment.amount),
        formattedDate: new Date(payment.date).toLocaleDateString(),
        statusColor: this.model.getPaymentStatusColor(payment.status),
        methodDisplay: this.model.getPaymentMethodDisplayInfo(payment.method)
      }));

      this.emit('paymentsLoaded', enhancedPayments);
      return enhancedPayments;
    } catch (error) {
      this.handleError(error, 'Failed to load payment history');
    } finally {
      this.emit('loading', false);
    }
  }

  // Load insurance information
  async loadInsuranceInfo(patientId) {
    try {
      this.emit('loading', true);

      const insurance = await this.model.getInsuranceInfo(patientId);
      this.emit('insuranceLoaded', insurance);

      return insurance;
    } catch (error) {
      this.handleError(error, 'Failed to load insurance information');
    } finally {
      this.emit('loading', false);
    }
  }

  // Process payment
  async processPayment(patientId, paymentData) {
    try {
      // Validate payment data
      const validation = this.model.validatePaymentData(paymentData);
      if (!validation.isValid) {
        this.emit('validationError', validation.errors);
        return;
      }

      this.emit('processing', true);

      // Encrypt sensitive payment data
      const encryptedData = await this.model.encryptPaymentData(paymentData);

      const result = await this.model.processPayment(patientId, {
        ...paymentData,
        encryptedData
      });

      this.emit('paymentProcessed', result);
      this.emit('showMessage', {
        type: 'success',
        message: `Payment of ${this.model.formatCurrency(paymentData.amount)} processed successfully`
      });

      // Refresh billing overview
      await this.loadBillingOverview(patientId);

      return result;
    } catch (error) {
      this.handleError(error, 'Failed to process payment');

      // Save offline if network error
      if (!this.isOnline) {
        await this.model.savePaymentOffline({ patientId, ...paymentData });
        this.emit('paymentSavedOffline', paymentData);
        this.emit('showMessage', {
          type: 'info',
          message: 'Payment saved offline. Will process when online.'
        });
      } else {
        this.emit('showMessage', {
          type: 'error',
          message: error.message
        });
      }
    } finally {
      this.emit('processing', false);
    }
  }

  // Setup payment method
  async setupPaymentMethod(patientId, paymentMethodData) {
    try {
      this.emit('settingUp', true);

      const result = await this.model.setupPaymentMethod(patientId, paymentMethodData);

      this.emit('paymentMethodSetup', result);
      this.emit('showMessage', {
        type: 'success',
        message: 'Payment method added successfully'
      });

      return result;
    } catch (error) {
      this.handleError(error, 'Failed to setup payment method');
      this.emit('showMessage', {
        type: 'error',
        message: error.message
      });
    } finally {
      this.emit('settingUp', false);
    }
  }

  // Load payment methods
  async loadPaymentMethods(patientId) {
    try {
      const methods = await this.model.getPaymentMethods(patientId);

      // Enhance methods with display info
      const enhancedMethods = methods.map(method => ({
        ...method,
        displayInfo: this.model.getPaymentMethodDisplayInfo(method),
        requiresSecurity: this.model.requiresAdditionalSecurity(method.type)
      }));

      this.emit('paymentMethodsLoaded', enhancedMethods);
      return enhancedMethods;
    } catch (error) {
      this.handleError(error, 'Failed to load payment methods');
    }
  }

  // Delete payment method
  async deletePaymentMethod(patientId, paymentMethodId) {
    try {
      await this.model.deletePaymentMethod(patientId, paymentMethodId);

      this.emit('paymentMethodDeleted', paymentMethodId);
      this.emit('showMessage', {
        type: 'success',
        message: 'Payment method removed successfully'
      });
    } catch (error) {
      this.handleError(error, 'Failed to delete payment method');
      this.emit('showMessage', {
        type: 'error',
        message: error.message
      });
    }
  }

  // Create payment plan
  async createPaymentPlan(patientId, planData) {
    try {
      this.emit('creating', true);

      const plan = await this.model.createPaymentPlan(patientId, planData);

      this.emit('paymentPlanCreated', plan);
      this.emit('showMessage', {
        type: 'success',
        message: 'Payment plan created successfully'
      });

      return plan;
    } catch (error) {
      this.handleError(error, 'Failed to create payment plan');
      this.emit('showMessage', {
        type: 'error',
        message: error.message
      });
    } finally {
      this.emit('creating', false);
    }
  }

  // Load payment plans
  async loadPaymentPlans(patientId) {
    try {
      const plans = await this.model.getPaymentPlans(patientId);

      // Enhance plans with calculated data
      const enhancedPlans = plans.map(plan => ({
        ...plan,
        formattedTotalAmount: this.model.formatCurrency(plan.totalAmount),
        formattedMonthlyPayment: this.model.formatCurrency(plan.monthlyPayment),
        completedInstallments: plan.installments?.filter(inst => inst.status === 'paid').length || 0,
        progressPercentage: plan.installments ?
          (plan.installments.filter(inst => inst.status === 'paid').length / plan.installments.length) * 100 : 0
      }));

      this.emit('paymentPlansLoaded', enhancedPlans);
      return enhancedPlans;
    } catch (error) {
      this.handleError(error, 'Failed to load payment plans');
    }
  }

  // Download invoice
  async downloadInvoice(invoiceId, format = 'pdf') {
    try {
      this.emit('downloading', true);

      const result = await this.model.downloadInvoice(invoiceId, format);

      this.emit('invoiceDownloaded', result);
      this.emit('showMessage', {
        type: 'success',
        message: 'Invoice downloaded successfully'
      });

      return result;
    } catch (error) {
      this.handleError(error, 'Failed to download invoice');
      this.emit('showMessage', {
        type: 'error',
        message: error.message
      });
    } finally {
      this.emit('downloading', false);
    }
  }

  // Get invoice details
  async getInvoiceDetails(invoiceId) {
    try {
      this.emit('loading', true);

      const details = await this.model.getInvoiceDetails(invoiceId);

      // Enhance details with formatted data
      const enhancedDetails = {
        ...details,
        formattedAmount: this.model.formatCurrency(details.amount),
        formattedDate: this.model.formatInvoiceDate(details.date),
        formattedDueDate: this.model.formatInvoiceDate(details.dueDate),
        daysOverdue: this.model.calculateDaysOverdue(details.dueDate),
        statusColor: this.model.getInvoiceStatusColor(details.status),
        lineItems: details.lineItems?.map(item => ({
          ...item,
          formattedAmount: this.model.formatCurrency(item.amount)
        })) || []
      };

      this.emit('invoiceDetailsLoaded', enhancedDetails);
      return enhancedDetails;
    } catch (error) {
      this.handleError(error, 'Failed to load invoice details');
    } finally {
      this.emit('loading', false);
    }
  }

  // Submit insurance claim
  async submitInsuranceClaim(patientId, claimData) {
    try {
      this.emit('submitting', true);

      const result = await this.model.submitInsuranceClaim(patientId, claimData);

      this.emit('claimSubmitted', result);
      this.emit('showMessage', {
        type: 'success',
        message: 'Insurance claim submitted successfully'
      });

      return result;
    } catch (error) {
      this.handleError(error, 'Failed to submit insurance claim');
      this.emit('showMessage', {
        type: 'error',
        message: error.message
      });
    } finally {
      this.emit('submitting', false);
    }
  }

  // Load insurance claims
  async loadInsuranceClaims(patientId, status = null) {
    try {
      const claims = await this.model.getInsuranceClaims(patientId, status);
      this.emit('claimsLoaded', claims);

      return claims;
    } catch (error) {
      this.handleError(error, 'Failed to load insurance claims');
    }
  }

  // Sync offline payments when coming back online
  async syncOfflinePayments() {
    try {
      this.emit('syncing', true);

      const syncedCount = await this.model.syncOfflinePayments();

      if (syncedCount > 0) {
        this.emit('syncComplete', syncedCount);
        this.emit('showMessage', {
          type: 'success',
          message: `${syncedCount} offline payments synced successfully`
        });

        // Refresh billing data
        const patientId = this.getCurrentPatientId();
        await this.loadBillingOverview(patientId);
      }

      return syncedCount;
    } catch (error) {
      this.handleError(error, 'Failed to sync offline payments');
    } finally {
      this.emit('syncing', false);
    }
  }

  // Update filters
  updateFilters(newFilters) {
    this.currentFilters = { ...this.currentFilters, ...newFilters };
    this.emit('filtersUpdated', this.currentFilters);
  }

  // Clear filters
  clearFilters() {
    this.currentFilters = {
      status: null,
      dateFrom: null,
      dateTo: null,
      amountMin: null,
      amountMax: null
    };
    this.emit('filtersCleared', this.currentFilters);
  }

  // Get current patient ID (helper method)
  getCurrentPatientId() {
    // This would be implemented based on auth context
    return 'current_patient';
  }

  // Calculate total outstanding balance
  calculateTotalBalance(invoices) {
    return invoices
      .filter(invoice => invoice.status !== this.model.invoiceStatus.PAID)
      .reduce((total, invoice) => total + invoice.amount, 0);
  }

  // Get upcoming payments
  getUpcomingPayments(paymentPlans) {
    const upcoming = [];

    paymentPlans.forEach(plan => {
      const nextInstallment = plan.installments?.find(inst =>
        inst.status === 'pending' &&
        new Date(inst.dueDate) > new Date()
      );

      if (nextInstallment) {
        upcoming.push({
          planId: plan.id,
          installmentNumber: nextInstallment.installmentNumber,
          amount: nextInstallment.amount,
          dueDate: nextInstallment.dueDate,
          formattedAmount: this.model.formatCurrency(nextInstallment.amount),
          formattedDueDate: this.model.formatInvoiceDate(nextInstallment.dueDate)
        });
      }
    });

    return upcoming.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  }

  // Validate insurance data
  validateInsuranceData(data) {
    return this.model.validateInsuranceData(data);
  }

  // Get payment method types
  getPaymentMethodTypes() {
    return Object.values(this.model.paymentMethods);
  }

  // Get invoice status types
  getInvoiceStatuses() {
    return Object.values(this.model.invoiceStatus);
  }

  // Get payment status types
  getPaymentStatuses() {
    return Object.values(this.model.paymentStatus);
  }

  // Format currency (convenience method)
  formatCurrency(amount, currency = 'USD') {
    return this.model.formatCurrency(amount, currency);
  }

  // Calculate payment plan preview
  calculatePaymentPlanPreview(totalAmount, numberOfInstallments, interestRate = 0) {
    return this.model.calculatePaymentPlan(totalAmount, numberOfInstallments, interestRate);
  }
}

export default BillingController;