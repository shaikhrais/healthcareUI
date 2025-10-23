import React, { createContext, useContext, useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';

const ToastContext = createContext();

/**
 * Toast Component - Single toast notification
 */
const ToastItem = ({ id, message, type, duration, onDismiss, action }) => {
  const { theme, fonts, spacing, shadows } = useTheme();
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(-100));

  React.useEffect(() => {
    // Animate in
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto dismiss
    if (duration) {
      const timer = setTimeout(() => {
        handleDismiss();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleDismiss = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onDismiss(id);
    });
  };

  const typeConfig = {
    success: {
      icon: 'check-circle',
      color: theme.colors.success,
      backgroundColor: theme.colors.success + '20',
    },
    error: {
      icon: 'alert-circle',
      color: theme.colors.error,
      backgroundColor: theme.colors.error + '20',
    },
    warning: {
      icon: 'alert',
      color: theme.colors.warning,
      backgroundColor: theme.colors.warning + '20',
    },
    info: {
      icon: 'information',
      color: theme.colors.primary,
      backgroundColor: theme.colors.primary + '20',
    },
  };

  const config = typeConfig[type] || typeConfig.info;

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
          backgroundColor: theme.colors.surface,
          borderLeftWidth: 4,
          borderLeftColor: config.color,
          borderRadius: spacing[2],
          padding: spacing[4],
          marginHorizontal: spacing[4],
          marginBottom: spacing[2],
          ...shadows.lg,
        },
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
        {/* Icon */}
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: config.backgroundColor,
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: spacing[3],
          }}
        >
          <MaterialCommunityIcons name={config.icon} size={20} color={config.color} />
        </View>

        {/* Message */}
        <Text
          style={{
            fontFamily: fonts.medium,
            color: theme.colors.text,
            fontSize: 14,
            flex: 1,
          }}
        >
          {message}
        </Text>

        {/* Action */}
        {action && (
          <TouchableOpacity
            onPress={() => {
              action.onPress();
              handleDismiss();
            }}
            style={{ marginLeft: spacing[2] }}
          >
            <Text
              style={{
                fontFamily: fonts.semiBold,
                color: config.color,
                fontSize: 14,
              }}
            >
              {action.label}
            </Text>
          </TouchableOpacity>
        )}

        {/* Close Button */}
        <TouchableOpacity onPress={handleDismiss} style={{ marginLeft: spacing[2], padding: spacing[1] }}>
          <MaterialCommunityIcons name="close" size={18} color={theme.colors.textSecondary} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

/**
 * ToastContainer Component - Renders all active toasts
 */
const ToastContainer = ({ toasts, onDismiss }) => {
  return (
    <View style={styles.container} pointerEvents="box-none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} {...toast} onDismiss={onDismiss} />
      ))}
    </View>
  );
};

/**
 * ToastProvider Component - Context provider
 */
export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  let toastId = 0;

  const showToast = useCallback(
    ({
      message,
      type = 'info',
      duration = 4000,
      action,
    }) => {
      const id = toastId++;
      const newToast = {
        id,
        message,
        type,
        duration,
        action,
      };

      setToasts((prev) => [...prev, newToast]);
      return id;
    },
    []
  );

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    setToasts([]);
  }, []);

  // Convenience methods
  const success = useCallback((message, options = {}) => {
    return showToast({ message, type: 'success', ...options });
  }, [showToast]);

  const error = useCallback((message, options = {}) => {
    return showToast({ message, type: 'error', ...options });
  }, [showToast]);

  const warning = useCallback((message, options = {}) => {
    return showToast({ message, type: 'warning', ...options });
  }, [showToast]);

  const info = useCallback((message, options = {}) => {
    return showToast({ message, type: 'info', ...options });
  }, [showToast]);

  const value = {
    showToast,
    dismissToast,
    dismissAll,
    success,
    error,
    warning,
    info,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  );
};

/**
 * useToast Hook - Access toast methods
 */
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};

/**
 * Snackbar Component - Bottom snackbar notification
 */
export const Snackbar = ({ visible, message, action, duration = 4000, onDismiss }) => {
  const { theme, fonts, spacing, shadows } = useTheme();
  const [slideAnim] = useState(new Animated.Value(100));

  React.useEffect(() => {
    if (visible) {
      // Animate in
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }).start();

      // Auto dismiss
      if (duration && onDismiss) {
        const timer = setTimeout(onDismiss, duration);
        return () => clearTimeout(timer);
      }
    } else {
      // Animate out
      Animated.timing(slideAnim, {
        toValue: 100,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.snackbar,
        {
          transform: [{ translateY: slideAnim }],
          backgroundColor: theme.colors.text,
          borderRadius: spacing[2],
          paddingVertical: spacing[3],
          paddingHorizontal: spacing[4],
          marginHorizontal: spacing[4],
          marginBottom: spacing[4],
          ...shadows.lg,
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
        },
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text
          style={{
            fontFamily: fonts.medium,
            color: '#FFFFFF',
            fontSize: 14,
            flex: 1,
          }}
        >
          {message}
        </Text>

        {action && (
          <TouchableOpacity
            onPress={() => {
              action.onPress();
              onDismiss?.();
            }}
            style={{ marginLeft: spacing[4] }}
          >
            <Text
              style={{
                fontFamily: fonts.semiBold,
                color: theme.colors.primaryLight,
                fontSize: 14,
              }}
            >
              {action.label}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    zIndex: 9999,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  snackbar: {},
});

export default { ToastProvider, useToast, Snackbar };
