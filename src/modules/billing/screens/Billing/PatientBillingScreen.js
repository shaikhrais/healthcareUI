import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const PatientBillingScreen = ({ route, navigation }) => {
  const { patientId } = route.params;

  const [patient, setPatient] = useState(null);
  const [billingOverview, setBillingOverview] = useState({
    totalBilled: 0,
    totalPaid: 0,
    totalOutstanding: 0,
    insuranceClaims: 0,
  });
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [recentPayments, setRecentPayments] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchBillingData();
  }, [patientId]);

  const fetchBillingData = async () => {
    try {
      // Fetch patient
      const patientResponse = await axios.get(`/api/patients/${patientId}`);
      setPatient(patientResponse.data);

      // Fetch payments
      const paymentsResponse = await axios.get('/api/payments', {
        params: { patientId, limit: 10 },
      });
      setRecentPayments(paymentsResponse.data);

      // Calculate overview
      const totalPaid = paymentsResponse.data
        .filter((p) => p.status === 'completed')
        .reduce((sum, p) => sum + p.amount, 0);

      const totalBilled = 5000; // Mock: would come from appointments/invoices
      const totalOutstanding = totalBilled - totalPaid;

      setBillingOverview({
        totalBilled,
        totalPaid,
        totalOutstanding,
        insuranceClaims: 2, // Mock
      });

      setRefreshing(false);
    } catch (error) {
      console.error('Error fetching billing data:', error);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchBillingData();
  };

  const handleCollectPayment = () => {
    navigation.navigate('PaymentCollection', { patientId, patient });
  };

  const handleViewInvoice = (invoiceId) => {
    navigation.navigate('Invoice', { invoiceId });
  };

  const handleViewPaymentHistory = () => {
    navigation.navigate('PaymentHistory', { patientId });
  };

  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case 'credit_card':
      case 'debit_card':
        return 'card';
      case 'cash':
        return 'cash';
      case 'insurance':
        return 'medical';
      case 'check':
        return 'document-text';
      case 'e_transfer':
        return 'arrow-forward-circle';
      default:
        return 'wallet';
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Patient Billing</Text>
        <TouchableOpacity onPress={handleRefresh}>
          <Ionicons name="refresh" size={24} color="#00C1CA" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        {/* Patient Info */}
        {patient && (
          <View style={styles.patientCard}>
            <Ionicons name="person-circle" size={48} color="#00C1CA" />
            <View style={styles.patientInfo}>
              <Text style={styles.patientName}>
                {patient.firstName} {patient.lastName}
              </Text>
              <Text style={styles.patientDetail}>DOB: {patient.dateOfBirth}</Text>
              <Text style={styles.patientDetail}>Phone: {patient.phone}</Text>
            </View>
          </View>
        )}

        {/* Billing Overview */}
        <View style={styles.overviewCard}>
          <Text style={styles.cardTitle}>Billing Overview</Text>
          <View style={styles.overviewGrid}>
            <View style={styles.overviewItem}>
              <Text style={styles.overviewLabel}>Total Billed</Text>
              <Text style={styles.overviewAmount}>${billingOverview.totalBilled.toFixed(2)}</Text>
            </View>
            <View style={styles.overviewItem}>
              <Text style={styles.overviewLabel}>Total Paid</Text>
              <Text style={[styles.overviewAmount, styles.amountPaid]}>
                ${billingOverview.totalPaid.toFixed(2)}
              </Text>
            </View>
            <View style={styles.overviewItem}>
              <Text style={styles.overviewLabel}>Outstanding</Text>
              <Text
                style={[
                  styles.overviewAmount,
                  billingOverview.totalOutstanding > 0 && styles.amountOutstanding,
                ]}
              >
                ${billingOverview.totalOutstanding.toFixed(2)}
              </Text>
            </View>
            <View style={styles.overviewItem}>
              <Text style={styles.overviewLabel}>Insurance Claims</Text>
              <Text style={styles.overviewAmount}>{billingOverview.insuranceClaims}</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsCard}>
          <TouchableOpacity style={styles.actionButton} onPress={handleCollectPayment}>
            <Ionicons name="card" size={24} color="#FFF" />
            <Text style={styles.actionButtonText}>Collect Payment</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.actionButtonSecondary]}
            onPress={() => navigation.navigate('CreateClaim', { patientId })}
          >
            <Ionicons name="document-text" size={24} color="#00C1CA" />
            <Text style={[styles.actionButtonText, styles.actionButtonTextSecondary]}>
              Submit Claim
            </Text>
          </TouchableOpacity>
        </View>

        {/* Recent Payments */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.cardTitle}>Recent Payments</Text>
            <TouchableOpacity onPress={handleViewPaymentHistory}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          {recentPayments.length > 0 ? (
            recentPayments.slice(0, 5).map((payment) => (
              <View key={payment._id} style={styles.paymentItem}>
                <View style={styles.paymentIconContainer}>
                  <Ionicons
                    name={getPaymentMethodIcon(payment.paymentMethod)}
                    size={24}
                    color="#00C1CA"
                  />
                </View>
                <View style={styles.paymentInfo}>
                  <Text style={styles.paymentAmount}>${payment.amount.toFixed(2)}</Text>
                  <Text style={styles.paymentDetail}>
                    {payment.paymentMethod.replace('_', ' ').toUpperCase()}
                  </Text>
                  <Text style={styles.paymentDate}>
                    {new Date(payment.paymentDate).toLocaleDateString()}
                  </Text>
                </View>
                <View
                  style={[
                    styles.paymentStatus,
                    payment.status === 'completed' && styles.statusCompleted,
                    payment.status === 'pending' && styles.statusPending,
                    payment.status === 'refunded' && styles.statusRefunded,
                  ]}
                >
                  <Text style={styles.paymentStatusText}>
                    {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={48} color="#CCC" />
              <Text style={styles.emptyText}>No payments recorded</Text>
            </View>
          )}
        </View>

        {/* Outstanding Invoices */}
        <View style={styles.sectionCard}>
          <Text style={styles.cardTitle}>Outstanding Invoices</Text>
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={48} color="#CCC" />
            <Text style={styles.emptyText}>No outstanding invoices</Text>
          </View>
        </View>

        {/* Insurance Information */}
        {patient?.insurance && patient.insurance.length > 0 && (
          <View style={styles.sectionCard}>
            <Text style={styles.cardTitle}>Insurance Information</Text>
            {patient.insurance.map((ins, index) => (
              <View key={index} style={styles.insuranceItem}>
                <Ionicons name="shield-checkmark" size={24} color="#00C1CA" />
                <View style={styles.insuranceInfo}>
                  <Text style={styles.insuranceName}>{ins.provider}</Text>
                  <Text style={styles.insuranceDetail}>Policy: {ins.policyNumber}</Text>
                  <Text style={styles.insuranceDetail}>
                    Type: {ins.type === 'primary' ? 'Primary' : 'Secondary'}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => navigation.navigate('InsuranceVerification', { insuranceId: ins._id })}
                >
                  <Ionicons name="chevron-forward" size={24} color="#666" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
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
    flex: 1,
  },
  patientName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  patientDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  overviewCard: {
    backgroundColor: '#FFF',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  overviewItem: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
  },
  overviewLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  overviewAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  amountPaid: {
    color: '#4CAF50',
  },
  amountOutstanding: {
    color: '#F44336',
  },
  actionsCard: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00C1CA',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  actionButtonSecondary: {
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: '#00C1CA',
  },
  actionButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  actionButtonTextSecondary: {
    color: '#00C1CA',
  },
  sectionCard: {
    backgroundColor: '#FFF',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  viewAllText: {
    color: '#00C1CA',
    fontSize: 14,
    fontWeight: '600',
  },
  paymentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  paymentIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E8F8F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  paymentInfo: {
    flex: 1,
    marginLeft: 12,
  },
  paymentAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  paymentDetail: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  paymentDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  paymentStatus: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusCompleted: {
    backgroundColor: '#E8F5E9',
  },
  statusPending: {
    backgroundColor: '#FFF3E0',
  },
  statusRefunded: {
    backgroundColor: '#FFEBEE',
  },
  paymentStatusText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    marginTop: 12,
  },
  insuranceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  insuranceInfo: {
    flex: 1,
    marginLeft: 12,
  },
  insuranceName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  insuranceDetail: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
});

export default PatientBillingScreen;
