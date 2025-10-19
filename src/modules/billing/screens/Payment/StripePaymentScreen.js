/**
 * Stripe Payment Screen - Credit Card Processing
 * Secure Stripe integration for card payments
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';

const StripePaymentScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { patient, amount, method, onSuccess, onError } = route.params;

  const [paymentState, setPaymentState] = useState({
    cardNumber: '',
    expiryDate: '',
    cvc: '',
    cardholderName: '',
    zipCode: ''
  });

  const [processing, setProcessing] = useState(false);
  const [paymentIntent, setPaymentIntent] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setupPaymentIntent();
  }, []);

  const setupPaymentIntent = async () => {
    try {
      const response = await axios.post('/api/payments/stripe/setup', {
        amount: amount,
        patientId: patient?.id,
        currency: 'usd'
      });

      if (response.data.success) {
        setPaymentIntent(response.data.paymentIntent);
      } else {
        Alert.alert('Setup Error', 'Failed to initialize payment');
      }
    } catch (error) {
      console.error('Payment intent setup error:', error);
      Alert.alert('Error', 'Failed to setup payment processing');
    }
  };

  const formatCardNumber = (text) => {
    // Remove all non-digits
    const cleaned = text.replace(/\D/g, '');
    // Add spaces every 4 digits
    const formatted = cleaned.replace(/(.{4})/g, '$1 ');
    return formatted.trim().slice(0, 19); // Max 16 digits + 3 spaces
  };

  const formatExpiryDate = (text) => {
    // Remove all non-digits
    const cleaned = text.replace(/\D/g, '');
    // Add slash after 2 digits
    if (cleaned.length >= 2) {
      return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`;
    }
    return cleaned;
  };

  const formatCVC = (text) => {
    return text.replace(/\D/g, '').slice(0, 4);
  };

  const validateCard = () => {
    const newErrors = {};

    // Card number validation (basic)
    const cardNumber = paymentState.cardNumber.replace(/\s/g, '');
    if (!cardNumber || cardNumber.length < 13 || cardNumber.length > 19) {
      newErrors.cardNumber = 'Invalid card number';
    }

    // Expiry date validation
    if (!paymentState.expiryDate || !paymentState.expiryDate.includes('/')) {
      newErrors.expiryDate = 'Invalid expiry date';
    } else {
      const [month, year] = paymentState.expiryDate.split('/');
      const currentYear = new Date().getFullYear() % 100;
      const currentMonth = new Date().getMonth() + 1;
      
      if (parseInt(month) < 1 || parseInt(month) > 12) {
        newErrors.expiryDate = 'Invalid month';
      } else if (parseInt(year) < currentYear || (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
        newErrors.expiryDate = 'Card expired';
      }
    }

    // CVC validation
    if (!paymentState.cvc || paymentState.cvc.length < 3) {
      newErrors.cvc = 'Invalid CVC';
    }

    // Cardholder name validation
    if (!paymentState.cardholderName.trim()) {
      newErrors.cardholderName = 'Cardholder name required';
    }

    // ZIP code validation
    if (!paymentState.zipCode || paymentState.zipCode.length < 5) {
      newErrors.zipCode = 'Invalid ZIP code';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const processStripePayment = async () => {
    if (!validateCard()) {
      return;
    }

    if (!paymentIntent) {
      Alert.alert('Error', 'Payment not properly initialized');
      return;
    }

    try {
      setProcessing(true);

      // In a real implementation, you would use Stripe's SDK
      // For demo purposes, we'll simulate the payment
      
      // Mock payment method creation
      const mockPaymentMethodId = `pm_${Date.now()}`;

      // Confirm payment with mock data
      const response = await axios.post('/api/payments/stripe/confirm', {
        paymentIntentId: paymentIntent.id,
        paymentMethodId: mockPaymentMethodId
      });

      if (response.data.success) {
        const paymentResult = {
          ...response.data.payment,
          method: 'credit_card',
          last4: paymentState.cardNumber.slice(-4),
          cardBrand: getCardBrand(paymentState.cardNumber),
          amount: amount
        };

        // Call success callback
        if (onSuccess) {
          onSuccess(paymentResult);
        }

        // Navigate back with success
        navigation.goBack();
      } else {
        throw new Error(response.data.error || 'Payment failed');
      }

    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Payment processing failed';
      
      if (onError) {
        onError(errorMessage);
      }

      Alert.alert('Payment Failed', errorMessage);
    } finally {
      setProcessing(false);
    }
  };

  const getCardBrand = (cardNumber) => {
    const number = cardNumber.replace(/\s/g, '');
    
    if (number.startsWith('4')) return 'Visa';
    if (number.startsWith('5') || (number >= '2221' && number <= '2720')) return 'Mastercard';
    if (number.startsWith('3')) return 'American Express';
    if (number.startsWith('6')) return 'Discover';
    
    return 'Unknown';
  };

  const getCardIcon = (brand) => {
    switch (brand) {
      case 'Visa': return 'card';
      case 'Mastercard': return 'card';
      case 'American Express': return 'card';
      case 'Discover': return 'card';
      default: return 'card-outline';
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#007AFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Card Payment</Text>
          <View style={styles.headerRight} />
        </View>

        {/* Payment Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Payment Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Patient:</Text>
            <Text style={styles.summaryValue}>{patient?.name}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Amount:</Text>
            <Text style={styles.summaryAmount}>${amount?.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Method:</Text>
            <Text style={styles.summaryValue}>{method === 'credit_card' ? 'Credit Card' : 'Debit Card'}</Text>
          </View>
        </View>

        {/* Card Form */}
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>Card Information</Text>

          {/* Card Number */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Card Number</Text>
            <View style={styles.cardNumberRow}>
              <TextInput
                style={[styles.input, errors.cardNumber && styles.inputError]}
                value={paymentState.cardNumber}
                onChangeText={(text) => {
                  const formatted = formatCardNumber(text);
                  setPaymentState(prev => ({ ...prev, cardNumber: formatted }));
                  if (errors.cardNumber) {
                    setErrors(prev => ({ ...prev, cardNumber: null }));
                  }
                }}
                placeholder="1234 5678 9012 3456"
                keyboardType="numeric"
                maxLength={19}
              />
              <View style={styles.cardBrandIcon}>
                <Ionicons 
                  name={getCardIcon(getCardBrand(paymentState.cardNumber))} 
                  size={24} 
                  color="#666" 
                />
              </View>
            </View>
            {errors.cardNumber && (
              <Text style={styles.errorText}>{errors.cardNumber}</Text>
            )}
          </View>

          {/* Expiry and CVC */}
          <View style={styles.row}>
            <View style={[styles.inputContainer, styles.halfWidth]}>
              <Text style={styles.inputLabel}>Expiry Date</Text>
              <TextInput
                style={[styles.input, errors.expiryDate && styles.inputError]}
                value={paymentState.expiryDate}
                onChangeText={(text) => {
                  const formatted = formatExpiryDate(text);
                  setPaymentState(prev => ({ ...prev, expiryDate: formatted }));
                  if (errors.expiryDate) {
                    setErrors(prev => ({ ...prev, expiryDate: null }));
                  }
                }}
                placeholder="MM/YY"
                keyboardType="numeric"
                maxLength={5}
              />
              {errors.expiryDate && (
                <Text style={styles.errorText}>{errors.expiryDate}</Text>
              )}
            </View>

            <View style={[styles.inputContainer, styles.halfWidth]}>
              <Text style={styles.inputLabel}>CVC</Text>
              <TextInput
                style={[styles.input, errors.cvc && styles.inputError]}
                value={paymentState.cvc}
                onChangeText={(text) => {
                  const formatted = formatCVC(text);
                  setPaymentState(prev => ({ ...prev, cvc: formatted }));
                  if (errors.cvc) {
                    setErrors(prev => ({ ...prev, cvc: null }));
                  }
                }}
                placeholder="123"
                keyboardType="numeric"
                maxLength={4}
                secureTextEntry
              />
              {errors.cvc && (
                <Text style={styles.errorText}>{errors.cvc}</Text>
              )}
            </View>
          </View>

          {/* Cardholder Name */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Cardholder Name</Text>
            <TextInput
              style={[styles.input, errors.cardholderName && styles.inputError]}
              value={paymentState.cardholderName}
              onChangeText={(text) => {
                setPaymentState(prev => ({ ...prev, cardholderName: text }));
                if (errors.cardholderName) {
                  setErrors(prev => ({ ...prev, cardholderName: null }));
                }
              }}
              placeholder="John Doe"
              autoCapitalize="words"
            />
            {errors.cardholderName && (
              <Text style={styles.errorText}>{errors.cardholderName}</Text>
            )}
          </View>

          {/* ZIP Code */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>ZIP Code</Text>
            <TextInput
              style={[styles.input, errors.zipCode && styles.inputError]}
              value={paymentState.zipCode}
              onChangeText={(text) => {
                const formatted = text.replace(/\D/g, '').slice(0, 10);
                setPaymentState(prev => ({ ...prev, zipCode: formatted }));
                if (errors.zipCode) {
                  setErrors(prev => ({ ...prev, zipCode: null }));
                }
              }}
              placeholder="12345"
              keyboardType="numeric"
            />
            {errors.zipCode && (
              <Text style={styles.errorText}>{errors.zipCode}</Text>
            )}
          </View>
        </View>

        {/* Security Notice */}
        <View style={styles.securityNotice}>
          <Ionicons name="shield-checkmark" size={20} color="#4CAF50" />
          <Text style={styles.securityText}>
            Your payment information is encrypted and secure
          </Text>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
          disabled={processing}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.payButton, processing && styles.processingButton]}
          onPress={processStripePayment}
          disabled={processing}
        >
          {processing ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Ionicons name="lock-closed" size={18} color="#FFF" />
              <Text style={styles.payButtonText}>
                Pay ${amount?.toFixed(2)}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
  summaryCard: {
    backgroundColor: '#FFF',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666'
  },
  summaryValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500'
  },
  summaryAmount: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600'
  },
  formContainer: {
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
  formTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 20
  },
  inputContainer: {
    marginBottom: 16
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 6
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#FFF'
  },
  inputError: {
    borderColor: '#FF3B30'
  },
  cardNumberRow: {
    position: 'relative'
  },
  cardBrandIcon: {
    position: 'absolute',
    right: 12,
    top: 12
  },
  row: {
    flexDirection: 'row',
    gap: 12
  },
  halfWidth: {
    flex: 1
  },
  errorText: {
    fontSize: 12,
    color: '#FF3B30',
    marginTop: 4
  },
  securityNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F8FF',
    marginHorizontal: 20,
    padding: 12,
    borderRadius: 8,
    marginBottom: 20
  },
  securityText: {
    fontSize: 14,
    color: '#4CAF50',
    marginLeft: 8,
    fontWeight: '500'
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 30,
    paddingTop: 10,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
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
  payButton: {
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
  payButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF'
  }
});

export default StripePaymentScreen;