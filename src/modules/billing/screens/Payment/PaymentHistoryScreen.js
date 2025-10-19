/**
 * Payment History Screen - Comprehensive Payment Records
 * Displays detailed payment history with filtering and export capabilities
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
  ScrollView,
  Share
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import axios from 'axios';

const PaymentHistoryScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { patientId, dateRange } = route.params || {};

  const [paymentData, setPaymentData] = useState({
    payments: [],
    totalAmount: 0,
    totalCount: 0,
    filteredPayments: []
  });

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showPaymentDetails, setShowPaymentDetails] = useState(false);

  const [filters, setFilters] = useState({
    dateFrom: dateRange?.from || '',
    dateTo: dateRange?.to || '',
    method: 'all',
    status: 'all',
    minAmount: '',
    maxAmount: '',
    searchQuery: ''
  });

  const paymentMethods = [
    { value: 'all', label: 'All Methods' },
    { value: 'cash', label: 'Cash' },
    { value: 'credit_card', label: 'Credit Card' },
    { value: 'debit_card', label: 'Debit Card' },
    { value: 'check', label: 'Check' },
    { value: 'bank_transfer', label: 'Bank Transfer' },
    { value: 'insurance', label: 'Insurance' }
  ];

  const paymentStatuses = [
    { value: 'all', label: 'All Status' },
    { value: 'success', label: 'Successful' },
    { value: 'pending', label: 'Pending' },
    { value: 'failed', label: 'Failed' },
    { value: 'refunded', label: 'Refunded' }
  ];

  useFocusEffect(
    useCallback(() => {
      loadPaymentHistory();
    }, [patientId, filters])
  );

  const loadPaymentHistory = async () => {
    try {
      setLoading(true);
      
      const params = {
        ...(patientId && { patientId }),
        ...filters,
        page: 1,
        limit: 100
      };

      const response = await axios.get('/api/payments/history', { params });

      if (response.data.success) {
        const payments = response.data.payments || [];
        
        setPaymentData({
          payments: payments,
          totalAmount: payments.reduce((sum, payment) => sum + payment.amount, 0),
          totalCount: payments.length,
          filteredPayments: applyFilters(payments)
        });
      }

    } catch (error) {
      console.error('Error loading payment history:', error);
      Alert.alert('Error', 'Failed to load payment history');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const applyFilters = (payments) => {
    return payments.filter(payment => {
      // Date range filter
      if (filters.dateFrom && new Date(payment.createdAt) < new Date(filters.dateFrom)) {
        return false;
      }
      if (filters.dateTo && new Date(payment.createdAt) > new Date(filters.dateTo)) {
        return false;
      }

      // Method filter
      if (filters.method !== 'all' && payment.method !== filters.method) {
        return false;
      }

      // Status filter
      if (filters.status !== 'all' && payment.status !== filters.status) {
        return false;
      }

      // Amount range filter
      if (filters.minAmount && payment.amount < parseFloat(filters.minAmount)) {
        return false;
      }
      if (filters.maxAmount && payment.amount > parseFloat(filters.maxAmount)) {
        return false;
      }

      // Search query filter
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        const searchFields = [
          payment.description?.toLowerCase(),
          payment.patientName?.toLowerCase(),
          payment.transactionId?.toLowerCase(),
          payment.method?.replace('_', ' ').toLowerCase()
        ].filter(Boolean);

        if (!searchFields.some(field => field.includes(query))) {
          return false;
        }
      }

      return true;
    });
  };

  const processRefund = async (paymentId, amount, reason) => {
    try {
      const response = await axios.post(`/api/payments/${paymentId}/refund`, {
        amount,
        reason
      });

      if (response.data.success) {
        Alert.alert('Success', 'Refund processed successfully');
        loadPaymentHistory();
      } else {
        throw new Error(response.data.error);
      }

    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Refund processing failed';
      Alert.alert('Error', errorMessage);
    }
  };

  const exportPaymentData = async () => {
    try {
      const csvData = generateCSV(paymentData.filteredPayments);
      
      await Share.share({
        message: csvData,
        title: 'Payment History Export',
        url: 'data:text/csv;base64,' + btoa(csvData)
      });

    } catch (error) {
      Alert.alert('Error', 'Failed to export payment data');
    }
  };

  const generateCSV = (payments) => {
    const headers = 'Date,Patient,Amount,Method,Status,Transaction ID,Description\n';
    
    const rows = payments.map(payment => {
      return [
        new Date(payment.createdAt).toLocaleDateString(),
        payment.patientName || 'N/A',
        payment.amount.toFixed(2),
        payment.method?.replace('_', ' ') || 'N/A',
        payment.status || 'N/A',
        payment.transactionId || 'N/A',
        (payment.description || 'N/A').replace(/,/g, ';')
      ].join(',');
    }).join('\n');

    return headers + rows;
  };

  const renderPaymentItem = ({ item: payment }) => (
    <TouchableOpacity
      style={styles.paymentCard}
      onPress={() => {
        setSelectedPayment(payment);
        setShowPaymentDetails(true);
      }}
    >
      <View style={styles.paymentHeader}>
        <View style={styles.paymentInfo}>
          <Text style={styles.paymentAmount}>${payment.amount?.toFixed(2)}</Text>
          <Text style={styles.paymentDate}>
            {new Date(payment.createdAt).toLocaleDateString()} at{' '}
            {new Date(payment.createdAt).toLocaleTimeString()}
          </Text>
          {payment.patientName && (
            <Text style={styles.patientName}>{payment.patientName}</Text>
          )}
        </View>
        
        <View style={styles.paymentMeta}>
          <Text style={[styles.statusBadge, styles[`status${payment.status}`]]}>
            {payment.status?.toUpperCase()}
          </Text>
          <Text style={styles.methodText}>
            {payment.method?.replace('_', ' ').toUpperCase()}
          </Text>
        </View>
      </View>

      <Text style={styles.paymentDescription} numberOfLines={2}>
        {payment.description || 'No description available'}
      </Text>

      <View style={styles.paymentFooter}>
        {payment.transactionId && (
          <Text style={styles.transactionId}>ID: {payment.transactionId}</Text>
        )}
        
        {payment.last4 && (
          <Text style={styles.cardInfo}>•••• {payment.last4}</Text>
        )}
        
        <Ionicons name="chevron-forward" size={16} color="#666" />
      </View>
    </TouchableOpacity>
  );

  const renderFilterModal = () => (
    <Modal
      visible={showFilters}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowFilters(false)}>
            <Text style={styles.modalCancel}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Filter Payments</Text>
          <TouchableOpacity onPress={() => {
            setFilters({
              dateFrom: '',
              dateTo: '',
              method: 'all',
              status: 'all',
              minAmount: '',
              maxAmount: '',
              searchQuery: ''
            });
            setShowFilters(false);
          }}>
            <Text style={styles.modalReset}>Reset</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          {/* Search */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Search</Text>
            <TextInput
              style={styles.formInput}
              value={filters.searchQuery}
              onChangeText={(text) => setFilters(prev => ({ ...prev, searchQuery: text }))}
              placeholder="Search payments, patients, transaction IDs..."
            />
          </View>

          {/* Date Range */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Date Range</Text>
            <View style={styles.dateRow}>
              <TextInput
                style={[styles.formInput, styles.dateInput]}
                value={filters.dateFrom}
                onChangeText={(text) => setFilters(prev => ({ ...prev, dateFrom: text }))}
                placeholder="From (YYYY-MM-DD)"
              />
              <TextInput
                style={[styles.formInput, styles.dateInput]}
                value={filters.dateTo}
                onChangeText={(text) => setFilters(prev => ({ ...prev, dateTo: text }))}
                placeholder="To (YYYY-MM-DD)"
              />
            </View>
          </View>

          {/* Payment Method */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Payment Method</Text>
            <View style={styles.chipContainer}>
              {paymentMethods.map(method => (
                <TouchableOpacity
                  key={method.value}
                  style={[
                    styles.filterChip,
                    filters.method === method.value && styles.activeFilterChip
                  ]}
                  onPress={() => setFilters(prev => ({ ...prev, method: method.value }))}
                >
                  <Text style={[
                    styles.chipText,
                    filters.method === method.value && styles.activeChipText
                  ]}>
                    {method.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Status */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Status</Text>
            <View style={styles.chipContainer}>
              {paymentStatuses.map(status => (
                <TouchableOpacity
                  key={status.value}
                  style={[
                    styles.filterChip,
                    filters.status === status.value && styles.activeFilterChip
                  ]}
                  onPress={() => setFilters(prev => ({ ...prev, status: status.value }))}
                >
                  <Text style={[
                    styles.chipText,
                    filters.status === status.value && styles.activeChipText
                  ]}>
                    {status.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Amount Range */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Amount Range</Text>
            <View style={styles.amountRow}>
              <TextInput
                style={[styles.formInput, styles.amountInput]}
                value={filters.minAmount}
                onChangeText={(text) => setFilters(prev => ({ ...prev, minAmount: text }))}
                placeholder="Min Amount"
                keyboardType="decimal-pad"
              />
              <TextInput
                style={[styles.formInput, styles.amountInput]}
                value={filters.maxAmount}
                onChangeText={(text) => setFilters(prev => ({ ...prev, maxAmount: text }))}
                placeholder="Max Amount"
                keyboardType="decimal-pad"
              />
            </View>
          </View>
        </ScrollView>

        <View style={styles.modalActions}>
          <TouchableOpacity
            style={styles.applyFiltersButton}
            onPress={() => {
              setShowFilters(false);
              loadPaymentHistory();
            }}
          >
            <Text style={styles.applyFiltersText}>Apply Filters</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const renderPaymentDetails = () => (
    <Modal
      visible={showPaymentDetails}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowPaymentDetails(false)}>
            <Text style={styles.modalCancel}>Close</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Payment Details</Text>
          <TouchableOpacity onPress={() => {
            // Handle payment actions (refund, etc.)
          }}>
            <Ionicons name="ellipsis-horizontal" size={24} color="#007AFF" />
          </TouchableOpacity>
        </View>

        {selectedPayment && (
          <ScrollView style={styles.modalContent}>
            <View style={styles.detailSection}>
              <Text style={styles.detailAmount}>${selectedPayment.amount?.toFixed(2)}</Text>
              <Text style={[styles.detailStatus, styles[`status${selectedPayment.status}`]]}>
                {selectedPayment.status?.toUpperCase()}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Date & Time</Text>
              <Text style={styles.detailValue}>
                {new Date(selectedPayment.createdAt).toLocaleString()}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Payment Method</Text>
              <Text style={styles.detailValue}>
                {selectedPayment.method?.replace('_', ' ').toUpperCase()}
              </Text>
            </View>

            {selectedPayment.transactionId && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Transaction ID</Text>
                <Text style={styles.detailValue}>{selectedPayment.transactionId}</Text>
              </View>
            )}

            {selectedPayment.patientName && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Patient</Text>
                <Text style={styles.detailValue}>{selectedPayment.patientName}</Text>
              </View>
            )}

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Description</Text>
              <Text style={styles.detailValue}>
                {selectedPayment.description || 'No description available'}
              </Text>
            </View>

            {selectedPayment.last4 && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Card</Text>
                <Text style={styles.detailValue}>•••• {selectedPayment.last4}</Text>
              </View>
            )}

            {selectedPayment.status === 'success' && (
              <TouchableOpacity
                style={styles.refundButton}
                onPress={() => {
                  Alert.alert(
                    'Process Refund',
                    'Are you sure you want to process a refund for this payment?',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      { 
                        text: 'Refund', 
                        style: 'destructive',
                        onPress: () => processRefund(
                          selectedPayment.id,
                          selectedPayment.amount,
                          'Requested by admin'
                        )
                      }
                    ]
                  );
                }}
              >
                <Ionicons name="return-up-back" size={20} color="#FF3B30" />
                <Text style={styles.refundButtonText}>Process Refund</Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        )}
      </View>
    </Modal>
  );

  const filteredPayments = applyFilters(paymentData.payments);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment History</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={exportPaymentData}
            style={styles.headerButton}
          >
            <Ionicons name="download-outline" size={20} color="#007AFF" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowFilters(true)}
            style={styles.headerButton}
          >
            <Ionicons name="filter-outline" size={20} color="#007AFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Summary */}
      <View style={styles.summary}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>${paymentData.totalAmount.toFixed(2)}</Text>
          <Text style={styles.summaryLabel}>Total Amount</Text>
        </View>
        
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{filteredPayments.length}</Text>
          <Text style={styles.summaryLabel}>Transactions</Text>
        </View>
        
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>
            ${(paymentData.totalAmount / Math.max(paymentData.totalCount, 1)).toFixed(2)}
          </Text>
          <Text style={styles.summaryLabel}>Average</Text>
        </View>
      </View>

      {/* Payment List */}
      <FlatList
        data={filteredPayments}
        renderItem={renderPaymentItem}
        keyExtractor={(item) => item.id}
        style={styles.paymentList}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadPaymentHistory();
            }}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="card-outline" size={48} color="#DDD" />
            <Text style={styles.emptyTitle}>No Payments Found</Text>
            <Text style={styles.emptySubtitle}>
              {paymentData.payments.length === 0
                ? 'No payment history available'
                : 'Try adjusting your filters'
              }
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      {renderFilterModal()}
      {renderPaymentDetails()}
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
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000'
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12
  },
  headerButton: {
    padding: 4
  },
  summary: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    paddingVertical: 20,
    paddingHorizontal: 16,
    gap: 16
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center'
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#007AFF'
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4
  },
  paymentList: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16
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
  paymentInfo: {
    flex: 1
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
  patientName: {
    fontSize: 14,
    color: '#333',
    marginTop: 2,
    fontWeight: '500'
  },
  paymentMeta: {
    alignItems: 'flex-end'
  },
  statusBadge: {
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 4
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
  statusrefunded: {
    backgroundColor: '#F0F0F0',
    color: '#666'
  },
  methodText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500'
  },
  paymentDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8
  },
  paymentFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  transactionId: {
    fontSize: 12,
    color: '#999',
    fontFamily: 'monospace'
  },
  cardInfo: {
    fontSize: 12,
    color: '#666'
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
  modalReset: {
    fontSize: 16,
    color: '#FF3B30'
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20
  },
  formGroup: {
    marginBottom: 24
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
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
  dateRow: {
    flexDirection: 'row',
    gap: 12
  },
  dateInput: {
    flex: 1
  },
  amountRow: {
    flexDirection: 'row',
    gap: 12
  },
  amountInput: {
    flex: 1
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0'
  },
  activeFilterChip: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF'
  },
  chipText: {
    fontSize: 14,
    color: '#666'
  },
  activeChipText: {
    color: '#FFF'
  },
  modalActions: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0'
  },
  applyFiltersButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center'
  },
  applyFiltersText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600'
  },
  detailSection: {
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    marginBottom: 20
  },
  detailAmount: {
    fontSize: 32,
    fontWeight: '700',
    color: '#4CAF50',
    marginBottom: 8
  },
  detailStatus: {
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    overflow: 'hidden'
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0'
  },
  detailLabel: {
    fontSize: 16,
    color: '#666'
  },
  detailValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    textAlign: 'right',
    flex: 1,
    marginLeft: 16
  },
  refundButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFE5E5',
    paddingVertical: 16,
    borderRadius: 8,
    marginTop: 24,
    gap: 8
  },
  refundButtonText: {
    color: '#FF3B30',
    fontSize: 16,
    fontWeight: '600'
  }
});

export default PaymentHistoryScreen;