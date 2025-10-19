import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import {
  TextInput,
  Button,
  Text,
  Card,
  Avatar,
  Chip,
  HelperText,
  Switch,
  Divider,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { gradientColors, spacing } from '../theme';

export default function UserProfileScreen({ navigation }) {
  const { user, updateUser } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Profile form state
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
    emergencyContactName: '',
    emergencyContactPhone: '',
    profileImage: null,
  });

  // Notification preferences
  const [notifications, setNotifications] = useState({
    appointmentReminders: true,
    promotionalEmails: false,
    smsNotifications: true,
    emailNotifications: true,
  });

  // Password change
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/users/profile');
      const userData = response.data;
      
      setProfile({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        email: userData.email || '',
        phone: userData.phone || '',
        dateOfBirth: userData.dateOfBirth ? new Date(userData.dateOfBirth).toISOString().split('T')[0] : '',
        gender: userData.gender || '',
        address: userData.address || '',
        city: userData.city || '',
        state: userData.state || '',
        zipCode: userData.zipCode || '',
        emergencyContactName: userData.emergencyContactName || '',
        emergencyContactPhone: userData.emergencyContactPhone || '',
        profileImage: userData.profileImage || null,
      });

      setNotifications({
        appointmentReminders: userData.notifications?.appointmentReminders ?? true,
        promotionalEmails: userData.notifications?.promotionalEmails ?? false,
        smsNotifications: userData.notifications?.smsNotifications ?? true,
        emailNotifications: userData.notifications?.emailNotifications ?? true,
      });
    } catch (error) {
      console.error('Error loading profile:', error);
      Alert.alert('Error', 'Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async () => {
    setUpdating(true);
    try {
      const response = await axios.put('/api/users/profile', {
        ...profile,
        notifications,
      });
      
      updateUser(response.data);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to update profile';
      Alert.alert('Error', message);
    } finally {
      setUpdating(false);
    }
  };

  const handlePasswordChange = async () => {
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      Alert.alert('Error', 'Please fill in all password fields');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 8) {
      Alert.alert('Error', 'New password must be at least 8 characters long');
      return;
    }

    try {
      await axios.put('/api/users/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      Alert.alert('Success', 'Password changed successfully');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to change password';
      Alert.alert('Error', message);
    }
  };

  const handleImagePicker = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setProfile({ ...profile, profileImage: result.assets[0].uri });
    }
  };

  const validateEmail = (email) => /\S+@\S+\.\S+/.test(email);
  const validatePhone = (phone) => /^\d{10,}$/.test(phone.replace(/\D/g, ''));

  if (loading) {
    return (
      <LinearGradient colors={gradientColors} style={styles.container}>
        <View style={styles.centerContent}>
          <Text>Loading profile...</Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={gradientColors} style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Profile Header */}
          <Card style={styles.card}>
            <View style={styles.profileHeader}>
              {profile.profileImage ? (
                <Avatar.Image size={80} source={{ uri: profile.profileImage }} />
              ) : (
                <Avatar.Icon size={80} icon="account" />
              )}
              <Button mode="outlined" onPress={handleImagePicker} style={styles.imageButton}>
                Change Photo
              </Button>
              <Text style={styles.userName}>
                {`${profile.firstName} ${profile.lastName}` || 'User Name'}
              </Text>
              <Chip icon="shield-check" mode="outlined">
                {user?.role || 'Patient'}
              </Chip>
            </View>
          </Card>

          {/* Personal Information */}
          <Card style={styles.card}>
            <Card.Title title="Personal Information" />
            <Card.Content>
              <View style={styles.row}>
                <TextInput
                  label="First Name"
                  value={profile.firstName}
                  onChangeText={(text) => setProfile({ ...profile, firstName: text })}
                  mode="outlined"
                  style={[styles.input, styles.halfWidth]}
                />
                <TextInput
                  label="Last Name"
                  value={profile.lastName}
                  onChangeText={(text) => setProfile({ ...profile, lastName: text })}
                  mode="outlined"
                  style={[styles.input, styles.halfWidth]}
                />
              </View>

              <TextInput
                label="Email"
                value={profile.email}
                onChangeText={(text) => setProfile({ ...profile, email: text })}
                mode="outlined"
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
                error={profile.email && !validateEmail(profile.email)}
              />
              {profile.email && !validateEmail(profile.email) && (
                <HelperText type="error">Please enter a valid email address</HelperText>
              )}

              <TextInput
                label="Phone"
                value={profile.phone}
                onChangeText={(text) => setProfile({ ...profile, phone: text })}
                mode="outlined"
                keyboardType="phone-pad"
                style={styles.input}
                error={profile.phone && !validatePhone(profile.phone)}
              />
              {profile.phone && !validatePhone(profile.phone) && (
                <HelperText type="error">Please enter a valid phone number</HelperText>
              )}

              <View style={styles.row}>
                <TextInput
                  label="Date of Birth"
                  value={profile.dateOfBirth}
                  onChangeText={(text) => setProfile({ ...profile, dateOfBirth: text })}
                  mode="outlined"
                  placeholder="YYYY-MM-DD"
                  style={[styles.input, styles.halfWidth]}
                />
                <TextInput
                  label="Gender"
                  value={profile.gender}
                  onChangeText={(text) => setProfile({ ...profile, gender: text })}
                  mode="outlined"
                  placeholder="Optional"
                  style={[styles.input, styles.halfWidth]}
                />
              </View>
            </Card.Content>
          </Card>

          {/* Address Information */}
          <Card style={styles.card}>
            <Card.Title title="Address" />
            <Card.Content>
              <TextInput
                label="Street Address"
                value={profile.address}
                onChangeText={(text) => setProfile({ ...profile, address: text })}
                mode="outlined"
                style={styles.input}
              />

              <View style={styles.row}>
                <TextInput
                  label="City"
                  value={profile.city}
                  onChangeText={(text) => setProfile({ ...profile, city: text })}
                  mode="outlined"
                  style={[styles.input, styles.halfWidth]}
                />
                <TextInput
                  label="State"
                  value={profile.state}
                  onChangeText={(text) => setProfile({ ...profile, state: text })}
                  mode="outlined"
                  style={[styles.input, styles.quarterWidth]}
                />
                <TextInput
                  label="ZIP Code"
                  value={profile.zipCode}
                  onChangeText={(text) => setProfile({ ...profile, zipCode: text })}
                  mode="outlined"
                  keyboardType="numeric"
                  style={[styles.input, styles.quarterWidth]}
                />
              </View>
            </Card.Content>
          </Card>

          {/* Emergency Contact */}
          <Card style={styles.card}>
            <Card.Title title="Emergency Contact" />
            <Card.Content>
              <TextInput
                label="Emergency Contact Name"
                value={profile.emergencyContactName}
                onChangeText={(text) => setProfile({ ...profile, emergencyContactName: text })}
                mode="outlined"
                style={styles.input}
              />

              <TextInput
                label="Emergency Contact Phone"
                value={profile.emergencyContactPhone}
                onChangeText={(text) => setProfile({ ...profile, emergencyContactPhone: text })}
                mode="outlined"
                keyboardType="phone-pad"
                style={styles.input}
              />
            </Card.Content>
          </Card>

          {/* Notification Preferences */}
          <Card style={styles.card}>
            <Card.Title title="Notification Preferences" />
            <Card.Content>
              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Appointment Reminders</Text>
                <Switch
                  value={notifications.appointmentReminders}
                  onValueChange={(value) => 
                    setNotifications({ ...notifications, appointmentReminders: value })
                  }
                />
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Email Notifications</Text>
                <Switch
                  value={notifications.emailNotifications}
                  onValueChange={(value) => 
                    setNotifications({ ...notifications, emailNotifications: value })
                  }
                />
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>SMS Notifications</Text>
                <Switch
                  value={notifications.smsNotifications}
                  onValueChange={(value) => 
                    setNotifications({ ...notifications, smsNotifications: value })
                  }
                />
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Promotional Emails</Text>
                <Switch
                  value={notifications.promotionalEmails}
                  onValueChange={(value) => 
                    setNotifications({ ...notifications, promotionalEmails: value })
                  }
                />
              </View>
            </Card.Content>
          </Card>

          {/* Password Change */}
          <Card style={styles.card}>
            <Card.Title title="Change Password" />
            <Card.Content>
              <TextInput
                label="Current Password"
                value={passwordData.currentPassword}
                onChangeText={(text) => setPasswordData({ ...passwordData, currentPassword: text })}
                mode="outlined"
                secureTextEntry={!showPasswords.current}
                style={styles.input}
                right={
                  <TextInput.Icon
                    icon={showPasswords.current ? "eye-off" : "eye"}
                    onPress={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
                  />
                }
              />

              <TextInput
                label="New Password"
                value={passwordData.newPassword}
                onChangeText={(text) => setPasswordData({ ...passwordData, newPassword: text })}
                mode="outlined"
                secureTextEntry={!showPasswords.new}
                style={styles.input}
                right={
                  <TextInput.Icon
                    icon={showPasswords.new ? "eye-off" : "eye"}
                    onPress={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                  />
                }
              />

              <TextInput
                label="Confirm New Password"
                value={passwordData.confirmPassword}
                onChangeText={(text) => setPasswordData({ ...passwordData, confirmPassword: text })}
                mode="outlined"
                secureTextEntry={!showPasswords.confirm}
                style={styles.input}
                right={
                  <TextInput.Icon
                    icon={showPasswords.confirm ? "eye-off" : "eye"}
                    onPress={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                  />
                }
              />

              <Button
                mode="outlined"
                onPress={handlePasswordChange}
                style={styles.passwordButton}
                icon="lock-reset"
              >
                Change Password
              </Button>
            </Card.Content>
          </Card>

          {/* Save Button */}
          <Button
            mode="contained"
            onPress={handleProfileUpdate}
            loading={updating}
            disabled={updating}
            style={styles.saveButton}
            contentStyle={styles.buttonContent}
          >
            Save Changes
          </Button>

          <View style={styles.bottomSpacing} />
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    padding: spacing.md,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    marginBottom: spacing.md,
    backgroundColor: 'white',
    borderRadius: 12,
    elevation: 2,
  },
  profileHeader: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  imageButton: {
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: spacing.sm,
    color: '#333',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  input: {
    marginBottom: spacing.md,
  },
  halfWidth: {
    width: '48%',
  },
  quarterWidth: {
    width: '23%',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  switchLabel: {
    fontSize: 16,
    color: '#333',
  },
  passwordButton: {
    marginTop: spacing.sm,
  },
  saveButton: {
    marginTop: spacing.md,
    paddingVertical: spacing.xs,
  },
  buttonContent: {
    paddingVertical: spacing.xs,
  },
  bottomSpacing: {
    height: spacing.xl,
  },
});