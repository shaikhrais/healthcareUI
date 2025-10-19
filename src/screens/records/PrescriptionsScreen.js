/**
 * Prescriptions Screen
 * View and manage patient's medication prescriptions
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Platform,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Modal,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import CoreLibrary from '../../core/registry';
import { ErrorManager } from '../../shared/ErrorManager';

const PrescriptionsScreen = ({ navigation, route }) => {
  const { patientId, showActiveOnly } = route.params || {};

  const [prescriptions, setPrescriptions] = useState([]);
  const [filteredPrescriptions, setFilteredPrescriptions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState(showActiveOnly ? 'active' : 'all');
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);

  const scrollViewRef = useRef(null);

  useEffect(() => {
    loadPrescriptions();
  }, []);

  useEffect(() => {
    filterPrescriptions();
  }, [prescriptions, selectedFilter]);

  const loadPrescriptions = async () => {
    setIsLoading(true);
    try {
      const prescriptionsData = await CoreLibrary.getPrescriptions(patientId || 'current_patient');
      setPrescriptions(prescriptionsData);
    } catch (error) {
      ErrorManager.logError({
        component: 'PrescriptionsScreen',
        error: 'Failed to load prescriptions',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to load prescriptions. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPrescriptions();
    setRefreshing(false);
  };

  const filterPrescriptions = () => {
    let filtered = [...prescriptions];

    switch (selectedFilter) {
      case 'active':
        filtered = filtered.filter(rx => rx.status === 'active');
        break;
      case 'inactive':
        filtered = filtered.filter(rx => rx.status === 'inactive' || rx.status === 'discontinued');
        break;
      case 'pending':
        filtered = filtered.filter(rx => rx.status === 'pending');
        break;
      default:
        // all prescriptions
        break;
    }

    // Sort by date prescribed (most recent first)
    filtered.sort((a, b) => new Date(b.datePrescribed) - new Date(a.datePrescribed));

    setFilteredPrescriptions(filtered);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return '#28A745';
      case 'inactive':
      case 'discontinued':
        return '#6C757D';
      case 'pending':
        return '#FFC107';
      case 'expired':
        return '#DC3545';
      default:
        return '#6C757D';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'check-circle';
      case 'inactive':
      case 'discontinued':
        return 'cancel';
      case 'pending':
        return 'schedule';
      case 'expired':
        return 'warning';
      default:
        return 'help';
    }
  };

  const handlePrescriptionPress = (prescription) => {
    setSelectedPrescription(prescription);
    setShowPrescriptionModal(true);
  };

  const handleRefillRequest = async (prescription) => {
    try {
      await CoreLibrary.requestPrescriptionRefill(prescription.id);
      Alert.alert('Success', 'Refill request submitted successfully');
      loadPrescriptions(); // Refresh the list
    } catch (error) {
      ErrorManager.logError({
        component: 'PrescriptionsScreen',
        error: 'Failed to request prescription refill',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to request refill. Please try again.');
    }
  };

  const handleDownloadPrescription = async (prescription) => {
    try {
      await CoreLibrary.downloadPrescription(prescription.id);
      Alert.alert('Success', 'Prescription downloaded successfully');
    } catch (error) {
      ErrorManager.logError({
        component: 'PrescriptionsScreen',
        error: 'Failed to download prescription',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to download prescription. Please try again.');
    }
  };

  const handleCallPharmacy = (prescription) => {
    // In a real app, this would initiate a phone call
    Alert.alert('Call Pharmacy', `Calling ${prescription.pharmacyName} at ${prescription.pharmacyPhone}`);
  };

  const renderFilterTabs = () => (
    <View style={styles.filterTabs}>
      {[
        { key: 'all', label: 'All Prescriptions' },
        { key: 'active', label: 'Active' },
        { key: 'pending', label: 'Pending' },
        { key: 'inactive', label: 'Inactive' },
      ].map((filter) => (
        <TouchableOpacity
          key={filter.key}
          style={[
            styles.filterTab,
            selectedFilter === filter.key && styles.filterTabActive
          ]}
          onPress={() => setSelectedFilter(filter.key)}
        >
          <Text style={[
            styles.filterTabText,
            selectedFilter === filter.key && styles.filterTabTextActive
          ]}>
            {filter.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderPrescriptionCard = ({ item: prescription }) => {
    const isActive = prescription.status === 'active';
    const isExpired = prescription.status === 'expired';
    const canRefill = isActive && prescription.refillsRemaining > 0;

    return (
      <TouchableOpacity
        style={styles.prescriptionCard}
        onPress={() => handlePrescriptionPress(prescription)}
      >
        <View style={styles.prescriptionHeader}>
          <View style={styles.prescriptionIcon}>
            <MaterialIcons
              name="local-pharmacy"
              size={24}
              color="#007AFF"
            />
          </View>

          <View style={styles.prescriptionInfo}>
            <Text style={styles.medicationName}>{prescription.medicationName}</Text>
            <Text style={styles.dosage}>{prescription.dosage} - {prescription.frequency}</Text>
            <Text style={styles.providerName}>{prescription.providerName}</Text>
          </View>

          <View style={styles.prescriptionStatus}>
            <View style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(prescription.status) }
            ]}>
              <MaterialIcons
                name={getStatusIcon(prescription.status)}
                size={12}
                color="#FFF"
              />
              <Text style={styles.statusBadgeText}>{prescription.status}</Text>
            </View>
          </View>
        </View>

        <View style={styles.prescriptionDetails}>
          <View style={styles.detailRow}>
            <MaterialIcons name="event" size={16} color="#666" />
            <Text style={styles.detailText}>
              Prescribed: {new Date(prescription.datePrescribed).toLocaleDateString('en-US')}
            </Text>
          </View>

          {prescription.daysRemaining && (
            <View style={styles.detailRow}>
              <MaterialIcons name="schedule" size={16} color="#666" />
              <Text style={[
                styles.detailText,
                prescription.daysRemaining < 7 && styles.warningText
              ]}>
                {prescription.daysRemaining} days remaining
              </Text>
            </View>
          )}

          <View style={styles.detailRow}>
            <MaterialIcons name="local-pharmacy" size={16} color="#666" />
            <Text style={styles.detailText}>{prescription.pharmacyName}</Text>
          </View>

          {prescription.refillsRemaining !== undefined && (
            <View style={styles.detailRow}>
              <MaterialIcons name="refresh" size={16} color="#666" />
              <Text style={styles.detailText}>
                {prescription.refillsRemaining} refills remaining
              </Text>
            </View>
          )}
        </View>

        <View style={styles.prescriptionActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handlePrescriptionPress(prescription)}
          >
            <Text style={styles.actionButtonText}>View Details</Text>
            <MaterialIcons name="arrow-forward" size={16} color="#007AFF" />
          </TouchableOpacity>

          <View style={styles.quickActions}>
            {canRefill && (
              <TouchableOpacity
                style={styles.quickAction}
                onPress={() => handleRefillRequest(prescription)}
              >
                <MaterialIcons name="refresh" size={20} color="#28A745" />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => handleDownloadPrescription(prescription)}
            >
              <MaterialIcons name="download" size={20} color="#007AFF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => handleCallPharmacy(prescription)}
            >
              <MaterialIcons name="phone" size={20} color="#007AFF" />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderPrescriptionModal = () => (
    <Modal
      visible={showPrescriptionModal}
      animationType="slide"
      onRequestClose={() => setShowPrescriptionModal(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity
            onPress={() => setShowPrescriptionModal(false)}
            style={styles.closeButton}
          >
            <MaterialIcons name="close" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Prescription Details</Text>
          <View style={{ width: 40 }} />
        </View>

        {selectedPrescription && (
          <ScrollView style={styles.modalContent}>
            {/* Prescription Header */}
            <View style={styles.modalPrescriptionHeader}>
              <View style={styles.modalPrescriptionIcon}>
                <MaterialIcons name="local-pharmacy" size={32} color="#007AFF" />
              </View>
              <View style={styles.modalPrescriptionInfo}>
                <Text style={styles.modalMedicationName}>{selectedPrescription.medicationName}</Text>
                <Text style={styles.modalDosage}>{selectedPrescription.dosage}</Text>
                <Text style={styles.modalProvider}>{selectedPrescription.providerName}</Text>
              </View>
              <View style={[
                styles.modalStatusBadge,
                { backgroundColor: getStatusColor(selectedPrescription.status) }
              ]}>
                <Text style={styles.modalStatusText}>{selectedPrescription.status}</Text>
              </View>
            </View>

            {/* Prescription Details */}
            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitle}>Prescription Information</Text>

              <View style={styles.modalDetailRow}>
                <Text style={styles.modalDetailLabel}>Medication:</Text>
                <Text style={styles.modalDetailValue}>{selectedPrescription.medicationName}</Text>
              </View>

              <View style={styles.modalDetailRow}>
                <Text style={styles.modalDetailLabel}>Strength:</Text>
                <Text style={styles.modalDetailValue}>{selectedPrescription.dosage}</Text>
              </View>

              <View style={styles.modalDetailRow}>
                <Text style={styles.modalDetailLabel}>Directions:</Text>
                <Text style={styles.modalDetailValue}>{selectedPrescription.directions}</Text>
              </View>

              <View style={styles.modalDetailRow}>
                <Text style={styles.modalDetailLabel}>Quantity:</Text>
                <Text style={styles.modalDetailValue}>{selectedPrescription.quantity}</Text>
              </View>

              <View style={styles.modalDetailRow}>
                <Text style={styles.modalDetailLabel}>Days Supply:</Text>
                <Text style={styles.modalDetailValue}>{selectedPrescription.daysSupply}</Text>
              </View>

              <View style={styles.modalDetailRow}>
                <Text style={styles.modalDetailLabel}>Prescribed:</Text>
                <Text style={styles.modalDetailValue}>
                  {new Date(selectedPrescription.datePrescribed).toLocaleDateString('en-US')}
                </Text>
              </View>

              {selectedPrescription.dateFilled && (
                <View style={styles.modalDetailRow}>
                  <Text style={styles.modalDetailLabel}>Last Filled:</Text>
                  <Text style={styles.modalDetailValue}>
                    {new Date(selectedPrescription.dateFilled).toLocaleDateString('en-US')}
                  </Text>
                </View>
              )}

              <View style={styles.modalDetailRow}>
                <Text style={styles.modalDetailLabel}>Refills Remaining:</Text>
                <Text style={styles.modalDetailValue}>{selectedPrescription.refillsRemaining || 0}</Text>
              </View>
            </View>

            {/* Pharmacy Information */}
            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitle}>Pharmacy Information</Text>

              <View style={styles.modalDetailRow}>
                <Text style={styles.modalDetailLabel}>Pharmacy:</Text>
                <Text style={styles.modalDetailValue}>{selectedPrescription.pharmacyName}</Text>
              </View>

              <View style={styles.modalDetailRow}>
                <Text style={styles.modalDetailLabel}>Phone:</Text>
                <Text style={styles.modalDetailValue}>{selectedPrescription.pharmacyPhone}</Text>
              </View>

              <View style={styles.modalDetailRow}>
                <Text style={styles.modalDetailLabel}>Address:</Text>
                <Text style={styles.modalDetailValue}>{selectedPrescription.pharmacyAddress}</Text>
              </View>
            </View>

            {/* Instructions */}
            {selectedPrescription.instructions && (
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Special Instructions</Text>
                <Text style={styles.modalInstructionsText}>{selectedPrescription.instructions}</Text>
              </View>
            )}

            {/* Side Effects */}
            {selectedPrescription.sideEffects && (
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Common Side Effects</Text>
                <Text style={styles.modalSideEffectsText}>{selectedPrescription.sideEffects}</Text>
              </View>
            )}
          </ScrollView>
        )}

        {/* Modal Actions */}
        <View style={styles.modalActions}>
          {selectedPrescription?.status === 'active' && selectedPrescription?.refillsRemaining > 0 && (
            <TouchableOpacity
              style={styles.modalPrimaryAction}
              onPress={() => handleRefillRequest(selectedPrescription)}
            >
              <MaterialIcons name="refresh" size={20} color="#FFF" />
              <Text style={styles.modalPrimaryActionText}>Request Refill</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.modalSecondaryAction}
            onPress={() => handleCallPharmacy(selectedPrescription)}
          >
            <MaterialIcons name="phone" size={20} color="#007AFF" />
            <Text style={styles.modalSecondaryActionText}>Call Pharmacy</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <MaterialIcons name="local-pharmacy" size={64} color="#CCC" />
      <Text style={styles.emptyTitle}>No prescriptions found</Text>
      <Text style={styles.emptyText}>
        {selectedFilter === 'active'
          ? "You don't have any active prescriptions at this time."
          : selectedFilter === 'pending'
          ? "You don't have any pending prescriptions."
          : "Your prescriptions will appear here once they're prescribed by your healthcare provider."
        }
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Prescriptions</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddPrescription')}
        >
          <MaterialIcons name="add" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      {renderFilterTabs()}

      {/* Prescriptions List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading prescriptions...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredPrescriptions}
          renderItem={renderPrescriptionCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.prescriptionsList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}

      {/* Prescription Detail Modal */}
      {renderPrescriptionModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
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
  addButton: {
    padding: 8,
  },
  filterTabs: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
    borderRadius: 8,
    marginHorizontal: 4,
  },
  filterTabActive: {
    backgroundColor: '#007AFF',
  },
  filterTabText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filterTabTextActive: {
    color: '#FFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  prescriptionsList: {
    padding: 20,
  },
  prescriptionCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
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
  prescriptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  prescriptionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F8FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  prescriptionInfo: {
    flex: 1,
  },
  medicationName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  dosage: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  providerName: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  prescriptionStatus: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 12,
    color: '#FFF',
    fontWeight: '500',
    marginLeft: 4,
  },
  prescriptionDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  warningText: {
    color: '#DC3545',
    fontWeight: '500',
  },
  prescriptionActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
    paddingTop: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#F8F9FA',
  },
  actionButtonText: {
    fontSize: 14,
    color: '#007AFF',
    marginRight: 4,
  },
  quickActions: {
    flexDirection: 'row',
  },
  quickAction: {
    padding: 8,
    marginLeft: 8,
  },
  separator: {
    height: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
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
    lineHeight: 20,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  closeButton: {
    padding: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  modalPrescriptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalPrescriptionIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F0F8FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  modalPrescriptionInfo: {
    flex: 1,
  },
  modalMedicationName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  modalDosage: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  modalProvider: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  modalStatusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  modalStatusText: {
    fontSize: 14,
    color: '#FFF',
    fontWeight: '500',
  },
  modalSection: {
    marginBottom: 24,
  },
  modalSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  modalDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalDetailLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  modalDetailValue: {
    fontSize: 14,
    color: '#333',
    textAlign: 'right',
    flex: 1,
  },
  modalInstructionsText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  modalSideEffectsText: {
    fontSize: 14,
    color: '#DC3545',
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#F8F9FA',
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  modalPrimaryAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginRight: 8,
    backgroundColor: '#28A745',
    borderRadius: 8,
  },
  modalPrimaryActionText: {
    fontSize: 14,
    color: '#FFF',
    fontWeight: '600',
    marginLeft: 8,
  },
  modalSecondaryAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginLeft: 8,
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  modalSecondaryActionText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
    marginLeft: 8,
  },
});

export default PrescriptionsScreen;