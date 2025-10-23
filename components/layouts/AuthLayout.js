import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useLayout } from '../Layout';

/**
 * FormInput Component - Text input with label and icon
 */
export const FormInput = ({
  label,
  placeholder,
  value,
  onChangeText,
  icon,
  iconColor,
  secureTextEntry = false,
  error,
  helperText,
  keyboardType = 'default',
  autoCapitalize = 'none',
  disabled = false,
  multiline = false,
  numberOfLines = 1,
}) => {
  const { theme, fonts, spacing } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <View style={[styles.formInput, { marginBottom: spacing[4] }]}>
      {label && (
        <Text
          style={[
            styles.inputLabel,
            {
              fontFamily: fonts.medium,
              color: error ? theme.colors.error : theme.colors.text,
              fontSize: 14,
              marginBottom: spacing[2],
            },
          ]}
        >
          {label}
        </Text>
      )}

      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: error
              ? theme.colors.error
              : isFocused
              ? theme.colors.primary
              : theme.colors.border,
            borderRadius: spacing[2],
            paddingHorizontal: spacing[3],
            flexDirection: 'row',
            alignItems: multiline ? 'flex-start' : 'center',
            minHeight: multiline ? 100 : 48,
          },
        ]}
      >
        {icon && (
          <View style={{ marginRight: spacing[2], paddingTop: multiline ? spacing[3] : 0 }}>
            <MaterialCommunityIcons
              name={icon}
              size={20}
              color={iconColor || (error ? theme.colors.error : theme.colors.textSecondary)}
            />
          </View>
        )}

        <TextInput
          style={[
            styles.input,
            {
              fontFamily: fonts.regular,
              color: theme.colors.text,
              fontSize: 15,
              flex: 1,
              paddingVertical: spacing[3],
            },
          ]}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textTertiary}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry && !showPassword}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          editable={!disabled}
          multiline={multiline}
          numberOfLines={numberOfLines}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />

        {secureTextEntry && (
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ paddingLeft: spacing[2] }}>
            <MaterialCommunityIcons
              name={showPassword ? 'eye-off' : 'eye'}
              size={20}
              color={theme.colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>

      {(error || helperText) && (
        <Text
          style={[
            styles.helperText,
            {
              fontFamily: fonts.regular,
              color: error ? theme.colors.error : theme.colors.textSecondary,
              fontSize: 12,
              marginTop: spacing[1],
            },
          ]}
        >
          {error || helperText}
        </Text>
      )}
    </View>
  );
};

/**
 * Checkbox Component - Checkbox with label
 */
export const Checkbox = ({ label, checked, onPress, disabled = false }) => {
  const { theme, fonts, spacing } = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.checkbox,
        {
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: spacing[3],
        },
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <View
        style={[
          styles.checkboxBox,
          {
            width: 20,
            height: 20,
            borderRadius: 4,
            borderWidth: 2,
            borderColor: checked ? theme.colors.primary : theme.colors.border,
            backgroundColor: checked ? theme.colors.primary : 'transparent',
            marginRight: spacing[2],
            justifyContent: 'center',
            alignItems: 'center',
          },
        ]}
      >
        {checked && <MaterialCommunityIcons name="check" size={14} color="#FFFFFF" />}
      </View>

      <Text
        style={[
          styles.checkboxLabel,
          {
            fontFamily: fonts.regular,
            color: theme.colors.text,
            fontSize: 14,
            flex: 1,
          },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

/**
 * Button Component - Primary and secondary buttons
 */
export const Button = ({
  label,
  onPress,
  icon,
  iconPosition = 'left',
  variant = 'primary', // 'primary', 'secondary', 'outline', 'text'
  size = 'medium', // 'small', 'medium', 'large'
  fullWidth = false,
  disabled = false,
  loading = false,
}) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  const sizes = {
    small: { paddingVertical: spacing[2], paddingHorizontal: spacing[3], fontSize: 13 },
    medium: { paddingVertical: spacing[3], paddingHorizontal: spacing[4], fontSize: 15 },
    large: { paddingVertical: spacing[4], paddingHorizontal: spacing[6], fontSize: 16 },
  };

  const variants = {
    primary: {
      backgroundColor: disabled ? theme.colors.disabled : theme.colors.primary,
      color: '#FFFFFF',
      borderWidth: 0,
    },
    secondary: {
      backgroundColor: disabled ? theme.colors.disabled : theme.colors.secondary,
      color: '#FFFFFF',
      borderWidth: 0,
    },
    outline: {
      backgroundColor: 'transparent',
      color: disabled ? theme.colors.disabled : theme.colors.primary,
      borderWidth: 1,
      borderColor: disabled ? theme.colors.disabled : theme.colors.primary,
    },
    text: {
      backgroundColor: 'transparent',
      color: disabled ? theme.colors.disabled : theme.colors.primary,
      borderWidth: 0,
    },
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: variants[variant].backgroundColor,
          borderRadius: spacing[2],
          paddingVertical: sizes[size].paddingVertical,
          paddingHorizontal: sizes[size].paddingHorizontal,
          borderWidth: variants[variant].borderWidth,
          borderColor: variants[variant].borderColor,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.5 : 1,
          ...(variant === 'primary' || variant === 'secondary' ? shadows.sm : {}),
        },
        fullWidth && { width: '100%' },
      ]}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <MaterialCommunityIcons name="loading" size={sizes[size].fontSize} color={variants[variant].color} />
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <MaterialCommunityIcons
              name={icon}
              size={sizes[size].fontSize}
              color={variants[variant].color}
              style={{ marginRight: spacing[2] }}
            />
          )}

          <Text
            style={[
              styles.buttonText,
              {
                fontFamily: fonts.semiBold,
                color: variants[variant].color,
                fontSize: sizes[size].fontSize,
              },
            ]}
          >
            {label}
          </Text>

          {icon && iconPosition === 'right' && (
            <MaterialCommunityIcons
              name={icon}
              size={sizes[size].fontSize}
              color={variants[variant].color}
              style={{ marginLeft: spacing[2] }}
            />
          )}
        </>
      )}
    </TouchableOpacity>
  );
};

/**
 * SocialButton Component - Social login button
 */
export const SocialButton = ({ provider, onPress, disabled = false }) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  const providers = {
    google: {
      label: 'Continue with Google',
      icon: 'google',
      color: '#DB4437',
    },
    facebook: {
      label: 'Continue with Facebook',
      icon: 'facebook',
      color: '#4267B2',
    },
    apple: {
      label: 'Continue with Apple',
      icon: 'apple',
      color: '#000000',
    },
    microsoft: {
      label: 'Continue with Microsoft',
      icon: 'microsoft',
      color: '#00A4EF',
    },
  };

  const providerInfo = providers[provider];

  return (
    <TouchableOpacity
      style={[
        styles.socialButton,
        {
          backgroundColor: theme.colors.surface,
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: spacing[2],
          paddingVertical: spacing[3],
          paddingHorizontal: spacing[4],
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: spacing[3],
          ...shadows.sm,
        },
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <MaterialCommunityIcons
        name={providerInfo.icon}
        size={20}
        color={providerInfo.color}
        style={{ marginRight: spacing[2] }}
      />
      <Text
        style={[
          styles.socialButtonText,
          {
            fontFamily: fonts.medium,
            color: theme.colors.text,
            fontSize: 14,
          },
        ]}
      >
        {providerInfo.label}
      </Text>
    </TouchableOpacity>
  );
};

/**
 * Divider Component - Text divider
 */
export const Divider = ({ text = 'OR' }) => {
  const { theme, fonts, spacing } = useTheme();

  return (
    <View style={[styles.divider, { flexDirection: 'row', alignItems: 'center', marginVertical: spacing[4] }]}>
      <View style={[styles.dividerLine, { flex: 1, height: 1, backgroundColor: theme.colors.border }]} />
      <Text
        style={[
          styles.dividerText,
          {
            fontFamily: fonts.medium,
            color: theme.colors.textSecondary,
            fontSize: 13,
            marginHorizontal: spacing[3],
          },
        ]}
      >
        {text}
      </Text>
      <View style={[styles.dividerLine, { flex: 1, height: 1, backgroundColor: theme.colors.border }]} />
    </View>
  );
};

/**
 * AuthLayout Component - Main authentication layout
 */
const AuthLayout = ({
  title,
  subtitle,
  logo,
  children,
  footer,
  showBackButton = false,
  onBack,
}) => {
  const { theme, fonts, spacing } = useTheme();
  const layout = useLayout();

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.colors.background, flex: 1 }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            padding: spacing[6],
            minHeight: '100%',
            justifyContent: 'center',
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.formContainer,
            {
              maxWidth: layout.isPhone ? '100%' : 400,
              width: '100%',
              alignSelf: 'center',
            },
          ]}
        >
          {/* Back Button */}
          {showBackButton && (
            <TouchableOpacity
              style={[styles.backButton, { marginBottom: spacing[4] }]}
              onPress={onBack}
            >
              <MaterialCommunityIcons name="chevron-left" size={24} color={theme.colors.text} />
            </TouchableOpacity>
          )}

          {/* Logo */}
          {logo && (
            <View style={[styles.logoContainer, { alignItems: 'center', marginBottom: spacing[6] }]}>
              {logo}
            </View>
          )}

          {/* Title & Subtitle */}
          <View style={[styles.header, { marginBottom: spacing[6] }]}>
            {title && (
              <Text
                style={[
                  styles.title,
                  {
                    fontFamily: fonts.bold,
                    color: theme.colors.text,
                    fontSize: 28,
                    textAlign: 'center',
                    marginBottom: spacing[2],
                  },
                ]}
              >
                {title}
              </Text>
            )}

            {subtitle && (
              <Text
                style={[
                  styles.subtitle,
                  {
                    fontFamily: fonts.regular,
                    color: theme.colors.textSecondary,
                    fontSize: 15,
                    textAlign: 'center',
                  },
                ]}
              >
                {subtitle}
              </Text>
            )}
          </View>

          {/* Form Content */}
          <View style={styles.formContent}>{children}</View>

          {/* Footer */}
          {footer && (
            <View style={[styles.footer, { marginTop: spacing[6], alignItems: 'center' }]}>
              {footer}
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {},
  formContainer: {},
  backButton: {},
  logoContainer: {},
  header: {},
  title: {},
  subtitle: {},
  formContent: {},
  footer: {},

  // FormInput Styles
  formInput: {},
  inputLabel: {},
  inputContainer: {},
  input: {},
  helperText: {},

  // Checkbox Styles
  checkbox: {},
  checkboxBox: {},
  checkboxLabel: {},

  // Button Styles
  button: {},
  buttonText: {},

  // SocialButton Styles
  socialButton: {},
  socialButtonText: {},

  // Divider Styles
  divider: {},
  dividerLine: {},
  dividerText: {},
});

export default AuthLayout;
