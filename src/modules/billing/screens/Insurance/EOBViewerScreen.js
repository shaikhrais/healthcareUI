import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Share,
  Alert,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  ActivityIndicator,
  Divider,
  IconButton,
  Chip,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { spacing, colors } from '../../theme/janeTheme';
import NavigationHeader from '../../components/NavigationHeader';

export default function EOBViewerScreen({ navigation, route }) {
  const { claimId } = route.params;
  
  const [loading, setLoading] = useState(true);
  const [eobData, setEobData] = useState(null);
  const [activeTab, setActiveTab] = useState('patients');
  const isTV = Platform.isTV;

  useEffect(() => {
    loadEOBData();
  }, [claimId]);

  const loadEOBData = async () => {
    try {
      setLoading(true);
      // Mock EOB data - replace with actual API call
      const mockEOB = {
        _id: claimId,
        eobNumber: 'EOB-2023-001',
        claimNumber: 'CLM-2023-001',
        processedDate: '2023-10-15',
        paymentDate: '2023-10-18',
        checkNumber: 'CHK-789456',
        
        // Patient Information
        patient: {
          name: 'John Smith',
          id: 'PAT-001',
          address: '123 Main St, Anytown, ST 12345',
          memberId: 'MEM-67890',
        },
        
        // Provider Information
        provider: {
          name: 'ExpoJane Clinic',
          npi: '1234567890',
          taxId: '12-3456789',
          address: '456 Healthcare Ave, Medical City, ST 54321',
        },
        
        // Insurance Information
        insurance: {
          company: 'Blue Cross Blue Shield',
          policyNumber: 'POL-2023-001',
          groupNumber: 'GRP-12345',
          planType: 'PPO',
        },
        
        // Service Details
        services: [
          {
            serviceDate: '2023-10-01',
            procedureCode: '99213',
            description: 'Office Visit - Established Patient',
            chargedAmount: 150.00,
            allowedAmount: 120.00,
            deductibleAmount: 0.00,
            coinsuranceAmount: 24.00,
            copayAmount: 25.00,
            paidToProvider: 71.00,
            patientResponsibility: 49.00,
            adjustmentCodes: ['CO-45'],
            adjustmentReasons: ['Charge exceeds fee schedule'],
          },
          {
            serviceDate: '2023-10-01',
            procedureCode: '80053',
            description: 'Comprehensive Metabolic Panel',
            chargedAmount: 100.00,
            allowedAmount: 80.00,
            deductibleAmount: 0.00,
            coinsuranceAmount: 16.00,
            copayAmount: 0.00,
            paidToProvider: 64.00,
            patientResponsibility: 16.00,
            adjustmentCodes: ['CO-45'],
            adjustmentReasons: ['Charge exceeds fee schedule'],
          },
        ],
        
        // Totals
        totals: {
          totalCharged: 250.00,
          totalAllowed: 200.00,
          totalDeductible: 0.00,
          totalCoinsurance: 40.00,
          totalCopay: 25.00,
          totalPaidToProvider: 135.00,
          totalPatientResponsibility: 65.00,
          totalAdjustments: 50.00,
        },
        
        // Messages
        messages: [
          {
            code: 'N130',
            message: 'Consult our website for information on how to complete claim forms.',
          },
          {
            code: 'N367', 
            message: 'This decision may be reviewed if you submit additional information.',
          },
        ],
        
        // Payment Information
        payment: {
          method: 'Electronic Transfer',
          amount: 135.00,
          date: '2023-10-18',
          status: 'Processed',
        },
      };
      
      setEobData(mockEOB);
    } catch (error) {
      console.error('Error loading EOB data:', error);
      Alert.alert('Error', 'Failed to load EOB data');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleShare = async () => {
    try {
      if (!eobData) return;
      
      const shareContent = `
EOB Summary - ${eobData.eobNumber}
Patient: ${eobData.patient.name}
Claim: ${eobData.claimNumber}
Total Charged: $${eobData.totals.totalCharged.toFixed(2)}
Total Paid: $${eobData.totals.totalPaidToProvider.toFixed(2)}
Patient Responsibility: $${eobData.totals.totalPatientResponsibility.toFixed(2)}
      `.trim();

      await Share.share({
        message: shareContent,
        title: `EOB ${eobData.eobNumber}`,
      });
    } catch (error) {
      console.error('Error sharing EOB:', error);
    }
  };

  const handlePrint = () => {
    Alert.alert(
      'Print EOB',
      'Print functionality would be implemented here.',
      [{ text: 'OK' }]
    );
  };

  const getAdjustmentColor = (code) => {
    if (code.startsWith('CO')) return '#F44336'; // Contractual Obligation
    if (code.startsWith('PR')) return '#FF9800'; // Patient Responsibility
    if (code.startsWith('OA')) return '#2196F3'; // Other Adjustments
    return '#666';
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading EOB...</Text>
      </View>
    );
  }

  if (!eobData) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>EOB not found</Text>
        <Button onPress={() => navigation.goBack()}>Go Back</Button>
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

      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerText}>
            <Text style={styles.title}>Explanation of Benefits</Text>
            <Text style={styles.subtitle}>EOB #{eobData.eobNumber}</Text>
          </View>
          <View style={styles.headerActions}>
            <IconButton
              icon="share-variant"
              size={24}
              iconColor={colors.primary}
              onPress={handleShare}
            />
            <IconButton
              icon="printer"
              size={24}
              iconColor={colors.primary}
              onPress={handlePrint}
            />
          </View>
        </View>
      </View>

      <ScrollView style={styles.content}>
        {/* EOB Summary */}
        <Card style={styles.summaryCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Summary</Text>
            <View style={styles.summaryGrid}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Claim Number</Text>
                <Text style={styles.summaryValue}>{eobData.claimNumber}</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Processed Date</Text>
                <Text style={styles.summaryValue}>
                  {format(new Date(eobData.processedDate), 'MMM d, yyyy')}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Payment Date</Text>
                <Text style={styles.summaryValue}>
                  {format(new Date(eobData.paymentDate), 'MMM d, yyyy')}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Check Number</Text>
                <Text style={styles.summaryValue}>{eobData.checkNumber}</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Patient Information */}
        <Card style={styles.infoCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Patient Information</Text>
            <View style={styles.infoGrid}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Name:</Text>
                <Text style={styles.infoValue}>{eobData.patient.name}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Member ID:</Text>
                <Text style={styles.infoValue}>{eobData.patient.memberId}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Address:</Text>
                <Text style={styles.infoValue}>{eobData.patient.address}</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Provider Information */}
        <Card style={styles.infoCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Provider Information</Text>
            <View style={styles.infoGrid}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Name:</Text>
                <Text style={styles.infoValue}>{eobData.provider.name}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>NPI:</Text>
                <Text style={styles.infoValue}>{eobData.provider.npi}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Tax ID:</Text>
                <Text style={styles.infoValue}>{eobData.provider.taxId}</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Insurance Information */}
        <Card style={styles.infoCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Insurance Information</Text>
            <View style={styles.infoGrid}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Company:</Text>
                <Text style={styles.infoValue}>{eobData.insurance.company}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Policy:</Text>
                <Text style={styles.infoValue}>{eobData.insurance.policyNumber}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Group:</Text>
                <Text style={styles.infoValue}>{eobData.insurance.groupNumber}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Plan Type:</Text>
                <Text style={styles.infoValue}>{eobData.insurance.planType}</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Service Details */}
        <Card style={styles.servicesCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Service Details</Text>
            
            {eobData.services.map((service, index) => (
              <View key={index} style={styles.serviceItem}>
                <View style={styles.serviceHeader}>
                  <Text style={styles.serviceDate}>
                    {format(new Date(service.serviceDate), 'MMM d, yyyy')}
                  </Text>
                  <Text style={styles.procedureCode}>{service.procedureCode}</Text>
                </View>
                
                <Text style={styles.serviceDescription}>{service.description}</Text>
                
                <View style={styles.serviceAmounts}>
                  <View style={styles.amountRow}>
                    <Text style={styles.amountLabel}>Charged Amount:</Text>
                    <Text style={styles.amountValue}>${service.chargedAmount.toFixed(2)}</Text>
                  </View>
                  <View style={styles.amountRow}>
                    <Text style={styles.amountLabel}>Allowed Amount:</Text>
                    <Text style={styles.amountValue}>${service.allowedAmount.toFixed(2)}</Text>
                  </View>
                  {service.deductibleAmount > 0 && (
                    <View style={styles.amountRow}>
                      <Text style={styles.amountLabel}>Deductible:</Text>
                      <Text style={styles.amountValue}>${service.deductibleAmount.toFixed(2)}</Text>
                    </View>
                  )}
                  {service.coinsuranceAmount > 0 && (
                    <View style={styles.amountRow}>
                      <Text style={styles.amountLabel}>Coinsurance:</Text>
                      <Text style={styles.amountValue}>${service.coinsuranceAmount.toFixed(2)}</Text>
                    </View>
                  )}
                  {service.copayAmount > 0 && (
                    <View style={styles.amountRow}>
                      <Text style={styles.amountLabel}>Copay:</Text>
                      <Text style={styles.amountValue}>${service.copayAmount.toFixed(2)}</Text>
                    </View>
                  )}
                  <View style={styles.amountRow}>
                    <Text style={[styles.amountLabel, styles.paidLabel]}>Paid to Provider:</Text>
                    <Text style={[styles.amountValue, styles.paidValue]}>
                      ${service.paidToProvider.toFixed(2)}
                    </Text>
                  </View>
                  <View style={styles.amountRow}>
                    <Text style={[styles.amountLabel, styles.patientLabel]}>Patient Responsibility:</Text>
                    <Text style={[styles.amountValue, styles.patientValue]}>
                      ${service.patientResponsibility.toFixed(2)}
                    </Text>
                  </View>
                </View>

                {service.adjustmentCodes.length > 0 && (
                  <View style={styles.adjustments}>
                    <Text style={styles.adjustmentTitle}>Adjustments:</Text>
                    {service.adjustmentCodes.map((code, adjIndex) => (
                      <View key={adjIndex} style={styles.adjustmentRow}>
                        <Chip
                          mode="outlined"
                          style={[styles.adjustmentChip, { borderColor: getAdjustmentColor(code) }]}
                          textStyle={[styles.adjustmentCode, { color: getAdjustmentColor(code) }]}
                        >
                          {code}
                        </Chip>
                        <Text style={styles.adjustmentReason}>
                          {service.adjustmentReasons[adjIndex]}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                {index < eobData.services.length - 1 && <Divider style={styles.serviceDivider} />}
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Totals */}
        <Card style={styles.totalsCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Totals</Text>
            <View style={styles.totalsGrid}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total Charged:</Text>
                <Text style={styles.totalValue}>${eobData.totals.totalCharged.toFixed(2)}</Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total Allowed:</Text>
                <Text style={styles.totalValue}>${eobData.totals.totalAllowed.toFixed(2)}</Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total Adjustments:</Text>
                <Text style={[styles.totalValue, styles.adjustmentTotal]}>
                  -${eobData.totals.totalAdjustments.toFixed(2)}
                </Text>
              </View>
              <Divider style={styles.totalDivider} />
              <View style={styles.totalRow}>
                <Text style={[styles.totalLabel, styles.finalTotalLabel]}>Paid to Provider:</Text>
                <Text style={[styles.totalValue, styles.finalTotalValue]}>
                  ${eobData.totals.totalPaidToProvider.toFixed(2)}
                </Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={[styles.totalLabel, styles.patientTotalLabel]}>Patient Responsibility:</Text>
                <Text style={[styles.totalValue, styles.patientTotalValue]}>
                  ${eobData.totals.totalPatientResponsibility.toFixed(2)}
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Messages */}
        {eobData.messages.length > 0 && (
          <Card style={styles.messagesCard}>
            <Card.Content>
              <Text style={styles.sectionTitle}>Important Messages</Text>
              {eobData.messages.map((message, index) => (
                <View key={index} style={styles.messageItem}>
                  <Text style={styles.messageCode}>{message.code}:</Text>
                  <Text style={styles.messageText}>{message.message}</Text>
                </View>
              ))}
            </Card.Content>
          </Card>
        )}

        {/* Payment Information */}
        <Card style={styles.paymentCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Payment Information</Text>
            <View style={styles.paymentInfo}>
              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Payment Method:</Text>
                <Text style={styles.paymentValue}>{eobData.payment.method}</Text>
              </View>
              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Payment Amount:</Text>
                <Text style={[styles.paymentValue, styles.paymentAmount]}>
                  ${eobData.payment.amount.toFixed(2)}
                </Text>
              </View>
              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Payment Date:</Text>
                <Text style={styles.paymentValue}>
                  {format(new Date(eobData.payment.date), 'MMM d, yyyy')}
                </Text>
              </View>
              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Status:</Text>
                <Chip
                  mode="flat"
                  style={styles.paymentStatusChip}
                  textStyle={styles.paymentStatusText}
                >
                  {eobData.payment.status}
                </Chip>
              </View>
            </View>
          </Card.Content>
        </Card>

        <View style={{ height: 50 }} />
      </ScrollView>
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
  errorText: {
    fontSize: 18,
    color: '#F44336',
    marginBottom: spacing.lg,
  },
  header: {
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  headerActions: {
    flexDirection: 'row',
  },
  content: {
    flex: 1,
  },
  summaryCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  summaryItem: {
    width: '50%',
    marginBottom: spacing.sm,
  },
  summaryLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '600',
  },
  infoCard: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  infoGrid: {
    gap: spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
  },
  infoLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
    width: 80,
  },
  infoValue: {
    fontSize: 14,
    color: colors.text,
    flex: 1,
  },
  servicesCard: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  serviceItem: {
    marginBottom: spacing.md,
  },
  serviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  serviceDate: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  procedureCode: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '600',
  },
  serviceDescription: {
    fontSize: 16,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  serviceAmounts: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  amountLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  amountValue: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  paidLabel: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  paidValue: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  patientLabel: {
    color: '#FF9800',
    fontWeight: '600',
  },
  patientValue: {
    color: '#FF9800',
    fontWeight: '600',
  },
  adjustments: {
    backgroundColor: '#fff3e0',
    borderRadius: 8,
    padding: spacing.sm,
  },
  adjustmentTitle: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  adjustmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  adjustmentChip: {
    height: 24,
    marginRight: spacing.sm,
  },
  adjustmentCode: {
    fontSize: 10,
    fontWeight: '600',
  },
  adjustmentReason: {
    fontSize: 12,
    color: colors.textSecondary,
    flex: 1,
  },
  serviceDivider: {
    marginVertical: spacing.md,
  },
  totalsCard: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: '#e8f5e8',
  },
  totalsGrid: {
    gap: spacing.sm,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  totalValue: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '600',
  },
  adjustmentTotal: {
    color: '#F44336',
  },
  totalDivider: {
    marginVertical: spacing.xs,
  },
  finalTotalLabel: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '700',
  },
  finalTotalValue: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '700',
  },
  patientTotalLabel: {
    fontSize: 16,
    color: '#FF9800',
    fontWeight: '700',
  },
  patientTotalValue: {
    fontSize: 16,
    color: '#FF9800',
    fontWeight: '700',
  },
  messagesCard: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: '#fff3e0',
  },
  messageItem: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  messageCode: {
    fontSize: 14,
    color: '#FF9800',
    fontWeight: '600',
    marginRight: spacing.sm,
  },
  messageText: {
    fontSize: 14,
    color: colors.text,
    flex: 1,
  },
  paymentCard: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  paymentInfo: {
    gap: spacing.sm,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paymentLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  paymentValue: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '600',
  },
  paymentAmount: {
    color: '#4CAF50',
    fontSize: 16,
  },
  paymentStatusChip: {
    height: 24,
    backgroundColor: '#e8f5e8',
  },
  paymentStatusText: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600',
  },
});