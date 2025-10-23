import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal as RNModal, ScrollView, Animated, Dimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';

/**
 * Dialog Component - Standard modal dialog
 */
export const Dialog = ({
  visible = false,
  onClose,
  title,
  subtitle,
  children,
  actions = [],
  icon,
  iconColor,
  closeOnBackdrop = true,
  maxWidth = 400,
}) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={[styles.backdrop, { backgroundColor: 'rgba(0, 0, 0, 0.5)' }]}
        activeOpacity={1}
        onPress={closeOnBackdrop ? onClose : undefined}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={{ maxWidth, width: '90%' }}
        >
          <View
            style={[
              styles.dialog,
              {
                backgroundColor: theme.colors.surface,
                borderRadius: spacing[3],
                padding: spacing[6],
                ...shadows.lg,
              },
            ]}
          >
            {/* Icon */}
            {icon && (
              <View style={{ alignItems: 'center', marginBottom: spacing[4] }}>
                <View
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    backgroundColor: iconColor ? iconColor + '20' : theme.colors.primary + '20',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <MaterialCommunityIcons
                    name={icon}
                    size={32}
                    color={iconColor || theme.colors.primary}
                  />
                </View>
              </View>
            )}

            {/* Title */}
            {title && (
              <Text
                style={{
                  fontFamily: fonts.bold,
                  color: theme.colors.text,
                  fontSize: 20,
                  textAlign: 'center',
                  marginBottom: spacing[2],
                }}
              >
                {title}
              </Text>
            )}

            {/* Subtitle */}
            {subtitle && (
              <Text
                style={{
                  fontFamily: fonts.regular,
                  color: theme.colors.textSecondary,
                  fontSize: 14,
                  textAlign: 'center',
                  marginBottom: spacing[4],
                }}
              >
                {subtitle}
              </Text>
            )}

            {/* Content */}
            {children && (
              <View style={{ marginBottom: spacing[4] }}>
                {children}
              </View>
            )}

            {/* Actions */}
            {actions.length > 0 && (
              <View style={{ flexDirection: 'row', gap: spacing[2] }}>
                {actions.map((action, index) => (
                  <TouchableOpacity
                    key={index}
                    style={{
                      flex: 1,
                      backgroundColor: action.primary ? theme.colors.primary : theme.colors.surface,
                      borderWidth: action.primary ? 0 : 1,
                      borderColor: theme.colors.border,
                      borderRadius: spacing[2],
                      paddingVertical: spacing[3],
                      alignItems: 'center',
                    }}
                    onPress={action.onPress}
                  >
                    <Text
                      style={{
                        fontFamily: fonts.semiBold,
                        color: action.primary ? '#FFFFFF' : theme.colors.text,
                        fontSize: 15,
                      }}
                    >
                      {action.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </RNModal>
  );
};

/**
 * BottomSheet Component - Sheet that slides up from bottom
 */
export const BottomSheet = ({
  visible = false,
  onClose,
  title,
  subtitle,
  children,
  height = '50%',
  closeOnBackdrop = true,
  showHandle = true,
}) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={[styles.backdrop, { backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'flex-end' }]}
        activeOpacity={1}
        onPress={closeOnBackdrop ? onClose : undefined}
      >
        <TouchableOpacity activeOpacity={1}>
          <View
            style={[
              styles.bottomSheet,
              {
                backgroundColor: theme.colors.surface,
                borderTopLeftRadius: spacing[4],
                borderTopRightRadius: spacing[4],
                paddingBottom: spacing[6],
                height: typeof height === 'string' ? height : height,
                ...shadows.lg,
              },
            ]}
          >
            {/* Handle */}
            {showHandle && (
              <View style={{ alignItems: 'center', paddingVertical: spacing[3] }}>
                <View
                  style={{
                    width: 40,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: theme.colors.border,
                  }}
                />
              </View>
            )}

            {/* Header */}
            {(title || subtitle) && (
              <View style={{ paddingHorizontal: spacing[6], marginBottom: spacing[4] }}>
                {title && (
                  <Text
                    style={{
                      fontFamily: fonts.bold,
                      color: theme.colors.text,
                      fontSize: 20,
                      marginBottom: spacing[1],
                    }}
                  >
                    {title}
                  </Text>
                )}
                {subtitle && (
                  <Text
                    style={{
                      fontFamily: fonts.regular,
                      color: theme.colors.textSecondary,
                      fontSize: 14,
                    }}
                  >
                    {subtitle}
                  </Text>
                )}
              </View>
            )}

            {/* Content */}
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={{ paddingHorizontal: spacing[6] }}
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </RNModal>
  );
};

/**
 * ActionSheet Component - List of action options
 */
export const ActionSheet = ({
  visible = false,
  onClose,
  title,
  subtitle,
  options = [],
  destructiveIndex,
  cancelLabel = 'Cancel',
  closeOnSelect = true,
}) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  const handleOptionPress = (option) => {
    option.onPress?.();
    if (closeOnSelect) {
      onClose?.();
    }
  };

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={[styles.backdrop, { backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'flex-end' }]}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity activeOpacity={1} style={{ padding: spacing[4] }}>
          {/* Options Container */}
          <View
            style={{
              backgroundColor: theme.colors.surface,
              borderRadius: spacing[3],
              overflow: 'hidden',
              marginBottom: spacing[2],
              ...shadows.lg,
            }}
          >
            {/* Header */}
            {(title || subtitle) && (
              <View style={{ padding: spacing[4], borderBottomWidth: 1, borderBottomColor: theme.colors.border }}>
                {title && (
                  <Text
                    style={{
                      fontFamily: fonts.semiBold,
                      color: theme.colors.text,
                      fontSize: 13,
                      textAlign: 'center',
                      marginBottom: subtitle ? spacing[1] : 0,
                    }}
                  >
                    {title}
                  </Text>
                )}
                {subtitle && (
                  <Text
                    style={{
                      fontFamily: fonts.regular,
                      color: theme.colors.textSecondary,
                      fontSize: 12,
                      textAlign: 'center',
                    }}
                  >
                    {subtitle}
                  </Text>
                )}
              </View>
            )}

            {/* Options */}
            {options.map((option, index) => {
              const isDestructive = index === destructiveIndex;
              return (
                <TouchableOpacity
                  key={index}
                  style={{
                    paddingVertical: spacing[4],
                    paddingHorizontal: spacing[6],
                    borderBottomWidth: index < options.length - 1 ? 1 : 0,
                    borderBottomColor: theme.colors.border,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  onPress={() => handleOptionPress(option)}
                  disabled={option.disabled}
                >
                  {option.icon && (
                    <MaterialCommunityIcons
                      name={option.icon}
                      size={20}
                      color={isDestructive ? theme.colors.error : theme.colors.primary}
                      style={{ marginRight: spacing[2] }}
                    />
                  )}
                  <Text
                    style={{
                      fontFamily: fonts.medium,
                      color: isDestructive ? theme.colors.error : option.disabled ? theme.colors.disabled : theme.colors.primary,
                      fontSize: 16,
                    }}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Cancel Button */}
          <TouchableOpacity
            style={{
              backgroundColor: theme.colors.surface,
              borderRadius: spacing[3],
              paddingVertical: spacing[4],
              alignItems: 'center',
              ...shadows.lg,
            }}
            onPress={onClose}
          >
            <Text
              style={{
                fontFamily: fonts.semiBold,
                color: theme.colors.text,
                fontSize: 16,
              }}
            >
              {cancelLabel}
            </Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </TouchableOpacity>
    </RNModal>
  );
};

/**
 * ConfirmDialog Component - Quick confirmation dialog
 */
export const ConfirmDialog = ({
  visible,
  onClose,
  onConfirm,
  title = 'Confirm',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  type = 'default', // 'default', 'danger', 'warning', 'success'
}) => {
  const { theme } = useTheme();

  const typeConfig = {
    default: { icon: 'help-circle', color: theme.colors.primary },
    danger: { icon: 'alert-circle', color: theme.colors.error },
    warning: { icon: 'alert', color: theme.colors.warning },
    success: { icon: 'check-circle', color: theme.colors.success },
  };

  const config = typeConfig[type];

  return (
    <Dialog
      visible={visible}
      onClose={onClose}
      title={title}
      subtitle={message}
      icon={config.icon}
      iconColor={config.color}
      actions={[
        { label: cancelLabel, onPress: onClose },
        { label: confirmLabel, primary: true, onPress: onConfirm },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dialog: {},
  bottomSheet: {},
});

export default { Dialog, BottomSheet, ActionSheet, ConfirmDialog };
