/**
 * SimpleTopBar Component
 * Simple navigation bar with back button and title
 */
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useLayout } from '../Layout';

const SimpleTopBar = ({
  title = 'Screen Title',
  subtitle,
  onBack,
  rightAction,
  rightActionIcon = 'dots-vertical',
  onRightAction,
  showBackButton = true,
  backgroundColor,
  textColor,
}) => {
  const { theme, fonts, spacing, isRTL } = useTheme();
  const layout = useLayout();

  const bgColor = backgroundColor || theme.colors.primary;
  const color = textColor || '#FFFFFF';

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: bgColor,
          paddingHorizontal: spacing[4],
          flexDirection: isRTL ? 'row-reverse' : 'row',
        },
      ]}
    >
      {/* Left Section - Back Button */}
      <View style={styles.leftSection}>
        {showBackButton && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={onBack}
            accessibilityLabel="Go Back"
          >
            <MaterialCommunityIcons
              name={isRTL ? 'chevron-right' : 'chevron-left'}
              size={28}
              color={color}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Center Section - Title */}
      <View style={styles.centerSection}>
        <Text
          style={[
            styles.title,
            {
              fontFamily: fonts.bold,
              color: color,
            },
          ]}
          numberOfLines={1}
        >
          {title}
        </Text>
        {subtitle && (
          <Text
            style={[
              styles.subtitle,
              {
                fontFamily: fonts.regular,
                color: color,
                opacity: 0.8,
              },
            ]}
            numberOfLines={1}
          >
            {subtitle}
          </Text>
        )}
      </View>

      {/* Right Section - Action Button */}
      <View style={styles.rightSection}>
        {rightAction && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={onRightAction}
            accessibilityLabel="Action"
          >
            {typeof rightAction === 'string' ? (
              <MaterialCommunityIcons
                name={rightActionIcon}
                size={24}
                color={color}
              />
            ) : (
              rightAction
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Platform.select({
      ios: {
        paddingTop: 44, // Status bar
        height: 100,
      },
      android: {
        paddingTop: 0,
        elevation: 2,
      },
      web: {
        paddingTop: 0,
      },
    }),
  },
  leftSection: {
    width: 56,
    alignItems: 'flex-start',
  },
  centerSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  rightSection: {
    width: 56,
    alignItems: 'flex-end',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  title: {
    fontSize: 18,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
    textAlign: 'center',
  },
  actionButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
});

export default SimpleTopBar;
