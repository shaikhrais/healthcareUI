import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import {
  Text,
  Card,
  TextInput,
  Button,
  ActivityIndicator,
  Switch,
  Chip,
  Divider,
  Menu,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { spacing, colors } from '../../theme/janeTheme';
import NavigationHeader from '../../components/NavigationHeader';

export default function InsuranceSettingsScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('patients');
  
  // Settings State
  const [settings, setSettings] = useState({
    autoVerification: {
      enabled: false,
      frequency: 'weekly',
      beforeAppointment: true,
      beforeClaimSubmission: true,
    },
    claimDefaults: {
      placeOfService: '11',
      renderingProvider: '',
      facilityNPI: '',
      taxonomyCode: '207Q00000X',
      submitElectronically: true,
      holdForReview: false,
    },
    billingDefaults: {
      billSecondary: true,
      patientResponsibility: 'after_insurance',
      paymentTerms: '30',
      latePaymentFee: '25.00',
      minimumPayment: '25.00',
    },
    notifications: {
      verificationExpiry: true,
      claimDenials: true,
      paymentReceived: true,
      eobReceived: true,
      priorAuthExpiring: true,
    },
    integrations: {
      clearinghouseEnabled: false,
      clearinghouseName: '',
      eligibilityProvider: '',
      remittanceProvider: '',
      eraProcessing: false,
    },
    security: {
      requireTwoFactor: false,
      sessionTimeout: '30',
      auditLogging: true,
      dataEncryption: true,
    },
  });

  const [providers, setProviders] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [menuVisible, setMenuVisible] = useState({});

  useEffect(() => {
    loadSettings();
    loadProviders();
    loadFacilities();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      // Mock settings load - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Settings are already initialized in state
      console.log('Settings loaded');
    } catch (error) {
      console.error('Error loading settings:', error);
      Alert.alert('Error', 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const loadProviders = async () => {
    try {
      // Mock providers data - replace with actual API call
      const mockProviders = [
        { id: '1', name: 'Dr. John Smith', npi: '1234567890' },
        { id: '2', name: 'Dr. Jane Doe', npi: '0987654321' },
        { id: '3', name: 'Dr. Michael Johnson', npi: '1122334455' },
      ];
      
      setProviders(mockProviders);
    } catch (error) {
      console.error('Error loading providers:', error);
    }
  };

  const loadFacilities = async () => {
    try {
      // Mock facilities data - replace with actual API call
      const mockFacilities = [
        { id: '1', name: 'Main Clinic', npi: '1111111111' },
        { id: '2', name: 'Satellite Office', npi: '2222222222' },
      ];
      
      setFacilities(mockFacilities);
    } catch (error) {
      console.error('Error loading facilities:', error);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const updateSetting = (category, field, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: value,
      },
    }));
  };

  const toggleMenu = (menuName) => {
    setMenuVisible(prev => ({
      ...prev,
      [menuName]: !prev[menuName],
    }));
  };

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      
      // Validate settings
      if (settings.claimDefaults.placeOfService && 
          (settings.claimDefaults.placeOfService.length < 2 || 
           isNaN(settings.claimDefaults.placeOfService))) {
        Alert.alert('Error', 'Place of Service must be a valid 2-digit code');
        return;
      }

      if (settings.billingDefaults.paymentTerms && 
          isNaN(settings.billingDefaults.paymentTerms)) {
        Alert.alert('Error', 'Payment Terms must be a number');
        return;
      }

      // Mock API call to save settings
      const settingsData = {
        ...settings,
        updatedAt: new Date().toISOString(),
        updatedBy: 'current-user-id',
      };

      console.log('Saving settings:', settingsData);
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      Alert.alert('Success', 'Insurance settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      Alert.alert('Error', 'Failed to save settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all insurance settings to default values? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            setSettings({
              autoVerification: {
                enabled: false,
                frequency: 'weekly',
                beforeAppointment: true,
                beforeClaimSubmission: true,
              },
              claimDefaults: {
                placeOfService: '11',
                renderingProvider: '',
                facilityNPI: '',
                taxonomyCode: '207Q00000X',
                submitElectronically: true,
                holdForReview: false,
              },
              billingDefaults: {
                billSecondary: true,
                patientResponsibility: 'after_insurance',
                paymentTerms: '30',
                latePaymentFee: '25.00',
                minimumPayment: '25.00',
              },
              notifications: {
                verificationExpiry: true,
                claimDenials: true,
                paymentReceived: true,
                eobReceived: true,
                priorAuthExpiring: true,
              },
              integrations: {
                clearinghouseEnabled: false,
                clearinghouseName: '',
                eligibilityProvider: '',
                remittanceProvider: '',
                eraProcessing: false,
              },
              security: {
                requireTwoFactor: false,
                sessionTimeout: '30',
                auditLogging: true,
                dataEncryption: true,
              },
            });
            Alert.alert('Success', 'Settings reset to default values');
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading settings...</Text>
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
        userName="Admin User"
        userInitials="AU"
        onHelpPress={() => console.log('Help pressed')}
        onProfilePress={() => console.log('Profile pressed')}
        onLogout={() => console.log('Logout pressed')}
      />

      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Insurance Settings</Text>
          <Text style={styles.subtitle}>Configure insurance processing and billing options</Text>
        </View>

        {/* Auto Verification Settings */}
        <Card style={styles.settingsCard}>
          <Card.Content>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Auto Verification</Text>
              <Switch
                value={settings.autoVerification.enabled}
                onValueChange={(value) => updateSetting('autoVerification', 'enabled', value)}
                color={colors.primary}
              />
            </View>
            
            {settings.autoVerification.enabled && (
              <>
                <View style={styles.settingRow}>
                  <Text style={styles.settingLabel}>Verification Frequency</Text>
                  <Menu
                    visible={menuVisible.frequency}
                    onDismiss={() => toggleMenu('frequency')}
                    anchor={
                      <TouchableOpacity
                        style={styles.selectButton}
                        onPress={() => toggleMenu('frequency')}
                      >
                        <Text style={styles.selectButtonText}>
                          {settings.autoVerification.frequency}
                        </Text>
                        <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
                      </TouchableOpacity>
                    }
                  >
                    {['daily', 'weekly', 'monthly'].map(freq => (
                      <Menu.Item
                        key={freq}
                        onPress={() => {
                          updateSetting('autoVerification', 'frequency', freq);
                          toggleMenu('frequency');
                        }}
                        title={freq}
                      />
                    ))}
                  </Menu>
                </View>

                <View style={styles.switchRow}>
                  <Text style={styles.switchLabel}>Verify before appointments</Text>
                  <Switch
                    value={settings.autoVerification.beforeAppointment}
                    onValueChange={(value) => updateSetting('autoVerification', 'beforeAppointment', value)}
                    color={colors.primary}
                  />
                </View>

                <View style={styles.switchRow}>
                  <Text style={styles.switchLabel}>Verify before claim submission</Text>
                  <Switch
                    value={settings.autoVerification.beforeClaimSubmission}
                    onValueChange={(value) => updateSetting('autoVerification', 'beforeClaimSubmission', value)}
                    color={colors.primary}
                  />
                </View>
              </>
            )}
          </Card.Content>
        </Card>

        {/* Claim Defaults */}
        <Card style={styles.settingsCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Claim Defaults</Text>
            
            <View style={styles.formRow}>
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Place of Service</Text>
                <TextInput
                  mode="outlined"
                  placeholder="11"
                  value={settings.claimDefaults.placeOfService}
                  onChangeText={(value) => updateSetting('claimDefaults', 'placeOfService', value)}
                  keyboardType="numeric"
                  maxLength={2}
                  style={styles.input}
                />
              </View>
              
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Taxonomy Code</Text>
                <TextInput
                  mode="outlined"
                  placeholder="207Q00000X"
                  value={settings.claimDefaults.taxonomyCode}
                  onChangeText={(value) => updateSetting('claimDefaults', 'taxonomyCode', value)}
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Default Rendering Provider</Text>
              <Menu
                visible={menuVisible.renderingProvider}
                onDismiss={() => toggleMenu('renderingProvider')}
                anchor={
                  <TouchableOpacity
                    style={styles.selectButton}
                    onPress={() => toggleMenu('renderingProvider')}
                  >
                    <Text style={styles.selectButtonText}>
                      {settings.claimDefaults.renderingProvider || 'Select Provider'}
                    </Text>
                    <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
                  </TouchableOpacity>
                }
              >
                {providers.map(provider => (
                  <Menu.Item
                    key={provider.id}
                    onPress={() => {
                      updateSetting('claimDefaults', 'renderingProvider', provider.name);
                      toggleMenu('renderingProvider');
                    }}
                    title={`${provider.name} (${provider.npi})`}
                  />
                ))}
              </Menu>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Default Facility</Text>
              <Menu
                visible={menuVisible.facility}
                onDismiss={() => toggleMenu('facility')}
                anchor={
                  <TouchableOpacity
                    style={styles.selectButton}
                    onPress={() => toggleMenu('facility')}
                  >
                    <Text style={styles.selectButtonText}>
                      {settings.claimDefaults.facilityNPI || 'Select Facility'}
                    </Text>
                    <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
                  </TouchableOpacity>
                }
              >
                {facilities.map(facility => (
                  <Menu.Item
                    key={facility.id}
                    onPress={() => {
                      updateSetting('claimDefaults', 'facilityNPI', facility.name);
                      toggleMenu('facility');
                    }}
                    title={`${facility.name} (${facility.npi})`}
                  />
                ))}
              </Menu>
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Submit electronically by default</Text>
              <Switch
                value={settings.claimDefaults.submitElectronically}
                onValueChange={(value) => updateSetting('claimDefaults', 'submitElectronically', value)}
                color={colors.primary}
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Hold claims for review</Text>
              <Switch
                value={settings.claimDefaults.holdForReview}
                onValueChange={(value) => updateSetting('claimDefaults', 'holdForReview', value)}
                color={colors.primary}
              />
            </View>
          </Card.Content>
        </Card>

        {/* Billing Defaults */}
        <Card style={styles.settingsCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Billing Defaults</Text>
            
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Bill secondary insurance</Text>
              <Switch
                value={settings.billingDefaults.billSecondary}
                onValueChange={(value) => updateSetting('billingDefaults', 'billSecondary', value)}
                color={colors.primary}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Patient Responsibility</Text>
              <Menu
                visible={menuVisible.patientResponsibility}
                onDismiss={() => toggleMenu('patientResponsibility')}
                anchor={
                  <TouchableOpacity
                    style={styles.selectButton}
                    onPress={() => toggleMenu('patientResponsibility')}
                  >
                    <Text style={styles.selectButtonText}>
                      {settings.billingDefaults.patientResponsibility.replace(/_/g, ' ')}
                    </Text>
                    <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
                  </TouchableOpacity>
                }
              >
                {['after_insurance', 'immediate', 'payment_plan'].map(option => (
                  <Menu.Item
                    key={option}
                    onPress={() => {
                      updateSetting('billingDefaults', 'patientResponsibility', option);
                      toggleMenu('patientResponsibility');
                    }}
                    title={option.replace(/_/g, ' ')}
                  />
                ))}
              </Menu>
            </View>

            <View style={styles.formRow}>
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Payment Terms (days)</Text>
                <TextInput
                  mode="outlined"
                  placeholder="30"
                  value={settings.billingDefaults.paymentTerms}
                  onChangeText={(value) => updateSetting('billingDefaults', 'paymentTerms', value)}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
              
              <View style={styles.formColumn}>
                <Text style={styles.formLabel}>Late Payment Fee</Text>
                <TextInput
                  mode="outlined"
                  placeholder="25.00"
                  value={settings.billingDefaults.latePaymentFee}
                  onChangeText={(value) => updateSetting('billingDefaults', 'latePaymentFee', value)}
                  keyboardType="numeric"
                  style={styles.input}
                  left={<TextInput.Affix text="$" />}
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Minimum Payment Amount</Text>
              <TextInput
                mode="outlined"
                placeholder="25.00"
                value={settings.billingDefaults.minimumPayment}
                onChangeText={(value) => updateSetting('billingDefaults', 'minimumPayment', value)}
                keyboardType="numeric"
                style={styles.input}
                left={<TextInput.Affix text="$" />}
              />
            </View>
          </Card.Content>
        </Card>

        {/* Notifications */}
        <Card style={styles.settingsCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Notifications</Text>
            
            {Object.entries(settings.notifications).map(([key, value]) => (
              <View key={key} style={styles.switchRow}>
                <Text style={styles.switchLabel}>
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                </Text>
                <Switch
                  value={value}
                  onValueChange={(newValue) => updateSetting('notifications', key, newValue)}
                  color={colors.primary}
                />
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Integrations */}
        <Card style={styles.settingsCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Third-Party Integrations</Text>
            
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Enable Clearinghouse</Text>
              <Switch
                value={settings.integrations.clearinghouseEnabled}
                onValueChange={(value) => updateSetting('integrations', 'clearinghouseEnabled', value)}
                color={colors.primary}
              />
            </View>

            {settings.integrations.clearinghouseEnabled && (
              <>
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Clearinghouse Name</Text>
                  <TextInput
                    mode="outlined"
                    placeholder="Enter clearinghouse name"
                    value={settings.integrations.clearinghouseName}
                    onChangeText={(value) => updateSetting('integrations', 'clearinghouseName', value)}
                    style={styles.input}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Eligibility Provider</Text>
                  <TextInput
                    mode="outlined"
                    placeholder="Enter eligibility provider"
                    value={settings.integrations.eligibilityProvider}
                    onChangeText={(value) => updateSetting('integrations', 'eligibilityProvider', value)}
                    style={styles.input}
                  />
                </View>

                <View style={styles.switchRow}>
                  <Text style={styles.switchLabel}>ERA Processing</Text>
                  <Switch
                    value={settings.integrations.eraProcessing}
                    onValueChange={(value) => updateSetting('integrations', 'eraProcessing', value)}
                    color={colors.primary}
                  />
                </View>
              </>
            )}
          </Card.Content>
        </Card>

        {/* Security Settings */}
        <Card style={styles.settingsCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Security</Text>
            
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Require Two-Factor Authentication</Text>
              <Switch
                value={settings.security.requireTwoFactor}
                onValueChange={(value) => updateSetting('security', 'requireTwoFactor', value)}
                color={colors.primary}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Session Timeout (minutes)</Text>
              <TextInput
                mode="outlined"
                placeholder="30"
                value={settings.security.sessionTimeout}
                onChangeText={(value) => updateSetting('security', 'sessionTimeout', value)}
                keyboardType="numeric"
                style={styles.input}
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Audit Logging</Text>
              <Switch
                value={settings.security.auditLogging}
                onValueChange={(value) => updateSetting('security', 'auditLogging', value)}
                color={colors.primary}
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Data Encryption</Text>
              <Switch
                value={settings.security.dataEncryption}
                onValueChange={(value) => updateSetting('security', 'dataEncryption', value)}
                color={colors.primary}
              />
            </View>
          </Card.Content>
        </Card>

        {/* Action Buttons */}
        <View style={styles.actionSection}>
          <Button
            mode="outlined"
            onPress={handleResetSettings}
            style={styles.resetButton}
            disabled={saving}
            icon="restore"
          >
            Reset to Defaults
          </Button>
          
          <Button
            mode="contained"
            onPress={handleSaveSettings}
            style={styles.saveButton}
            loading={saving}
            disabled={saving}
            icon="check"
          >
            Save Settings
          </Button>
        </View>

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
  content: {
    flex: 1,
  },
  header: {
    padding: spacing.lg,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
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
  settingsCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  settingLabel: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
    flex: 1,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    paddingVertical: spacing.xs,
  },
  switchLabel: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
    flex: 1,
  },
  formGroup: {
    marginBottom: spacing.md,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  formRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  formColumn: {
    flex: 1,
  },
  input: {
    backgroundColor: 'white',
  },
  selectButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 4,
    padding: spacing.md,
    minHeight: 56,
  },
  selectButtonText: {
    fontSize: 16,
    color: colors.text,
    textTransform: 'capitalize',
  },
  actionSection: {
    flexDirection: 'row',
    padding: spacing.lg,
    gap: spacing.md,
  },
  resetButton: {
    flex: 1,
    borderColor: '#ff6b6b',
  },
  saveButton: {
    flex: 2,
    backgroundColor: colors.primary,
  },
});