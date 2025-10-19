/**
 * Patient Billing Screen - Comprehensive Billing Management
 * Handles patient bills, payment history, and invoice generation
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  Alert,
  Modal,
  TextInput,
  Switch,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import axios from 'axios';

const PatientBillingScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { patientId } = route.params;

  const [billingData, setBillingData] = useState({
    patient: null,
    bills: [],
    paymentHistory: [],
    totalOutstanding: 0,
    totalPaid: 0,
    insuranceInfo: null
  });

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTab, setSelectedTab] = useState('bills'); // 'bills', 'payments', 'insurance'
  const [showBillModal, setShowBillModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);

  const [newBill, setNewBill] = useState({
    description: '',
    amount: '',
    serviceDate: new Date().toISOString().split('T')[0],
    category: 'consultation',
    insuranceCovered: false,
    dueDate: ''
  });

  useFocusEffect(
    useCallback(() => {
      loadBillingData();
    }, [patientId])
  );

  const loadBillingData = async () => {
    try {
      setLoading(true);
      
      const [patientRes, billsRes, paymentsRes, insuranceRes] = await Promise.all([
        axios.get(`/api/patients/${patientId}`),
        axios.get(`/api/billing/patient/${patientId}/bills`),
        axios.get(`/api/payments/patient/${patientId}/history`),
        axios.get(`/api/insurance/patient/${patientId}`)
      ]);

      const bills = billsRes.data.bills || [];
      const payments = paymentsRes.data.payments || [];

      setBillingData({
        patient: patientRes.data.patient,
        bills: bills,
        paymentHistory: payments,
        totalOutstanding: bills.reduce((sum, bill) => sum + (bill.status === 'unpaid' ? bill.amount : 0), 0),
        totalPaid: payments.reduce((sum, payment) => sum + payment.amount, 0),
        insuranceInfo: insuranceRes.data.insurance
      });

    } catch (error) {
      console.error('Error loading billing data:', error);
      Alert.alert('Error', 'Failed to load billing information');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const createBill = async () => {
    try {
      if (!newBill.description.trim() || !newBill.amount) {
        Alert.alert('Validation Error', 'Please fill in all required fields');
        return;
      }

      const billData = {
        patientId: patientId,
        description: newBill.description.trim(),
        amount: parseFloat(newBill.amount),
        serviceDate: newBill.serviceDate,
        category: newBill.category,
        insuranceCovered: newBill.insuranceCovered,
        dueDate: newBill.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      };

      const response = await axios.post('/api/billing/bills', billData);

      if (response.data.success) {
        setShowBillModal(false);
        setNewBill({
          description: '',
          amount: '',
          serviceDate: new Date().toISOString().split('T')[0],
          category: 'consultation',
          insuranceCovered: false,
          dueDate: ''
        });
        
        Alert.alert('Success', 'Bill created successfully');
        loadBillingData();
      } else {
        throw new Error(response.data.error);
      }

    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to create bill';
      Alert.alert('Error', errorMessage);
    }
  };

  const handlePayment = (bill) => {
    setSelectedBill(bill);
    navigation.navigate('PaymentCollection', {
      patient: billingData.patient,
      bill: bill,
      amount: bill.amount,
      onSuccess: (paymentResult) => {
        Alert.alert('Success', 'Payment processed successfully');
        loadBillingData();
      },
      onError: (error) => {
        Alert.alert('Payment Failed', error);
      }
    });
  };

  const markBillPaid = async (billId, paymentMethod = 'manual') => {
    try {
      const response = await axios.patch(`/api/billing/bills/${billId}/paid`, {
        paymentMethod,
        paidAt: new Date().toISOString()
      });

      if (response.data.success) {
        Alert.alert('Success', 'Bill marked as paid');
        loadBillingData();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update bill status');
    }
  };

  const generateInvoice = async (billId) => {
    try {
      const response = await axios.post(`/api/billing/bills/${billId}/invoice`);
      
      if (response.data.success) {
        Alert.alert('Success', 'Invoice generated and sent to patient');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to generate invoice');
    }
  };

  const renderBillItem = ({ item: bill }) => (
    <View style={styles.billCard}>
      <View style={styles.billHeader}>
        <View>
          <Text style={styles.billDescription}>{bill.description}</Text>
          <Text style={styles.billDate}>
            Service: {new Date(bill.serviceDate).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.billAmount}>
          <Text style={[styles.amount, bill.status === 'paid' && styles.paidAmount]}>
            ${bill.amount?.toFixed(2)}
          </Text>
          <Text style={[styles.status, styles[`status${bill.status}`]]}>
            {bill.status?.toUpperCase()}
          </Text>
        </View>
      </View>
      
      <View style={styles.billDetails}>
        <Text style={styles.billCategory}>Category: {bill.category}</Text>
        <Text style={styles.billDue}>Due: {new Date(bill.dueDate).toLocaleDateString()}</Text>
        {bill.insuranceCovered && (
          <Text style={styles.insuranceCovered}>Insurance Applicable</Text>
        )}
      </View>

      <View style={styles.billActions}>
        {bill.status === 'unpaid' && (
          <>
            <TouchableOpacity
              style={styles.payButton}
              onPress={() => handlePayment(bill)}
            >
              <Ionicons name="card" size={16} color="#FFF" />
              <Text style={styles.payButtonText}>Pay Now</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.markPaidButton}
              onPress={() => markBillPaid(bill.id)}
            >
              <Ionicons name="checkmark" size={16} color="#4CAF50" />
              <Text style={styles.markPaidText}>Mark Paid</Text>
            </TouchableOpacity>
          </>
        )}
        
        <TouchableOpacity
          style={styles.invoiceButton}
          onPress={() => generateInvoice(bill.id)}
        >
          <Ionicons name="document-text" size={16} color="#666" />
          <Text style={styles.invoiceText}>Invoice</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderPaymentItem = ({ item: payment }) => (
    <View style={styles.paymentCard}>
      <View style={styles.paymentHeader}>
        <View>
          <Text style={styles.paymentAmount}>${payment.amount?.toFixed(2)}</Text>
          <Text style={styles.paymentDate}>
            {new Date(payment.createdAt).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.paymentMethod}>
          <Text style={styles.methodText}>{payment.method?.replace('_', ' ')}</Text>
          {payment.last4 && (
            <Text style={styles.cardInfo}>•••• {payment.last4}</Text>
          )}
        </View>
      </View>
      
      <Text style={styles.paymentDescription}>{payment.description}</Text>
      
      <View style={styles.paymentStatus}>
        <Text style={[styles.statusBadge, styles[`status${payment.status}`]]}>
          {payment.status?.toUpperCase()}
        </Text>
        {payment.transactionId && (
          <Text style={styles.transactionId}>ID: {payment.transactionId}</Text>
        )}
      </View>
    </View>
  );

  const renderInsuranceInfo = () => (
    <View style={styles.insuranceContainer}>
      {billingData.insuranceInfo ? (
        <View style={styles.insuranceCard}>
          <Text style={styles.insuranceTitle}>Insurance Information</Text>
          
          <View style={styles.insuranceDetails}>
            <View style={styles.insuranceRow}>
              <Text style={styles.insuranceLabel}>Provider:</Text>
              <Text style={styles.insuranceValue}>{billingData.insuranceInfo.provider}</Text>
            </View>
            
            <View style={styles.insuranceRow}>
              <Text style={styles.insuranceLabel}>Policy Number:</Text>
              <Text style={styles.insuranceValue}>{billingData.insuranceInfo.policyNumber}</Text>
            </View>
            
            <View style={styles.insuranceRow}>
              <Text style={styles.insuranceLabel}>Group Number:</Text>
              <Text style={styles.insuranceValue}>{billingData.insuranceInfo.groupNumber}</Text>
            </View>
            
            <View style={styles.insuranceRow}>
              <Text style={styles.insuranceLabel}>Coverage:</Text>
              <Text style={styles.insuranceValue}>{billingData.insuranceInfo.coverage}%</Text>
            </View>
          </View>
          
          <TouchableOpacity
            style={styles.updateInsuranceButton}
            onPress={() => navigation.navigate('InsuranceManagement', { patientId })}
          >
            <Text style={styles.updateInsuranceText}>Update Insurance</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.noInsuranceCard}>
          <Ionicons name="medical" size={48} color="#DDD" />
          <Text style={styles.noInsuranceTitle}>No Insurance Information</Text>
          <Text style={styles.noInsuranceSubtitle}>
            Add insurance information to automatically apply coverage
          </Text>
          
          <TouchableOpacity
            style={styles.addInsuranceButton}
            onPress={() => navigation.navigate('InsuranceManagement', { patientId })}
          >
            <Text style={styles.addInsuranceText}>Add Insurance</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  const renderContent = () => {
    switch (selectedTab) {
      case 'bills':
        return (
          <FlatList
            data={billingData.bills}
            renderItem={renderBillItem}
            keyExtractor={(item) => item.id}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={() => {
                setRefreshing(true);
                loadBillingData();
              }} />
            }
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons name="receipt-outline" size={48} color="#DDD" />
                <Text style={styles.emptyTitle}>No Bills Found</Text>
                <Text style={styles.emptySubtitle}>Create a new bill to get started</Text>
              </View>
            }
            showsVerticalScrollIndicator={false}
          />
        );
      
      case 'payments':
        return (
          <FlatList
            data={billingData.paymentHistory}
            renderItem={renderPaymentItem}
            keyExtractor={(item) => item.id}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={() => {
                setRefreshing(true);
                loadBillingData();
              }} />
            }
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons name="card-outline" size={48} color="#DDD" />
                <Text style={styles.emptyTitle}>No Payments Found</Text>
                <Text style={styles.emptySubtitle}>Payment history will appear here</Text>
              </View>
            }
            showsVerticalScrollIndicator={false}
          />
        );
        
      case 'insurance':
        return renderInsuranceInfo();
        
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Patient Billing</Text>
          <Text style={styles.headerSubtitle}>
            {billingData.patient?.name}
          </Text>
        </View>
        <TouchableOpacity onPress={() => setShowBillModal(true)}>
          <Ionicons name="add" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {/* Summary Cards */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.summaryContainer}>
        <View style={[styles.summaryCard, styles.outstandingCard]}>
          <Text style={styles.summaryAmount}>${billingData.totalOutstanding.toFixed(2)}</Text>
          <Text style={styles.summaryLabel}>Outstanding</Text>
        </View>
        
        <View style={[styles.summaryCard, styles.paidCard]}>
          <Text style={styles.summaryAmount}>${billingData.totalPaid.toFixed(2)}</Text>
          <Text style={styles.summaryLabel}>Total Paid</Text>
        </View>
        
        <View style={[styles.summaryCard, styles.billsCard]}>
          <Text style={styles.summaryAmount}>{billingData.bills.length}</Text>
          <Text style={styles.summaryLabel}>Total Bills</Text>
        </View>
      </ScrollView>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'bills' && styles.activeTab]}
          onPress={() => setSelectedTab('bills')}
        >
          <Text style={[styles.tabText, selectedTab === 'bills' && styles.activeTabText]}>
            Bills
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'payments' && styles.activeTab]}
          onPress={() => setSelectedTab('payments')}
        >
          <Text style={[styles.tabText, selectedTab === 'payments' && styles.activeTabText]}>
            Payments
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'insurance' && styles.activeTab]}
          onPress={() => setSelectedTab('insurance')}
        >
          <Text style={[styles.tabText, selectedTab === 'insurance' && styles.activeTabText]}>
            Insurance
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {renderContent()}
      </View>

      {/* Create Bill Modal */}
      <Modal
        visible={showBillModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowBillModal(false)}>
              <Text style={styles.modalCancel}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Create Bill</Text>
            <TouchableOpacity onPress={createBill}>
              <Text style={styles.modalSave}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Description</Text>
              <TextInput
                style={styles.formInput}
                value={newBill.description}
                onChangeText={(text) => setNewBill(prev => ({ ...prev, description: text }))}
                placeholder="Enter service description"
                multiline
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Amount</Text>
              <TextInput
                style={styles.formInput}
                value={newBill.amount}
                onChangeText={(text) => setNewBill(prev => ({ ...prev, amount: text }))}
                placeholder="0.00"
                keyboardType="decimal-pad"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Category</Text>
              <View style={styles.categoryContainer}>
                {['consultation', 'procedure', 'medication', 'lab', 'imaging', 'other'].map(category => (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.categoryChip,
                      newBill.category === category && styles.activeCategoryChip
                    ]}
                    onPress={() => setNewBill(prev => ({ ...prev, category }))}
                  >
                    <Text style={[
                      styles.categoryChipText,
                      newBill.category === category && styles.activeCategoryChipText
                    ]}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.formGroup}>
              <View style={styles.switchRow}>
                <Text style={styles.formLabel}>Insurance Covered</Text>
                <Switch
                  value={newBill.insuranceCovered}
                  onValueChange={(value) => setNewBill(prev => ({ ...prev, insuranceCovered: value }))}
                />
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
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
  headerCenter: {
    flex: 1,
    alignItems: 'center'
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000'
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2
  },
  summaryContainer: {
    backgroundColor: '#FFF',
    paddingVertical: 16
  },
  summaryCard: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginLeft: 16,
    borderRadius: 12,
    minWidth: 120,
    alignItems: 'center'
  },
  outstandingCard: {
    backgroundColor: '#FFF3E0'
  },
  paidCard: {
    backgroundColor: '#E8F5E8'
  },
  billsCard: {
    backgroundColor: '#F0F8FF'
  },
  summaryAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000'
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0'
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center'
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#007AFF'
  },
  tabText: {
    fontSize: 16,
    color: '#666'
  },
  activeTabText: {
    color: '#007AFF',
    fontWeight: '600'
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16
  },
  billCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  billHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12
  },
  billDescription: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    flex: 1
  },
  billDate: {
    fontSize: 14,
    color: '#666',
    marginTop: 4
  },
  billAmount: {
    alignItems: 'flex-end'
  },
  amount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FF6B35'
  },
  paidAmount: {
    color: '#4CAF50'
  },
  status: {
    fontSize: 12,
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    overflow: 'hidden'
  },
  statusunpaid: {
    backgroundColor: '#FFE5E5',
    color: '#FF3B30'
  },
  statuspaid: {
    backgroundColor: '#E5F5E5',
    color: '#4CAF50'
  },
  statusoverdue: {
    backgroundColor: '#FFF0E5',
    color: '#FF8C00'
  },
  billDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12
  },
  billCategory: {
    fontSize: 14,
    color: '#666'
  },
  billDue: {
    fontSize: 14,
    color: '#666'
  },
  insuranceCovered: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '500'
  },
  billActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8
  },
  payButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    gap: 4
  },
  payButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '500'
  },
  markPaidButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F8F0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    gap: 4
  },
  markPaidText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '500'
  },
  invoiceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    gap: 4
  },
  invoiceText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500'
  },
  paymentCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8
  },
  paymentAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#4CAF50'
  },
  paymentDate: {
    fontSize: 14,
    color: '#666',
    marginTop: 4
  },
  paymentMethod: {
    alignItems: 'flex-end'
  },
  methodText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    textTransform: 'capitalize'
  },
  cardInfo: {
    fontSize: 12,
    color: '#666',
    marginTop: 2
  },
  paymentDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8
  },
  paymentStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  statusBadge: {
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    overflow: 'hidden'
  },
  statussuccess: {
    backgroundColor: '#E5F5E5',
    color: '#4CAF50'
  },
  statuspending: {
    backgroundColor: '#FFF0E5',
    color: '#FF8C00'
  },
  statusfailed: {
    backgroundColor: '#FFE5E5',
    color: '#FF3B30'
  },
  transactionId: {
    fontSize: 12,
    color: '#999'
  },
  insuranceContainer: {
    flex: 1
  },
  insuranceCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  insuranceTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 16
  },
  insuranceDetails: {
    marginBottom: 16
  },
  insuranceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0'
  },
  insuranceLabel: {
    fontSize: 14,
    color: '#666'
  },
  insuranceValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500'
  },
  updateInsuranceButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center'
  },
  updateInsuranceText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '500'
  },
  noInsuranceCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  noInsuranceTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8
  },
  noInsuranceSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20
  },
  addInsuranceButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8
  },
  addInsuranceText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '500'
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center'
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFF'
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0'
  },
  modalCancel: {
    fontSize: 16,
    color: '#666'
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000'
  },
  modalSave: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600'
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20
  },
  formGroup: {
    marginBottom: 20
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8
  },
  formInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#FFF'
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0'
  },
  activeCategoryChip: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF'
  },
  categoryChipText: {
    fontSize: 14,
    color: '#666'
  },
  activeCategoryChipText: {
    color: '#FFF'
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  }
});

export default PatientBillingScreen;