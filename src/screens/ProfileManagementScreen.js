/**
 * Profile Management Screen
 * Comprehensive profile management with verification status and account settings
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  Alert,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import CoreLibrary from '../core/registry';
import { ErrorManager } from '../../shared/ErrorManager';

const ProfileManagementScreen = ({ navigation, route }) => {
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    emergencyContact: '',
    emergencyPhone: '',
    profileImage: null,
  });

  const [verificationStatus, setVerificationStatus] = useState({
    emailVerified: false,
    phoneVerified: false,
    identityVerified: false,
    lastVerificationCheck: null,
  });

  const [accountSettings, setAccountSettings] = useState({
    twoFactorEnabled: false,
    biometricEnabled: false,
    marketingEmails: false,
    appointmentReminders: true,
    medicationReminders: true,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeSection, setActiveSection] = useState('personal');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadProfileData();
    loadVerificationStatus();
    loadAccountSettings();
  }, []);

  const loadProfileData = async () => {
    try {
      setIsLoading(true);
      const profileData = await CoreLibrary.getPatientProfile();
      setProfile(profileData);
    } catch (error) {
      ErrorManager.logError({
        component: 'ProfileManagementScreen',
        error: 'Failed to load profile data',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to load profile data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadVerificationStatus = async () => {
    try {
      const status = await CoreLibrary.getVerificationStatus();
      setVerificationStatus(status);
    } catch (error) {
      ErrorManager.logError({
        component: 'ProfileManagementScreen',
        error: 'Failed to load verification status',
        stack: error.stack
      });
    }
  };

  const loadAccountSettings = async () => {
    try {
      const settings = await CoreLibrary.getAccountSettings();
      setAccountSettings(settings);
    } catch (error) {
      ErrorManager.logError({
        component: 'ProfileManagementScreen',
        error: 'Failed to load account settings',
        stack: error.stack
      });
    }
  };

  const updateProfile = async () => {
    if (!validateProfile()) return;

    try {
      setIsLoading(true);
      await CoreLibrary.updatePatientProfile(profile);
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      ErrorManager.logError({
        component: 'ProfileManagementScreen',
        error: 'Failed to update profile',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const updateAccountSetting = async (key, value) => {
    const newSettings = { ...accountSettings, [key]: value };
    setAccountSettings(newSettings);

    try {
      await CoreLibrary.updateAccountSettings(newSettings);
    } catch (error) {
      ErrorManager.logError({
        component: 'ProfileManagementScreen',
        error: 'Failed to update account setting',
        stack: error.stack
      });
      // Revert the change
      setAccountSettings(accountSettings);
      Alert.alert('Error', 'Failed to update setting. Please try again.');
    }
  };

  const validateProfile = () => {
    const newErrors = {};

    if (!profile.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!profile.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!profile.email.trim()) newErrors.email = 'Email is required';
    if (!profile.phone.trim()) newErrors.phone = 'Phone number is required';

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (profile.email && !emailRegex.test(profile.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Phone validation
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    if (profile.phone && !phoneRegex.test(profile.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const sendVerificationCode = async (type) => {
    try {
      setIsLoading(true);
      const result = await CoreLibrary.sendVerificationCode({
        type,
        value: type === 'email' ? profile.email : profile.phone,
      });

      if (result.success) {
        Alert.alert(
          'Verification Code Sent',
          `A verification code has been sent to your ${type}.`
        );
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'ProfileManagementScreen',
        error: `Failed to send ${type} verification code`,
        stack: error.stack
      });
      Alert.alert('Error', `Failed to send ${type} verification code. Please try again.`);
    } finally {
      setIsLoading(false);
    }
  };

  const renderProfileHeader = () => (
    <View style={styles.profileHeader}>
      <TouchableOpacity style={styles.profileImageContainer}>
        {profile.profileImage ? (
          <Image source={{ uri: profile.profileImage }} style={styles.profileImage} />
        ) : (
          <View style={styles.profileImagePlaceholder}>
            <MaterialIcons name="person" size={40} color="#666" />
          </View>
        )}
        <TouchableOpacity style={styles.editImageButton}>
          <MaterialIcons name="camera-alt" size={16} color="#FFF" />
        </TouchableOpacity>
      </TouchableOpacity>

      <View style={styles.profileInfo}>
        <Text style={styles.profileName}>
          {profile.firstName} {profile.lastName}
        </Text>
        <Text style={styles.profileEmail}>{profile.email}</Text>

        <View style={styles.verificationBadges}>
          <View style={[
            styles.verificationBadge,
            verificationStatus.emailVerified && styles.verifiedBadge
          ]}>
            <MaterialIcons
              name={verificationStatus.emailVerified ? "verified" : "email"}
              size={16}
              color={verificationStatus.emailVerified ? "#28A745" : "#FFC107"}
            />
            <Text style={[
              styles.verificationText,
              verificationStatus.emailVerified && styles.verifiedText
            ]}>
              {verificationStatus.emailVerified ? 'Email Verified' : 'Email Unverified'}
            </Text>
          </View>

          <View style={[
            styles.verificationBadge,
            verificationStatus.phoneVerified && styles.verifiedBadge
          ]}>
            <MaterialIcons
              name={verificationStatus.phoneVerified ? "verified" : "phone"}
              size={16}
              color={verificationStatus.phoneVerified ? "#28A745" : "#FFC107"}
            />
            <Text style={[
              styles.verificationText,
              verificationStatus.phoneVerified && styles.verifiedText
            ]}>
              {verificationStatus.phoneVerified ? 'Phone Verified' : 'Phone Unverified'}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderSectionTabs = () => (
    <View style={styles.sectionTabs}>
      {[
        { key: 'personal', label: 'Personal', icon: 'person' },
        { key: 'contact', label: 'Contact', icon: 'contact-mail' },
        { key: 'security', label: 'Security', icon: 'security' },
        { key: 'notifications', label: 'Notifications', icon: 'notifications' },
      ].map((section) => (
        <TouchableOpacity
          key={section.key}
          style={[
            styles.sectionTab,
            activeSection === section.key && styles.sectionTabActive
          ]}
          onPress={() => setActiveSection(section.key)}
        >
          <MaterialIcons
            name={section.icon}
            size={20}
            color={activeSection === section.key ? '#007AFF' : '#666'}
          />
          <Text style={[
            styles.sectionTabText,
            activeSection === section.key && styles.sectionTabTextActive
          ]}>
            {section.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderPersonalSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Personal Information</Text>

      <View style={styles.fieldRow}>
        <View style={styles.fieldHalf}>
          <Text style={styles.fieldLabel}>First Name</Text>
          <TextInput
            style={[styles.textInput, errors.firstName && styles.inputError]}
            value={profile.firstName}
            onChangeText={(text) => {
              setProfile(prev => ({ ...prev, firstName: text }));
              if (errors.firstName) setErrors(prev => ({ ...prev, firstName: null }));
            }}
            editable={isEditing}
            placeholder="Enter first name"
          />
          {errors.firstName && <Text style={styles.errorText}>{errors.firstName}</Text>}
        </View>

        <View style={styles.fieldHalf}>
          <Text style={styles.fieldLabel}>Last Name</Text>
          <TextInput
            style={[styles.textInput, errors.lastName && styles.inputError]}
            value={profile.lastName}
            onChangeText={(text) => {
              setProfile(prev => ({ ...prev, lastName: text }));
              if (errors.lastName) setErrors(prev => ({ ...prev, lastName: null }));
            }}
            editable={isEditing}
            placeholder="Enter last name"
          />
          {errors.lastName && <Text style={styles.errorText}>{errors.lastName}</Text>}
        </View>
      </View>

      <View style={styles.fieldContainer}>
        <Text style={styles.fieldLabel}>Date of Birth</Text>
        <TextInput
          style={styles.textInput}
          value={profile.dateOfBirth}
          onChangeText={(text) => setProfile(prev => ({ ...prev, dateOfBirth: text }))}
          editable={isEditing}
          placeholder="MM/DD/YYYY"
        />
      </View>

      <View style={styles.fieldContainer}>
        <Text style={styles.fieldLabel}>Gender</Text>
        <TouchableOpacity
          style={styles.pickerButton}
          disabled={!isEditing}
        >
          <Text style={styles.pickerText}>
            {profile.gender || 'Select gender'}
          </Text>
          <MaterialIcons name="arrow-drop-down" size={24} color="#666" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderContactSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Contact Information</Text>

      <View style={styles.fieldContainer}>
        <View style={styles.fieldHeader}>
          <Text style={styles.fieldLabel}>Email Address</Text>
          <View style={styles.verificationStatus}>
            <MaterialIcons
              name={verificationStatus.emailVerified ? "verified" : "warning"}
              size={16}
              color={verificationStatus.emailVerified ? "#28A745" : "#FFC107"}
            />
            <Text style={[
              styles.verificationStatusText,
              verificationStatus.emailVerified && styles.verifiedStatusText
            ]}>
              {verificationStatus.emailVerified ? 'Verified' : 'Unverified'}
            </Text>
          </View>
        </View>
        <TextInput
          style={[styles.textInput, errors.email && styles.inputError]}
          value={profile.email}
          onChangeText={(text) => {
            setProfile(prev => ({ ...prev, email: text }));
            if (errors.email) setErrors(prev => ({ ...prev, email: null }));
          }}
          editable={isEditing}
          placeholder="Enter email address"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
        {!verificationStatus.emailVerified && (
          <TouchableOpacity
            style={styles.verifyButton}
            onPress={() => sendVerificationCode('email')}
            disabled={isLoading}
          >
            <Text style={styles.verifyButtonText}>Verify Email</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.fieldContainer}>
        <View style={styles.fieldHeader}>
          <Text style={styles.fieldLabel}>Phone Number</Text>
          <View style={styles.verificationStatus}>
            <MaterialIcons
              name={verificationStatus.phoneVerified ? "verified" : "warning"}
              size={16}
              color={verificationStatus.phoneVerified ? "#28A745" : "#FFC107"}
            />
            <Text style={[
              styles.verificationStatusText,
              verificationStatus.phoneVerified && styles.verifiedStatusText
            ]}>
              {verificationStatus.phoneVerified ? 'Verified' : 'Unverified'}
            </Text>
          </View>
        </View>
        <TextInput
          style={[styles.textInput, errors.phone && styles.inputError]}
          value={profile.phone}
          onChangeText={(text) => {
            setProfile(prev => ({ ...prev, phone: text }));
            if (errors.phone) setErrors(prev => ({ ...prev, phone: null }));
          }}
          editable={isEditing}
          placeholder="Enter phone number"
          keyboardType="phone-pad"
        />
        {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
        {!verificationStatus.phoneVerified && (
          <TouchableOpacity
            style={styles.verifyButton}
            onPress={() => sendVerificationCode('phone')}
            disabled={isLoading}
          >
            <Text style={styles.verifyButtonText}>Verify Phone</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.sectionSubtitle}>Address</Text>

      <View style={styles.fieldContainer}>
        <Text style={styles.fieldLabel}>Street Address</Text>
        <TextInput
          style={styles.textInput}
          value={profile.address}
          onChangeText={(text) => setProfile(prev => ({ ...prev, address: text }))}
          editable={isEditing}
          placeholder="Enter street address"
        />
      </View>

      <View style={styles.fieldRow}>
        <View style={styles.fieldHalf}>
          <Text style={styles.fieldLabel}>City</Text>
          <TextInput
            style={styles.textInput}
            value={profile.city}
            onChangeText={(text) => setProfile(prev => ({ ...prev, city: text }))}
            editable={isEditing}
            placeholder="Enter city"
          />
        </View>

        <View style={styles.fieldQuarter}>
          <Text style={styles.fieldLabel}>State</Text>
          <TextInput
            style={styles.textInput}
            value={profile.state}
            onChangeText={(text) => setProfile(prev => ({ ...prev, state: text }))}
            editable={isEditing}
            placeholder="State"
          />
        </View>

        <View style={styles.fieldQuarter}>
          <Text style={styles.fieldLabel}>ZIP Code</Text>
          <TextInput
            style={styles.textInput}
            value={profile.zipCode}
            onChangeText={(text) => setProfile(prev => ({ ...prev, zipCode: text }))}
            editable={isEditing}
            placeholder="ZIP"
            keyboardType="numeric"
          />
        </View>
      </View>

      <Text style={styles.sectionSubtitle}>Emergency Contact</Text>

      <View style={styles.fieldRow}>
        <View style={styles.fieldHalf}>
          <Text style={styles.fieldLabel}>Contact Name</Text>
          <TextInput
            style={styles.textInput}
            value={profile.emergencyContact}
            onChangeText={(text) => setProfile(prev => ({ ...prev, emergencyContact: text }))}
            editable={isEditing}
            placeholder="Enter emergency contact name"
          />
        </View>

        <View style={styles.fieldHalf}>
          <Text style={styles.fieldLabel}>Contact Phone</Text>
          <TextInput
            style={styles.textInput}
            value={profile.emergencyPhone}
            onChangeText={(text) => setProfile(prev => ({ ...prev, emergencyPhone: text }))}
            editable={isEditing}
            placeholder="Enter emergency contact phone"
            keyboardType="phone-pad"
          />
        </View>
      </View>
    </View>
  );

  const renderSecuritySection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Security Settings</Text>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>Two-Factor Authentication</Text>
          <Text style={styles.settingDescription}>
            Add an extra layer of security to your account
          </Text>
        </View>
        <TouchableOpacity style={styles.settingAction}>
          <Text style={styles.settingActionText}>
            {accountSettings.twoFactorEnabled ? 'Enabled' : 'Setup'}
          </Text>
          <MaterialIcons name="chevron-right" size={24} color="#666" />
        </TouchableOpacity>
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>Biometric Authentication</Text>
          <Text style={styles.settingDescription}>
            Use Face ID or Touch ID for quick login
          </Text>
        </View>
        <TouchableOpacity style={styles.settingAction}>
          <Text style={styles.settingActionText}>
            {accountSettings.biometricEnabled ? 'Enabled' : 'Setup'}
          </Text>
          <MaterialIcons name="chevron-right" size={24} color="#666" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.changePasswordButton}>
        <MaterialIcons name="lock" size={20} color="#007AFF" />
        <Text style={styles.changePasswordText}>Change Password</Text>
      </TouchableOpacity>
    </View>
  );

  const renderNotificationsSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Notification Preferences</Text>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>Appointment Reminders</Text>
          <Text style={styles.settingDescription}>
            Get notified about upcoming appointments
          </Text>
        </View>
        <TouchableOpacity
          style={styles.switch}
          onPress={() => updateAccountSetting('appointmentReminders', !accountSettings.appointmentReminders)}
        >
          <View style={[
            styles.switchToggle,
            accountSettings.appointmentReminders && styles.switchToggleActive
          ]} />
        </TouchableOpacity>
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>Medication Reminders</Text>
          <Text style={styles.settingDescription}>
            Reminders to take your medications
          </Text>
        </View>
        <TouchableOpacity
          style={styles.switch}
          onPress={() => updateAccountSetting('medicationReminders', !accountSettings.medicationReminders)}
        >
          <View style={[
            styles.switchToggle,
            accountSettings.medicationReminders && styles.switchToggleActive
          ]} />
        </TouchableOpacity>
      </View>

      <View style={styles.settingItem}>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>Marketing Emails</Text>
          <Text style={styles.settingDescription}>
            Receive health tips and promotional offers
          </Text>
        </View>
        <TouchableOpacity
          style={styles.switch}
          onPress={() => updateAccountSetting('marketingEmails', !accountSettings.marketingEmails)}
        >
          <View style={[
            styles.switchToggle,
            accountSettings.marketingEmails && styles.switchToggleActive
          ]} />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (isLoading && !profile.firstName) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile Management</Text>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => {
            if (isEditing) {
              updateProfile();
            } else {
              setIsEditing(true);
            }
          }}
        >
          <Text style={styles.editButtonText}>
            {isEditing ? 'Save' : 'Edit'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollContainer}>
        {renderProfileHeader()}
        {renderSectionTabs()}

        {activeSection === 'personal' && renderPersonalSection()}
        {activeSection === 'contact' && renderContactSection()}
        {activeSection === 'security' && renderSecuritySection()}
        {activeSection === 'notifications' && renderNotificationsSection()}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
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
  editButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#007AFF',
    borderRadius: 6,
  },
  editButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  scrollContainer: {
    flex: 1,
  },
  profileHeader: {
    backgroundColor: '#FFF',
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  profileImageContainer: {
    position: 'relative',
    marginRight: 16,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  profileImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editImageButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
  },
  verificationBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  verificationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3CD',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  verifiedBadge: {
    backgroundColor: '#D4EDDA',
  },
  verificationText: {
    fontSize: 12,
    color: '#856404',
    marginLeft: 4,
  },
  verifiedText: {
    color: '#155724',
  },
  sectionTabs: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  sectionTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginHorizontal: 2,
  },
  sectionTabActive: {
    backgroundColor: '#F0F8FF',
  },
  sectionTabText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  sectionTabTextActive: {
    color: '#007AFF',
    fontWeight: '500',
  },
  section: {
    backgroundColor: '#FFF',
    margin: 20,
    marginTop: 0,
    borderRadius: 12,
    padding: 20,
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
  },
  sectionSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 20,
    marginBottom: 12,
  },
  fieldContainer: {
    marginBottom: 16,
  },
  fieldHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  verificationStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  verificationStatusText: {
    fontSize: 12,
    color: '#856404',
    marginLeft: 4,
  },
  verifiedStatusText: {
    color: '#155724',
  },
  fieldRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  fieldHalf: {
    flex: 1,
    marginRight: 12,
  },
  fieldQuarter: {
    flex: 0.5,
    marginRight: 12,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#FFF',
  },
  inputError: {
    borderColor: '#DC3545',
  },
  errorText: {
    fontSize: 14,
    color: '#DC3545',
    marginTop: 4,
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#FFF',
  },
  pickerText: {
    fontSize: 16,
    color: '#333',
  },
  verifyButton: {
    backgroundColor: '#28A745',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  verifyButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  settingAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingActionText: {
    fontSize: 14,
    color: '#007AFF',
    marginRight: 8,
  },
  switch: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#CCC',
    padding: 2,
  },
  switchToggle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFF',
    transform: [{ translateX: 0 }],
  },
  switchToggleActive: {
    backgroundColor: '#007AFF',
    transform: [{ translateX: 22 }],
  },
  changePasswordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
    backgroundColor: '#FFF',
    marginTop: 20,
  },
  changePasswordText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
});

export default ProfileManagementScreen;