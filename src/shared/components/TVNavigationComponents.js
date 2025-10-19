import React, { useRef, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, TVEventHandler } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import PlatformUtils from '../utils/PlatformUtils';

/**
 * TV-friendly navigation wrapper with focus management
 */
export const TVNavigationWrapper = ({ children, style, ...props }) => {
  const [tvEventHandler, setTVEventHandler] = useState(null);
  const viewRef = useRef(null);

  useEffect(() => {
    if (PlatformUtils.isTV) {
      const handler = new TVEventHandler();
      setTVEventHandler(handler);

      handler.enable(null, (cmp, evt) => {
        handleTVEvent(evt);
      });

      return () => {
        if (handler) {
          handler.disable();
        }
      };
    }
  }, []);

  const handleTVEvent = (evt) => {
    switch (evt.eventType) {
      case 'menu':
        // Handle menu button press
        handleMenuPress();
        break;
      case 'playPause':
        // Handle play/pause button
        handlePlayPause();
        break;
      case 'select':
        // Handle select/OK button
        handleSelect();
        break;
      case 'longSelect':
        // Handle long press select
        handleLongSelect();
        break;
      case 'left':
      case 'right':
      case 'up':
      case 'down':
        // Handle directional navigation
        handleDirectionalNavigation(evt.eventType);
        break;
      default:
        break;
    }
  };

  const handleMenuPress = () => {
    // Implement back navigation or menu toggle
    console.log('TV Menu button pressed');
  };

  const handlePlayPause = () => {
    // Implement play/pause functionality if applicable
    console.log('TV Play/Pause button pressed');
  };

  const handleSelect = () => {
    // Implement select action
    console.log('TV Select button pressed');
  };

  const handleLongSelect = () => {
    // Implement context menu or additional options
    console.log('TV Long Select button pressed');
  };

  const handleDirectionalNavigation = (direction) => {
    // Handle focus movement
    console.log(`TV ${direction} button pressed`);
  };

  return (
    <View 
      ref={viewRef}
      style={[styles.container, style]} 
      {...props}
      {...PlatformUtils.getFocusableProps()}
    >
      {children}
    </View>
  );
};

/**
 * Focusable component for TV navigation
 */
export const TVFocusable = ({ 
  children, 
  onPress, 
  onFocus, 
  onBlur,
  style,
  hasTVPreferredFocus = false,
  disabled = false,
  ...props 
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const viewRef = useRef(null);

  const handleFocus = (event) => {
    setIsFocused(true);
    onFocus && onFocus(event);
  };

  const handleBlur = (event) => {
    setIsFocused(false);
    onBlur && onBlur(event);
  };

  const handlePress = () => {
    if (!disabled && onPress) {
      onPress();
    }
  };

  const focusableStyle = StyleSheet.create({
    focusable: {
      ...style,
      ...(PlatformUtils.isTV && {
        borderWidth: isFocused ? 3 : 1,
        borderColor: isFocused ? '#667eea' : 'transparent',
        backgroundColor: isFocused ? 'rgba(102, 126, 234, 0.1)' : 'transparent',
        transform: isFocused ? [{ scale: 1.05 }] : [{ scale: 1 }],
      }),
      opacity: disabled ? 0.5 : 1,
    },
  });

  if (!PlatformUtils.isTV) {
    // Return regular touchable for non-TV platforms
    return (
      <TouchableOpacity
        style={focusableStyle.focusable}
        onPress={handlePress}
        disabled={disabled}
        {...props}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      ref={viewRef}
      style={focusableStyle.focusable}
      onPress={handlePress}
      onFocus={handleFocus}
      onBlur={handleBlur}
      hasTVPreferredFocus={hasTVPreferredFocus}
      disabled={disabled}
      accessible={true}
      accessibilityRole="button"
      {...props}
    >
      {children}
    </TouchableOpacity>
  );
};

/**
 * TV-optimized list component with focus management
 */
export const TVFocusableList = ({ 
  data, 
  renderItem, 
  horizontal = false,
  style,
  onItemPress,
  keyExtractor,
  ...props 
}) => {
  const [focusedIndex, setFocusedIndex] = useState(0);
  const listRef = useRef(null);

  const handleItemFocus = (index) => {
    setFocusedIndex(index);
  };

  const handleItemPress = (item, index) => {
    if (onItemPress) {
      onItemPress(item, index);
    }
  };

  const renderTVItem = ({ item, index }) => {
    const itemElement = renderItem({ item, index });
    
    return (
      <TVFocusable
        key={keyExtractor ? keyExtractor(item, index) : index}
        onPress={() => handleItemPress(item, index)}
        onFocus={() => handleItemFocus(index)}
        hasTVPreferredFocus={index === 0}
        style={styles.listItem}
      >
        {itemElement}
      </TVFocusable>
    );
  };

  if (PlatformUtils.isTV) {
    return (
      <View style={[styles.tvList, { flexDirection: horizontal ? 'row' : 'column' }, style]}>
        {data.map((item, index) => renderTVItem({ item, index }))}
      </View>
    );
  }

  // Fallback to regular FlatList for non-TV platforms
  return (
    <FlatList
      ref={listRef}
      data={data}
      renderItem={renderItem}
      horizontal={horizontal}
      keyExtractor={keyExtractor}
      style={style}
      {...props}
    />
  );
};

/**
 * TV-optimized modal with focus management
 */
export const TVModal = ({ 
  visible, 
  onRequestClose, 
  children, 
  style,
  ...props 
}) => {
  const modalRef = useRef(null);

  useFocusEffect(
    React.useCallback(() => {
      if (visible && PlatformUtils.isTV && modalRef.current) {
        // Set focus to the modal when it becomes visible
        modalRef.current.focus();
      }
    }, [visible])
  );

  const modalStyle = StyleSheet.create({
    modal: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
    },
    content: {
      backgroundColor: 'white',
      borderRadius: 12,
      padding: PlatformUtils.isTV ? 40 : 20,
      maxWidth: PlatformUtils.isTV ? '80%' : '90%',
      maxHeight: PlatformUtils.isTV ? '80%' : '90%',
      minWidth: PlatformUtils.isTV ? 400 : 280,
    },
  });

  if (!visible) return null;

  return (
    <View style={modalStyle.modal}>
      <TVNavigationWrapper
        ref={modalRef}
        style={[modalStyle.content, style]}
        {...props}
      >
        {children}
        {PlatformUtils.isTV && (
          <TVFocusable
            style={styles.closeButton}
            onPress={onRequestClose}
            hasTVPreferredFocus={false}
          >
            <Text style={styles.closeButtonText}>Close</Text>
          </TVFocusable>
        )}
      </TVNavigationWrapper>
    </View>
  );
};

/**
 * TV-optimized tab navigation
 */
export const TVTabNavigation = ({ 
  tabs, 
  activeTab, 
  onTabChange, 
  style,
  ...props 
}) => {
  const [focusedTab, setFocusedTab] = useState(activeTab);

  const handleTabPress = (tabIndex) => {
    onTabChange(tabIndex);
  };

  const handleTabFocus = (tabIndex) => {
    setFocusedTab(tabIndex);
  };

  return (
    <View style={[styles.tabContainer, style]} {...props}>
      {tabs.map((tab, index) => (
        <TVFocusable
          key={index}
          style={[
            styles.tab,
            activeTab === index && styles.activeTab,
            focusedTab === index && PlatformUtils.isTV && styles.focusedTab,
          ]}
          onPress={() => handleTabPress(index)}
          onFocus={() => handleTabFocus(index)}
          hasTVPreferredFocus={index === 0}
        >
          <Text style={[
            styles.tabText,
            activeTab === index && styles.activeTabText,
          ]}>
            {tab.title}
          </Text>
        </TVFocusable>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listItem: {
    marginVertical: PlatformUtils.isTV ? 8 : 4,
    marginHorizontal: PlatformUtils.isTV ? 8 : 4,
  },
  tvList: {
    padding: PlatformUtils.isTV ? 20 : 10,
  },
  closeButton: {
    marginTop: 20,
    padding: 12,
    backgroundColor: '#667eea',
    borderRadius: 8,
    alignSelf: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: PlatformUtils.isTV ? 20 : 0,
  },
  tab: {
    flex: 1,
    paddingVertical: PlatformUtils.isTV ? 16 : 12,
    paddingHorizontal: PlatformUtils.isTV ? 24 : 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#667eea',
    backgroundColor: '#f0f2ff',
  },
  focusedTab: {
    backgroundColor: '#e8ecff',
    borderWidth: 2,
    borderColor: '#667eea',
  },
  tabText: {
    fontSize: PlatformUtils.isTV ? 18 : 16,
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#667eea',
    fontWeight: '600',
  },
});

export default {
  TVNavigationWrapper,
  TVFocusable,
  TVFocusableList,
  TVModal,
  TVTabNavigation,
};