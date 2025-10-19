/**
 * Theme Demo App
 * Demonstrates the theme selection and management system
 */
import React from 'react';
import { View, StyleSheet, ScrollView, Alert, Dimensions, SafeAreaView } from 'react-native';
import { 
  Text, 
  Card, 
  Button, 
  Appbar,
  FAB,
  Portal,
  Modal,
  Provider as PaperProvider 
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ThemeProvider, useTheme, useThemedStyles } from '../../shared/contexts/ThemeContext';
import ThemeSelectionScreen from '../../screens/settings/ThemeSelectionScreen';

// Demo content component
const ThemeDemo = () => {
  const { theme, themeId, isDarkMode, isLoading } = useTheme();
  const [showThemeSelector, setShowThemeSelector] = useState(false);

  const styles = useThemedStyles((theme) => StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background.default,
    },
    content: {
      flex: 1,
      padding: 16,
    },
    header: {
      backgroundColor: theme.colors.primary.main,
    },
    card: {
      marginBottom: 16,
      backgroundColor: theme.colors.surface.main,
    },
    title: {
      fontSize: theme.typography.fontSize.xl,
      fontWeight: theme.typography.fontWeight.bold,
      color: theme.colors.text.primary,
      marginBottom: 8,
    },
    text: {
      fontSize: theme.typography.fontSize.md,
      color: theme.colors.text.secondary,
      lineHeight: theme.typography.lineHeight.normal * theme.typography.fontSize.md,
    },
    themeInfo: {
      fontSize: theme.typography.fontSize.sm,
      color: theme.colors.text.secondary,
      fontStyle: 'italic',
      marginTop: 8,
    },
    fab: {
      position: 'absolute',
      margin: 16,
      right: 0,
      bottom: 0,
      backgroundColor: theme.colors.secondary.main,
    },
    modal: {
      backgroundColor: theme.colors.background.default,
      margin: 20,
      borderRadius: theme.borderRadius.lg,
      maxHeight: '90%',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    chip: {
      marginLeft: 8,
      backgroundColor: theme.colors.primary.main,
    },
    chipText: {
      color: theme.colors.primary.contrastText,
      fontSize: theme.typography.fontSize.sm,
    },
  }));

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={styles.text}>Loading theme...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* App Bar */}
      <Appbar.Header style={styles.header}>
        <Appbar.Content title="Theme Demo" titleStyle={{ color: theme.colors.primary.contrastText }} />
        <Appbar.Action 
          icon="palette" 
          color={theme.colors.primary.contrastText}
          onPress={() => setShowThemeSelector(true)} 
        />
      </Appbar.Header>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Theme Info Card */}
        <Card style={styles.card}>
          <Card.Title 
            title="Current Theme" 
            subtitle={`Active: ${theme.name || themeId}`}
            left={(props) => (
              <MaterialCommunityIcons 
                name="palette-outline" 
                size={24} 
                color={theme.colors.primary.main} 
              />
            )}
          />
          <Card.Content>
            <View style={styles.row}>
              <Text style={styles.text}>Theme ID:</Text>
              <View style={styles.chip}>
                <Text style={styles.chipText}>{themeId}</Text>
              </View>
            </View>
            <View style={styles.row}>
              <Text style={styles.text}>Mode:</Text>
              <View style={styles.chip}>
                <Text style={styles.chipText}>{isDarkMode ? 'Dark' : 'Light'}</Text>
              </View>
            </View>
            <Text style={styles.themeInfo}>
              Theme system is working! Colors and typography adapt automatically.
            </Text>
          </Card.Content>
        </Card>

        {/* Sample Content Cards */}
        <Card style={styles.card}>
          <Card.Title title="Healthcare Dashboard" />
          <Card.Content>
            <Text style={styles.title}>Welcome to Healthcare Management</Text>
            <Text style={styles.text}>
              This demo showcases how the theme system works across different components. 
              The colors, typography, and spacing all adapt based on your selected theme.
            </Text>
            <Button 
              mode="contained" 
              style={{ marginTop: 12 }}
              buttonColor={theme.colors.primary.main}
              textColor={theme.colors.primary.contrastText}
            >
              Primary Action
            </Button>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Title title="Patient Information" />
          <Card.Content>
            <Text style={styles.text}>
              Patient data and medical records would be displayed here with 
              proper theming for readability and accessibility.
            </Text>
            <Button 
              mode="outlined" 
              style={{ marginTop: 12 }}
              buttonColor={theme.colors.secondary.main}
              textColor={theme.colors.secondary.main}
            >
              Secondary Action
            </Button>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Title title="Color Palette Preview" />
          <Card.Content>
            <Text style={styles.text}>Current theme colors:</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 12, gap: 8 }}>
              <View style={[colorSwatchStyle, { backgroundColor: theme.colors.primary.main }]} />
              <View style={[colorSwatchStyle, { backgroundColor: theme.colors.secondary.main }]} />
              <View style={[colorSwatchStyle, { backgroundColor: theme.colors.surface.main }]} />
              <View style={[colorSwatchStyle, { backgroundColor: theme.colors.background.default }]} />
            </View>
          </Card.Content>
        </Card>

      </ScrollView>

      {/* FAB for Theme Selection */}
      <FAB
        style={styles.fab}
        icon="palette"
        onPress={() => setShowThemeSelector(true)}
        label="Themes"
      />

      {/* Theme Selection Modal */}
      <Portal>
        <Modal
          visible={showThemeSelector}
          onDismiss={() => setShowThemeSelector(false)}
          contentContainerStyle={styles.modal}
        >
          <ThemeSelectionScreen
            user={{ id: 'demo_user', email: 'demo@healthcare.demo' }}
            onClose={() => setShowThemeSelector(false)}
            onThemeChange={(newTheme) => {
              console.log('Theme changed to:', newTheme.id);
            }}
          />
        </Modal>
      </Portal>
    </View>
  );
};

// Main App Component
const ThemeDemoApp = () => {
  return (
    <ThemeProvider initialUserId="demo_user">
      <PaperProvider>
        <SafeAreaView style={{ flex: 1 }}>
          <ThemeDemo />
        </SafeAreaView>
      </PaperProvider>
    </ThemeProvider>
  );
};

// Color swatch style
const colorSwatchStyle = {
  width: 32,
  height: 32,
  borderRadius: 16,
  borderWidth: 1,
  borderColor: '#E0E0E0',
};

export default ThemeDemoApp;