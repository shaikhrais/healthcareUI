import React, { useState, useEffect } from 'react';
import { View, ScrollView } from 'react-native';
import { 
  ResponsiveContainer, 
  ResponsiveGrid, 
  ResponsiveText, 
  ResponsiveButton,
  ResponsiveLayout 
} from '../shared/components/ResponsiveComponents';
import { 
  TVNavigationWrapper, 
  TVFocusable, 
  TVModal 
} from '../shared/components/TVNavigationComponents';
import PlatformUtils from '../shared/utils/PlatformUtils';
import CrossPlatformFixes from '../shared/utils/CrossPlatformFixes';

/**
 * Example component demonstrating cross-platform functionality
 */
export const CrossPlatformExample = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [orientation, setOrientation] = useState(PlatformUtils.orientation);

  useEffect(() => {
    // Listen for orientation changes
    const unsubscribe = PlatformUtils.addOrientationListener(() => {
      setOrientation(PlatformUtils.orientation);
    });

    return unsubscribe;
  }, []);

  const handleButtonPress = () => {
    PlatformUtils.handlePlatformSpecificAction(
      () => setModalVisible(true),
      {
        web: () => {
          console.log('Web-specific action');
          setModalVisible(true);
        },
        tv: () => {
          console.log('TV-specific action');
          setModalVisible(true);
        },
        mobile: () => {
          console.log('Mobile-specific action');
          setModalVisible(true);
        },
      }
    );
  };

  const platformInfo = {
    platform: PlatformUtils.isWeb ? 'Web' : PlatformUtils.isTV ? 'TV' : 'Mobile',
    screenSize: PlatformUtils.screenSize,
    orientation: orientation,
    isTablet: PlatformUtils.isTablet,
    supportsCamera: PlatformUtils.supportsCamera,
    supportsLocation: PlatformUtils.supportsLocation,
  };

  const scrollProps = CrossPlatformFixes.getScrollViewProps();
  const safeAreaProps = CrossPlatformFixes.getSafeAreaProps();

  return (
    <TVNavigationWrapper style={safeAreaProps.style}>
      <ResponsiveContainer>
        <ScrollView {...scrollProps}>
          <ResponsiveLayout>
            <ResponsiveText variant="headline" style={{ marginBottom: 20 }}>
              Cross-Platform Healthcare App
            </ResponsiveText>

            <ResponsiveText variant="subtitle" style={{ marginBottom: 16 }}>
              Platform Information
            </ResponsiveText>

            <ResponsiveGrid columns={{ mobile: 1, tablet: 2, desktop: 3, tv: 2 }}>
              {Object.entries(platformInfo).map(([key, value]) => (
                <View key={key} style={{
                  padding: 16,
                  backgroundColor: '#f8f9fa',
                  borderRadius: 8,
                  marginBottom: 8,
                }}>
                  <ResponsiveText variant="body" style={{ fontWeight: '600' }}>
                    {key}: {String(value)}
                  </ResponsiveText>
                </View>
              ))}
            </ResponsiveGrid>

            <ResponsiveText variant="subtitle" style={{ marginTop: 20, marginBottom: 16 }}>
              Platform Features
            </ResponsiveText>

            <ResponsiveGrid columns={{ mobile: 1, tablet: 2, desktop: 2, tv: 1 }}>
              <FeatureCard
                title="Navigation"
                description={PlatformUtils.isTV ? "Remote control supported" : "Touch/mouse navigation"}
                icon={PlatformUtils.isTV ? "📺" : "📱"}
              />
              
              <FeatureCard
                title="Input Method"
                description={PlatformUtils.supportsKeyboardNavigation ? "Keyboard navigation" : "Touch gestures"}
                icon={PlatformUtils.supportsKeyboardNavigation ? "⌨️" : "👆"}
              />
              
              <FeatureCard
                title="Camera"
                description={PlatformUtils.supportsCamera ? "Camera available" : "Camera not available"}
                icon={PlatformUtils.supportsCamera ? "📷" : "🚫"}
              />
              
              <FeatureCard
                title="Location"
                description={PlatformUtils.supportsLocation ? "Location services" : "No location services"}
                icon={PlatformUtils.supportsLocation ? "📍" : "🚫"}
              />
            </ResponsiveGrid>

            <View style={{ marginTop: 30, alignItems: 'center' }}>
              <ResponsiveButton
                onPress={handleButtonPress}
                variant="primary"
                style={{ marginBottom: 16 }}
              >
                <ResponsiveText style={{ color: 'white', fontWeight: '600' }}>
                  Open Modal
                </ResponsiveText>
              </ResponsiveButton>

              <ResponsiveText variant="caption" style={{ textAlign: 'center', opacity: 0.7 }}>
                This button adapts to platform-specific interaction patterns
              </ResponsiveText>
            </View>
          </ResponsiveLayout>
        </ScrollView>

        <TVModal
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}
        >
          <ResponsiveText variant="title" style={{ marginBottom: 20, textAlign: 'center' }}>
            Platform-Specific Modal
          </ResponsiveText>
          
          <ResponsiveText variant="body" style={{ marginBottom: 20, textAlign: 'center' }}>
            This modal is optimized for {platformInfo.platform} platform with appropriate
            sizing, typography, and navigation patterns.
          </ResponsiveText>

          <ResponsiveButton
            onPress={() => setModalVisible(false)}
            variant="secondary"
            style={{ alignSelf: 'center' }}
          >
            <ResponsiveText style={{ fontWeight: '600' }}>
              Close
            </ResponsiveText>
          </ResponsiveButton>
        </TVModal>
      </ResponsiveContainer>
    </TVNavigationWrapper>
  );
};

const FeatureCard = ({ title, description, icon }) => {
  const touchableProps = CrossPlatformFixes.getTouchableProps();
  
  return (
    <TVFocusable style={{
      padding: 20,
      backgroundColor: '#ffffff',
      borderRadius: 12,
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      marginBottom: 12,
    }}>
      <View style={{ alignItems: 'center' }}>
        <ResponsiveText variant="title" style={{ fontSize: 32, marginBottom: 8 }}>
          {icon}
        </ResponsiveText>
        <ResponsiveText variant="subtitle" style={{ marginBottom: 8, textAlign: 'center' }}>
          {title}
        </ResponsiveText>
        <ResponsiveText variant="body" style={{ textAlign: 'center', opacity: 0.8 }}>
          {description}
        </ResponsiveText>
      </View>
    </TVFocusable>
  );
};

export default CrossPlatformExample;