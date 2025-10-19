import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import PlatformUtils from '../utils/PlatformUtils';

/**
 * Responsive container that adapts to different screen sizes and platforms
 */
export const ResponsiveContainer = ({ children, style, ...props }) => {
  const screenSize = PlatformUtils.screenSize;
  const orientation = PlatformUtils.orientation;
  
  const containerStyles = StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: getHorizontalPadding(screenSize),
      paddingVertical: getVerticalPadding(screenSize),
      maxWidth: getMaxWidth(screenSize),
      alignSelf: 'center',
      width: '100%',
      ...PlatformUtils.getPlatformSpecificStyles({
        web: {
          boxSizing: 'border-box',
        },
        tv: {
          paddingHorizontal: 60,
          paddingVertical: 40,
        },
        mobile: {
          paddingHorizontal: 16,
          paddingVertical: 8,
        },
        default: {},
      }),
    },
  });

  return (
    <View style={[containerStyles.container, style]} {...props}>
      {children}
    </View>
  );
};

/**
 * Responsive grid component for different screen layouts
 */
export const ResponsiveGrid = ({ children, columns, spacing = 16, style, ...props }) => {
  const screenSize = PlatformUtils.screenSize;
  const cols = getColumnCount(screenSize, columns);
  
  const gridStyles = StyleSheet.create({
    container: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginHorizontal: -spacing / 2,
    },
    item: {
      width: `${100 / cols}%`,
      paddingHorizontal: spacing / 2,
      marginBottom: spacing,
    },
  });

  const renderItems = () => {
    return React.Children.map(children, (child, index) => (
      <View key={index} style={gridStyles.item}>
        {child}
      </View>
    ));
  };

  return (
    <View style={[gridStyles.container, style]} {...props}>
      {renderItems()}
    </View>
  );
};

/**
 * Responsive text component that adjusts font size based on platform
 */
export const ResponsiveText = ({ children, style, variant = 'body', ...props }) => {
  const fontScale = PlatformUtils.getFontScale();
  const maxLength = PlatformUtils.getMaxTextLength();
  
  const textStyles = StyleSheet.create({
    text: {
      fontSize: getFontSize(variant) * fontScale,
      lineHeight: getLineHeight(variant) * fontScale,
      ...PlatformUtils.getPlatformSpecificStyles({
        web: {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          cursor: 'default',
        },
        tv: {
          textAlign: 'center',
          fontWeight: '500',
        },
        mobile: {
          textAlign: 'left',
        },
        default: {},
      }),
    },
  });

  const truncatedText = typeof children === 'string' && children.length > maxLength
    ? `${children.substring(0, maxLength)}...`
    : children;

  return (
    <Text style={[textStyles.text, style]} {...props}>
      {truncatedText}
    </Text>
  );
};

/**
 * Responsive button that adapts to platform interactions
 */
export const ResponsiveButton = ({ 
  onPress, 
  children, 
  style, 
  disabled = false,
  variant = 'primary',
  ...props 
}) => {
  const hitSlop = PlatformUtils.getHitSlop();
  const focusProps = PlatformUtils.getFocusableProps();
  const accessibilityProps = PlatformUtils.getAccessibilityProps('button');
  
  const buttonStyles = StyleSheet.create({
    button: {
      minHeight: getButtonHeight(),
      paddingHorizontal: getButtonPadding(),
      borderRadius: 8,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: getButtonColor(variant, disabled),
      ...PlatformUtils.getPlatformSpecificStyles({
        web: {
          cursor: disabled ? 'not-allowed' : 'pointer',
          outline: 'none',
          '&:hover': {
            opacity: disabled ? 1 : 0.8,
          },
        },
        tv: {
          borderWidth: 2,
          borderColor: 'transparent',
          '&:focus': {
            borderColor: '#667eea',
            backgroundColor: getButtonColor(variant, disabled, true),
          },
        },
        mobile: {
          elevation: disabled ? 0 : 2,
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: 1,
          },
          shadowOpacity: disabled ? 0 : 0.22,
          shadowRadius: disabled ? 0 : 2.22,
        },
        default: {},
      }),
    },
  });

  return (
    <TouchableOpacity
      style={[buttonStyles.button, style]}
      onPress={onPress}
      disabled={disabled}
      hitSlop={hitSlop}
      {...focusProps}
      {...accessibilityProps}
      {...props}
    >
      {children}
    </TouchableOpacity>
  );
};

/**
 * Responsive layout that switches between vertical and horizontal based on orientation
 */
export const ResponsiveLayout = ({ children, style, ...props }) => {
  const orientation = PlatformUtils.orientation;
  const isLandscape = orientation === 'landscape';
  const isTV = PlatformUtils.isTV;
  
  const layoutStyles = StyleSheet.create({
    container: {
      flex: 1,
      flexDirection: (isLandscape && !isTV) ? 'row' : 'column',
      ...PlatformUtils.getPlatformSpecificStyles({
        tv: {
          flexDirection: 'column',
          paddingHorizontal: 80,
          paddingVertical: 60,
        },
        web: {
          minHeight: '100vh',
        },
        mobile: {
          flex: 1,
        },
        default: {},
      }),
    },
  });

  return (
    <View style={[layoutStyles.container, style]} {...props}>
      {children}
    </View>
  );
};

// Helper functions
function getHorizontalPadding(screenSize) {
  switch (screenSize) {
    case 'tv':
      return 60;
    case 'desktop':
      return 32;
    case 'tablet':
      return 24;
    case 'mobile':
    default:
      return 16;
  }
}

function getVerticalPadding(screenSize) {
  switch (screenSize) {
    case 'tv':
      return 40;
    case 'desktop':
      return 24;
    case 'tablet':
      return 16;
    case 'mobile':
    default:
      return 8;
  }
}

function getMaxWidth(screenSize) {
  switch (screenSize) {
    case 'tv':
      return '90%';
    case 'desktop':
      return 1200;
    case 'tablet':
      return '95%';
    case 'mobile':
    default:
      return '100%';
  }
}

function getColumnCount(screenSize, defaultColumns = { mobile: 1, tablet: 2, desktop: 3, tv: 2 }) {
  switch (screenSize) {
    case 'tv':
      return defaultColumns.tv || 2;
    case 'desktop':
      return defaultColumns.desktop || 3;
    case 'tablet':
      return defaultColumns.tablet || 2;
    case 'mobile':
    default:
      return defaultColumns.mobile || 1;
  }
}

function getFontSize(variant) {
  const sizes = {
    caption: 12,
    body: 16,
    subtitle: 18,
    title: 24,
    headline: 32,
  };
  return sizes[variant] || sizes.body;
}

function getLineHeight(variant) {
  const heights = {
    caption: 16,
    body: 24,
    subtitle: 26,
    title: 32,
    headline: 40,
  };
  return heights[variant] || heights.body;
}

function getButtonHeight() {
  if (PlatformUtils.isTV) {
    return 56;
  } else if (PlatformUtils.isMobile) {
    return 48;
  }
  return 44;
}

function getButtonPadding() {
  if (PlatformUtils.isTV) {
    return 32;
  } else if (PlatformUtils.isMobile) {
    return 24;
  }
  return 20;
}

function getButtonColor(variant, disabled, focused = false) {
  const colors = {
    primary: disabled ? '#cccccc' : (focused ? '#5a67d8' : '#667eea'),
    secondary: disabled ? '#e0e0e0' : (focused ? '#f0f0f0' : '#f7f7f7'),
    danger: disabled ? '#ffcccb' : (focused ? '#e53e3e' : '#f56565'),
  };
  return colors[variant] || colors.primary;
}

export default {
  ResponsiveContainer,
  ResponsiveGrid,
  ResponsiveText,
  ResponsiveButton,
  ResponsiveLayout,
};