/**
 * FloatingActionButton Component
 * Floating action button for primary actions
 */
import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Platform,
  Animated,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';

const FloatingActionButton = ({
  icon = 'plus',
  label,
  onPress,
  position = 'bottom-right', // 'bottom-right', 'bottom-left', 'bottom-center'
  size = 'large', // 'small', 'medium', 'large'
  extended = false, // Extended FAB with label
  backgroundColor,
  iconColor = '#FFFFFF',
}) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  const sizes = {
    small: { width: 40, height: 40, iconSize: 20 },
    medium: { width: 56, height: 56, iconSize: 24 },
    large: { width: 64, height: 64, iconSize: 28 },
  };

  const positions = {
    'bottom-right': {
      bottom: spacing[6],
      right: spacing[4],
    },
    'bottom-left': {
      bottom: spacing[6],
      left: spacing[4],
    },
    'bottom-center': {
      bottom: spacing[6],
      left: '50%',
      marginLeft: extended ? -80 : -(sizes[size].width / 2),
    },
  };

  const buttonSize = sizes[size];
  const buttonPosition = positions[position];
  const bgColor = backgroundColor || theme.colors.primary;

  return (
    <TouchableOpacity
      style={[
        styles.fab,
        extended ? styles.extendedFab : styles.circularFab,
        {
          backgroundColor: bgColor,
          ...buttonPosition,
          ...shadows.lg,
        },
        !extended && {
          width: buttonSize.width,
          height: buttonSize.height,
          borderRadius: buttonSize.width / 2,
        },
        extended && {
          paddingHorizontal: spacing[5],
          paddingVertical: spacing[3],
          borderRadius: 28,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityLabel={label || 'Action'}
      accessibilityRole="button"
    >
      <MaterialCommunityIcons
        name={icon}
        size={buttonSize.iconSize}
        color={iconColor}
      />
      {extended && label && (
        <Text
          style={[
            styles.label,
            {
              fontFamily: fonts.semiBold,
              color: iconColor,
              marginLeft: spacing[2],
            },
          ]}
        >
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
};

// Speed Dial FAB (Multiple actions)
export const SpeedDialFAB = ({
  mainIcon = 'plus',
  actions = [],
  onMainPress,
  position = 'bottom-right',
  bottomOffset = 0, // Additional bottom offset (e.g., for bottom bars)
}) => {
  const { theme, fonts, spacing, shadows } = useTheme();
  const [isOpen, setIsOpen] = React.useState(false);

  const toggleSpeedDial = () => {
    setIsOpen(!isOpen);
    if (!isOpen && onMainPress) {
      onMainPress();
    }
  };

  const positions = {
    'bottom-right': {
      bottom: spacing[6] + bottomOffset,
      right: spacing[4],
    },
    'bottom-left': {
      bottom: spacing[6] + bottomOffset,
      left: spacing[4],
    },
  };

  const fabPosition = positions[position];

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <TouchableOpacity
          style={styles.backdrop}
          onPress={() => setIsOpen(false)}
          activeOpacity={1}
        />
      )}

      {/* Action Buttons */}
      {isOpen &&
        actions.map((action, index) => (
          <TouchableOpacity
            key={action.id}
            style={[
              styles.speedDialAction,
              {
                backgroundColor: action.backgroundColor || theme.colors.surface,
                ...fabPosition,
                bottom:
                  fabPosition.bottom + 80 + index * 60,
                ...shadows.md,
              },
            ]}
            onPress={() => {
              action.onPress?.();
              setIsOpen(false);
            }}
          >
            {action.label && (
              <Text
                style={[
                  styles.speedDialLabel,
                  {
                    fontFamily: fonts.medium,
                    color: theme.colors.text,
                    backgroundColor: theme.colors.surface,
                    ...shadows.sm,
                  },
                ]}
              >
                {action.label}
              </Text>
            )}
            <MaterialCommunityIcons
              name={action.icon}
              size={24}
              color={action.iconColor || theme.colors.primary}
            />
          </TouchableOpacity>
        ))}

      {/* Main FAB */}
      <TouchableOpacity
        style={[
          styles.fab,
          styles.circularFab,
          {
            backgroundColor: theme.colors.primary,
            ...fabPosition,
            ...shadows.lg,
          },
        ]}
        onPress={toggleSpeedDial}
      >
        <Animated.View
          style={{
            transform: [{ rotate: isOpen ? '45deg' : '0deg' }],
          }}
        >
          <MaterialCommunityIcons name={mainIcon} size={28} color="#FFFFFF" />
        </Animated.View>
      </TouchableOpacity>
    </>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
      },
    }),
  },
  circularFab: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  extendedFab: {
    flexDirection: 'row',
  },
  label: {
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 999,
  },
  speedDialAction: {
    position: 'absolute',
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    zIndex: 1000,
  },
  speedDialLabel: {
    position: 'absolute',
    right: 60,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    fontSize: 12,
    whiteSpace: 'nowrap',
  },
});

export default FloatingActionButton;
