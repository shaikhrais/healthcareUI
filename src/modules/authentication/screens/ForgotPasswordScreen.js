import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import axios from 'axios';
import { gradientColors, spacing } from '../theme';

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleForgotPassword = async () => {
    if (!email) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      await axios.post('/api/auth/forgot-password', { email });
      setEmailSent(true);
    } catch (error) {
      const message = error.response?.data?.error || 'An error occurred. Please try again.';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  if (emailSent) {
    return (
      <LinearGradient colors={gradientColors} style={styles.container}>
        <View style={styles.centerContent}>
          <View style={styles.card}>
            <Text style={styles.title}>📧 Check Your Email</Text>
            <Text style={styles.message}>
              We've sent password reset instructions to {email}
            </Text>
            <Text style={styles.submessage}>
              Please check your email and follow the link to reset your password.
              The link will expire in 60 minutes.
            </Text>
            
            <Button
              mode="contained"
              onPress={() => navigation.navigate('Login')}
              style={styles.button}
            >
              Back to Login
            </Button>

            <Button
              mode="text"
              onPress={() => setEmailSent(false)}
              style={styles.linkButton}
            >
              Use different email
            </Button>
          </View>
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
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            <Text style={styles.title}>🔒 Reset Password</Text>
            <Text style={styles.subtitle}>
              Enter your email address and we'll send you instructions to reset your password.
            </Text>

            <TextInput
              label="Email Address"
              value={email}
              onChangeText={setEmail}
              mode="outlined"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
              placeholder="Enter your email"
            />

            <Button
              mode="contained"
              onPress={handleForgotPassword}
              loading={loading}
              disabled={loading || !email}
              style={styles.button}
              contentStyle={styles.buttonContent}
            >
              Send Reset Instructions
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
  centerContent: {
    flex: 1,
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
    lineHeight: 24,
  },
  message: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: spacing.md,
    color: '#333',
    fontWeight: '600',
  },
  submessage: {
    fontSize: 14,
    textAlign: 'center',
    color: '#666',
    marginBottom: spacing.xl,
    lineHeight: 20,
  },
  input: {
    marginBottom: spacing.md,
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