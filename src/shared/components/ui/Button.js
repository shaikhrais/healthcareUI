import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import PropTypes from 'prop-types';

/**
 * Reusable Button Component
 * Supports different variants, sizes, and states
 */
export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  style,
  textStyle,
  fullWidth = false,
}) {
  const buttonStyles = [
    styles.button,
    styles[`button${variant.charAt(0).toUpperCase() + variant.slice(1)}`],
    styles[`button${size.charAt(0).toUpperCase() + size.slice(1)}`],
    disabled && styles.buttonDisabled,
    fullWidth && styles.buttonFullWidth,
    style,
  ];

  const textStyles = [
    styles.text,
    styles[`text${variant.charAt(0).toUpperCase() + variant.slice(1)}`],
    styles[`text${size.charAt(0).toUpperCase() + size.slice(1)}`],
    disabled && styles.textDisabled,
    textStyle,
  ];

  return (
    <TouchableOpacity
      style={buttonStyles}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator
          size={size === 'small' ? 'small' : 'small'}
          color={variant === 'primary' ? '#FFFFFF' : '#00C1CA'}
        />
      ) : (
        <View style={styles.content}>
          {icon && iconPosition === 'left' && <Text style={styles.icon}>{icon}</Text>}
          <Text style={textStyles}>{title}</Text>
          {icon && iconPosition === 'right' && <Text style={styles.icon}>{icon}</Text>}
        </View>
      )}
    </TouchableOpacity>
  );
}

Button.propTypes = {
  title: PropTypes.string.isRequired,
  onPress: PropTypes.func.isRequired,
  variant: PropTypes.oneOf(['primary', 'secondary', 'danger', 'success', 'warning', 'ghost']),
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  loading: PropTypes.bool,
  disabled: PropTypes.bool,
  icon: PropTypes.node,
  iconPosition: PropTypes.oneOf(['left', 'right']),
  style: PropTypes.object,
  textStyle: PropTypes.object,
  fullWidth: PropTypes.bool,
};

/**
 * Usage Example:
 * <Button
 *   title="Submit"
 *   onPress={handleSubmit}
 *   variant="primary"
 *   size="medium"
 *   loading={false}
 *   disabled={false}
 *   icon={<Icon name="check" />}
 *   iconPosition="left"
 *   fullWidth={true}
 * />
 */
const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    paddingHorizontal: 20,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginHorizontal: 4,
    fontSize: 16,
  },

  // Variants
  buttonPrimary: {
    backgroundColor: '#00C1CA',
  },
  buttonSecondary: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#00C1CA',
  },
  buttonDanger: {
    backgroundColor: '#F44336',
  },
  buttonSuccess: {
    backgroundColor: '#4CAF50',
  },
  buttonWarning: {
    backgroundColor: '#FF9800',
  },
  buttonGhost: {
    backgroundColor: 'transparent',
  },

  // Sizes
  buttonSmall: {
    height: 32,
    paddingHorizontal: 12,
  },
  buttonMedium: {
    height: 40,
    paddingHorizontal: 20,
  },
  buttonLarge: {
    height: 48,
    paddingHorizontal: 28,
  },

  // States
  buttonDisabled: {
    backgroundColor: '#E0E0E0',
    borderColor: '#E0E0E0',
  },
  buttonFullWidth: {
    width: '100%',
  },

  // Text styles
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
  textPrimary: {
    color: '#FFFFFF',
  },
  textSecondary: {
    color: '#00C1CA',
  },
  textDanger: {
    color: '#FFFFFF',
  },
  textSuccess: {
    color: '#FFFFFF',
  },
  textWarning: {
    color: '#FFFFFF',
  },
  textGhost: {
    color: '#00C1CA',
  },
  textDisabled: {
    color: '#9E9E9E',
  },

  // Text sizes
  textSmall: {
    fontSize: 12,
  },
  textMedium: {
    fontSize: 14,
  },
  textLarge: {
    fontSize: 16,
  },
});
