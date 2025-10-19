import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Modal, Portal, Text, Button } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { spacing, colors } from '../../theme/janeTheme';
import PropTypes from 'prop-types';

export default function ConfirmDialog({
  visible,
  onDismiss,
  onConfirm,
  title = 'Confirm Action',
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'default', // 'default', 'warning', 'danger', 'success'
  icon,
  confirmButtonColor,
  cancelButtonColor,
  confirmButtonMode = 'contained',
  cancelButtonMode = 'outlined',
  testID,
}) {
  const getTypeConfig = () => {
    switch (type) {
      case 'warning':
        return {
          iconName: icon || 'warning-outline',
          iconColor: colors.warning,
          confirmColor: confirmButtonColor || colors.warning,
        };
      case 'danger':
        return {
          iconName: icon || 'alert-circle-outline',
          iconColor: colors.error,
          confirmColor: confirmButtonColor || colors.error,
        };
      case 'success':
        return {
          iconName: icon || 'checkmark-circle-outline',
          iconColor: colors.success,
          confirmColor: confirmButtonColor || colors.success,
        };
      case 'default':
      default:
        return {
          iconName: icon || 'help-circle-outline',
          iconColor: colors.primary,
          confirmColor: confirmButtonColor || colors.primary,
        };
    }
  };

  const typeConfig = getTypeConfig();

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
    if (onDismiss) {
      onDismiss();
    }
  };

  const handleCancel = () => {
    if (onDismiss) {
      onDismiss();
    }
  };

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={handleCancel}
        contentContainerStyle={styles.modal}
        testID={testID}
      >
        <View style={styles.container}>
          {/* Icon */}
          {typeConfig.iconName && (
            <View style={styles.iconContainer}>
              <Ionicons
                name={typeConfig.iconName}
                size={48}
                color={typeConfig.iconColor}
              />
            </View>
          )}

          {/* Title */}
          <Text style={styles.title}>{title}</Text>

          {/* Message */}
          {message && (
            <Text style={styles.message}>{message}</Text>
          )}

          {/* Action Buttons */}
          <View style={styles.actions}>
            <Button
              mode={cancelButtonMode}
              onPress={handleCancel}
              style={[
                styles.button,
                styles.cancelButton,
                cancelButtonMode === 'outlined' && { borderColor: colors.textSecondary },
              ]}
              labelStyle={[
                styles.buttonLabel,
                cancelButtonMode === 'outlined' && { color: colors.textSecondary },
              ]}
              testID={`${testID}-cancel`}
            >
              {cancelText}
            </Button>

            <Button
              mode={confirmButtonMode}
              onPress={handleConfirm}
              style={[
                styles.button,
                styles.confirmButton,
                { backgroundColor: typeConfig.confirmColor },
              ]}
              labelStyle={[
                styles.buttonLabel,
                confirmButtonMode === 'contained' && { color: 'white' },
              ]}
              testID={`${testID}-confirm`}
            >
              {confirmText}
            </Button>
          </View>
        </View>
      </Modal>
    </Portal>
  );
}

ConfirmDialog.propTypes = {
  visible: PropTypes.bool.isRequired,
  onDismiss: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  title: PropTypes.string,
  message: PropTypes.string,
  confirmText: PropTypes.string,
  cancelText: PropTypes.string,
  type: PropTypes.oneOf(['default', 'warning', 'danger', 'success']),
  icon: PropTypes.string,
  confirmButtonColor: PropTypes.string,
  cancelButtonColor: PropTypes.string,
  confirmButtonMode: PropTypes.oneOf(['contained', 'outlined']),
  cancelButtonMode: PropTypes.oneOf(['contained', 'outlined']),
  testID: PropTypes.string,
};

ConfirmDialog.defaultProps = {
  title: 'Confirm Action',
  confirmText: 'Confirm',
  cancelText: 'Cancel',
  type: 'default',
  confirmButtonMode: 'contained',
  cancelButtonMode: 'outlined',
};

/**
 * Usage Example:
 * <ConfirmDialog
 *   visible={true}
 *   onDismiss={() => console.log('Dismissed')}
 *   onConfirm={() => console.log('Confirmed')}
 *   title="Delete Item"
 *   message="Are you sure you want to delete this item?"
 *   type="danger"
 *   confirmText="Delete"
 *   cancelText="Cancel"
 *   testID="delete-dialog"
 * />
 */

const styles = StyleSheet.create({
  modal: {
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  container: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: spacing.xl,
    maxWidth: 400,
    width: '100%',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  iconContainer: {
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  message: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.xl,
  },
  actions: {
    flexDirection: 'row',
    width: '100%',
    gap: spacing.md,
  },
  button: {
    flex: 1,
    minHeight: 44,
    justifyContent: 'center',
  },
  cancelButton: {
    // Additional cancel button styles can be added here
  },
  confirmButton: {
    // Additional confirm button styles can be added here
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
});