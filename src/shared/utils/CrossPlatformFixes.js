import { Platform, Dimensions } from 'react-native';
import PlatformUtils from './PlatformUtils';
import { errorHandler } from '../utilities/errorHandler';

/**
 * Cross-platform fix utilities for common issues across web, mobile, and TV
 */
export class CrossPlatformFixes {
  /**
   * Fix keyboard handling across platforms
   */
  static setupKeyboardHandling() {
    if (PlatformUtils.isWeb) {
      // Web keyboard event handling
      document.addEventListener('keydown', this.handleWebKeyboard);
    }
  }

  static handleWebKeyboard(event) {
    // Handle common keyboard navigation for web
    switch (event.key) {
      case 'Escape':
        // Handle escape key for modals/navigation
        event.preventDefault();
        break;
      case 'Enter':
        // Handle enter key
        event.preventDefault();
        break;
      case 'Tab':
        // Let tab navigation work naturally
        break;
      default:
        break;
    }
  }

  /**
   * Fix text input issues across platforms
   */
  static getTextInputProps(baseProps = {}) {
    const fixes = {
      ...baseProps,
      ...PlatformUtils.getPlatformSpecificStyles({
        web: {
          style: {
            outline: 'none',
            ...baseProps.style,
          },
        },
        tv: {
          autoFocus: false,
          blurOnSubmit: true,
          style: {
            fontSize: 18,
            padding: 16,
            ...baseProps.style,
          },
        },
        mobile: {
          autoCorrect: true,
          autoCapitalize: 'sentences',
          ...baseProps.style,
        },
        default: {},
      }),
    };

    return fixes;
  }

  /**
   * Fix image loading and sizing issues
   */
  static getImageProps(source, baseProps = {}) {
    return {
      source,
      ...baseProps,
      ...PlatformUtils.getPlatformSpecificStyles({
        web: {
          style: {
            objectFit: 'cover',
            ...baseProps.style,
          },
        },
        tv: {
          resizeMode: 'cover',
          style: {
            borderRadius: 8,
            ...baseProps.style,
          },
        },
        mobile: {
          resizeMode: 'cover',
          ...baseProps.style,
        },
        default: {},
      }),
    };
  }

  /**
   * Fix scroll view behavior across platforms
   */
  static getScrollViewProps(baseProps = {}) {
    return {
      ...baseProps,
      ...PlatformUtils.getPlatformSpecificStyles({
        web: {
          style: {
            WebkitOverflowScrolling: 'touch',
            ...baseProps.style,
          },
        },
        tv: {
          directionalLockEnabled: true,
          showsVerticalScrollIndicator: false,
          showsHorizontalScrollIndicator: false,
          style: {
            paddingHorizontal: 20,
            ...baseProps.style,
          },
        },
        mobile: {
          keyboardShouldPersistTaps: 'handled',
          ...baseProps.style,
        },
        default: {},
      }),
    };
  }

  /**
   * Fix navigation and routing issues
   */
  static getNavigationOptions() {
    return PlatformUtils.getPlatformSpecificStyles({
      web: {
        headerStyle: {
          height: 60,
        },
        cardStyle: {
          backgroundColor: '#ffffff',
        },
      },
      tv: {
        headerShown: true,
        gestureEnabled: false,
        animationEnabled: false,
        headerStyle: {
          height: 80,
          backgroundColor: '#667eea',
        },
        headerTitleStyle: {
          fontSize: 24,
          fontWeight: '600',
        },
      },
      mobile: {
        headerShown: true,
        gestureEnabled: true,
        animationEnabled: true,
        headerStyle: {
          height: 56,
        },
      },
      default: {},
    });
  }

  /**
   * Fix modal and overlay issues
   */
  static getModalProps(baseProps = {}) {
    return {
      ...baseProps,
      ...PlatformUtils.getPlatformSpecificStyles({
        web: {
          style: {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 1000,
            ...baseProps.style,
          },
        },
        tv: {
          animationType: 'none',
          transparent: true,
          style: {
            margin: 40,
            ...baseProps.style,
          },
        },
        mobile: {
          animationType: 'slide',
          presentationStyle: 'formSheet',
          ...baseProps.style,
        },
        default: {},
      }),
    };
  }

  /**
   * Fix touch and gesture handling
   */
  static getTouchableProps(baseProps = {}) {
    const hitSlop = PlatformUtils.getHitSlop();
    
    return {
      ...baseProps,
      hitSlop,
      ...PlatformUtils.getPlatformSpecificStyles({
        web: {
          style: {
            cursor: 'pointer',
            userSelect: 'none',
            ...baseProps.style,
          },
        },
        tv: {
          hasTVPreferredFocus: false,
          tvParallaxProperties: {
            enabled: true,
          },
          style: {
            borderRadius: 8,
            ...baseProps.style,
          },
        },
        mobile: {
          activeOpacity: 0.7,
          ...baseProps.style,
        },
        default: {},
      }),
    };
  }

  /**
   * Fix safe area and layout issues
   */
  static getSafeAreaProps() {
    const { width, height } = Dimensions.get('window');
    
    return PlatformUtils.getPlatformSpecificStyles({
      web: {
        style: {
          minHeight: '100vh',
          width: '100%',
        },
      },
      tv: {
        style: {
          paddingTop: 40,
          paddingBottom: 40,
          paddingHorizontal: 60,
        },
      },
      mobile: {
        style: {
          flex: 1,
        },
      },
      default: {
        style: {
          flex: 1,
        },
      },
    });
  }

  /**
   * Fix font and typography issues
   */
  static getTextProps(baseProps = {}) {
    const fontScale = PlatformUtils.getFontScale();
    
    return {
      ...baseProps,
      ...PlatformUtils.getPlatformSpecificStyles({
        web: {
          style: {
            fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
            userSelect: 'text',
            cursor: 'text',
            ...baseProps.style,
            fontSize: (baseProps.style?.fontSize || 16) * fontScale,
          },
        },
        tv: {
          style: {
            textAlign: 'center',
            ...baseProps.style,
            fontSize: (baseProps.style?.fontSize || 16) * fontScale,
          },
        },
        mobile: {
          style: {
            ...baseProps.style,
            fontSize: (baseProps.style?.fontSize || 16) * fontScale,
          },
        },
        default: {},
      }),
    };
  }

  /**
   * Fix animation and transition issues
   */
  static getAnimationProps(baseProps = {}) {
    return {
      ...baseProps,
      ...PlatformUtils.getPlatformSpecificStyles({
        web: {
          style: {
            transition: 'all 0.2s ease-in-out',
            ...baseProps.style,
          },
        },
        tv: {
          useNativeDriver: false,
          duration: 200,
          ...baseProps,
        },
        mobile: {
          useNativeDriver: true,
          duration: 300,
          ...baseProps,
        },
        default: {},
      }),
    };
  }

  /**
   * Fix accessibility issues across platforms
   */
  static getAccessibilityProps(role = 'none', label = '') {
    const base = PlatformUtils.getAccessibilityProps(role);
    
    return {
      ...base,
      accessibilityLabel: label,
      ...PlatformUtils.getPlatformSpecificStyles({
        web: {
          accessibilityRole: role,
          'aria-label': label,
        },
        tv: {
          accessible: true,
          focusable: true,
        },
        mobile: {
          accessible: true,
        },
        default: {},
      }),
    };
  }

  /**
   * Fix storage and persistence issues
   */
  static async getStorageValue(key, defaultValue = null) {
    try {
      if (PlatformUtils.isWeb) {
        const value = localStorage.getItem(PlatformUtils.getStorageKey(key));
        return value ? JSON.parse(value) : defaultValue;
      } else {
        // Use AsyncStorage for mobile/TV
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        const value = await AsyncStorage.getItem(PlatformUtils.getStorageKey(key));
        return value ? JSON.parse(value) : defaultValue;
      }
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, 'get storage value');
      return defaultValue;
    }
  }

  static async setStorageValue(key, value) {
    try {
      const stringValue = JSON.stringify(value);
      
      if (PlatformUtils.isWeb) {
        localStorage.setItem(PlatformUtils.getStorageKey(key), stringValue);
      } else {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        await AsyncStorage.setItem(PlatformUtils.getStorageKey(key), stringValue);
      }
    } catch (error) {
      const storageError = errorHandler.handleStorageError(error, 'set storage value');
    }
  }

  /**
   * Fix network and API request issues
   */
  static getNetworkConfig() {
    return {
      timeout: PlatformUtils.isTV ? 10000 : 5000,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': PlatformUtils.isWeb ? navigator.userAgent : `HealthCare-${Platform.OS}`,
        ...PlatformUtils.getPlatformSpecificStyles({
          web: {
            'X-Platform': 'web',
          },
          tv: {
            'X-Platform': 'tv',
            'X-TV-Type': PlatformUtils.isAndroidTV ? 'android-tv' : 'apple-tv',
          },
          mobile: {
            'X-Platform': Platform.OS,
            'X-Platform-Version': Platform.Version,
          },
          default: {},
        }),
      },
    };
  }

  /**
   * Apply all common fixes to a component
   */
  static applyCommonFixes(componentProps = {}) {
    return {
      ...componentProps,
      style: [
        this.getSafeAreaProps().style,
        componentProps.style,
      ],
      ...this.getAccessibilityProps(),
    };
  }

  /**
   * Initialize all cross-platform fixes
   */
  static initializeAll() {
    this.setupKeyboardHandling();
    
    if (PlatformUtils.isWeb) {
      // Web-specific initialization
      document.body.style.margin = '0';
      document.body.style.padding = '0';
      document.body.style.fontFamily = 'system-ui, -apple-system, sans-serif';
    }
  }
}

export default CrossPlatformFixes;