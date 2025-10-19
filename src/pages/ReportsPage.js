import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import MasterLayout from '../layouts/MasterLayout';

const JANE_CYAN = '#00C1CA';

export default function ReportsPage() {
  const [selectedReport, setSelectedReport] = useState(null);

  const reportCategories = [
    { title: 'Activity', reports: [
      { id: 'appointments', name: 'Appointments', icon: '📅' },
      { id: 'cancellations', name: 'Cancellations', icon: '❌' },
    ]},
    { title: 'Financial', reports: [
      { id: 'revenue', name: 'Revenue Summary', icon: '💰' },
      { id: 'payments', name: 'Payment History', icon: '💳' },
    ]},
  ];

  const leftSidebar = (
    <View style={styles.sidebar}>
      <View style={styles.sidebarHeader}>
        <Text style={styles.sidebarTitle}>Reports</Text>
      </View>
      <ScrollView>
        {reportCategories.map((cat, idx) => (
          <View key={idx}>
            <Text style={styles.categoryTitle}>{cat.title}</Text>
            {cat.reports.map(report => (
              <TouchableOpacity
                key={report.id}
                style={[styles.reportItem, selectedReport?.id === report.id && styles.reportItemActive]}
                onPress={() => setSelectedReport(report)}
              >
                <Text style={styles.reportIcon}>{report.icon}</Text>
                <Text style={styles.reportName}>{report.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <MasterLayout currentPage="Reports" showLeftSidebar={true} leftSidebar={leftSidebar}>
      {selectedReport ? (
        <ScrollView style={styles.reportContent}>
          <View style={styles.reportHeader}>
            <View>
              <Text style={styles.reportTitle}>{selectedReport.icon} {selectedReport.name}</Text>
              <Text style={styles.reportSubtitle}>Generated on Oct 7, 2025</Text>
            </View>
            <TouchableOpacity style={styles.exportButton}>
              <Text style={styles.exportButtonText}>⬇️ Export</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.summaryCards}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Total Records</Text>
              <Text style={styles.summaryValue}>127</Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Average Value</Text>
              <Text style={styles.summaryValue}>$85.50</Text>
            </View>
          </View>

          <View style={styles.tableContainer}>
            <Text style={styles.tableTitle}>Report Data</Text>
            <View style={styles.tableHeader}>
              <Text style={styles.tableHeaderCell}>Date</Text>
              <Text style={styles.tableHeaderCell}>Client</Text>
              <Text style={styles.tableHeaderCell}>Value</Text>
            </View>
            {[1,2,3,4,5].map(i => (
              <View key={i} style={styles.tableRow}>
                <Text style={styles.tableCell}>Oct {i}, 2025</Text>
                <Text style={styles.tableCell}>Client Name</Text>
                <Text style={styles.tableCell}>${75 + i * 10}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📊</Text>
          <Text style={styles.emptyMessage}>Select a report to view</Text>
        </View>
      )}
    </MasterLayout>
  );
}

const styles = StyleSheet.create({
  sidebar: { flex: 1, backgroundColor: 'white' },
  sidebarHeader: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  sidebarTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
  categoryTitle: { fontSize: 12, fontWeight: '600', color: '#999', textTransform: 'uppercase', padding: 12, paddingTop: 16 },
  reportItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  reportItemActive: { backgroundColor: '#e8f8f9', borderLeftWidth: 3, borderLeftColor: JANE_CYAN },
  reportIcon: { fontSize: 16, marginRight: 10 },
  reportName: { fontSize: 14, color: '#333' },
  reportContent: { flex: 1, backgroundColor: 'white' },
  reportHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  reportTitle: { fontSize: 24, fontWeight: '600', color: '#333' },
  reportSubtitle: { fontSize: 14, color: '#666', marginTop: 4 },
  exportButton: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: JANE_CYAN, borderRadius: 4 },
  exportButtonText: { color: 'white', fontSize: 13, fontWeight: '600' },
  summaryCards: { flexDirection: 'row', padding: 20, gap: 16 },
  summaryCard: { flex: 1, padding: 16, backgroundColor: '#f9f9f9', borderRadius: 8, borderWidth: 1, borderColor: '#e0e0e0' },
  summaryLabel: { fontSize: 12, color: '#666', marginBottom: 8 },
  summaryValue: { fontSize: 28, fontWeight: 'bold', color: '#333' },
  tableContainer: { padding: 20 },
  tableTitle: { fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 16 },
  tableHeader: { flexDirection: 'row', paddingVertical: 12, borderBottomWidth: 2, borderBottomColor: '#e0e0e0' },
  tableHeaderCell: { flex: 1, fontSize: 13, fontWeight: '600', color: '#666', textTransform: 'uppercase' },
  tableRow: { flexDirection: 'row', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  tableCell: { flex: 1, fontSize: 14, color: '#333' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyMessage: { fontSize: 18, color: '#666' },
});
