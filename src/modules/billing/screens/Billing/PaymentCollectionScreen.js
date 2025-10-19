import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const PaymentCollectionScreen = ({ route, navigation }) => {
  const { patientId, patient, appointmentId } = route.params;

  const [paymentData, setPaymentData] = useState({
    amount: '',
    paymentMethod: 'credit_card',
    notes: '',
    splitPayment: false,
    invoiceFor: appointmentId || '',
  });

  const paymentMethods = [
    { id: 'cash', label: 'Cash', icon: 'cash' },
    { id: 'credit_card', label: 'Credit Card', icon: 'card' },
    { id: 'debit_card', label: 'Debit Card', icon: 'card-outline' },
    { id: 'check', label: 'Check', icon: 'document-text' },
    { id: 'e_transfer', label: 'E-Transfer', icon: 'arrow-forward-circle' },
    { id: 'insurance', label: 'Insurance', icon: 'medical' },
  ];

  const handleProcessPayment = async () => {
    if (!paymentData.amount || parseFloat(paymentData.amount) <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid payment amount');
      return;
    }

    try {
      if (paymentData.paymentMethod === 'credit_card' || paymentData.paymentMethod === 'debit_card') {
        // Navigate to Stripe payment screen
        navigation.navigate('StripePayment', {
          patientId,
          amount: parseFloat(paymentData.amount),
          appointmentId: paymentData.invoiceFor,
          paymentMethod: paymentData.paymentMethod,
        });
      } else {
        // Process non-card payment directly
        const paymentPayload = {
          patientId,
          amount: parseFloat(paymentData.amount),
          paymentMethod: paymentData.paymentMethod,
          appointmentId: paymentData.invoiceFor || undefined,
          notes: paymentData.notes,
        };

        const response = await axios.post('/api/payments', paymentPayload);

        Alert.alert(
          'Payment Successful',
          `Payment of $${paymentData.amount} received via ${paymentData.paymentMethod.replace('_', ' ')}`,
          [
            {
              text: 'View Receipt',
              onPress: () => navigation.navigate('Invoice', { paymentId: response.data._id }),
            },
            {
              text: 'Done',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      }
    } catch (error) {
      console.error('Error processing payment:', error);
      Alert.alert('Payment Failed', 'Unable to process payment. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Collect Payment</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Patient Info */}
        {patient && (
          <View style={styles.patientCard}>
            <Ionicons name="person-circle" size={40} color="#00C1CA" />
            <View style={styles.patientInfo}>
              <Text style={styles.patientName}>
                {patient.firstName} {patient.lastName}
              </Text>
              <Text style={styles.patientDetail}>Phone: {patient.phone}</Text>
            </View>
          </View>
        )}

        {/* Amount */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Amount *</Text>
          <View style={styles.amountInputContainer}>
            <Text style={styles.currencySymbol}>$</Text>
            <TextInput
              style={styles.amountInput}
              value={paymentData.amount}
              onChangeText={(text) => setPaymentData({ ...paymentData, amount: text })}
              placeholder="0.00"
              keyboardType="decimal-pad"
              autoFocus
            />
          </View>
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method *</Text>
          <View style={styles.paymentMethodsGrid}>
            {paymentMethods.map((method) => (
              <TouchableOpacity
                key={method.id}
                style={[
                  styles.paymentMethodCard,
                  paymentData.paymentMethod === method.id && styles.paymentMethodCardSelected,
                ]}
                onPress={() => setPaymentData({ ...paymentData, paymentMethod: method.id })}
              >
                <Ionicons
                  name={method.icon}
                  size={32}
                  color={paymentData.paymentMethod === method.id ? '#FFF' : '#00C1CA'}
                />
                <Text
                  style={[
                    styles.paymentMethodLabel,
                    paymentData.paymentMethod === method.id && styles.paymentMethodLabelSelected,
                  ]}
                >
                  {method.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Notes (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={paymentData.notes}
            onChangeText={(text) => setPaymentData({ ...paymentData, notes: text })}
            placeholder="Add notes about this payment..."
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Payment Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Payment Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Amount</Text>
            <Text style={styles.summaryValue}>
              ${paymentData.amount || '0.00'}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Method</Text>
            <Text style={styles.summaryValue}>
              {paymentMethods.find((m) => m.id === paymentData.paymentMethod)?.label || 'N/A'}
            </Text>
          </View>
          {paymentData.paymentMethod === 'credit_card' && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Processing Fee</Text>
              <Text style={styles.summaryValue}>
                ${(parseFloat(paymentData.amount || 0) * 0.029).toFixed(2)}
              </Text>
            </View>
          )}
          <View style={[styles.summaryRow, styles.summaryTotal]}>
            <Text style={styles.summaryTotalLabel}>Total</Text>
            <Text style={styles.summaryTotalValue}>
              ${paymentData.amount || '0.00'}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Process Payment Button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.processButton} onPress={handleProcessPayment}>
          <Ionicons name="checkmark-circle" size={24} color="#FFF" />
          <Text style={styles.processButtonText}>
            Process Payment ${paymentData.amount || '0.00'}
          </Text>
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
  content: {
    flex: 1,
  },
  patientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
  },
  patientInfo: {
    marginLeft: 12,
  },
  patientName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  patientDetail: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  section: {
    backgroundColor: '#FFF',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#00C1CA',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#F8F9FA',
  },
  currencySymbol: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#00C1CA',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
  },
  paymentMethodsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  paymentMethodCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  paymentMethodCardSelected: {
    backgroundColor: '#00C1CA',
    borderColor: '#00C1CA',
  },
  paymentMethodLabel: {
    fontSize: 12,
    color: '#333',
    marginTop: 8,
    fontWeight: '600',
  },
  paymentMethodLabelSelected: {
    color: '#FFF',
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FFF',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  summaryCard: {
    backgroundColor: '#FFF',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 16,
    borderRadius: 12,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  summaryTotal: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 12,
    marginTop: 8,
  },
  summaryTotalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  summaryTotalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00C1CA',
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
  processButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default PaymentCollectionScreen;
