/**
 * Bill Payment Screen
 * PCI-compliant payment processing interface
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  Alert,
  ActivityIndicator,
  FlatList,
  Modal,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import CoreLibrary from '../../core/registry';
import { ErrorManager } from '../../shared/ErrorManager';

const BillPaymentScreen = ({ navigation, route }) => {
  const [bills, setBills] = useState([]);
  const [selectedBill, setSelectedBill] = useState(null);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    loadBills();
    loadPaymentMethods();
    loadPaymentHistory();
  }, []);

  const loadBills = async () => {
    try {
      setIsLoading(true);
      const billData = await CoreLibrary.getPatientBills();
      setBills(billData);
    } catch (error) {
      ErrorManager.logError({
        component: 'BillPaymentScreen',
        error: 'Failed to load bills',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to load bills. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadPaymentMethods = async () => {
    try {
      const methods = await CoreLibrary.getPaymentMethods();
      setPaymentMethods(methods);
      // Set default payment method
      if (methods.length > 0 && !selectedPaymentMethod) {
        setSelectedPaymentMethod(methods[0]);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'BillPaymentScreen',
        error: 'Failed to load payment methods',
        stack: error.stack
      });
    }
  };

  const loadPaymentHistory = async () => {
    try {
      const history = await CoreLibrary.getPaymentHistory();
      setPaymentHistory(history);
    } catch (error) {
      ErrorManager.logError({
        component: 'BillPaymentScreen',
        error: 'Failed to load payment history',
        stack: error.stack
      });
    }
  };

  const processPayment = async () => {
    if (!selectedBill || !selectedPaymentMethod) return;

    try {
      setIsProcessingPayment(true);

      const paymentData = {
        billId: selectedBill.id,
        paymentMethodId: selectedPaymentMethod.id,
        amount: selectedBill.amount,
        description: `Payment for ${selectedBill.description}`,
      };

      const result = await CoreLibrary.processPayment(paymentData);

      if (result.success) {
        Alert.alert(
          'Payment Successful',
          `Your payment of $${selectedBill.amount.toFixed(2)} has been processed successfully.`,
          [
            {
              text: 'View Receipt',
              onPress: () => navigation.navigate('PaymentReceipt', { paymentId: result.paymentId }),
            },
            {
              text: 'OK',
              style: 'default',
            },
          ]
        );

        // Update bill status
        setBills(prev => prev.map(bill =>
          bill.id === selectedBill.id
            ? { ...bill, status: 'paid', paidDate: new Date().toISOString() }
            : bill
        ));

        // Reload payment history
        loadPaymentHistory();

        setShowPaymentModal(false);
        setSelectedBill(null);
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'BillPaymentScreen',
        error: 'Payment processing failed',
        stack: error.stack
      });
      Alert.alert('Payment Failed', 'Your payment could not be processed. Please try again or contact support.');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const formatCurrency = (amount) => {
    return `$${amount.toFixed(2)}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'paid':
        return '#28A745';
      case 'overdue':
        return '#DC3545';
      case 'pending':
        return '#FFC107';
      default:
        return '#6C757D';
    }
  };

  const getTotalBalance = () => {
    return bills
      .filter(bill => bill.status.toLowerCase() !== 'paid')
      .reduce((total, bill) => total + bill.amount, 0);
  };

  const renderBillItem = ({ item }) => (
    <TouchableOpacity
      style={styles.billItem}
      onPress={() => setSelectedBill(item)}
    >
      <View style={styles.billHeader}>
        <View style={styles.billInfo}>
          <Text style={styles.billDescription} numberOfLines={2}>
            {item.description}
          </Text>
          <Text style={styles.billDate}>
            Due: {formatDate(item.dueDate)}
          </Text>
        </View>

        <View style={styles.billAmount}>
          <Text style={styles.amountText}>
            {formatCurrency(item.amount)}
          </Text>
          <View style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) }
          ]}>
            <Text style={styles.statusText}>
              {item.status.toUpperCase()}
            </Text>
          </View>
        </View>
      </View>

      {item.status.toLowerCase() !== 'paid' && (
        <TouchableOpacity
          style={styles.payButton}
          onPress={() => {
            setSelectedBill(item);
            setShowPaymentModal(true);
          }}
        >
          <Text style={styles.payButtonText}>Pay Now</Text>
          <MaterialIcons name="arrow-forward" size={16} color="#FFF" />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  const renderPaymentMethodItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.paymentMethodItem,
        selectedPaymentMethod?.id === item.id && styles.paymentMethodSelected
      ]}
      onPress={() => setSelectedPaymentMethod(item)}
    >
      <View style={styles.paymentMethodIcon}>
        <MaterialIcons
          name={item.type === 'card' ? 'credit-card' : 'account-balance'}
          size={24}
          color={selectedPaymentMethod?.id === item.id ? '#007AFF' : '#666'}
        />
      </View>

      <View style={styles.paymentMethodInfo}>
        <Text style={[
          styles.paymentMethodName,
          selectedPaymentMethod?.id === item.id && styles.paymentMethodNameSelected
        ]}>
          {item.name}
        </Text>
        <Text style={styles.paymentMethodDetails}>
          {item.type === 'card' ? `**** **** **** ${item.lastFour}` : item.accountNumber}
        </Text>
      </View>

      {selectedPaymentMethod?.id === item.id && (
        <MaterialIcons name="check-circle" size={24} color="#007AFF" />
      )}
    </TouchableOpacity>
  );

  const renderPaymentHistoryItem = ({ item }) => (
    <View style={styles.historyItem}>
      <View style={styles.historyIcon}>
        <MaterialIcons name="receipt" size={20} color="#28A745" />
      </View>

      <View style={styles.historyInfo}>
        <Text style={styles.historyDescription} numberOfLines={1}>
          {item.description}
        </Text>
        <Text style={styles.historyDate}>
          {formatDate(item.date)}
        </Text>
      </View>

      <Text style={styles.historyAmount}>
        -{formatCurrency(item.amount)}
      </Text>
    </View>
  );

  const renderPaymentModal = () => (
    <Modal
      visible={showPaymentModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowPaymentModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Confirm Payment</Text>
            <TouchableOpacity
              onPress={() => setShowPaymentModal(false)}
              style={styles.modalCloseButton}
            >
              <MaterialIcons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          {selectedBill && (
            <View style={styles.paymentSummary}>
              <Text style={styles.paymentBillTitle}>
                {selectedBill.description}
              </Text>
              <Text style={styles.paymentAmount}>
                {formatCurrency(selectedBill.amount)}
              </Text>
              <Text style={styles.paymentDueDate}>
                Due: {formatDate(selectedBill.dueDate)}
              </Text>
            </View>
          )}

          <Text style={styles.paymentMethodTitle}>Select Payment Method</Text>

          <FlatList
            data={paymentMethods}
            renderItem={renderPaymentMethodItem}
            keyExtractor={(item) => item.id}
            style={styles.paymentMethodsList}
            showsVerticalScrollIndicator={false}
          />

          <TouchableOpacity
            style={styles.addPaymentMethodButton}
            onPress={() => navigation.navigate('AddPaymentMethod')}
          >
            <MaterialIcons name="add" size={20} color="#007AFF" />
            <Text style={styles.addPaymentMethodText}>Add Payment Method</Text>
          </TouchableOpacity>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowPaymentModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.confirmButton,
                (!selectedPaymentMethod || isProcessingPayment) && styles.confirmButtonDisabled
              ]}
              onPress={processPayment}
              disabled={!selectedPaymentMethod || isProcessingPayment}
            >
              {isProcessingPayment ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Text style={styles.confirmButtonText}>Pay Now</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  if (isLoading && bills.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading bills...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Bill Payment</Text>
        <TouchableOpacity
          style={styles.historyButton}
          onPress={() => setShowHistory(!showHistory)}
        >
          <MaterialIcons name="history" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Balance Summary */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Total Balance Due</Text>
          <Text style={styles.balanceAmount}>
            {formatCurrency(getTotalBalance())}
          </Text>
          <Text style={styles.balanceSubtext}>
            {bills.filter(bill => bill.status.toLowerCase() !== 'paid').length} outstanding bills
          </Text>
        </View>

        {/* Bills List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Outstanding Bills</Text>

          {bills.filter(bill => bill.status.toLowerCase() !== 'paid').length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialIcons name="receipt" size={64} color="#CCC" />
              <Text style={styles.emptyTitle}>No outstanding bills</Text>
              <Text style={styles.emptyText}>
                You're all caught up! No payments are currently due.
              </Text>
            </View>
          ) : (
            <FlatList
              data={bills.filter(bill => bill.status.toLowerCase() !== 'paid')}
              renderItem={renderBillItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>

        {/* Payment History */}
        {showHistory && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment History</Text>

            {paymentHistory.length === 0 ? (
              <View style={styles.emptyContainer}>
                <MaterialIcons name="history" size={48} color="#CCC" />
                <Text style={styles.emptyTitle}>No payment history</Text>
                <Text style={styles.emptyText}>
                  Your payment history will appear here once you make payments.
                </Text>
              </View>
            ) : (
              <FlatList
                data={paymentHistory}
                renderItem={renderPaymentHistoryItem}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>
        )}
      </ScrollView>

      {/* PCI Compliance Notice */}
      <View style={styles.complianceNotice}>
        <MaterialIcons name="security" size={16} color="#666" />
        <Text style={styles.complianceText}>
          PCI DSS compliant payment processing
        </Text>
      </View>

      {renderPaymentModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  historyButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  balanceCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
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
  balanceLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#DC3545',
    marginBottom: 4,
  },
  balanceSubtext: {
    fontSize: 12,
    color: '#666',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  billItem: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  billHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  billInfo: {
    flex: 1,
  },
  billDescription: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  billDate: {
    fontSize: 12,
    color: '#666',
  },
  billAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '600',
  },
  payButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  payButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
  },
  historyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F8FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  historyInfo: {
    flex: 1,
  },
  historyDescription: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  historyDate: {
    fontSize: 12,
    color: '#666',
  },
  historyAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#28A745',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  modalCloseButton: {
    padding: 4,
  },
  paymentSummary: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  paymentBillTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  paymentAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#DC3545',
    marginBottom: 4,
  },
  paymentDueDate: {
    fontSize: 12,
    color: '#666',
  },
  paymentMethodTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  paymentMethodsList: {
    maxHeight: 200,
    marginBottom: 16,
  },
  paymentMethodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  paymentMethodSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#F0F8FF',
  },
  paymentMethodIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  paymentMethodInfo: {
    flex: 1,
  },
  paymentMethodName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  paymentMethodNameSelected: {
    color: '#007AFF',
  },
  paymentMethodDetails: {
    fontSize: 12,
    color: '#666',
  },
  addPaymentMethodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#007AFF',
    borderStyle: 'dashed',
  },
  addPaymentMethodText: {
    fontSize: 16,
    color: '#007AFF',
    marginLeft: 8,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#6C757D',
    borderRadius: 8,
    paddingVertical: 16,
    marginRight: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 16,
    marginLeft: 8,
    alignItems: 'center',
  },
  confirmButtonDisabled: {
    backgroundColor: '#CCC',
  },
  confirmButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  complianceNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  complianceText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
  },
});

export default BillPaymentScreen;