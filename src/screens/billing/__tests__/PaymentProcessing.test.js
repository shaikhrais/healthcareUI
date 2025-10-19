/**
 * PaymentProcessing.test.js
 * Comprehensive test suite for payment processing and security
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import PaymentProcessing from '../billing/PaymentProcessing';
import CoreLibrary from '../../../core/registry';

// Mock dependencies
jest.mock('../../../core/registry');
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
}));

// Mock Alert
const mockAlert = jest.spyOn(Alert, 'alert');

// Mock expo-crypto for encryption
jest.mock('expo-crypto', () => ({
  digestStringAsync: jest.fn(),
  randomBytesAsync: jest.fn(),
}));

// Mock expo-secure-store for token storage
jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

describe('PaymentProcessing', () => {
  const mockPatient = {
    id: 'pat-1',
    name: 'John Doe',
    dateOfBirth: '1985-03-15',
    gender: 'male',
  };

  const mockUser = {
    id: 'prov-1',
    name: 'Dr. Sarah Johnson',
    specialty: 'family-medicine',
    role: 'physician',
  };

  const mockPaymentMethods = [
    {
      id: 'pm-1',
      type: 'credit_card',
      lastFour: '4242',
      brand: 'visa',
      expiryMonth: 12,
      expiryYear: 2025,
      isDefault: true,
      status: 'active',
    },
    {
      id: 'pm-2',
      type: 'bank_account',
      lastFour: '1234',
      bankName: 'Chase Bank',
      accountType: 'checking',
      isDefault: false,
      status: 'active',
    },
  ];

  const mockCharges = [
    {
      id: 'charge-1',
      amount: 100.00,
      description: 'Office Visit - March 15, 2024',
      status: 'pending',
      dateOfService: '2024-03-15',
    },
    {
      id: 'charge-2',
      amount: 25.00,
      description: 'Lab Work - HbA1c',
      status: 'pending',
      dateOfService: '2024-03-15',
    },
  ];

  const mockPaymentIntent = {
    id: 'pi_1234567890',
    clientSecret: 'pi_1234567890_secret_abcdef',
    amount: 12500, // $125.00 in cents
    currency: 'usd',
    status: 'requires_payment_method',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.payments = {
      getPaymentMethods: jest.fn().mockResolvedValue(mockPaymentMethods),
      addPaymentMethod: jest.fn(),
      updatePaymentMethod: jest.fn(),
      deletePaymentMethod: jest.fn(),
      processPayment: jest.fn(),
      createPaymentIntent: jest.fn().mockResolvedValue(mockPaymentIntent),
      confirmPayment: jest.fn(),
      getPaymentHistory: jest.fn(),
      refundPayment: jest.fn(),
      validatePaymentMethod: jest.fn(),
      tokenizeCard: jest.fn(),
      getPaymentToken: jest.fn(),
    };
    CoreLibrary.billing = {
      getCharges: jest.fn().mockResolvedValue(mockCharges),
      calculateTotals: jest.fn().mockReturnValue({
        subtotal: 125.00,
        tax: 0.00,
        total: 125.00,
        insuranceAdjustment: 20.00,
        patientResponsibility: 105.00,
      }),
    };
    CoreLibrary.patients = {
      getPatient: jest.fn().mockResolvedValue(mockPatient),
    };
    CoreLibrary.auth = {
      getCurrentUser: jest.fn().mockResolvedValue(mockUser),
    };
  });

  describe('Initial Render and Payment Setup', () => {
    it('renders payment processing interface', () => {
      render(<PaymentProcessing />);

      expect(screen.getByText('Payment Processing')).toBeTruthy();
      expect(screen.getByText('Select Payment Method')).toBeTruthy();
      expect(screen.getByText('Add New Payment Method')).toBeTruthy();
      expect(screen.getByText('Payment History')).toBeTruthy();
    });

    it('loads patient payment methods on mount', () => {
      render(<PaymentProcessing />);

      expect(CoreLibrary.payments.getPaymentMethods).toHaveBeenCalled();
    });

    it('displays payment methods', async () => {
      render(<PaymentProcessing />);

      await waitFor(() => {
        expect(screen.getByText('Visa ****4242')).toBeTruthy();
        expect(screen.getByText('Chase Bank ****1234')).toBeTruthy();
        expect(screen.getByText('Default')).toBeTruthy();
      });
    });

    it('shows outstanding balance', async () => {
      render(<PaymentProcessing />);

      await waitFor(() => {
        expect(screen.getByText('Outstanding Balance')).toBeTruthy();
        expect(screen.getByText('$105.00')).toBeTruthy();
        expect(screen.getByText('Insurance Adjustment: $20.00')).toBeTruthy();
      });
    });

    it('displays pending charges', async () => {
      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('View Charges'));
      });

      expect(screen.getByText('Office Visit - March 15, 2024')).toBeTruthy();
      expect(screen.getByText('$100.00')).toBeTruthy();
      expect(screen.getByText('Lab Work - HbA1c')).toBeTruthy();
      expect(screen.getByText('$25.00')).toBeTruthy();
    });
  });

  describe('Payment Method Management', () => {
    it('adds credit card payment method', async () => {
      CoreLibrary.payments.tokenizeCard.mockResolvedValue('tok_1234567890');
      CoreLibrary.payments.addPaymentMethod.mockResolvedValue({
        id: 'pm-new',
        success: true,
      });

      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add New Payment Method'));
        fireEvent.press(screen.getByText('Credit Card'));
      });

      // Fill card details
      const cardNumberInput = screen.getByPlaceholderText('Card Number');
      const expiryInput = screen.getByPlaceholderText('MM/YY');
      const cvcInput = screen.getByPlaceholderText('CVC');
      const nameInput = screen.getByPlaceholderText('Cardholder Name');

      fireEvent.changeText(cardNumberInput, '4242424242424242');
      fireEvent.changeText(expiryInput, '12/25');
      fireEvent.changeText(cvcInput, '123');
      fireEvent.changeText(nameInput, 'John Doe');

      fireEvent.press(screen.getByText('Add Payment Method'));

      await waitFor(() => {
        expect(CoreLibrary.payments.tokenizeCard).toHaveBeenCalledWith(
          expect.objectContaining({
            number: '4242424242424242',
            expMonth: 12,
            expYear: 2025,
            cvc: '123',
          })
        );
        expect(CoreLibrary.payments.addPaymentMethod).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'credit_card',
            token: 'tok_1234567890',
            lastFour: '4242',
            brand: 'visa',
          })
        );
      });
    });

    it('adds bank account payment method', async () => {
      CoreLibrary.payments.addPaymentMethod.mockResolvedValue({
        id: 'pm-bank',
        success: true,
      });

      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add New Payment Method'));
        fireEvent.press(screen.getByText('Bank Account'));
      });

      // Fill bank details
      const routingInput = screen.getByPlaceholderText('Routing Number');
      const accountInput = screen.getByPlaceholderText('Account Number');
      const nameInput = screen.getByPlaceholderText('Account Holder Name');

      fireEvent.changeText(routingInput, '021000021');
      fireEvent.changeText(accountInput, '123456789');
      fireEvent.changeText(nameInput, 'John Doe');

      fireEvent.press(screen.getByText('Select Account Type'));
      fireEvent.press(screen.getByText('Checking'));

      fireEvent.press(screen.getByText('Add Payment Method'));

      await waitFor(() => {
        expect(CoreLibrary.payments.addPaymentMethod).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'bank_account',
            routingNumber: '021000021',
            accountNumber: '123456789',
            accountType: 'checking',
            lastFour: '6789',
          })
        );
      });
    });

    it('validates payment method data', async () => {
      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add New Payment Method'));
        fireEvent.press(screen.getByText('Credit Card'));
        fireEvent.press(screen.getByText('Add Payment Method'));
      });

      expect(screen.getByText('Card number is required')).toBeTruthy();
      expect(screen.getByText('Expiry date is required')).toBeTruthy();
      expect(screen.getByText('CVC is required')).toBeTruthy();
      expect(screen.getByText('Cardholder name is required')).toBeTruthy();
    });

    it('validates card number format', async () => {
      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add New Payment Method'));
        fireEvent.press(screen.getByText('Credit Card'));
      });

      const cardNumberInput = screen.getByPlaceholderText('Card Number');
      fireEvent.changeText(cardNumberInput, '1234567890123456'); // Invalid card

      fireEvent.press(screen.getByText('Add Payment Method'));

      expect(screen.getByText('Invalid card number')).toBeTruthy();
    });

    it('sets default payment method', async () => {
      CoreLibrary.payments.updatePaymentMethod.mockResolvedValue({ success: true });

      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Chase Bank ****1234'));
        fireEvent.press(screen.getByText('Set as Default'));
      });

      await waitFor(() => {
        expect(CoreLibrary.payments.updatePaymentMethod).toHaveBeenCalledWith(
          'pm-2',
          expect.objectContaining({ isDefault: true })
        );
      });
    });

    it('deletes payment method', async () => {
      CoreLibrary.payments.deletePaymentMethod.mockResolvedValue({ success: true });

      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Chase Bank ****1234'));
        fireEvent.press(screen.getByText('Delete'));
        fireEvent.press(screen.getByText('Confirm Deletion'));
      });

      await waitFor(() => {
        expect(CoreLibrary.payments.deletePaymentMethod).toHaveBeenCalledWith('pm-2');
      });
    });

    it('prevents deletion of default payment method', async () => {
      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Visa ****4242'));
        fireEvent.press(screen.getByText('Delete'));
      });

      expect(screen.getByText('Cannot delete default payment method')).toBeTruthy();
    });
  });

  describe('Payment Processing', () => {
    it('processes payment with selected method', async () => {
      CoreLibrary.payments.confirmPayment.mockResolvedValue({
        id: 'pay_1234567890',
        status: 'succeeded',
        amount: 10500,
      });

      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Pay $105.00'));
      });

      expect(screen.getByText('Processing Payment...')).toBeTruthy();

      await waitFor(() => {
        expect(CoreLibrary.payments.createPaymentIntent).toHaveBeenCalledWith(
          expect.objectContaining({
            amount: 10500, // $105.00 in cents
            currency: 'usd',
            paymentMethodId: 'pm-1',
          })
        );
        expect(CoreLibrary.payments.confirmPayment).toHaveBeenCalledWith('pi_1234567890');
        expect(screen.getByText('Payment Successful')).toBeTruthy();
        expect(screen.getByText('Payment ID: pay_1234567890')).toBeTruthy();
      });
    });

    it('handles partial payments', async () => {
      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Partial Payment'));
      });

      const amountInput = screen.getByPlaceholderText('Payment Amount');
      fireEvent.changeText(amountInput, '50.00');

      fireEvent.press(screen.getByText('Pay $50.00'));

      expect(CoreLibrary.payments.createPaymentIntent).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: 5000, // $50.00 in cents
        })
      );
    });

    it('validates payment amount', async () => {
      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Partial Payment'));
      });

      const amountInput = screen.getByPlaceholderText('Payment Amount');
      fireEvent.changeText(amountInput, '150.00'); // More than balance

      fireEvent.press(screen.getByText('Pay $150.00'));

      expect(screen.getByText('Payment amount cannot exceed outstanding balance')).toBeTruthy();
    });

    it('handles payment failures', async () => {
      CoreLibrary.payments.confirmPayment.mockRejectedValue(
        new Error('Your card was declined')
      );

      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Pay $105.00'));
      });

      await waitFor(() => {
        expect(screen.getByText('Payment Failed')).toBeTruthy();
        expect(screen.getByText('Your card was declined')).toBeTruthy();
      });
    });

    it('requires authentication for payments', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Pay $105.00'));
      });

      expect(CoreLibrary.auth.requireReauth).toHaveBeenCalled();
    });
  });

  describe('Payment Security', () => {
    it('encrypts card data before transmission', async () => {
      const { digestStringAsync } = require('expo-crypto');
      digestStringAsync.mockResolvedValue('hashed-card-data');

      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add New Payment Method'));
        fireEvent.press(screen.getByText('Credit Card'));
      });

      const cardNumberInput = screen.getByPlaceholderText('Card Number');
      fireEvent.changeText(cardNumberInput, '4242424242424242');

      fireEvent.press(screen.getByText('Add Payment Method'));

      expect(digestStringAsync).toHaveBeenCalled();
    });

    it('stores payment tokens securely', async () => {
      const { setItemAsync } = require('expo-secure-store');

      CoreLibrary.payments.addPaymentMethod.mockResolvedValue({
        id: 'pm-new',
        token: 'pm_token_123',
        success: true,
      });

      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add New Payment Method'));
        fireEvent.press(screen.getByText('Credit Card'));
      });

      const cardNumberInput = screen.getByPlaceholderText('Card Number');
      const expiryInput = screen.getByPlaceholderText('MM/YY');
      const cvcInput = screen.getByPlaceholderText('CVC');
      const nameInput = screen.getByPlaceholderText('Cardholder Name');

      fireEvent.changeText(cardNumberInput, '4242424242424242');
      fireEvent.changeText(expiryInput, '12/25');
      fireEvent.changeText(cvcInput, '123');
      fireEvent.changeText(nameInput, 'John Doe');

      fireEvent.press(screen.getByText('Add Payment Method'));

      await waitFor(() => {
        expect(setItemAsync).toHaveBeenCalledWith(
          'payment_token_pm-new',
          'pm_token_123'
        );
      });
    });

    it('clears sensitive data after processing', async () => {
      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add New Payment Method'));
        fireEvent.press(screen.getByText('Credit Card'));
      });

      const cardNumberInput = screen.getByPlaceholderText('Card Number');
      const cvcInput = screen.getByPlaceholderText('CVC');

      fireEvent.changeText(cardNumberInput, '4242424242424242');
      fireEvent.changeText(cvcInput, '123');

      fireEvent.press(screen.getByText('Add Payment Method'));

      // After processing, sensitive fields should be cleared
      await waitFor(() => {
        expect(cardNumberInput.props.value).toBe('');
        expect(cvcInput.props.value).toBe('');
      });
    });

    it('masks card numbers in display', async () => {
      render(<PaymentProcessing />);

      await waitFor(() => {
        expect(screen.getByText('Visa ****4242')).toBeTruthy();
        expect(screen.queryByText('4242424242424242')).toBeNull();
      });
    });

    it('validates CVC format', async () => {
      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add New Payment Method'));
        fireEvent.press(screen.getByText('Credit Card'));
      });

      const cvcInput = screen.getByPlaceholderText('CVC');
      fireEvent.changeText(cvcInput, '12'); // Too short

      fireEvent.press(screen.getByText('Add Payment Method'));

      expect(screen.getByText('CVC must be 3 or 4 digits')).toBeTruthy();
    });
  });

  describe('Payment History and Receipts', () => {
    it('displays payment history', async () => {
      const paymentHistory = [
        {
          id: 'pay-1',
          amount: 75.00,
          date: '2024-03-10',
          method: 'Visa ****4242',
          status: 'succeeded',
          description: 'Office Visit - March 1, 2024',
        },
        {
          id: 'pay-2',
          amount: 50.00,
          date: '2024-02-15',
          method: 'Chase Bank ****1234',
          status: 'succeeded',
          description: 'Lab Work - February 15, 2024',
        },
      ];

      CoreLibrary.payments.getPaymentHistory.mockResolvedValue(paymentHistory);

      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Payment History'));
      });

      expect(screen.getByText('$75.00 - March 10, 2024')).toBeTruthy();
      expect(screen.getByText('$50.00 - February 15, 2024')).toBeTruthy();
      expect(screen.getByText('Visa ****4242')).toBeTruthy();
    });

    it('generates payment receipt', async () => {
      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Payment History'));
        fireEvent.press(screen.getByText('$75.00 - March 10, 2024'));
        fireEvent.press(screen.getByText('View Receipt'));
      });

      expect(screen.getByText('Payment Receipt')).toBeTruthy();
      expect(screen.getByText('Amount: $75.00')).toBeTruthy();
      expect(screen.getByText('Date: March 10, 2024')).toBeTruthy();
      expect(screen.getByText('Payment ID: pay-1')).toBeTruthy();
    });

    it('prints receipt', async () => {
      const { printAsync } = require('expo-print');

      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Payment History'));
        fireEvent.press(screen.getByText('$75.00 - March 10, 2024'));
        fireEvent.press(screen.getByText('Print Receipt'));
      });

      expect(printAsync).toHaveBeenCalled();
    });

    it('emails receipt', async () => {
      CoreLibrary.notifications = {
        sendEmail: jest.fn(),
      };

      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Payment History'));
        fireEvent.press(screen.getByText('$75.00 - March 10, 2024'));
        fireEvent.press(screen.getByText('Email Receipt'));
      });

      const emailInput = screen.getByPlaceholderText('Email Address');
      fireEvent.changeText(emailInput, 'john.doe@email.com');

      fireEvent.press(screen.getByText('Send Receipt'));

      expect(CoreLibrary.notifications.sendEmail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: 'john.doe@email.com',
          subject: 'Payment Receipt',
          attachment: expect.any(Object),
        })
      );
    });
  });

  describe('Refunds and Disputes', () => {
    it('processes refund request', async () => {
      CoreLibrary.payments.refundPayment.mockResolvedValue({
        id: 'ref_1234567890',
        amount: 5000,
        status: 'succeeded',
      });

      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Payment History'));
        fireEvent.press(screen.getByText('$75.00 - March 10, 2024'));
        fireEvent.press(screen.getByText('Request Refund'));
      });

      const amountInput = screen.getByPlaceholderText('Refund Amount');
      const reasonInput = screen.getByPlaceholderText('Reason for Refund');

      fireEvent.changeText(amountInput, '25.00');
      fireEvent.changeText(reasonInput, 'Patient insurance covered this charge');

      fireEvent.press(screen.getByText('Submit Refund Request'));

      await waitFor(() => {
        expect(CoreLibrary.payments.refundPayment).toHaveBeenCalledWith(
          'pay-1',
          expect.objectContaining({
            amount: 2500, // $25.00 in cents
            reason: 'Patient insurance covered this charge',
          })
        );
        expect(screen.getByText('Refund processed successfully')).toBeTruthy();
      });
    });

    it('validates refund amount', async () => {
      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Payment History'));
        fireEvent.press(screen.getByText('$75.00 - March 10, 2024'));
        fireEvent.press(screen.getByText('Request Refund'));
      });

      const amountInput = screen.getByPlaceholderText('Refund Amount');
      fireEvent.changeText(amountInput, '100.00'); // More than payment

      fireEvent.press(screen.getByText('Submit Refund Request'));

      expect(screen.getByText('Refund amount cannot exceed payment amount')).toBeTruthy();
    });

    it('handles refund failures', async () => {
      CoreLibrary.payments.refundPayment.mockRejectedValue(
        new Error('Refund failed - payment too old')
      );

      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Payment History'));
        fireEvent.press(screen.getByText('$75.00 - March 10, 2024'));
        fireEvent.press(screen.getByText('Request Refund'));
      });

      const amountInput = screen.getByPlaceholderText('Refund Amount');
      fireEvent.changeText(amountInput, '25.00');

      fireEvent.press(screen.getByText('Submit Refund Request'));

      await waitFor(() => {
        expect(screen.getByText('Refund failed - payment too old')).toBeTruthy();
      });
    });
  });

  describe('Error Handling', () => {
    it('handles payment method loading failures', async () => {
      CoreLibrary.payments.getPaymentMethods.mockRejectedValue(
        new Error('Failed to load payment methods')
      );

      render(<PaymentProcessing />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load payment methods')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });

    it('handles payment processing failures', async () => {
      CoreLibrary.payments.createPaymentIntent.mockRejectedValue(
        new Error('Payment service unavailable')
      );

      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Pay $105.00'));
      });

      await waitFor(() => {
        expect(screen.getByText('Payment service unavailable')).toBeTruthy();
      });
    });

    it('handles network errors gracefully', async () => {
      CoreLibrary.payments.processPayment.mockRejectedValue(
        new Error('Network connection failed')
      );

      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Pay $105.00'));
      });

      await waitFor(() => {
        expect(screen.getByText('Network connection failed')).toBeTruthy();
        expect(screen.getByText('Please check your connection and try again')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs payment activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Pay $105.00'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'payment_processed',
        userId: 'prov-1',
        patientId: 'pat-1',
        amount: 10500,
        timestamp: expect.any(Date),
      });
    });

    it('encrypts payment data', async () => {
      CoreLibrary.encryption = {
        encrypt: jest.fn().mockReturnValue('encrypted-payment'),
      };

      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Pay $105.00'));
      });

      expect(CoreLibrary.encryption.encrypt).toHaveBeenCalled();
    });

    it('requires patient consent for payment', async () => {
      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Pay $105.00'));
      });

      expect(screen.getByText('Patient Consent Required')).toBeTruthy();
      expect(screen.getByText('Patient consent is required for processing payment')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible payment method selection', async () => {
      render(<PaymentProcessing />);

      await waitFor(() => {
        const paymentMethod = screen.getByText('Visa ****4242');
        expect(paymentMethod.props.accessible).toBe(true);
        expect(paymentMethod.props.accessibilityLabel).toBe(
          'Visa credit card ending in 4242, expires December 2025, default payment method'
        );
      });
    });

    it('supports keyboard navigation for payment forms', async () => {
      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add New Payment Method'));
        fireEvent.press(screen.getByText('Credit Card'));
      });

      const cardNumberInput = screen.getByPlaceholderText('Card Number');
      cardNumberInput.focus();

      expect(cardNumberInput).toHaveFocus();
    });

    it('announces payment status changes', async () => {
      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Pay $105.00'));
      });

      expect(screen.getByText('Processing Payment...')).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('lazy loads payment history', async () => {
      const manyPayments = Array(100).fill().map((_, i) => ({
        id: `pay-${i}`,
        amount: 50.00,
        date: '2024-03-15',
        method: 'Visa ****4242',
        status: 'succeeded',
        description: `Payment ${i}`,
      }));

      CoreLibrary.payments.getPaymentHistory.mockResolvedValue(manyPayments);

      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Payment History'));
      });

      // Should paginate results
      expect(screen.getAllByText(/Payment \d+/)).toHaveLength(20); // First page

      fireEvent.press(screen.getByText('Load More'));

      expect(screen.getAllByText(/Payment \d+/)).toHaveLength(40); // Next page
    });

    it('caches payment methods', async () => {
      render(<PaymentProcessing />);

      await waitFor(() => {
        expect(CoreLibrary.payments.getPaymentMethods).toHaveBeenCalledTimes(1);
      });

      // Switch views and come back
      fireEvent.press(screen.getByText('Payment History'));
      fireEvent.press(screen.getByText('Select Payment Method'));

      // Should use cached methods
      expect(CoreLibrary.payments.getPaymentMethods).toHaveBeenCalledTimes(1);
    });

    it('debounces payment amount input', async () => {
      render(<PaymentProcessing />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Partial Payment'));
      });

      const amountInput = screen.getByPlaceholderText('Payment Amount');

      // Rapid typing
      fireEvent.changeText(amountInput, '1');
      fireEvent.changeText(amountInput, '10');
      fireEvent.changeText(amountInput, '105');
      fireEvent.changeText(amountInput, '105.00');

      // Should only validate once after debounce
      await waitFor(() => {
        expect(CoreLibrary.billing.calculateTotals).toHaveBeenCalledTimes(1);
      });
    });
  });
});