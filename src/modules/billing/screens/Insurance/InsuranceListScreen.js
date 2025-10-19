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
  FAB,
  Avatar,
  IconButton,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { getInsurancePolicies } from '../../services/api';
import { spacing, colors } from '../../theme/janeTheme';
import NavigationHeader from '../../components/NavigationHeader';
import EmptyState from '../../components/ui/EmptyState';

export default function InsuranceListScreen({ navigation }) {
  const [insurancePolicies, setInsurancePolicies] = useState([]);
  const [filteredPolicies, setFilteredPolicies] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('patients');
  const [filterStatus, setFilterStatus] = useState('all');
  const isTV = Platform.isTV;

  const statusOptions = [
    { key: 'all', label: 'All Policies', color: colors.primary },
    { key: 'active', label: 'Active', color: '#4CAF50' },
    { key: 'expired', label: 'Expired', color: '#FF9800' },
    { key: 'pending', label: 'Pending', color: '#2196F3' },
    { key: 'cancelled', label: 'Cancelled', color: '#F44336' },
  ];

  useEffect(() => {
    loadInsurancePolicies();
  }, []);

  useEffect(() => {
    filterPolicies();
  }, [searchQuery, insurancePolicies, filterStatus]);

  const loadInsurancePolicies = async () => {
    try {
      setLoading(true);
      // Mock data - replace with actual API call
      const mockData = [
        {
          _id: '1',
          policyNumber: 'POL-2023-001',
          insuranceProvider: 'Blue Cross Blue Shield',
          patientName: 'John Smith',
          patientId: 'PAT-001',
          policyType: 'PPO',
          status: 'active',
          effectiveDate: '2023-01-01',
          expiryDate: '2024-12-31',
          copay: 25,
          deductible: 1500,
          coveragePercentage: 80,
          groupNumber: 'GRP-12345',
          memberNumber: 'MEM-67890',
          lastVerified: '2023-10-01',
        },
        {
          _id: '2',
          policyNumber: 'POL-2023-002',
          insuranceProvider: 'Aetna',
          patientName: 'Jane Doe',
          patientId: 'PAT-002',
          policyType: 'HMO',
          status: 'active',
          effectiveDate: '2023-03-15',
          expiryDate: '2024-03-14',
          copay: 30,
          deductible: 2000,
          coveragePercentage: 90,
          groupNumber: 'GRP-54321',
          memberNumber: 'MEM-09876',
          lastVerified: '2023-09-15',
        },
        {
          _id: '3',
          policyNumber: 'POL-2022-015',
          insuranceProvider: 'UnitedHealth',
          patientName: 'Robert Johnson',
          patientId: 'PAT-003',
          policyType: 'EPO',
          status: 'expired',
          effectiveDate: '2022-01-01',
          expiryDate: '2022-12-31',
          copay: 20,
          deductible: 1000,
          coveragePercentage: 85,
          groupNumber: 'GRP-98765',
          memberNumber: 'MEM-43210',
          lastVerified: '2022-11-30',
        },
      ];
      
      setInsurancePolicies(mockData);
      setFilteredPolicies(mockData);
    } catch (error) {
      console.error('Error loading insurance policies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadInsurancePolicies();
    setRefreshing(false);
  };

  const filterPolicies = () => {
    let filtered = [...insurancePolicies];

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(policy => policy.status === filterStatus);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(policy =>
        policy.patientName.toLowerCase().includes(query) ||
        policy.policyNumber.toLowerCase().includes(query) ||
        policy.insuranceProvider.toLowerCase().includes(query) ||
        policy.memberNumber.toLowerCase().includes(query)
      );
    }

    setFilteredPolicies(filtered);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'reports') {
      navigation.navigate('InsuranceReports');
    }
  };

  const getStatusColor = (status) => {
    return statusOptions.find(opt => opt.key === status)?.color || colors.primary;
  };

  const isExpiringSoon = (expiryDate) => {
    const expiry = new Date(expiryDate);
    const today = new Date();
    const daysUntilExpiry = Math.floor((expiry - today) / (24 * 60 * 60 * 1000));
    return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
  };

  const renderInsurancePolicy = ({ item }) => (
    <Card style={[styles.policyCard, isTV && styles.policyCardTV]}>
      <Card.Content>
        <View style={styles.policyHeader}>
          <View style={styles.policyInfo}>
            <View style={styles.policyTitleRow}>
              <Text style={[styles.patientName, isTV && styles.patientNameTV]}>
                {item.patientName}
              </Text>
              <View style={styles.statusContainer}>
                <Chip
                  mode="flat"
                  style={[styles.statusChip, { backgroundColor: getStatusColor(item.status) + '20' }]}
                  textStyle={[styles.statusText, { color: getStatusColor(item.status) }]}
                >
                  {item.status.toUpperCase()}
                </Chip>
                {isExpiringSoon(item.expiryDate) && (
                  <Chip
                    mode="flat"
                    style={styles.warningChip}
                    textStyle={styles.warningText}
                    icon={() => <Ionicons name="warning" size={12} color="#FF9800" />}
                  >
                    EXPIRING SOON
                  </Chip>
                )}
              </View>
            </View>

            <Text style={[styles.policyNumber, isTV && styles.policyNumberTV]}>
              Policy: {item.policyNumber}
            </Text>

            <Text style={[styles.insuranceProvider, isTV && styles.insuranceProviderTV]}>
              {item.insuranceProvider} - {item.policyType}
            </Text>

            <View style={styles.policyDetails}>
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, isTV && styles.detailLabelTV]}>
                  Member #:
                </Text>
                <Text style={[styles.detailValue, isTV && styles.detailValueTV]}>
                  {item.memberNumber}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, isTV && styles.detailLabelTV]}>
                  Coverage:
                </Text>
                <Text style={[styles.detailValue, isTV && styles.detailValueTV]}>
                  {item.coveragePercentage}% (${item.copay} copay)
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, isTV && styles.detailLabelTV]}>
                  Valid:
                </Text>
                <Text style={[styles.detailValue, isTV && styles.detailValueTV]}>
                  {format(new Date(item.effectiveDate), 'MMM d, yyyy')} - {format(new Date(item.expiryDate), 'MMM d, yyyy')}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, isTV && styles.detailLabelTV]}>
                  Last Verified:
                </Text>
                <Text style={[styles.detailValue, isTV && styles.detailValueTV]}>
                  {format(new Date(item.lastVerified), 'MMM d, yyyy')}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.policyActions}>
            <IconButton
              icon="eye"
              size={isTV ? 32 : 24}
              iconColor={colors.primary}
              onPress={() => navigation.navigate('InsuranceDetail', { policyId: item._id })}
            />
            <IconButton
              icon="refresh"
              size={isTV ? 32 : 24}
              iconColor="#4CAF50"
              onPress={() => navigation.navigate('InsuranceVerification', { policyId: item._id })}
            />
            <IconButton
              icon="file-document"
              size={isTV ? 32 : 24}
              iconColor="#FF9800"
              onPress={() => navigation.navigate('CreateClaim', { policyId: item._id })}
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
        <Text style={styles.loadingText}>Loading insurance policies...</Text>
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
        userName="Insurance Manager"
        userInitials="IM"
        onHelpPress={() => console.log('Help pressed')}
        onProfilePress={() => console.log('Profile pressed')}
        onLogout={() => console.log('Logout pressed')}
      />

      <View style={[styles.header, isTV && styles.headerTV]}>
        <View style={styles.headerTop}>
          <Text style={[styles.headerTitle, isTV && styles.headerTitleTV]}>
            Insurance Policies
          </Text>
          
          <TouchableOpacity
            style={styles.claimsButton}
            onPress={() => navigation.navigate('ClaimsTracking')}
          >
            <Ionicons name="document-text" size={20} color={colors.primary} />
            <Text style={styles.claimsButtonText}>Claims</Text>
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
          placeholder="Search policies, patients, or providers..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={[styles.searchBar, isTV && styles.searchBarTV]}
          iconColor={colors.primary}
        />
      </View>

      <FlatList
        data={filteredPolicies}
        renderItem={renderInsurancePolicy}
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
            icon="🏥"
            title="No Insurance Policies"
            message={searchQuery ? `No policies match "${searchQuery}"` : "No insurance policies found"}
            actionLabel="Add Policy"
            onAction={() => navigation.navigate('AddInsurancePolicy')}
            style={styles.emptyStateContainer}
          />
        )}
      />

      {/* Floating Action Button */}
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => navigation.navigate('AddInsurancePolicy')}
        label="Add Policy"
        color="white"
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
  claimsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  claimsButtonText: {
    marginLeft: spacing.xs,
    color: colors.primary,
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
    paddingBottom: 100, // Space for FAB
  },
  policyCard: {
    marginBottom: spacing.md,
    elevation: 2,
  },
  policyCardTV: {
    marginBottom: spacing.lg,
  },
  policyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  policyInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  policyTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  patientName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    flex: 1,
  },
  patientNameTV: {
    fontSize: 24,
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
  warningChip: {
    height: 24,
    backgroundColor: '#FFF3E0',
  },
  warningText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#FF9800',
  },
  policyNumber: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
    marginBottom: spacing.xs,
  },
  policyNumberTV: {
    fontSize: 18,
  },
  insuranceProvider: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  insuranceProviderTV: {
    fontSize: 20,
  },
  policyDetails: {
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
  policyActions: {
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  emptyStateContainer: {
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary,
  },
});