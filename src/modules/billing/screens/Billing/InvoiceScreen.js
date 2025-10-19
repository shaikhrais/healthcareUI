import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const InvoiceScreen = ({ route, navigation }) => {
  const { paymentId, appointmentId } = route.params;
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvoice();
  }, []);

  const fetchInvoice = async () => {
    try {
      if (paymentId) {
        const response = await axios.get(`/api/payments/${paymentId}`);
        setInvoice(response.data);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching invoice:', error);
      setLoading(false);
    }
  };

  const handleDownload = () => {
    Alert.alert('Download', 'Invoice PDF will be downloaded');
  };

  const handleEmail = () => {
    Alert.alert('Email', 'Invoice will be emailed to patient');
  };

  const handlePrint = () => {
    Alert.alert('Print', 'Print dialog will open');
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading invoice...</Text>
      </View>
    );
  }

  if (!invoice) {
    return (
      <View style={styles.container}>
        <Text>Invoice not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Invoice</Text>
        <TouchableOpacity onPress={handleDownload}>
          <Ionicons name="download" size={24} color="#00C1CA" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.invoiceCard}>
          {/* Header */}
          <View style={styles.invoiceHeader}>
            <Text style={styles.clinicName}>ExpoJane Clinic</Text>
            <Text style={styles.invoiceNumber}>Receipt #{invoice.receiptNumber}</Text>
          </View>

          {/* Date */}
          <Text style={styles.invoiceDate}>
            {new Date(invoice.paymentDate).toLocaleDateString()}
          </Text>

          {/* Patient Info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Bill To:</Text>
            <Text style={styles.patientName}>
              {invoice.patientId?.firstName} {invoice.patientId?.lastName}
            </Text>
          </View>

          {/* Payment Details */}
          <View style={styles.section}>
            <View style={styles.invoiceRow}>
              <Text style={styles.invoiceLabel}>Payment Method</Text>
              <Text style={styles.invoiceValue}>
                {invoice.paymentMethod.replace('_', ' ').toUpperCase()}
              </Text>
            </View>
            <View style={styles.invoiceRow}>
              <Text style={styles.invoiceLabel}>Amount</Text>
              <Text style={styles.invoiceValue}>${invoice.amount.toFixed(2)}</Text>
            </View>
            <View style={styles.invoiceRow}>
              <Text style={styles.invoiceLabel}>Status</Text>
              <Text style={[styles.invoiceValue, styles.statusPaid]}>PAID</Text>
            </View>
          </View>

          {/* Total */}
          <View style={styles.totalSection}>
            <Text style={styles.totalLabel}>Total Paid</Text>
            <Text style={styles.totalValue}>${invoice.amount.toFixed(2)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.actionButton} onPress={handleEmail}>
          <Ionicons name="mail" size={20} color="#00C1CA" />
          <Text style={styles.actionButtonText}>Email</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={handlePrint}>
          <Ionicons name="print" size={20} color="#00C1CA" />
          <Text style={styles.actionButtonText}>Print</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  content: { flex: 1, padding: 16 },
  invoiceCard: { backgroundColor: '#FFF', padding: 24, borderRadius: 12 },
  invoiceHeader: { borderBottomWidth: 2, borderBottomColor: '#00C1CA', paddingBottom: 16, marginBottom: 16 },
  clinicName: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  invoiceNumber: { fontSize: 14, color: '#666', marginTop: 4 },
  invoiceDate: { fontSize: 14, color: '#666', marginBottom: 24 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 12, color: '#999', marginBottom: 8 },
  patientName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  invoiceRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  invoiceLabel: { fontSize: 14, color: '#666' },
  invoiceValue: { fontSize: 14, fontWeight: '600', color: '#333' },
  statusPaid: { color: '#4CAF50' },
  totalSection: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 2, borderTopColor: '#E0E0E0', paddingTop: 16, marginTop: 16 },
  totalLabel: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  totalValue: { fontSize: 24, fontWeight: 'bold', color: '#00C1CA' },
  footer: { flexDirection: 'row', padding: 16, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#E0E0E0', gap: 12 },
  actionButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, borderRadius: 8, borderWidth: 2, borderColor: '#00C1CA', gap: 8 },
  actionButtonText: { color: '#00C1CA', fontSize: 14, fontWeight: 'bold' },
});

export default InvoiceScreen;
