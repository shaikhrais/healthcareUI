import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  RefreshControl,
} from 'react-native';
import {
  Text,
  Card,
  Searchbar,
  ActivityIndicator,
  Chip,
  IconButton,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { spacing, colors } from '../../theme/janeTheme';
import NavigationHeader from '../../components/NavigationHeader';
import EmptyState from '../../components/ui/EmptyState';

export default function ClaimsTrackingScreen({ navigation }) {
  const [claims, setClaims] = useState([]);
  const [filteredClaims, setFilteredClaims] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('patients');
  const [filterStatus, setFilterStatus] = useState('all');
  const isTV = Platform.isTV;

  const statusOptions = [
    { key: 'all', label: 'All Claims', color: colors.primary },
    { key: 'submitted', label: 'Submitted', color: '#2196F3' },
    { key: 'processing', label: 'Processing', color: '#FF9800' },
    { key: 'paid', label: 'Paid', color: '#4CAF50' },
    { key: 'denied', label: 'Denied', color: '#F44336' },
    { key: 'pending', label: 'Pending', color: '#9C27B0' },
  ];

  useEffect(() => {
    loadClaims();
  }, []);

  useEffect(() => {
    filterClaims();
  }, [searchQuery, claims, filterStatus]);

  const loadClaims = async () => {
    try {
      setLoading(true);
      // Mock claims data - replace with actual API call
      const mockClaims = [
        {
          _id: '1',
          claimNumber: 'CLM-2023-001',
          patientName: 'John Smith',
          patientId: 'PAT-001',
          insuranceProvider: 'Blue Cross Blue Shield',
          policyNumber: 'POL-2023-001',
          claimType: 'medical',
          serviceDate: '2023-10-01',
          submissionDate: '2023-10-05',
          totalAmount: 250.00,
          allowedAmount: 200.00,
          paidAmount: 160.00,
          patientResponsibility: 40.00,
          status: 'paid',
          procedureCodes: ['99213', '80053'],
          diagnosisCodes: ['Z00.00'],
          lastUpdated: '2023-10-10',
          urgencyLevel: 'normal',
        },
        {
          _id: '2',
          claimNumber: 'CLM-2023-002',
          patientName: 'Jane Doe',
          patientId: 'PAT-002',
          insuranceProvider: 'Aetna',
          policyNumber: 'POL-2023-002',
          claimType: 'dental',
          serviceDate: '2023-10-08',
          submissionDate: '2023-10-10',
          totalAmount: 150.00,
          allowedAmount: 120.00,
          paidAmount: 0.00,
          patientResponsibility: 30.00,
          status: 'processing',
          procedureCodes: ['D1110'],
          diagnosisCodes: ['K02.9'],
          lastUpdated: '2023-10-12',
          urgencyLevel: 'normal',
        },
        {
          _id: '3',
          claimNumber: 'CLM-2023-003',
          patientName: 'Robert Johnson',
          patientId: 'PAT-003',
          insuranceProvider: 'UnitedHealth',
          policyNumber: 'POL-2022-015',
          claimType: 'medical',
          serviceDate: '2023-10-12',
          submissionDate: '2023-10-14',
          totalAmount: 450.00,
          allowedAmount: 0.00,
          paidAmount: 0.00,
          patientResponsibility: 0.00,
          status: 'denied',
          procedureCodes: ['99214', '85025'],
          diagnosisCodes: ['M79.3'],
          lastUpdated: '2023-10-15',
          urgencyLevel: 'urgent',
          denialReason: 'Prior authorization required',
        },
      ];
      
      setClaims(mockClaims);
      setFilteredClaims(mockClaims);
    } catch (error) {
      console.error('Error loading claims:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadClaims();
    setRefreshing(false);
  };

  const filterClaims = () => {
    let filtered = [...claims];

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(claim => claim.status === filterStatus);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(claim =>
        claim.patientName.toLowerCase().includes(query) ||
        claim.claimNumber.toLowerCase().includes(query) ||
        claim.policyNumber.toLowerCase().includes(query) ||
        claim.insuranceProvider.toLowerCase().includes(query)
      );
    }

    setFilteredClaims(filtered);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const getStatusColor = (status) => {
    return statusOptions.find(opt => opt.key === status)?.color || colors.primary;
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'urgent': return '#FF9800';
      case 'emergency': return '#F44336';
      default: return '#4CAF50';
    }
  };

  const getDaysSinceSubmission = (submissionDate) => {
    const today = new Date();
    const submitted = new Date(submissionDate);
    return Math.floor((today - submitted) / (24 * 60 * 60 * 1000));
  };

  const renderClaim = ({ item }) => (
    <Card style={[styles.claimCard, isTV && styles.claimCardTV]}>
      <Card.Content>
        <View style={styles.claimHeader}>
          <View style={styles.claimInfo}>
            <View style={styles.claimTitleRow}>
              <Text style={[styles.claimNumber, isTV && styles.claimNumberTV]}>
                {item.claimNumber}
              </Text>
              <View style={styles.statusContainer}>
                <Chip
                  mode="flat"
                  style={[styles.statusChip, { backgroundColor: getStatusColor(item.status) + '20' }]}
                  textStyle={[styles.statusText, { color: getStatusColor(item.status) }]}
                >
                  {item.status.toUpperCase()}
                </Chip>
                {item.urgencyLevel !== 'normal' && (
                  <Chip
                    mode="flat"
                    style={[styles.urgencyChip, { backgroundColor: getUrgencyColor(item.urgencyLevel) + '20' }]}
                    textStyle={[styles.urgencyText, { color: getUrgencyColor(item.urgencyLevel) }]}
                  >
                    {item.urgencyLevel.toUpperCase()}
                  </Chip>
                )}
              </View>
            </View>

            <Text style={[styles.patientName, isTV && styles.patientNameTV]}>
              {item.patientName}
            </Text>

            <Text style={[styles.insuranceProvider, isTV && styles.insuranceProviderTV]}>
              {item.insuranceProvider} - {item.claimType}
            </Text>

            <View style={styles.claimDetails}>
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, isTV && styles.detailLabelTV]}>
                  Service Date:
                </Text>
                <Text style={[styles.detailValue, isTV && styles.detailValueTV]}>
                  {format(new Date(item.serviceDate), 'MMM d, yyyy')}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, isTV && styles.detailLabelTV]}>
                  Submitted:
                </Text>
                <Text style={[styles.detailValue, isTV && styles.detailValueTV]}>
                  {format(new Date(item.submissionDate), 'MMM d, yyyy')} ({getDaysSinceSubmission(item.submissionDate)} days ago)
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, isTV && styles.detailLabelTV]}>
                  Amount:
                </Text>
                <Text style={[styles.detailValue, isTV && styles.detailValueTV]}>
                  ${item.totalAmount.toFixed(2)}
                  {item.allowedAmount > 0 && ` (Allowed: $${item.allowedAmount.toFixed(2)})`}
                </Text>
              </View>

              {item.paidAmount > 0 && (
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, isTV && styles.detailLabelTV]}>
                    Paid:
                  </Text>
                  <Text style={[styles.detailValue, styles.paidAmount, isTV && styles.detailValueTV]}>
                    ${item.paidAmount.toFixed(2)}
                  </Text>
                </View>
              )}

              {item.patientResponsibility > 0 && (
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, isTV && styles.detailLabelTV]}>
                    Patient Owes:
                  </Text>
                  <Text style={[styles.detailValue, styles.patientOwes, isTV && styles.detailValueTV]}>
                    ${item.patientResponsibility.toFixed(2)}
                  </Text>
                </View>
              )}

              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, isTV && styles.detailLabelTV]}>
                  Procedures:
                </Text>
                <Text style={[styles.detailValue, isTV && styles.detailValueTV]}>
                  {item.procedureCodes.join(', ')}
                </Text>
              </View>

              {item.denialReason && (
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, styles.denialLabel, isTV && styles.detailLabelTV]}>
                    Denial Reason:
                  </Text>
                  <Text style={[styles.detailValue, styles.denialReason, isTV && styles.detailValueTV]}>
                    {item.denialReason}
                  </Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.claimActions}>
            <IconButton
              icon="eye"
              size={isTV ? 32 : 24}
              iconColor={colors.primary}
              onPress={() => navigation.navigate('ClaimDetail', { claimId: item._id })}
            />
            <IconButton
              icon="file-document-outline"
              size={isTV ? 32 : 24}
              iconColor="#4CAF50"
              onPress={() => navigation.navigate('EOBViewer', { claimId: item._id })}
            />
            <IconButton
              icon="refresh"
              size={isTV ? 32 : 24}
              iconColor="#FF9800"
              onPress={() => console.log('Refresh claim status')}
            />
          </View>
        </View>
      </Card.Content>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading claims...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Navigation Header */}
      <NavigationHeader
        activeTab={activeTab}
        onTabChange={handleTabChange}
        clinicName="ExpoJane Clinic"
        userName="Claims Manager"
        userInitials="CM"
        onHelpPress={() => console.log('Help pressed')}
        onProfilePress={() => console.log('Profile pressed')}
        onLogout={() => console.log('Logout pressed')}
      />

      <View style={[styles.header, isTV && styles.headerTV]}>
        <View style={styles.headerTop}>
          <Text style={[styles.headerTitle, isTV && styles.headerTitleTV]}>
            Claims Tracking
          </Text>
          
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => navigation.navigate('CreateClaim')}
          >
            <Ionicons name="add" size={20} color="white" />
            <Text style={styles.createButtonText}>New Claim</Text>
          </TouchableOpacity>
        </View>

        {/* Status Filter Chips */}
        <View style={styles.filterRow}>
          {statusOptions.map((option) => (
            <Chip
              key={option.key}
              selected={filterStatus === option.key}
              onPress={() => setFilterStatus(option.key)}
              style={[
                styles.filterChip,
                filterStatus === option.key && { backgroundColor: option.color + '20' }
              ]}
              textStyle={[
                styles.filterChipText,
                filterStatus === option.key && { color: option.color }
              ]}
              mode={filterStatus === option.key ? 'flat' : 'outlined'}
            >
              {option.label}
            </Chip>
          ))}
        </View>

        <Searchbar
          placeholder="Search claims by number, patient, or provider..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={[styles.searchBar, isTV && styles.searchBarTV]}
          iconColor={colors.primary}
        />
      </View>

      <FlatList
        data={filteredClaims}
        renderItem={renderClaim}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={() => (
          <EmptyState
            icon="📋"
            title="No Claims Found"
            message={searchQuery ? `No claims match "${searchQuery}"` : "No claims submitted yet"}
            actionLabel="Create Claim"
            onAction={() => navigation.navigate('CreateClaim')}
            style={styles.emptyStateContainer}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: 'white',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTV: {
    padding: spacing.xl,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  headerTitleTV: {
    fontSize: 36,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  createButtonText: {
    marginLeft: spacing.xs,
    color: 'white',
    fontWeight: '600',
  },
  filterRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  filterChip: {
    marginRight: spacing.xs,
    marginBottom: spacing.xs,
  },
  filterChipText: {
    fontSize: 12,
  },
  searchBar: {
    elevation: 0,
    backgroundColor: '#f8f9fa',
  },
  searchBarTV: {
    height: 64,
  },
  list: {
    padding: spacing.lg,
  },
  claimCard: {
    marginBottom: spacing.md,
    elevation: 2,
  },
  claimCardTV: {
    marginBottom: spacing.lg,
  },
  claimHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  claimInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  claimTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  claimNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
    flex: 1,
  },
  claimNumberTV: {
    fontSize: 20,
  },
  statusContainer: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  statusChip: {
    height: 24,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  urgencyChip: {
    height: 24,
  },
  urgencyText: {
    fontSize: 9,
    fontWeight: '600',
  },
  patientName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  patientNameTV: {
    fontSize: 24,
  },
  insuranceProvider: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  insuranceProviderTV: {
    fontSize: 18,
  },
  claimDetails: {
    marginTop: spacing.xs,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  detailLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    width: 90,
    fontWeight: '500',
  },
  detailLabelTV: {
    fontSize: 16,
    width: 120,
  },
  detailValue: {
    fontSize: 12,
    color: colors.text,
    flex: 1,
  },
  detailValueTV: {
    fontSize: 16,
  },
  paidAmount: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  patientOwes: {
    color: '#FF9800',
    fontWeight: '600',
  },
  denialLabel: {
    color: '#F44336',
  },
  denialReason: {
    color: '#F44336',
    fontWeight: '500',
  },
  claimActions: {
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  emptyStateContainer: {
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
});