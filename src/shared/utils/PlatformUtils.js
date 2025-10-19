import { Platform, Dimensions } from 'react-native';
import * as Device from 'expo-device';
import { errorHandler } from '../utilities/errorHandler';

/**
 * Platform detection and utilities for cross-platform functionality
 */
export class PlatformUtils {
  static get isWeb() {
    return Platform.OS === 'web';
  }

  static get isIOS() {
    return Platform.OS === 'ios';
  }

  static get isAndroid() {
    return Platform.OS === 'android';
  }

  static get isTV() {
    return Platform.isTV || Platform.OS === 'tvos';
  }

  static get isAndroidTV() {
    return Platform.OS === 'android' && Platform.isTV;
  }

  static get isAppleTV() {
    return Platform.OS === 'tvos';
  }

  static get isMobile() {
    return Platform.OS === 'ios' || Platform.OS === 'android';
  }

  static get isTablet() {
    if (this.isWeb) {
      // Web tablet detection
      const userAgent = navigator.userAgent.toLowerCase();
      return /ipad|tablet|android(?!.*mobile)/.test(userAgent);
    }
    return Device.deviceType === Device.DeviceType.TABLET;
  }

  static get isDesktop() {
    if (this.isWeb) {
      const { width } = Dimensions.get('window');
      return width >= 1024;
    }
    return false;
  }

  static get screenSize() {
    const { width, height } = Dimensions.get('window');
    
    if (this.isTV) {
      return 'tv';
    } else if (width >= 1200) {
      return 'desktop';
    } else if (width >= 768) {
      return 'tablet';
    } else {
      return 'mobile';
    }
  }

  static get orientation() {
    const { width, height } = Dimensions.get('window');
    return width > height ? 'landscape' : 'portrait';
  }

  static get supportsCamera() {
    return this.isMobile && !this.isWeb;
  }

  static get supportsLocation() {
    return this.isMobile || this.isWeb;
  }

  static get supportsNotifications() {
    return this.isMobile || this.isWeb;
  }

  static get supportsTouchGestures() {
    return this.isMobile || this.isTablet;
  }

  static get supportsKeyboardNavigation() {
    return this.isWeb || this.isTV;
  }

  static get supportsRemoteControl() {
    return this.isTV;
  }

  static getPlatformSpecificStyles(styles) {
    if (this.isWeb) {
      return styles.web || styles.default || {};
    } else if (this.isTV) {
      return styles.tv || styles.default || {};
    } else if (this.isIOS) {
      return styles.ios || styles.mobile || styles.default || {};
    } else if (this.isAndroid) {
      return styles.android || styles.mobile || styles.default || {};
    }
    return styles.default || {};
  }

  static getNavigationOptions() {
    if (this.isTV) {
      return {
        headerShown: true,
        gestureEnabled: false,
        animationEnabled: false,
      };
    } else if (this.isWeb) {
      return {
        headerShown: true,
        gestureEnabled: false,
        animationEnabled: true,
      };
    } else {
      return {
        headerShown: true,
        gestureEnabled: true,
        animationEnabled: true,
      };
    }
  }

  static getFocusableProps() {
    if (this.isTV) {
      return {
        hasTVPreferredFocus: false,
        tvParallaxProperties: {
          enabled: true,
          shiftDistanceX: 2.0,
          shiftDistanceY: 2.0,
          tiltAngle: 0.05,
          magnification: 1.1,
        },
      };
    }
    return {};
  }

  static getAccessibilityProps(role = 'button') {
    const baseProps = {
      accessible: true,
      accessibilityRole: role,
    };

    if (this.isTV) {
      return {
        ...baseProps,
        focusable: true,
        accessible: true,
      };
    }

    return baseProps;
  }

  static handlePlatformSpecificAction(action, platformActions = {}) {
    try {
      if (this.isWeb && platformActions.web) {
        return platformActions.web();
      } else if (this.isTV && platformActions.tv) {
        return platformActions.tv();
      } else if (this.isIOS && platformActions.ios) {
        return platformActions.ios();
      } else if (this.isAndroid && platformActions.android) {
        return platformActions.android();
      } else if (platformActions.default) {
        return platformActions.default();
      }
      return action();
    } catch (error) {
      errorHandler.logError(error, { operation: 'handlePlatformSpecificAction', platform: Platform.OS });
      // Fallback to default action or original action
      try {
        return platformActions.default ? platformActions.default() : action();
      } catch (fallbackError) {
        errorHandler.logError(fallbackError, { operation: 'handlePlatformSpecificAction-fallback', platform: Platform.OS });
        throw fallbackError; // If even fallback fails, throw the original error
      }
    }
  }

  static getStorageKey(key) {
    return `${Platform.OS}_${key}`;
  }

  static addOrientationListener(callback) {
    try {
      if (this.isWeb) {
        window.addEventListener('orientationchange', callback);
        window.addEventListener('resize', callback);
        return () => {
          try {
            window.removeEventListener('orientationchange', callback);
            window.removeEventListener('resize', callback);
          } catch (error) {
            errorHandler.logError(error, { operation: 'removeOrientationListener', platform: 'web' });
          }
        };
      } else {
        const subscription = Dimensions.addEventListener('change', callback);
        return () => {
          try {
            subscription?.remove();
          } catch (error) {
            errorHandler.logError(error, { operation: 'removeOrientationListener', platform: Platform.OS });
          }
        };
      }
    } catch (error) {
      errorHandler.logError(error, { operation: 'addOrientationListener', platform: Platform.OS });
      // Return a no-op cleanup function
      return () => {};
    }
  }

  static getMaxTextLength() {
    if (this.isTV) {
      return 50; // Shorter text for TV readability
    } else if (this.isMobile) {
      return 100;
    }
    return 200; // Desktop/web can handle longer text
  }

  static getFontScale() {
    if (this.isTV) {
      return 1.2; // Larger fonts for TV
    } else if (this.isTablet) {
      return 1.1;
    }
    return 1.0;
  }

  static getHitSlop() {
    if (this.isTV) {
      return { top: 20, bottom: 20, left: 20, right: 20 };
    } else if (this.isMobile) {
      return { top: 10, bottom: 10, left: 10, right: 10 };
    }
    return { top: 5, bottom: 5, left: 5, right: 5 };
  }
}

export default PlatformUtils;