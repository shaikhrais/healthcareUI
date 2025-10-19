import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import JaneLayout from '../components/JaneLayout';

const JANE_CYAN = '#00C1CA';

export default function JaneReportsScreen() {
  const [selectedReport, setSelectedReport] = useState(null);

  const reportCategories = [
    {
      title: 'Activity Reports',
      reports: [
        { id: 'appointments', name: 'Appointments', icon: '📅' },
        { id: 'cancellations', name: 'Cancellations & No-Shows', icon: '❌' },
        { id: 'login-sessions', name: 'Login Sessions', icon: '🔐' },
        { id: 'staff-activity', name: 'Staff Activity', icon: '👥' },
      ]
    },
    {
      title: 'Financial Reports',
      reports: [
        { id: 'revenue', name: 'Revenue Summary', icon: '💰' },
        { id: 'payments', name: 'Payment History', icon: '💳' },
        { id: 'outstanding', name: 'Outstanding Balances', icon: '📊' },
        { id: 'sales-tax', name: 'Sales Tax Summary', icon: '🧾' },
      ]
    },
    {
      title: 'Client Reports',
      reports: [
        { id: 'new-clients', name: 'New Clients', icon: '✨' },
        { id: 'client-retention', name: 'Client Retention', icon: '🔄' },
        { id: 'client-visits', name: 'Client Visit History', icon: '📋' },
      ]
    },
    {
      title: 'Performance Reports',
      reports: [
        { id: 'staff-performance', name: 'Staff Performance', icon: '⭐' },
        { id: 'treatment-popularity', name: 'Treatment Popularity', icon: '📈' },
        { id: 'booking-sources', name: 'Booking Sources', icon: '🌐' },
      ]
    }
  ];

  const renderLeftSidebar = () => {
    return (
      <View style={styles.sidebar}>
        <View style={styles.sidebarHeader}>
          <Text style={styles.sidebarTitle}>Reports</Text>
        </View>

        <ScrollView style={styles.reportList}>
          {reportCategories.map((category, categoryIndex) => (
            <View key={categoryIndex} style={styles.reportCategory}>
              <Text style={styles.categoryTitle}>{category.title}</Text>
              {category.reports.map(report => (
                <TouchableOpacity
                  key={report.id}
                  style={[
                    styles.reportItem,
                    selectedReport?.id === report.id && styles.reportItemActive
                  ]}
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
  };

  const renderReportContent = () => {
    if (!selectedReport) {
      return (
        <View style={styles.emptyState}>
          <View style={styles.emptyIllustration}>
            <Text style={styles.emptyIcon}>📊</Text>
          </View>
          <Text style={styles.emptyMessage}>Select a report to view</Text>
          <Text style={styles.emptySubtext}>
            Choose from the available reports in the sidebar
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.reportContent}>
        {/* Report Header */}
        <View style={styles.reportHeader}>
          <View>
            <Text style={styles.reportTitle}>
              {selectedReport.icon} {selectedReport.name}
            </Text>
            <Text style={styles.reportSubtitle}>
              Generated on October 7, 2025
            </Text>
          </View>
          <View style={styles.reportActions}>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionButtonText}>📅 Date Range</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionButtonText}>⬇️ Export</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionButton, styles.actionButtonPrimary]}>
              <Text style={styles.actionButtonPrimaryText}>🔄 Refresh</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Report Filters */}
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Filters:</Text>
          <TouchableOpacity style={styles.filterChip}>
            <Text style={styles.filterChipText}>Last 30 Days</Text>
            <Text style={styles.filterChipRemove}>✕</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterChip}>
            <Text style={styles.filterChipText}>All Staff</Text>
            <Text style={styles.filterChipRemove}>✕</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.addFilterButton}>
            <Text style={styles.addFilterText}>+ Add Filter</Text>
          </TouchableOpacity>
        </View>

        {/* Report Summary Cards */}
        <View style={styles.summaryCards}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryCardLabel}>Total Records</Text>
            <Text style={styles.summaryCardValue}>127</Text>
            <Text style={styles.summaryCardChange}>+12% from last period</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryCardLabel}>Average Value</Text>
            <Text style={styles.summaryCardValue}>$85.50</Text>
            <Text style={styles.summaryCardChange}>+5% from last period</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryCardLabel}>Peak Time</Text>
            <Text style={styles.summaryCardValue}>2:00 PM</Text>
            <Text style={styles.summaryCardChange}>Tuesdays</Text>
          </View>
        </View>

        {/* Report Data Table */}
        <ScrollView style={styles.reportTable}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, { flex: 2 }]}>Date</Text>
            <Text style={[styles.tableHeaderCell, { flex: 2 }]}>Client</Text>
            <Text style={[styles.tableHeaderCell, { flex: 2 }]}>Staff</Text>
            <Text style={[styles.tableHeaderCell, { flex: 1.5 }]}>Type</Text>
            <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Value</Text>
          </View>

          {/* Sample Data Rows */}
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <View key={i} style={styles.tableRow}>
              <Text style={[styles.tableCell, { flex: 2 }]}>Oct {i}, 2025</Text>
              <Text style={[styles.tableCell, { flex: 2 }]}>Client Name</Text>
              <Text style={[styles.tableCell, { flex: 2 }]}>M. Shaikh</Text>
              <Text style={[styles.tableCell, { flex: 1.5 }]}>Massage</Text>
              <Text style={[styles.tableCell, { flex: 1 }]}>${(75 + i * 10).toFixed(2)}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Report Footer */}
        <View style={styles.reportFooter}>
          <Text style={styles.footerText}>Showing 8 of 127 records</Text>
          <View style={styles.pagination}>
            <TouchableOpacity style={styles.paginationButton}>
              <Text style={styles.paginationButtonText}>‹ Previous</Text>
            </TouchableOpacity>
            <Text style={styles.paginationInfo}>Page 1 of 16</Text>
            <TouchableOpacity style={styles.paginationButton}>
              <Text style={styles.paginationButtonText}>Next ›</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <JaneLayout
      currentPage="Reports"
      showLeftSidebar={true}
      leftSidebarContent={renderLeftSidebar()}
    >
      {renderReportContent()}
    </JaneLayout>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    flex: 1,
    backgroundColor: 'white',
  },
  sidebarHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  sidebarTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  reportList: {
    flex: 1,
  },
  reportCategory: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  categoryTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
    textTransform: 'uppercase',
    paddingHorizontal: 16,
    paddingVertical: 8,
    letterSpacing: 0.5,
  },
  reportItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    paddingLeft: 16,
  },
  reportItemActive: {
    backgroundColor: '#e8f8f9',
    borderLeftWidth: 3,
    borderLeftColor: JANE_CYAN,
  },
  reportIcon: {
    fontSize: 16,
    marginRight: 10,
  },
  reportName: {
    fontSize: 14,
    color: '#333',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#f5f5f5',
  },
  emptyIllustration: {
    marginBottom: 20,
  },
  emptyIcon: {
    fontSize: 64,
  },
  emptyMessage: {
    fontSize: 18,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  reportContent: {
    flex: 1,
    backgroundColor: 'white',
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  reportTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  reportSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  reportActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  actionButtonText: {
    fontSize: 13,
    color: '#333',
  },
  actionButtonPrimary: {
    backgroundColor: JANE_CYAN,
    borderColor: JANE_CYAN,
  },
  actionButtonPrimaryText: {
    fontSize: 13,
    color: 'white',
    fontWeight: '600',
  },
  filterSection: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    gap: 10,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#e8f8f9',
    borderRadius: 16,
    gap: 6,
  },
  filterChipText: {
    fontSize: 13,
    color: '#333',
  },
  filterChipRemove: {
    fontSize: 14,
    color: '#666',
  },
  addFilterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  addFilterText: {
    fontSize: 13,
    color: JANE_CYAN,
    fontWeight: '500',
  },
  summaryCards: {
    flexDirection: 'row',
    padding: 20,
    gap: 16,
  },
  summaryCard: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  summaryCardLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  summaryCardValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  summaryCardChange: {
    fontSize: 12,
    color: '#28a745',
  },
  reportTable: {
    flex: 1,
    paddingHorizontal: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#e0e0e0',
  },
  tableHeaderCell: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  tableCell: {
    fontSize: 14,
    color: '#333',
  },
  reportFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  footerText: {
    fontSize: 14,
    color: '#666',
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  paginationButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  paginationButtonText: {
    fontSize: 13,
    color: '#333',
  },
  paginationInfo: {
    fontSize: 14,
    color: '#666',
  },
});
