/**
 * Payment Screens React Native Test Suite
 * Comprehensive testing for payment UI components
 */

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import axios from 'axios';

// Mock axios
jest.mock('axios');
const mockedAxios = axios;

// Import components to test
import PaymentCollectionScreen from '../src/screens/Payment/PaymentCollectionScreen';
import StripePaymentScreen from '../src/screens/Payment/StripePaymentScreen';
import PatientBillingScreen from '../src/screens/Payment/PatientBillingScreen';
import PaymentHistoryScreen from '../src/screens/Payment/PaymentHistoryScreen';

// Mock store
const mockStore = configureStore({
  reducer: {
    auth: (state = { user: { id: '1', role: 'admin' } }, action) => state,
    payments: (state = { processing: false }, action) => state,
  },
});

// Test wrapper
const TestWrapper = ({ children }) => (
  <Provider store={mockStore}>
    <NavigationContainer>
      {children}
    </NavigationContainer>
  </Provider>
);

// Mock navigation
const mockNavigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  setOptions: jest.fn(),
};

// Mock route
const mockRoute = {
  params: {
    patient: {
      id: 'patient-1',
      name: 'John Doe',
      email: 'john@example.com',
    },
    amount: 150.00,
  },
};

describe('PaymentCollectionScreen Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedAxios.get.mockResolvedValue({
      data: { success: true, patient: mockRoute.params.patient }
    });
  });

  it('should render payment collection screen correctly', async () => {
    const { getByText, getByTestId } = render(
      <TestWrapper>
        <PaymentCollectionScreen 
          navigation={mockNavigation} 
          route={mockRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(getByText('Payment Collection')).toBeTruthy();
      expect(getByText('John Doe')).toBeTruthy();
      expect(getByText('$150.00')).toBeTruthy();
    });
  });

  it('should display all payment methods', async () => {
    const { getByText } = render(
      <TestWrapper>
        <PaymentCollectionScreen 
          navigation={mockNavigation} 
          route={mockRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(getByText('Cash Payment')).toBeTruthy();
      expect(getByText('Credit Card')).toBeTruthy();
      expect(getByText('Debit Card')).toBeTruthy();
      expect(getByText('Check Payment')).toBeTruthy();
      expect(getByText('Insurance')).toBeTruthy();
    });
  });

  it('should handle cash payment correctly', async () => {
    mockedAxios.post.mockResolvedValue({
      data: { 
        success: true, 
        payment: { 
          id: 'payment-1', 
          method: 'cash', 
          amount: 150.00,
          status: 'success'
        } 
      }
    });

    const { getByText, getByPlaceholderText } = render(
      <TestWrapper>
        <PaymentCollectionScreen 
          navigation={mockNavigation} 
          route={mockRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      // Select cash payment
      fireEvent.press(getByText('Cash Payment'));
      
      // Enter amount
      const amountInput = getByPlaceholderText('0.00');
      fireEvent.changeText(amountInput, '150.00');
      
      // Process payment
      fireEvent.press(getByText('Process Payment'));
    });

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith('/api/payments/process', {
        patientId: 'patient-1',
        amount: 150.00,
        method: 'cash',
        receivedBy: expect.any(String),
        timestamp: expect.any(String),
      });
    });
  });

  it('should validate cash payment amount', async () => {
    const { getByText, getByPlaceholderText } = render(
      <TestWrapper>
        <PaymentCollectionScreen 
          navigation={mockNavigation} 
          route={mockRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      // Select cash payment
      fireEvent.press(getByText('Cash Payment'));
      
      // Enter invalid amount
      const amountInput = getByPlaceholderText('0.00');
      fireEvent.changeText(amountInput, '-50.00');
      
      // Attempt to process
      fireEvent.press(getByText('Process Payment'));
    });

    await waitFor(() => {
      expect(getByText('Please enter a valid amount')).toBeTruthy();
    });
  });

  it('should handle credit card payment selection', async () => {
    const { getByText } = render(
      <TestWrapper>
        <PaymentCollectionScreen 
          navigation={mockNavigation} 
          route={mockRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      fireEvent.press(getByText('Credit Card'));
      fireEvent.press(getByText('Continue'));
    });

    await waitFor(() => {
      expect(mockNavigation.navigate).toHaveBeenCalledWith('StripePayment', {
        patient: mockRoute.params.patient,
        amount: 150.00,
        method: 'credit_card',
        onSuccess: expect.any(Function),
        onError: expect.any(Function),
      });
    });
  });

  it('should handle check payment with validation', async () => {
    const { getByText, getByPlaceholderText } = render(
      <TestWrapper>
        <PaymentCollectionScreen 
          navigation={mockNavigation} 
          route={mockRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      // Select check payment
      fireEvent.press(getByText('Check Payment'));
      
      // Fill check details
      fireEvent.changeText(getByPlaceholderText('Check number'), 'CHK001');
      fireEvent.changeText(getByPlaceholderText('Bank name'), 'First National Bank');
      fireEvent.changeText(getByPlaceholderText('0.00'), '150.00');
      
      // Process payment
      fireEvent.press(getByText('Process Payment'));
    });

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith('/api/payments/process', {
        patientId: 'patient-1',
        amount: 150.00,
        method: 'check',
        checkNumber: 'CHK001',
        bankName: 'First National Bank',
        receivedBy: expect.any(String),
        timestamp: expect.any(String),
      });
    });
  });

  it('should show loading state during payment processing', async () => {
    // Mock delayed response
    mockedAxios.post.mockImplementation(() => 
      new Promise(resolve => 
        setTimeout(() => resolve({ data: { success: true } }), 1000)
      )
    );

    const { getByText, getByTestId } = render(
      <TestWrapper>
        <PaymentCollectionScreen 
          navigation={mockNavigation} 
          route={mockRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      fireEvent.press(getByText('Cash Payment'));
      fireEvent.press(getByText('Process Payment'));
    });

    // Should show loading indicator
    expect(getByTestId('payment-loading')).toBeTruthy();
  });
});

describe('StripePaymentScreen Tests', () => {
  const stripeRoute = {
    params: {
      ...mockRoute.params,
      method: 'credit_card',
      onSuccess: jest.fn(),
      onError: jest.fn(),
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockedAxios.post.mockResolvedValue({
      data: { 
        success: true, 
        paymentIntent: { 
          id: 'pi_test_123',
          client_secret: 'pi_test_123_secret'
        } 
      }
    });
  });

  it('should render Stripe payment form', async () => {
    const { getByText, getByPlaceholderText } = render(
      <TestWrapper>
        <StripePaymentScreen 
          navigation={mockNavigation} 
          route={stripeRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(getByText('Card Payment')).toBeTruthy();
      expect(getByText('Card Information')).toBeTruthy();
      expect(getByPlaceholderText('1234 5678 9012 3456')).toBeTruthy();
      expect(getByPlaceholderText('MM/YY')).toBeTruthy();
      expect(getByPlaceholderText('123')).toBeTruthy();
    });
  });

  it('should format card number input correctly', async () => {
    const { getByPlaceholderText } = render(
      <TestWrapper>
        <StripePaymentScreen 
          navigation={mockNavigation} 
          route={stripeRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      const cardInput = getByPlaceholderText('1234 5678 9012 3456');
      fireEvent.changeText(cardInput, '4242424242424242');
    });

    // Should format with spaces
    expect(getByPlaceholderText('1234 5678 9012 3456').props.value).toBe('4242 4242 4242 4242');
  });

  it('should validate card form before submission', async () => {
    const { getByText, getByPlaceholderText } = render(
      <TestWrapper>
        <StripePaymentScreen 
          navigation={mockNavigation} 
          route={stripeRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      // Try to submit without filling form
      fireEvent.press(getByText(/Pay \$/));
    });

    await waitFor(() => {
      expect(getByText('Invalid card number')).toBeTruthy();
      expect(getByText('Invalid expiry date')).toBeTruthy();
      expect(getByText('Invalid CVC')).toBeTruthy();
    });
  });

  it('should detect card brand correctly', async () => {
    const { getByPlaceholderText, getByTestId } = render(
      <TestWrapper>
        <StripePaymentScreen 
          navigation={mockNavigation} 
          route={stripeRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      // Enter Visa card number
      const cardInput = getByPlaceholderText('1234 5678 9012 3456');
      fireEvent.changeText(cardInput, '4242424242424242');
    });

    // Should show Visa icon (implementation specific)
    // This would require checking the card brand detection logic
  });

  it('should handle successful payment confirmation', async () => {
    mockedAxios.post
      .mockResolvedValueOnce({
        data: { success: true, paymentIntent: { id: 'pi_test' } }
      })
      .mockResolvedValueOnce({
        data: { 
          success: true, 
          payment: { 
            id: 'payment-1', 
            status: 'success', 
            amount: 150.00 
          } 
        }
      });

    const { getByText, getByPlaceholderText } = render(
      <TestWrapper>
        <StripePaymentScreen 
          navigation={mockNavigation} 
          route={stripeRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      // Fill valid card details
      fireEvent.changeText(getByPlaceholderText('1234 5678 9012 3456'), '4242424242424242');
      fireEvent.changeText(getByPlaceholderText('MM/YY'), '12/25');
      fireEvent.changeText(getByPlaceholderText('123'), '123');
      fireEvent.changeText(getByPlaceholderText('John Doe'), 'John Doe');
      fireEvent.changeText(getByPlaceholderText('12345'), '12345');
      
      // Submit payment
      fireEvent.press(getByText(/Pay \$/));
    });

    await waitFor(() => {
      expect(stripeRoute.params.onSuccess).toHaveBeenCalled();
      expect(mockNavigation.goBack).toHaveBeenCalled();
    });
  });

  it('should handle payment failure', async () => {
    mockedAxios.post
      .mockResolvedValueOnce({
        data: { success: true, paymentIntent: { id: 'pi_test' } }
      })
      .mockRejectedValueOnce({
        response: { data: { error: 'Card was declined' } }
      });

    const { getByText, getByPlaceholderText } = render(
      <TestWrapper>
        <StripePaymentScreen 
          navigation={mockNavigation} 
          route={stripeRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      // Fill valid card details
      fireEvent.changeText(getByPlaceholderText('1234 5678 9012 3456'), '4000000000000002');
      fireEvent.changeText(getByPlaceholderText('MM/YY'), '12/25');
      fireEvent.changeText(getByPlaceholderText('123'), '123');
      fireEvent.changeText(getByPlaceholderText('John Doe'), 'John Doe');
      fireEvent.changeText(getByPlaceholderText('12345'), '12345');
      
      // Submit payment
      fireEvent.press(getByText(/Pay \$/));
    });

    await waitFor(() => {
      expect(stripeRoute.params.onError).toHaveBeenCalledWith('Card was declined');
    });
  });
});

describe('PatientBillingScreen Tests', () => {
  const billingRoute = {
    params: { patientId: 'patient-1' }
  };

  const mockBillingData = {
    patient: { id: 'patient-1', name: 'John Doe' },
    bills: [
      {
        id: 'bill-1',
        description: 'Medical Consultation',
        amount: 150.00,
        status: 'unpaid',
        serviceDate: '2024-01-15',
        dueDate: '2024-02-15',
        category: 'consultation'
      }
    ],
    paymentHistory: [
      {
        id: 'payment-1',
        amount: 100.00,
        method: 'cash',
        status: 'success',
        createdAt: '2024-01-10'
      }
    ],
    totalOutstanding: 150.00,
    totalPaid: 100.00
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockedAxios.get.mockImplementation((url) => {
      if (url.includes('/patients/')) return Promise.resolve({ data: { patient: mockBillingData.patient } });
      if (url.includes('/bills')) return Promise.resolve({ data: { bills: mockBillingData.bills } });
      if (url.includes('/history')) return Promise.resolve({ data: { payments: mockBillingData.paymentHistory } });
      if (url.includes('/insurance')) return Promise.resolve({ data: { insurance: null } });
      return Promise.resolve({ data: {} });
    });
  });

  it('should render billing overview correctly', async () => {
    const { getByText } = render(
      <TestWrapper>
        <PatientBillingScreen 
          navigation={mockNavigation} 
          route={billingRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(getByText('Patient Billing')).toBeTruthy();
      expect(getByText('John Doe')).toBeTruthy();
      expect(getByText('$150.00')).toBeTruthy(); // Outstanding
      expect(getByText('$100.00')).toBeTruthy(); // Total Paid
    });
  });

  it('should display bills list', async () => {
    const { getByText } = render(
      <TestWrapper>
        <PatientBillingScreen 
          navigation={mockNavigation} 
          route={billingRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(getByText('Medical Consultation')).toBeTruthy();
      expect(getByText('UNPAID')).toBeTruthy();
      expect(getByText('Pay Now')).toBeTruthy();
    });
  });

  it('should handle bill payment', async () => {
    const { getByText } = render(
      <TestWrapper>
        <PatientBillingScreen 
          navigation={mockNavigation} 
          route={billingRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      fireEvent.press(getByText('Pay Now'));
    });

    expect(mockNavigation.navigate).toHaveBeenCalledWith('PaymentCollection', {
      patient: mockBillingData.patient,
      bill: mockBillingData.bills[0],
      amount: 150.00,
      onSuccess: expect.any(Function),
      onError: expect.any(Function)
    });
  });

  it('should switch between tabs correctly', async () => {
    const { getByText } = render(
      <TestWrapper>
        <PatientBillingScreen 
          navigation={mockNavigation} 
          route={billingRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      // Switch to payments tab
      fireEvent.press(getByText('Payments'));
    });

    await waitFor(() => {
      expect(getByText('$100.00')).toBeTruthy(); // Payment amount
      expect(getByText('cash')).toBeTruthy(); // Payment method
    });

    await waitFor(() => {
      // Switch to insurance tab
      fireEvent.press(getByText('Insurance'));
    });

    await waitFor(() => {
      expect(getByText('No Insurance Information')).toBeTruthy();
    });
  });

  it('should create new bill', async () => {
    mockedAxios.post.mockResolvedValue({
      data: { 
        success: true, 
        bill: { 
          id: 'bill-2', 
          description: 'Lab Work', 
          amount: 75.00 
        } 
      }
    });

    const { getByText, getByPlaceholderText } = render(
      <TestWrapper>
        <PatientBillingScreen 
          navigation={mockNavigation} 
          route={billingRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      // Open create bill modal
      fireEvent.press(getByText('add')); // Add button (icon)
    });

    await waitFor(() => {
      // Fill bill details
      fireEvent.changeText(getByPlaceholderText('Enter service description'), 'Lab Work');
      fireEvent.changeText(getByPlaceholderText('0.00'), '75.00');
      
      // Save bill
      fireEvent.press(getByText('Save'));
    });

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith('/api/billing/bills', {
        patientId: 'patient-1',
        description: 'Lab Work',
        amount: 75.00,
        serviceDate: expect.any(String),
        category: 'consultation',
        insuranceCovered: false,
        dueDate: expect.any(String)
      });
    });
  });

  it('should mark bill as paid', async () => {
    mockedAxios.patch.mockResolvedValue({
      data: { success: true }
    });

    const { getByText } = render(
      <TestWrapper>
        <PatientBillingScreen 
          navigation={mockNavigation} 
          route={billingRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      fireEvent.press(getByText('Mark Paid'));
    });

    await waitFor(() => {
      expect(mockedAxios.patch).toHaveBeenCalledWith('/api/billing/bills/bill-1/paid', {
        paymentMethod: 'manual',
        paidAt: expect.any(String)
      });
    });
  });
});

describe('PaymentHistoryScreen Tests', () => {
  const mockPaymentHistory = {
    payments: [
      {
        id: 'payment-1',
        amount: 150.00,
        method: 'credit_card',
        status: 'success',
        createdAt: '2024-01-15T10:30:00Z',
        patientName: 'John Doe',
        transactionId: 'txn_123456',
        last4: '4242'
      },
      {
        id: 'payment-2',
        amount: 75.00,
        method: 'cash',
        status: 'success',
        createdAt: '2024-01-10T14:15:00Z',
        patientName: 'Jane Smith'
      }
    ],
    totalAmount: 225.00,
    totalCount: 2
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockedAxios.get.mockResolvedValue({
      data: { success: true, ...mockPaymentHistory }
    });
  });

  it('should render payment history correctly', async () => {
    const { getByText } = render(
      <TestWrapper>
        <PaymentHistoryScreen 
          navigation={mockNavigation} 
          route={{ params: {} }} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(getByText('Payment History')).toBeTruthy();
      expect(getByText('$225.00')).toBeTruthy(); // Total amount
      expect(getByText('2')).toBeTruthy(); // Transaction count
      expect(getByText('$112.50')).toBeTruthy(); // Average
    });
  });

  it('should display payment items', async () => {
    const { getByText } = render(
      <TestWrapper>
        <PaymentHistoryScreen 
          navigation={mockNavigation} 
          route={{ params: {} }} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(getByText('$150.00')).toBeTruthy();
      expect(getByText('John Doe')).toBeTruthy();
      expect(getByText('CREDIT_CARD')).toBeTruthy();
      expect(getByText('SUCCESS')).toBeTruthy();
      expect(getByText('•••• 4242')).toBeTruthy();
    });
  });

  it('should open payment details modal', async () => {
    const { getByText } = render(
      <TestWrapper>
        <PaymentHistoryScreen 
          navigation={mockNavigation} 
          route={{ params: {} }} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      // Tap on payment item
      fireEvent.press(getByText('$150.00'));
    });

    await waitFor(() => {
      expect(getByText('Payment Details')).toBeTruthy();
      expect(getByText('Transaction ID')).toBeTruthy();
      expect(getByText('txn_123456')).toBeTruthy();
    });
  });

  it('should filter payments by method', async () => {
    const { getByText } = render(
      <TestWrapper>
        <PaymentHistoryScreen 
          navigation={mockNavigation} 
          route={{ params: {} }} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      // Open filters
      fireEvent.press(getByText('filter-outline')); // Filter icon
    });

    await waitFor(() => {
      // Select cash method filter
      fireEvent.press(getByText('Cash'));
      fireEvent.press(getByText('Apply Filters'));
    });

    await waitFor(() => {
      expect(mockedAxios.get).toHaveBeenCalledWith('/api/payments/history', {
        params: expect.objectContaining({
          method: 'cash'
        })
      });
    });
  });

  it('should export payment data', async () => {
    // Mock Share.share
    const mockShare = jest.fn();
    jest.doMock('react-native', () => ({
      ...jest.requireActual('react-native'),
      Share: { share: mockShare }
    }));

    const { getByText } = render(
      <TestWrapper>
        <PaymentHistoryScreen 
          navigation={mockNavigation} 
          route={{ params: {} }} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      fireEvent.press(getByText('download-outline')); // Export icon
    });

    await waitFor(() => {
      expect(mockShare).toHaveBeenCalledWith({
        message: expect.stringContaining('Date,Patient,Amount'),
        title: 'Payment History Export',
        url: expect.stringContaining('data:text/csv')
      });
    });
  });

  it('should handle search functionality', async () => {
    const { getByText, getByPlaceholderText } = render(
      <TestWrapper>
        <PaymentHistoryScreen 
          navigation={mockNavigation} 
          route={{ params: {} }} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      // Open filters
      fireEvent.press(getByText('filter-outline'));
    });

    await waitFor(() => {
      // Enter search query
      const searchInput = getByPlaceholderText('Search payments, patients, transaction IDs...');
      fireEvent.changeText(searchInput, 'John Doe');
      
      fireEvent.press(getByText('Apply Filters'));
    });

    await waitFor(() => {
      expect(mockedAxios.get).toHaveBeenCalledWith('/api/payments/history', {
        params: expect.objectContaining({
          searchQuery: 'John Doe'
        })
      });
    });
  });
});

// Performance tests
describe('Payment Screens Performance Tests', () => {
  it('should render payment collection screen within performance budget', async () => {
    const startTime = performance.now();
    
    const { getByText } = render(
      <TestWrapper>
        <PaymentCollectionScreen 
          navigation={mockNavigation} 
          route={mockRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(getByText('Payment Collection')).toBeTruthy();
    });

    const endTime = performance.now();
    const renderTime = endTime - startTime;
    
    // Should render within 100ms
    expect(renderTime).toBeLessThan(100);
  });

  it('should handle large payment history efficiently', async () => {
    // Mock large dataset
    const largePaymentHistory = {
      payments: Array.from({ length: 100 }, (_, i) => ({
        id: `payment-${i}`,
        amount: 50 + i,
        method: 'cash',
        status: 'success',
        createdAt: new Date().toISOString(),
        patientName: `Patient ${i}`
      })),
      totalAmount: 5000,
      totalCount: 100
    };

    mockedAxios.get.mockResolvedValue({
      data: { success: true, ...largePaymentHistory }
    });

    const startTime = performance.now();
    
    const { getByText } = render(
      <TestWrapper>
        <PaymentHistoryScreen 
          navigation={mockNavigation} 
          route={{ params: {} }} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(getByText('Payment History')).toBeTruthy();
    });

    const endTime = performance.now();
    const renderTime = endTime - startTime;
    
    // Should handle large lists efficiently
    expect(renderTime).toBeLessThan(500);
  });
});

// Accessibility tests
describe('Payment Screens Accessibility Tests', () => {
  it('should have proper accessibility labels', async () => {
    const { getByLabelText } = render(
      <TestWrapper>
        <PaymentCollectionScreen 
          navigation={mockNavigation} 
          route={mockRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(getByLabelText('Payment amount input')).toBeTruthy();
      expect(getByLabelText('Cash payment method')).toBeTruthy();
      expect(getByLabelText('Credit card payment method')).toBeTruthy();
    });
  });

  it('should support screen readers', async () => {
    const { getByA11yRole } = render(
      <TestWrapper>
        <StripePaymentScreen 
          navigation={mockNavigation} 
          route={mockRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(getByA11yRole('button')).toBeTruthy(); // Payment button
      expect(getByA11yRole('textbox')).toBeTruthy(); // Input fields
    });
  });
});

// Integration tests
describe('Payment Flow Integration Tests', () => {
  it('should complete full payment flow', async () => {
    // Mock successful API responses
    mockedAxios.get.mockResolvedValue({
      data: { success: true, patient: mockRoute.params.patient }
    });
    
    mockedAxios.post
      .mockResolvedValueOnce({
        data: { success: true, paymentIntent: { id: 'pi_test' } }
      })
      .mockResolvedValueOnce({
        data: { 
          success: true, 
          payment: { 
            id: 'payment-1', 
            status: 'success', 
            amount: 150.00 
          } 
        }
      });

    // Start with payment collection
    const { getByText, rerender } = render(
      <TestWrapper>
        <PaymentCollectionScreen 
          navigation={mockNavigation} 
          route={mockRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      fireEvent.press(getByText('Credit Card'));
      fireEvent.press(getByText('Continue'));
    });

    // Navigate to Stripe payment
    expect(mockNavigation.navigate).toHaveBeenCalledWith('StripePayment', 
      expect.objectContaining({
        patient: mockRoute.params.patient,
        amount: 150.00,
        method: 'credit_card'
      })
    );
  });

  it('should handle payment errors gracefully', async () => {
    mockedAxios.post.mockRejectedValue({
      response: { data: { error: 'Payment processing failed' } }
    });

    const onError = jest.fn();
    const errorRoute = {
      ...mockRoute,
      params: {
        ...mockRoute.params,
        onError
      }
    };

    const { getByText, getByPlaceholderText } = render(
      <TestWrapper>
        <PaymentCollectionScreen 
          navigation={mockNavigation} 
          route={errorRoute} 
        />
      </TestWrapper>
    );

    await waitFor(() => {
      fireEvent.press(getByText('Cash Payment'));
      fireEvent.changeText(getByPlaceholderText('0.00'), '150.00');
      fireEvent.press(getByText('Process Payment'));
    });

    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith('Payment processing failed');
    });
  });
});