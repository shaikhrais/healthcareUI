import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, Alert, Switch } from 'react-native';
import { Button, Card, Avatar, Divider } from 'react-native-paper';

const UserProfileScreen = ({ navigation }) => {
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    emergencyContact: '',
    emergencyPhone: '',
  });

  const [notifications, setNotifications] = useState({
    appointmentReminders: true,
    medicationReminders: false,
    testResults: true,
    generalUpdates: false,
  });

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Load user profile data
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      // Simulate API call
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phone: '1234567890',
        address: '123 Main St',
        city: 'Anytown',
        state: 'CA',
        zipCode: '12345',
        emergencyContact: 'Jane Doe',
        emergencyPhone: '0987654321',
      };
      setProfile(userData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load profile data');
    }
  };

  const handleSaveProfile = async () => {
    if (!profile.firstName || !profile.lastName || !profile.email) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (!profile.email.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all password fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert('Error', 'New password must be at least 8 characters');
      return;
    }

    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      Alert.alert('Success', 'Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      Alert.alert('Error', 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = (field, value) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const updateNotification = (field, value) => {
    setNotifications(prev => ({ ...prev, [field]: value }));
  };

  return (
    <ScrollView style={styles.container}>
      {/* Personal Information */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Personal Information</Text>

          <View style={styles.avatarContainer}>
            <Avatar.Text size={80} label={`${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`} />
            <Button mode="outlined" style={styles.changePhotoButton}>
              Change Photo
            </Button>
          </View>

          <TextInput
            style={styles.input}
            placeholder="First Name"
            value={profile.firstName}
            onChangeText={(value) => updateProfile('firstName', value)}
            testID="firstName"
          />

          <TextInput
            style={styles.input}
            placeholder="Last Name"
            value={profile.lastName}
            onChangeText={(value) => updateProfile('lastName', value)}
            testID="lastName"
          />

          <TextInput
            style={styles.input}
            placeholder="Email"
            value={profile.email}
            onChangeText={(value) => updateProfile('email', value)}
            keyboardType="email-address"
            autoCapitalize="none"
            testID="email"
          />

          <TextInput
            style={styles.input}
            placeholder="Phone Number"
            value={profile.phone}
            onChangeText={(value) => updateProfile('phone', value)}
            keyboardType="phone-pad"
            testID="phone"
          />
        </Card.Content>
      </Card>

      {/* Address */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Address</Text>

          <TextInput
            style={styles.input}
            placeholder="Street Address"
            value={profile.address}
            onChangeText={(value) => updateProfile('address', value)}
          />

          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="City"
              value={profile.city}
              onChangeText={(value) => updateProfile('city', value)}
            />
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="State"
              value={profile.state}
              onChangeText={(value) => updateProfile('state', value)}
            />
          </View>

          <TextInput
            style={styles.input}
            placeholder="ZIP Code"
            value={profile.zipCode}
            onChangeText={(value) => updateProfile('zipCode', value)}
            keyboardType="numeric"
          />
        </Card.Content>
      </Card>

      {/* Emergency Contact */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Emergency Contact</Text>

          <TextInput
            style={styles.input}
            placeholder="Emergency Contact Name"
            value={profile.emergencyContact}
            onChangeText={(value) => updateProfile('emergencyContact', value)}
          />

          <TextInput
            style={styles.input}
            placeholder="Emergency Contact Phone"
            value={profile.emergencyPhone}
            onChangeText={(value) => updateProfile('emergencyPhone', value)}
            keyboardType="phone-pad"
          />
        </Card.Content>
      </Card>

      {/* Notification Preferences */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Notification Preferences</Text>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Appointment Reminders</Text>
            <Switch
              value={notifications.appointmentReminders}
              onValueChange={(value) => updateNotification('appointmentReminders', value)}
              testID="appointment-reminders-switch"
            />
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Medication Reminders</Text>
            <Switch
              value={notifications.medicationReminders}
              onValueChange={(value) => updateNotification('medicationReminders', value)}
            />
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Test Results</Text>
            <Switch
              value={notifications.testResults}
              onValueChange={(value) => updateNotification('testResults', value)}
            />
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>General Updates</Text>
            <Switch
              value={notifications.generalUpdates}
              onValueChange={(value) => updateNotification('generalUpdates', value)}
            />
          </View>
        </Card.Content>
      </Card>

      {/* Change Password */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Change Password</Text>

          <TextInput
            style={styles.input}
            placeholder="Current Password"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry
            testID="currentPassword"
          />

          <TextInput
            style={styles.input}
            placeholder="New Password"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
            testID="newPassword"
          />

          <TextInput
            style={styles.input}
            placeholder="Confirm New Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            testID="confirmPassword"
          />

          <Button
            mode="outlined"
            onPress={handleChangePassword}
            loading={loading}
            disabled={loading}
            style={styles.button}
          >
            Change Password
          </Button>
        </Card.Content>
      </Card>

      {/* Save Button */}
      <Button
        mode="contained"
        onPress={handleSaveProfile}
        loading={loading}
        disabled={loading}
        style={styles.saveButton}
      >
        Save Changes
      </Button>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  card: {
    margin: 16,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  changePhotoButton: {
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    flex: 0.48,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  switchLabel: {
    fontSize: 16,
    flex: 1,
  },
  button: {
    marginTop: 8,
  },
  saveButton: {
    margin: 16,
    marginTop: 0,
  },
});

export default UserProfileScreen;