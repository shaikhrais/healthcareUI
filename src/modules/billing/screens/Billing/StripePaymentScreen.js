import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const StripePaymentScreen = ({ route, navigation }) => {
  const { patientId, amount, appointmentId, paymentMethod } = route.params;

  const [loading, setLoading] = useState(false);
  const [paymentIntent, setPaymentIntent] = useState(null);

  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    cardholderName: '',
    zipCode: '',
  });

  useEffect(() => {
    createPaymentIntent();
  }, []);

  const createPaymentIntent = async () => {
    try {
      setLoading(true);
      const response = await axios.post('/api/payments/stripe/intent', {
        amount,
        currency: 'usd',
      });
      setPaymentIntent(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error creating payment intent:', error);
      Alert.alert('Error', 'Failed to initialize payment. Please try again.');
      setLoading(false);
    }
  };

  const formatCardNumber = (text) => {
    const cleaned = text.replace(/\s/g, '');
    const chunks = cleaned.match(/.{1,4}/g) || [];
    return chunks.join(' ').substr(0, 19); // Max 16 digits + 3 spaces
  };

  const handleCardNumberChange = (text) => {
    const formatted = formatCardNumber(text);
    setCardDetails({ ...cardDetails, cardNumber: formatted });
  };

  const handleProcessPayment = async () => {
    // Validate card details
    const cardNumber = cardDetails.cardNumber.replace(/\s/g, '');

    if (cardNumber.length !== 16) {
      Alert.alert('Invalid Card', 'Please enter a valid 16-digit card number');
      return;
    }

    if (!cardDetails.expiryMonth || !cardDetails.expiryYear) {
      Alert.alert('Invalid Expiry', 'Please enter card expiry date');
      return;
    }

    if (cardDetails.cvv.length !== 3) {
      Alert.alert('Invalid CVV', 'Please enter a valid 3-digit CVV');
      return;
    }

    if (!cardDetails.cardholderName) {
      Alert.alert('Missing Name', 'Please enter cardholder name');
      return;
    }

    try {
      setLoading(true);

      // In production, use Stripe.js/Elements for secure card handling
      // This is a simplified version for demo purposes

      // Confirm payment intent
      const confirmResponse = await axios.post('/api/payments/stripe/confirm', {
        paymentIntentId: paymentIntent.id,
        paymentMethodData: {
          type: 'card',
          card: {
            number: cardNumber,
            exp_month: parseInt(cardDetails.expiryMonth),
            exp_year: parseInt(cardDetails.expiryYear),
            cvc: cardDetails.cvv,
          },
          billing_details: {
            name: cardDetails.cardholderName,
            address: {
              postal_code: cardDetails.zipCode,
            },
          },
        },
      });

      // Create payment record
      await axios.post('/api/payments', {
        patientId,
        amount,
        paymentMethod,
        appointmentId,
        stripePaymentIntentId: paymentIntent.id,
        status: 'completed',
      });

      setLoading(false);

      Alert.alert(
        'Payment Successful',
        `Payment of $${amount.toFixed(2)} processed successfully!`,
        [
          {
            text: 'Done',
            onPress: () => navigation.navigate('PatientBilling', { patientId }),
          },
        ]
      );
    } catch (error) {
      console.error('Error processing payment:', error);
      setLoading(false);
      Alert.alert(
        'Payment Failed',
        error.response?.data?.message || 'Unable to process payment. Please check card details and try again.'
      );
    }
  };

  const getCardType = (number) => {
    const cleaned = number.replace(/\s/g, '');
    if (cleaned.startsWith('4')) return 'visa';
    if (cleaned.startsWith('5')) return 'mastercard';
    if (cleaned.startsWith('3')) return 'amex';
    return 'card';
  };

  if (loading && !paymentIntent) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00C1CA" />
        <Text style={styles.loadingText}>Initializing secure payment...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Card Payment</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Secure Badge */}
        <View style={styles.secureBadge}>
          <Ionicons name="lock-closed" size={20} color="#4CAF50" />
          <Text style={styles.secureText}>Secure Payment via Stripe</Text>
        </View>

        {/* Amount Display */}
        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>Amount to Charge</Text>
          <Text style={styles.amountValue}>${amount.toFixed(2)}</Text>
          <Text style={styles.processingFee}>
            Processing fee: ${(amount * 0.029).toFixed(2)} (2.9%)
          </Text>
        </View>

        {/* Card Preview */}
        <View style={styles.cardPreview}>
          <View style={styles.cardPreviewHeader}>
            <Ionicons name={getCardType(cardDetails.cardNumber)} size={32} color="#FFF" />
            <Ionicons name="wifi" size={24} color="#FFF" />
          </View>
          <Text style={styles.cardPreviewNumber}>
            {cardDetails.cardNumber || '•••• •••• •••• ••••'}
          </Text>
          <View style={styles.cardPreviewFooter}>
            <View>
              <Text style={styles.cardPreviewLabel}>CARDHOLDER</Text>
              <Text style={styles.cardPreviewValue}>
                {cardDetails.cardholderName || 'NAME ON CARD'}
              </Text>
            </View>
            <View>
              <Text style={styles.cardPreviewLabel}>EXPIRES</Text>
              <Text style={styles.cardPreviewValue}>
                {cardDetails.expiryMonth && cardDetails.expiryYear
                  ? `${cardDetails.expiryMonth}/${cardDetails.expiryYear}`
                  : 'MM/YY'}
              </Text>
            </View>
          </View>
        </View>

        {/* Card Details Form */}
        <View style={styles.form}>
          <Text style={styles.sectionTitle}>Card Information</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Card Number *</Text>
            <TextInput
              style={styles.input}
              value={cardDetails.cardNumber}
              onChangeText={handleCardNumberChange}
              placeholder="1234 5678 9012 3456"
              keyboardType="numeric"
              maxLength={19}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>Expiry Month *</Text>
              <TextInput
                style={styles.input}
                value={cardDetails.expiryMonth}
                onChangeText={(text) =>
                  setCardDetails({ ...cardDetails, expiryMonth: text })
                }
                placeholder="MM"
                keyboardType="numeric"
                maxLength={2}
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>Expiry Year *</Text>
              <TextInput
                style={styles.input}
                value={cardDetails.expiryYear}
                onChangeText={(text) =>
                  setCardDetails({ ...cardDetails, expiryYear: text })
                }
                placeholder="YY"
                keyboardType="numeric"
                maxLength={2}
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.label}>CVV *</Text>
              <TextInput
                style={styles.input}
                value={cardDetails.cvv}
                onChangeText={(text) => setCardDetails({ ...cardDetails, cvv: text })}
                placeholder="123"
                keyboardType="numeric"
                maxLength={3}
                secureTextEntry
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Cardholder Name *</Text>
            <TextInput
              style={styles.input}
              value={cardDetails.cardholderName}
              onChangeText={(text) =>
                setCardDetails({ ...cardDetails, cardholderName: text.toUpperCase() })
              }
              placeholder="JOHN DOE"
              autoCapitalize="characters"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Billing ZIP Code</Text>
            <TextInput
              style={styles.input}
              value={cardDetails.zipCode}
              onChangeText={(text) => setCardDetails({ ...cardDetails, zipCode: text })}
              placeholder="12345"
              keyboardType="numeric"
              maxLength={5}
            />
          </View>
        </View>

        {/* Test Card Info */}
        <View style={styles.testCardInfo}>
          <Ionicons name="information-circle" size={20} color="#1976D2" />
          <View style={styles.testCardText}>
            <Text style={styles.testCardTitle}>Test Mode</Text>
            <Text style={styles.testCardDetail}>Use card: 4242 4242 4242 4242</Text>
            <Text style={styles.testCardDetail}>Any future expiry, any 3-digit CVV</Text>
          </View>
        </View>

        {/* Security Notice */}
        <View style={styles.securityNotice}>
          <Ionicons name="shield-checkmark" size={16} color="#666" />
          <Text style={styles.securityText}>
            Your payment information is encrypted and secure. We never store card details.
          </Text>
        </View>
      </ScrollView>

      {/* Process Payment Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.processButton, loading && styles.processButtonDisabled]}
          onPress={handleProcessPayment}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Ionicons name="lock-closed" size={20} color="#FFF" />
              <Text style={styles.processButtonText}>
                Pay ${amount.toFixed(2)} Securely
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  content: {
    flex: 1,
  },
  secureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F5E9',
    padding: 12,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 8,
  },
  secureText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
  },
  amountCard: {
    backgroundColor: '#FFF',
    padding: 20,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  amountLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  amountValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#00C1CA',
  },
  processingFee: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  cardPreview: {
    backgroundColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    backgroundColor: '#667eea',
    padding: 20,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    minHeight: 200,
  },
  cardPreviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  cardPreviewNumber: {
    fontSize: 22,
    color: '#FFF',
    letterSpacing: 2,
    marginBottom: 24,
    fontFamily: 'Courier',
  },
  cardPreviewFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardPreviewLabel: {
    fontSize: 10,
    color: '#DDD',
    marginBottom: 4,
  },
  cardPreviewValue: {
    fontSize: 14,
    color: '#FFF',
    fontWeight: '600',
  },
  form: {
    backgroundColor: '#FFF',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FFF',
  },
  row: {
    flexDirection: 'row',
  },
  testCardInfo: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    padding: 12,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 8,
  },
  testCardText: {
    marginLeft: 12,
    flex: 1,
  },
  testCardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 4,
  },
  testCardDetail: {
    fontSize: 12,
    color: '#1976D2',
  },
  securityNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 16,
  },
  securityText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
  footer: {
    padding: 16,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  processButton: {
    flexDirection: 'row',
    backgroundColor: '#00C1CA',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  processButtonDisabled: {
    backgroundColor: '#CCC',
  },
  processButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default StripePaymentScreen;
