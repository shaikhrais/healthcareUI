/**
 * Layout Component
 * Responsive layout system for phone, tablet, web, landscape, portrait
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  SafeAreaView,
  Dimensions,
  Platform,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';

// ==========================================
// BREAKPOINTS
// ==========================================
const BREAKPOINTS = {
  phone: 0,
  phoneLandscape: 568,
  tablet: 768,
  tabletLandscape: 1024,
  desktop: 1280,
  wide: 1536,
};

// ==========================================
// DEVICE TYPE DETECTION
// ==========================================
const getDeviceType = (width, height) => {
  const isLandscape = width > height;

  if (width < BREAKPOINTS.tablet) {
    return {
      type: 'phone',
      orientation: isLandscape ? 'landscape' : 'portrait',
      size: 'phone',
    };
  } else if (width < BREAKPOINTS.desktop) {
    return {
      type: 'tablet',
      orientation: isLandscape ? 'landscape' : 'portrait',
      size: 'tablet',
    };
  } else {
    return {
      type: 'desktop',
      orientation: isLandscape ? 'landscape' : 'portrait',
      size: 'desktop',
    };
  }
};

// ==========================================
// LAYOUT HOOK
// ==========================================
export const useLayout = () => {
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });

    return () => subscription?.remove();
  }, []);

  const { width, height } = dimensions;
  const device = getDeviceType(width, height);

  return {
    width,
    height,
    ...device,
    isPhone: device.type === 'phone',
    isTablet: device.type === 'tablet',
    isDesktop: device.type === 'desktop',
    isPortrait: device.orientation === 'portrait',
    isLandscape: device.orientation === 'landscape',
    isWeb: Platform.OS === 'web',
    isIOS: Platform.OS === 'ios',
    isAndroid: Platform.OS === 'android',
  };
};

// ==========================================
// MAIN LAYOUT COMPONENT
// ==========================================
const Layout = ({
  children,
  scrollable = true,
  safeArea = true,
  header = null,
  footer = null,
  sidebar = null,
  backgroundColor,
  padding = true,
  fullWidth = false,
}) => {
  const { theme, spacing, isRTL } = useTheme();
  const layout = useLayout();

  // Determine container max width based on device
  const getMaxWidth = () => {
    if (fullWidth) return '100%';
    if (layout.isPhone) return '100%';
    if (layout.isTablet) return 960;
    return 1280;
  };

  // Determine padding based on device
  const getPadding = () => {
    if (!padding) return 0;
    if (layout.isPhone) return spacing[4];
    if (layout.isTablet) return spacing[6];
    return spacing[8];
  };

  // Container styles
  const containerStyles = [
    styles.container,
    {
      backgroundColor: backgroundColor || theme.colors.background,
      flexDirection: isRTL ? 'row-reverse' : 'row',
    },
  ];

  // Content styles
  const contentStyles = [
    styles.content,
    {
      maxWidth: getMaxWidth(),
      paddingHorizontal: getPadding(),
      paddingVertical: getPadding(),
    },
  ];

  // Layout variants based on device type
  const renderContent = () => {
    if (layout.isDesktop && sidebar) {
      // Desktop with sidebar layout
      return (
        <View style={[styles.desktopLayout, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <View style={styles.sidebar}>{sidebar}</View>
          <View style={styles.mainContent}>
            {header}
            <View style={contentStyles}>{children}</View>
            {footer}
          </View>
        </View>
      );
    } else if (layout.isTablet && layout.isLandscape && sidebar) {
      // Tablet landscape with sidebar
      return (
        <View style={[styles.tabletLayout, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <View style={styles.sidebarTablet}>{sidebar}</View>
          <View style={styles.mainContent}>
            {header}
            <View style={contentStyles}>{children}</View>
            {footer}
          </View>
        </View>
      );
    } else {
      // Phone or tablet portrait - stacked layout
      return (
        <View style={styles.stackedLayout}>
          {header}
          <View style={contentStyles}>{children}</View>
          {footer}
        </View>
      );
    }
  };

  // Wrap in ScrollView if needed
  const content = scrollable ? (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
      {renderContent()}
    </ScrollView>
  ) : (
    renderContent()
  );

  // Wrap in SafeAreaView if needed
  const Container = safeArea ? SafeAreaView : View;

  return <Container style={containerStyles}>{content}</Container>;
};

// ==========================================
// RESPONSIVE COMPONENTS
// ==========================================

// Show only on phone
export const PhoneOnly = ({ children }) => {
  const layout = useLayout();
  return layout.isPhone ? <>{children}</> : null;
};

// Show only on tablet
export const TabletOnly = ({ children }) => {
  const layout = useLayout();
  return layout.isTablet ? <>{children}</> : null;
};

// Show only on desktop
export const DesktopOnly = ({ children }) => {
  const layout = useLayout();
  return layout.isDesktop ? <>{children}</> : null;
};

// Show only on portrait
export const PortraitOnly = ({ children }) => {
  const layout = useLayout();
  return layout.isPortrait ? <>{children}</> : null;
};

// Show only on landscape
export const LandscapeOnly = ({ children }) => {
  const layout = useLayout();
  return layout.isLandscape ? <>{children}</> : null;
};

// Responsive component - render different content based on device
export const Responsive = ({ phone, tablet, desktop }) => {
  const layout = useLayout();

  if (layout.isDesktop && desktop) return <>{desktop}</>;
  if (layout.isTablet && tablet) return <>{tablet}</>;
  if (layout.isPhone && phone) return <>{phone}</>;

  return null;
};

// ==========================================
// GRID SYSTEM
// ==========================================
export const Row = ({ children, gap = 16, wrap = true, justify = 'flex-start', align = 'stretch' }) => {
  const { isRTL } = useTheme();

  return (
    <View
      style={[
        styles.row,
        {
          gap,
          flexWrap: wrap ? 'wrap' : 'nowrap',
          justifyContent: justify,
          alignItems: align,
          flexDirection: isRTL ? 'row-reverse' : 'row',
        },
      ]}
    >
      {children}
    </View>
  );
};

export const Column = ({ children, gap = 16, flex = 1 }) => {
  return (
    <View style={[styles.column, { gap, flex }]}>
      {children}
    </View>
  );
};

// Grid item with responsive width
export const GridItem = ({ children, phone = 12, tablet = 6, desktop = 4 }) => {
  const layout = useLayout();

  let columns = 12;
  if (layout.isDesktop) columns = desktop;
  else if (layout.isTablet) columns = tablet;
  else columns = phone;

  const width = `${(columns / 12) * 100}%`;

  return <View style={{ width }}>{children}</View>;
};

// ==========================================
// CONTAINER COMPONENT
// ==========================================
export const Container = ({ children, maxWidth, padding = true, center = true }) => {
  const { spacing } = useTheme();
  const layout = useLayout();

  const getMaxWidth = () => {
    if (maxWidth) return maxWidth;
    if (layout.isPhone) return '100%';
    if (layout.isTablet) return 960;
    return 1280;
  };

  return (
    <View
      style={[
        styles.containerBox,
        {
          maxWidth: getMaxWidth(),
          paddingHorizontal: padding ? spacing[4] : 0,
          alignSelf: center ? 'center' : 'flex-start',
          width: '100%',
        },
      ]}
    >
      {children}
    </View>
  );
};

// ==========================================
// STYLES
// ==========================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
  },
  // Desktop layout
  desktopLayout: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 280,
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
  },
  sidebarTablet: {
    width: 240,
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
  },
  mainContent: {
    flex: 1,
  },
  // Tablet layout
  tabletLayout: {
    flex: 1,
    flexDirection: 'row',
  },
  // Stacked layout (phone, tablet portrait)
  stackedLayout: {
    flex: 1,
  },
  // Grid system
  row: {
    flexDirection: 'row',
  },
  column: {
    flexDirection: 'column',
  },
  containerBox: {
    width: '100%',
  },
});

export default Layout;
