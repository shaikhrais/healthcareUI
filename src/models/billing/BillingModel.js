import BaseModel from '../BaseModel.js';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

class BillingModel extends BaseModel {
  constructor() {
    super();
    this.paymentMethods = {
      CREDIT_CARD: 'credit_card',
      DEBIT_CARD: 'debit_card',
      BANK_ACCOUNT: 'bank_account',
      PAYPAL: 'paypal',
      APPLE_PAY: 'apple_pay',
      GOOGLE_PAY: 'google_pay'
    };

    this.paymentStatus = {
      PENDING: 'pending',
      PROCESSING: 'processing',
      COMPLETED: 'completed',
      FAILED: 'failed',
      CANCELLED: 'cancelled',
      REFUNDED: 'refunded'
    };

    this.invoiceStatus = {
      UNPAID: 'unpaid',
      PAID: 'paid',
      OVERDUE: 'overdue',
      PARTIALLY_PAID: 'partially_paid'
    };
  }

  // Get billing overview for a patient
  async getBillingOverview(patientId) {
    try {
      const response = await this.apiRequest(`/api/patients/${patientId}/billing/overview`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load billing overview');
    }
  }

  // Get invoices for a patient
  async getInvoices(patientId, filters = {}) {
    try {
      const endpoint = `/api/patients/${patientId}/invoices`;
      const params = new URLSearchParams();

      if (filters.status) params.append('status', filters.status);
      if (filters.dateFrom) params.append('date_from', filters.dateFrom);
      if (filters.dateTo) params.append('date_to', filters.dateTo);
      if (filters.amountMin) params.append('amount_min', filters.amountMin);
      if (filters.amountMax) params.append('amount_max', filters.amountMax);

      const response = await this.apiRequest(`${endpoint}?${params.toString()}`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load invoices');
    }
  }

  // Get payment history
  async getPaymentHistory(patientId, page = 1, limit = 20) {
    try {
      const endpoint = `/api/patients/${patientId}/payments`;
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString()
      });

      const response = await this.apiRequest(`${endpoint}?${params.toString()}`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load payment history');
    }
  }

  // Get insurance information
  async getInsuranceInfo(patientId) {
    try {
      const response = await this.apiRequest(`/api/patients/${patientId}/insurance`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load insurance information');
    }
  }

  // Process payment
  async processPayment(patientId, paymentData) {
    try {
      const response = await this.apiRequest(`/api/patients/${patientId}/payments`, {
        method: 'POST',
        body: JSON.stringify({
          ...paymentData,
          timestamp: new Date().toISOString()
        }),
        headers: {
          'Content-Type': 'application/json'
        }
      });

      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to process payment');
    }
  }

  // Setup payment method
  async setupPaymentMethod(patientId, paymentMethodData) {
    try {
      const response = await this.apiRequest(`/api/patients/${patientId}/payment-methods`, {
        method: 'POST',
        body: JSON.stringify({
          ...paymentMethodData,
          createdAt: new Date().toISOString()
        }),
        headers: {
          'Content-Type': 'application/json'
        }
      });

      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to setup payment method');
    }
  }

  // Get saved payment methods
  async getPaymentMethods(patientId) {
    try {
      const response = await this.apiRequest(`/api/patients/${patientId}/payment-methods`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load payment methods');
    }
  }

  // Delete payment method
  async deletePaymentMethod(patientId, paymentMethodId) {
    try {
      const response = await this.apiRequest(`/api/patients/${patientId}/payment-methods/${paymentMethodId}`, {
        method: 'DELETE'
      });

      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to delete payment method');
    }
  }

  // Create payment plan
  async createPaymentPlan(patientId, planData) {
    try {
      const response = await this.apiRequest(`/api/patients/${patientId}/payment-plans`, {
        method: 'POST',
        body: JSON.stringify({
          ...planData,
          createdAt: new Date().toISOString()
        }),
        headers: {
          'Content-Type': 'application/json'
        }
      });

      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to create payment plan');
    }
  }

  // Get payment plans
  async getPaymentPlans(patientId) {
    try {
      const response = await this.apiRequest(`/api/patients/${patientId}/payment-plans`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load payment plans');
    }
  }

  // Download invoice/receipt
  async downloadInvoice(invoiceId, format = 'pdf') {
    try {
      const response = await this.apiRequest(`/api/invoices/${invoiceId}/download?format=${format}`, {
        responseType: 'blob'
      });

      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to download invoice');
    }
  }

  // Get invoice details
  async getInvoiceDetails(invoiceId) {
    try {
      const response = await this.apiRequest(`/api/invoices/${invoiceId}`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load invoice details');
    }
  }

  // Submit insurance claim
  async submitInsuranceClaim(patientId, claimData) {
    try {
      const response = await this.apiRequest(`/api/patients/${patientId}/insurance-claims`, {
        method: 'POST',
        body: JSON.stringify({
          ...claimData,
          submittedAt: new Date().toISOString()
        }),
        headers: {
          'Content-Type': 'application/json'
        }
      });

      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to submit insurance claim');
    }
  }

  // Get insurance claims
  async getInsuranceClaims(patientId, status = null) {
    try {
      const endpoint = `/api/patients/${patientId}/insurance-claims`;
      const params = status ? `?status=${status}` : '';

      const response = await this.apiRequest(`${endpoint}${params}`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load insurance claims');
    }
  }

  // Validate payment data
  validatePaymentData(data) {
    const errors = [];

    if (!data.amount || data.amount <= 0) {
      errors.push('Payment amount must be greater than 0');
    }

    if (!data.paymentMethodId && !data.paymentMethod) {
      errors.push('Payment method is required');
    }

    if (data.paymentMethod) {
      if (data.paymentMethod.type === this.paymentMethods.CREDIT_CARD ||
          data.paymentMethod.type === this.paymentMethods.DEBIT_CARD) {
        if (!data.paymentMethod.cardNumber || !/^\d{13,19}$/.test(data.paymentMethod.cardNumber.replace(/\s/g, ''))) {
          errors.push('Valid card number is required');
        }
        if (!data.paymentMethod.expiryMonth || !data.paymentMethod.expiryYear) {
          errors.push('Card expiry date is required');
        }
        if (!data.paymentMethod.cvv || !/^\d{3,4}$/.test(data.paymentMethod.cvv)) {
          errors.push('Valid CVV is required');
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Format currency
  formatCurrency(amount, currency = 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  }

  // Calculate payment plan installments
  calculatePaymentPlan(totalAmount, numberOfInstallments, interestRate = 0) {
    const principal = totalAmount / numberOfInstallments;
    const installments = [];

    for (let i = 0; i < numberOfInstallments; i++) {
      const dueDate = new Date();
      dueDate.setMonth(dueDate.getMonth() + i + 1);

      installments.push({
        installmentNumber: i + 1,
        amount: principal,
        dueDate: dueDate.toISOString(),
        status: 'pending'
      });
    }

    return {
      totalAmount,
      numberOfInstallments,
      installments,
      monthlyPayment: principal
    };
  }

  // Encrypt payment data (client-side encryption)
  async encryptPaymentData(paymentData) {
    try {
      // This would implement proper encryption for PCI compliance
      // For now, return placeholder
      return btoa(JSON.stringify(paymentData));
    } catch (error) {
      throw this.handleError(error, 'Failed to encrypt payment data');
    }
  }

  // Decrypt payment data
  async decryptPaymentData(encryptedData) {
    try {
      // This would implement proper decryption
      // For now, return placeholder
      return JSON.parse(atob(encryptedData));
    } catch (error) {
      throw this.handleError(error, 'Failed to decrypt payment data');
    }
  }

  // Offline payment storage
  async savePaymentOffline(paymentData) {
    try {
      const offlinePayments = await this.getOfflinePayments();
      offlinePayments.push({
        ...paymentData,
        offline: true,
        timestamp: new Date().toISOString()
      });

      await SecureStore.setItemAsync('offline_payments', JSON.stringify(offlinePayments));
      return true;
    } catch (error) {
      throw this.handleError(error, 'Failed to save payment offline');
    }
  }

  async getOfflinePayments() {
    try {
      const payments = await SecureStore.getItemAsync('offline_payments');
      return payments ? JSON.parse(payments) : [];
    } catch (error) {
      return [];
    }
  }

  async syncOfflinePayments() {
    try {
      const offlinePayments = await this.getOfflinePayments();

      for (const payment of offlinePayments) {
        try {
          await this.processPayment(payment.patientId, payment);
        } catch (error) {
          console.warn('Failed to sync payment:', error);
        }
      }

      // Clear offline payments after sync
      await SecureStore.deleteItemAsync('offline_payments');
      return offlinePayments.length;
    } catch (error) {
      throw this.handleError(error, 'Failed to sync offline payments');
    }
  }

  // Get payment method display info
  getPaymentMethodDisplayInfo(method) {
    const displays = {
      [this.paymentMethods.CREDIT_CARD]: {
        icon: 'credit-card',
        label: `•••• •••• •••• ${method.lastFour}`,
        type: 'Credit Card'
      },
      [this.paymentMethods.DEBIT_CARD]: {
        icon: 'credit-card-outline',
        label: `•••• •••• •••• ${method.lastFour}`,
        type: 'Debit Card'
      },
      [this.paymentMethods.BANK_ACCOUNT]: {
        icon: 'bank',
        label: `••••${method.lastFour}`,
        type: 'Bank Account'
      },
      [this.paymentMethods.PAYPAL]: {
        icon: 'paypal',
        label: method.email || 'PayPal',
        type: 'PayPal'
      },
      [this.paymentMethods.APPLE_PAY]: {
        icon: 'apple',
        label: 'Apple Pay',
        type: 'Apple Pay'
      },
      [this.paymentMethods.GOOGLE_PAY]: {
        icon: 'google',
        label: 'Google Pay',
        type: 'Google Pay'
      }
    };

    return displays[method.type] || { icon: 'credit-card', label: 'Unknown', type: 'Unknown' };
  }

  // Check if payment method requires additional security
  requiresAdditionalSecurity(methodType) {
    return [
      this.paymentMethods.CREDIT_CARD,
      this.paymentMethods.DEBIT_CARD,
      this.paymentMethods.BANK_ACCOUNT
    ].includes(methodType);
  }

  // Validate insurance information
  validateInsuranceData(data) {
    const errors = [];

    if (!data.providerName) {
      errors.push('Insurance provider name is required');
    }

    if (!data.policyNumber) {
      errors.push('Policy number is required');
    }

    if (!data.groupNumber) {
      errors.push('Group number is required');
    }

    if (!data.subscriberId) {
      errors.push('Subscriber ID is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Format invoice date
  formatInvoiceDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  // Calculate days overdue
  calculateDaysOverdue(dueDate) {
    const due = new Date(dueDate);
    const today = new Date();
    const diffTime = today - due;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  }

  // Get invoice status color
  getInvoiceStatusColor(status) {
    const colors = {
      [this.invoiceStatus.UNPAID]: '#FF9800',
      [this.invoiceStatus.PAID]: '#4CAF50',
      [this.invoiceStatus.OVERDUE]: '#F44336',
      [this.invoiceStatus.PARTIALLY_PAID]: '#2196F3'
    };

    return colors[status] || '#9E9E9E';
  }

  // Get payment status color
  getPaymentStatusColor(status) {
    const colors = {
      [this.paymentStatus.PENDING]: '#FF9800',
      [this.paymentStatus.PROCESSING]: '#2196F3',
      [this.paymentStatus.COMPLETED]: '#4CAF50',
      [this.paymentStatus.FAILED]: '#F44336',
      [this.paymentStatus.CANCELLED]: '#9E9E9E',
      [this.paymentStatus.REFUNDED]: '#9C27B0'
    };

    return colors[status] || '#9E9E9E';
  }
}

export default BillingModel;