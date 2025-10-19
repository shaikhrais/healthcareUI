import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Button, Card } from 'react-native-paper';

const ResetPasswordScreen = ({ navigation, route }) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPasswordRequirements, setShowPasswordRequirements] = useState(false);

  const token = route?.params?.token;

  const validatePassword = (pwd) => {
    const requirements = [
      { test: pwd.length >= 8, text: 'At least 8 characters' },
      { test: /[A-Z]/.test(pwd), text: 'Uppercase letter (A-Z)' },
      { test: /[a-z]/.test(pwd), text: 'Lowercase letter (a-z)' },
      { test: /[0-9]/.test(pwd), text: 'Number (0-9)' },
      { test: /[!@#$%^&*]/.test(pwd), text: 'Special character (!@#$%^&*)' },
    ];
    return requirements;
  };

  const handleResetPassword = async () => {
    if (!password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    const requirements = validatePassword(password);
    const failedRequirements = requirements.filter(req => !req.test);

    if (failedRequirements.length > 0) {
      Alert.alert('Error', 'Password does not meet requirements');
      return;
    }

    if (!token) {
      Alert.alert('Error', 'Invalid reset token');
      return;
    }

    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      Alert.alert('Success', 'Password reset successfully', [
        { text: 'OK', onPress: () => navigation.navigate('Login') }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const requirements = validatePassword(password);

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.icon}>🔑</Text>
          <Text style={styles.title}>Set New Password</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter new password"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              setShowPasswordRequirements(text.length > 0);
            }}
            secureTextEntry
          />

          <TextInput
            style={styles.input}
            placeholder="Confirm new password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />

          {showPasswordRequirements && (
            <View style={styles.requirements}>
              <Text style={styles.requirementsTitle}>Password Requirements:</Text>
              {requirements.map((req, index) => (
                <Text
                  key={index}
                  style={[styles.requirement, req.test && styles.requirementMet]}
                >
                  {req.test ? '✓' : '○'} {req.text}
                </Text>
              ))}
            </View>
          )}

          {password && confirmPassword && password !== confirmPassword && (
            <Text style={styles.error}>Passwords do not match</Text>
          )}

          <Button
            mode="contained"
            onPress={handleResetPassword}
            loading={loading}
            disabled={loading || !password || !confirmPassword || password !== confirmPassword}
            style={styles.button}
          >
            Reset Password
          </Button>
        </Card.Content>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  card: {
    elevation: 4,
  },
  icon: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  requirements: {
    marginBottom: 16,
  },
  requirementsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  requirement: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  requirementMet: {
    color: '#4CAF50',
  },
  error: {
    color: '#f44336',
    fontSize: 14,
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
  },
});

export default ResetPasswordScreen;