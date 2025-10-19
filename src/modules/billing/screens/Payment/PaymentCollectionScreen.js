/**
 * Payment Collection Screen - Critical Revenue Component
 * High-performance payment processing interface
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  TextInput,
  Switch
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';

const PaymentCollectionScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { patient, amount: initialAmount, invoiceId } = route.params || {};

  const [paymentData, setPaymentData] = useState({
    amount: initialAmount?.toString() || '',
    method: 'credit_card',
    customAmount: false,
    notes: '',
    splitPayment: false,
    partialAmount: ''
  });

  const [processing, setProcessing] = useState(false);
  const [patientInfo, setPatientInfo] = useState(patient || null);
  const [billingHistory, setBillingHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (patient?.id) {
      fetchPatientBilling();
    }
  }, [patient]);

  const fetchPatientBilling = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/billing/patient/${patient.id}`);
      if (response.data.success) {
        setBillingHistory(response.data.billing.recentCharges || []);
      }
    } catch (error) {
      console.error('Error fetching billing:', error);
    } finally {
      setLoading(false);
    }
  };

  const paymentMethods = [
    { id: 'credit_card', name: 'Credit Card', icon: 'card-outline' },
    { id: 'debit_card', name: 'Debit Card', icon: 'card' },
    { id: 'cash', name: 'Cash', icon: 'cash-outline' },
    { id: 'check', name: 'Check', icon: 'checkmark-circle-outline' },
    { id: 'insurance', name: 'Insurance', icon: 'shield-outline' }
  ];

  const handlePaymentMethodSelect = (method) => {
    setPaymentData(prev => ({ ...prev, method }));
  };

  const validatePayment = () => {
    const amount = parseFloat(paymentData.amount);
    
    if (!amount || amount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid payment amount');
      return false;
    }

    if (amount > 10000) {
      Alert.alert('Amount Too High', 'Payments over $100 require manager approval');
      return false;
    }

    if (!paymentData.method) {
      Alert.alert('Payment Method Required', 'Please select a payment method');
      return false;
    }

    return true;
  };

  const processPayment = async () => {
    if (!validatePayment()) return;

    try {
      setProcessing(true);

      const paymentRequest = {
        patientId: patient?.id,
        amount: parseFloat(paymentData.amount),
        method: paymentData.method,
        metadata: {
          invoiceId,
          notes: paymentData.notes,
          processedBy: 'current_user', // Get from auth context
          location: 'front_desk'
        }
      };

      // Route to appropriate payment processor
      if (paymentData.method === 'credit_card' || paymentData.method === 'debit_card') {
        navigation.navigate('StripePayment', {
          patient,
          amount: paymentRequest.amount,
          method: paymentData.method,
          onSuccess: handlePaymentSuccess,
          onError: handlePaymentError
        });
      } else {
        // Process other payment methods directly
        const response = await axios.post('/api/payments/process', paymentRequest);
        
        if (response.data.success) {
          handlePaymentSuccess(response.data.payment);
        } else {
          handlePaymentError(response.data.error);
        }
      }

    } catch (error) {
      handlePaymentError(error.response?.data?.error || error.message);
    } finally {
      setProcessing(false);
    }
  };

  const handlePaymentSuccess = (paymentResult) => {
    Alert.alert(
      'Payment Successful',
      `Payment of $${paymentResult.amount} has been processed successfully.`,
      [
        {
          text: 'Print Receipt',
          onPress: () => printReceipt(paymentResult)
        },
        {
          text: 'Continue',
          onPress: () => navigation.goBack(),
          style: 'default'
        }
      ]
    );
  };

  const handlePaymentError = (error) => {
    Alert.alert(
      'Payment Failed',
      error || 'An error occurred while processing the payment',
      [{ text: 'Try Again', style: 'default' }]
    );
  };

  const printReceipt = (paymentResult) => {
    // Navigate to receipt screen or trigger print
    navigation.navigate('PaymentReceipt', { payment: paymentResult, patient });
  };

  const calculateChange = () => {
    const amount = parseFloat(paymentData.amount) || 0;
    const received = parseFloat(paymentData.receivedAmount) || 0;
    return Math.max(0, received - amount);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Collect Payment</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={() => navigation.navigate('PaymentHistory', { patient })}>
            <Ionicons name="time-outline" size={24} color="#007AFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Patient Info */}
      {patientInfo && (
        <View style={styles.patientCard}>
          <Ionicons name="person-circle" size={40} color="#007AFF" />
          <View style={styles.patientInfo}>
            <Text style={styles.patientName}>{patientInfo.name}</Text>
            <Text style={styles.patientId}>ID: {patientInfo.id}</Text>
          </View>
          <TouchableOpacity>
            <Text style={styles.viewBilling}>View Billing</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Amount Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Payment Amount</Text>
        
        <View style={styles.amountContainer}>
          <Text style={styles.currencySymbol}>$</Text>
          <TextInput
            style={styles.amountInput}
            value={paymentData.amount}
            onChangeText={(amount) => setPaymentData(prev => ({ ...prev, amount }))}
            placeholder="0.00"
            keyboardType="numeric"
            selectTextOnFocus
          />
        </View>

        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Custom Amount</Text>
          <Switch
            value={paymentData.customAmount}
            onValueChange={(customAmount) => setPaymentData(prev => ({ ...prev, customAmount }))}
          />
        </View>

        {billingHistory.length > 0 && (
          <View style={styles.suggestedAmounts}>
            <Text style={styles.suggestedTitle}>Outstanding Charges:</Text>
            {billingHistory.slice(0, 3).map((charge, index) => (
              <TouchableOpacity
                key={index}
                style={styles.chargeItem}
                onPress={() => setPaymentData(prev => ({ 
                  ...prev, 
                  amount: (charge.amount - charge.paid).toString() 
                }))}
              >
                <Text style={styles.chargeDescription}>{charge.description}</Text>
                <Text style={styles.chargeAmount}>${charge.amount - charge.paid}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Payment Method */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Payment Method</Text>
        
        <View style={styles.paymentMethods}>
          {paymentMethods.map((method) => (
            <TouchableOpacity
              key={method.id}
              style={[
                styles.paymentMethod,
                paymentData.method === method.id && styles.selectedMethod
              ]}
              onPress={() => handlePaymentMethodSelect(method.id)}
            >
              <Ionicons 
                name={method.icon} 
                size={24} 
                color={paymentData.method === method.id ? '#007AFF' : '#666'} 
              />
              <Text style={[
                styles.methodName,
                paymentData.method === method.id && styles.selectedMethodText
              ]}>
                {method.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {paymentData.method === 'cash' && (
          <View style={styles.cashSection}>
            <Text style={styles.inputLabel}>Amount Received</Text>
            <TextInput
              style={styles.input}
              value={paymentData.receivedAmount}
              onChangeText={(receivedAmount) => setPaymentData(prev => ({ ...prev, receivedAmount }))}
              placeholder="Enter amount received"
              keyboardType="numeric"
            />
            {paymentData.receivedAmount && (
              <Text style={styles.changeAmount}>
                Change: ${calculateChange().toFixed(2)}
              </Text>
            )}
          </View>
        )}
      </View>

      {/* Notes */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notes (Optional)</Text>
        <TextInput
          style={styles.notesInput}
          value={paymentData.notes}
          onChangeText={(notes) => setPaymentData(prev => ({ ...prev, notes }))}
          placeholder="Add payment notes..."
          multiline
          numberOfLines={3}
        />
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.processButton, processing && styles.processingButton]}
          onPress={processPayment}
          disabled={processing}
        >
          {processing ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Ionicons name="card" size={20} color="#FFF" />
              <Text style={styles.processButtonText}>
                Process ${paymentData.amount || '0.00'}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Loading Overlay */}
      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading billing information...</Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0'
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000'
  },
  headerRight: {
    width: 24
  },
  patientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  patientInfo: {
    flex: 1,
    marginLeft: 12
  },
  patientName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000'
  },
  patientId: {
    fontSize: 14,
    color: '#666',
    marginTop: 2
  },
  viewBilling: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500'
  },
  section: {
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 16
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#007AFF',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F8F9FF'
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: '600',
    color: '#007AFF',
    marginRight: 8
  },
  amountInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '600',
    color: '#000'
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12
  },
  toggleLabel: {
    fontSize: 16,
    color: '#333'
  },
  suggestedAmounts: {
    marginTop: 16
  },
  suggestedTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginBottom: 8
  },
  chargeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#F0F0F0',
    borderRadius: 6,
    marginBottom: 6
  },
  chargeDescription: {
    fontSize: 14,
    color: '#333'
  },
  chargeAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF'
  },
  paymentMethods: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    backgroundColor: '#F9F9F9',
    minWidth: '30%'
  },
  selectedMethod: {
    borderColor: '#007AFF',
    backgroundColor: '#F0F4FF'
  },
  methodName: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8
  },
  selectedMethodText: {
    color: '#007AFF',
    fontWeight: '500'
  },
  cashSection: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#F0F8FF',
    borderRadius: 8
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#FFF'
  },
  changeAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
    marginTop: 8,
    textAlign: 'center'
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#FFF',
    minHeight: 80,
    textAlignVertical: 'top'
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 30,
    gap: 12
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
    backgroundColor: '#FFF'
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666'
  },
  processButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 8,
    backgroundColor: '#007AFF',
    gap: 8
  },
  processingButton: {
    backgroundColor: '#AAA'
  },
  processButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF'
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  loadingText: {
    fontSize: 16,
    color: '#FFF',
    marginTop: 12
  }
});

export default PaymentCollectionScreen;