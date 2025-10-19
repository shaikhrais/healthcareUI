import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { TextInput, Button, Text, HelperText } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { gradientColors, spacing } from '../theme';

export default function ResetPasswordScreen({ route, navigation }) {
  const { token } = route.params || {};
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const validatePassword = (pass) => {
    const minLength = pass.length >= 8;
    const hasUpper = /[A-Z]/.test(pass);
    const hasLower = /[a-z]/.test(pass);
    const hasNumber = /\d/.test(pass);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pass);
    
    return {
      minLength,
      hasUpper,
      hasLower,
      hasNumber,
      hasSpecial,
      isValid: minLength && hasUpper && hasLower && hasNumber && hasSpecial
    };
  };

  const passwordValidation = validatePassword(password);
  const passwordsMatch = password === confirmPassword && confirmPassword.length > 0;

  const handleResetPassword = async () => {
    if (!password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (!passwordValidation.isValid) {
      Alert.alert('Error', 'Password does not meet security requirements');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (!token) {
      Alert.alert('Error', 'Invalid reset token');
      return;
    }

    setLoading(true);
    try {
      await axios.post('/api/auth/reset-password', {
        token,
        newPassword: password,
      });
      
      Alert.alert(
        'Success',
        'Your password has been reset successfully',
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
      );
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to reset password. Please try again.';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={gradientColors} style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            <Text style={styles.title}>🔑 Set New Password</Text>
            <Text style={styles.subtitle}>
              Create a strong password for your account
            </Text>

            <TextInput
              label="New Password"
              value={password}
              onChangeText={setPassword}
              mode="outlined"
              secureTextEntry={!showPassword}
              style={styles.input}
              placeholder="Enter new password"
              right={
                <TextInput.Icon
                  icon={showPassword ? "eye-off" : "eye"}
                  onPress={() => setShowPassword(!showPassword)}
                />
              }
            />

            {/* Password Requirements */}
            {password.length > 0 && (
              <View style={styles.requirementsContainer}>
                <Text style={styles.requirementsTitle}>Password Requirements:</Text>
                
                <View style={styles.requirement}>
                  <Ionicons
                    name={passwordValidation.minLength ? "checkmark-circle" : "close-circle"}
                    size={16}
                    color={passwordValidation.minLength ? "#4CAF50" : "#f44336"}
                  />
                  <Text style={[
                    styles.requirementText,
                    { color: passwordValidation.minLength ? "#4CAF50" : "#f44336" }
                  ]}>
                    At least 8 characters
                  </Text>
                </View>

                <View style={styles.requirement}>
                  <Ionicons
                    name={passwordValidation.hasUpper ? "checkmark-circle" : "close-circle"}
                    size={16}
                    color={passwordValidation.hasUpper ? "#4CAF50" : "#f44336"}
                  />
                  <Text style={[
                    styles.requirementText,
                    { color: passwordValidation.hasUpper ? "#4CAF50" : "#f44336" }
                  ]}>
                    Uppercase letter (A-Z)
                  </Text>
                </View>

                <View style={styles.requirement}>
                  <Ionicons
                    name={passwordValidation.hasLower ? "checkmark-circle" : "close-circle"}
                    size={16}
                    color={passwordValidation.hasLower ? "#4CAF50" : "#f44336"}
                  />
                  <Text style={[
                    styles.requirementText,
                    { color: passwordValidation.hasLower ? "#4CAF50" : "#f44336" }
                  ]}>
                    Lowercase letter (a-z)
                  </Text>
                </View>

                <View style={styles.requirement}>
                  <Ionicons
                    name={passwordValidation.hasNumber ? "checkmark-circle" : "close-circle"}
                    size={16}
                    color={passwordValidation.hasNumber ? "#4CAF50" : "#f44336"}
                  />
                  <Text style={[
                    styles.requirementText,
                    { color: passwordValidation.hasNumber ? "#4CAF50" : "#f44336" }
                  ]}>
                    Number (0-9)
                  </Text>
                </View>

                <View style={styles.requirement}>
                  <Ionicons
                    name={passwordValidation.hasSpecial ? "checkmark-circle" : "close-circle"}
                    size={16}
                    color={passwordValidation.hasSpecial ? "#4CAF50" : "#f44336"}
                  />
                  <Text style={[
                    styles.requirementText,
                    { color: passwordValidation.hasSpecial ? "#4CAF50" : "#f44336" }
                  ]}>
                    Special character (!@#$%^&*)
                  </Text>
                </View>
              </View>
            )}

            <TextInput
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              mode="outlined"
              secureTextEntry={!showConfirmPassword}
              style={styles.input}
              placeholder="Confirm new password"
              right={
                <TextInput.Icon
                  icon={showConfirmPassword ? "eye-off" : "eye"}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                />
              }
            />

            {confirmPassword.length > 0 && (
              <HelperText type={passwordsMatch ? "info" : "error"} visible={true}>
                {passwordsMatch ? "Passwords match ✓" : "Passwords do not match"}
              </HelperText>
            )}

            <Button
              mode="contained"
              onPress={handleResetPassword}
              loading={loading}
              disabled={loading || !passwordValidation.isValid || !passwordsMatch}
              style={styles.button}
              contentStyle={styles.buttonContent}
            >
              Reset Password
            </Button>

            <Button
              mode="text"
              onPress={() => navigation.navigate('Login')}
              style={styles.linkButton}
            >
              Back to Login
            </Button>
          </View>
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
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: spacing.xl,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: spacing.sm,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginBottom: spacing.xl,
  },
  input: {
    marginBottom: spacing.md,
  },
  requirementsContainer: {
    backgroundColor: '#f8f9fa',
    padding: spacing.md,
    borderRadius: 8,
    marginBottom: spacing.md,
  },
  requirementsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: spacing.sm,
  },
  requirement: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  requirementText: {
    fontSize: 14,
    marginLeft: spacing.sm,
  },
  button: {
    marginBottom: spacing.sm,
    paddingVertical: spacing.xs,
  },
  buttonContent: {
    paddingVertical: spacing.xs,
  },
  linkButton: {
    marginTop: spacing.sm,
  },
});