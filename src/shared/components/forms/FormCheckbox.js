import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, HelperText } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { spacing, colors } from '../../theme/janeTheme';

export default function FormCheckbox({
  label,
  value,
  onValueChange,
  disabled = false,
  required = false,
  error,
  helperText,
  style,
  labelStyle,
  checkboxStyle,
  size = 'medium', // 'small', 'medium', 'large'
  color = colors.primary,
  testID,
}) {
  const handlePress = () => {
    if (!disabled && onValueChange) {
      onValueChange(!value);
    }
  };

  const getIconSize = () => {
    switch (size) {
      case 'small': return 18;
      case 'large': return 28;
      case 'medium':
      default: return 22;
    }
  };

  const getCheckboxSize = () => {
    switch (size) {
      case 'small': return 20;
      case 'large': return 32;
      case 'medium':
      default: return 24;
    }
  };

  const hasError = !!error;
  const checkboxSize = getCheckboxSize();
  const iconSize = getIconSize();

  return (
    <View style={[styles.container, style]} testID={testID}>
      <TouchableOpacity
        style={styles.checkboxContainer}
        onPress={handlePress}
        disabled={disabled}
        accessible={true}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: value, disabled }}
        accessibilityLabel={label}
      >
        <View
          style={[
            styles.checkbox,
            {
              width: checkboxSize,
              height: checkboxSize,
              borderRadius: checkboxSize * 0.2,
            },
            value && { backgroundColor: color, borderColor: color },
            hasError && styles.checkboxError,
            disabled && styles.checkboxDisabled,
            checkboxStyle,
          ]}
        >
          {value && (
            <Ionicons
              name="checkmark"
              size={iconSize * 0.8}
              color="white"
              style={styles.checkIcon}
            />
          )}
        </View>

        {label && (
          <Text
            style={[
              styles.label,
              hasError && styles.labelError,
              disabled && styles.labelDisabled,
              labelStyle,
            ]}
          >
            {label}
            {required && <Text style={styles.required}> *</Text>}
          </Text>
        )}
      </TouchableOpacity>

      {/* Error message */}
      {hasError && (
        <HelperText type="error" visible={hasError} style={styles.errorText}>
          {error}
        </HelperText>
      )}

      {/* Helper text */}
      {helperText && !hasError && (
        <HelperText visible={!!helperText} style={styles.helperText}>
          {helperText}
        </HelperText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.sm,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  checkbox: {
    borderWidth: 2,
    borderColor: '#e0e0e0',
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  checkboxError: {
    borderColor: colors.error,
  },
  checkboxDisabled: {
    backgroundColor: '#f5f5f5',
    borderColor: '#d0d0d0',
  },
  checkIcon: {
    marginTop: Platform.OS === 'android' ? -1 : 0,
  },
  label: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
    lineHeight: 20,
  },
  labelError: {
    color: colors.error,
  },
  labelDisabled: {
    color: colors.textSecondary,
  },
  required: {
    color: colors.error,
  },
  errorText: {
    marginTop: spacing.xs,
    fontSize: 12,
    marginLeft: spacing.xl,
  },
  helperText: {
    marginTop: spacing.xs,
    fontSize: 12,
    color: colors.textSecondary,
    marginLeft: spacing.xl,
  },
});