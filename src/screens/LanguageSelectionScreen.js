/**
 * Language Selection Screen
 * TASK-14.18 - Language/locale support
 *
 * Main screen for selecting and managing app language
 * Features:
 * - Display available languages
 * - Show translation progress
 * - Switch language with instant preview
 * - RTL support indication
 * - Save preference
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  I18nManager,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { withMetrics } from '../core/registry';

const API_BASE_URL = 'http://localhost:3001/api';

const LanguageSelectionScreen = ({ navigation, route }) => {
  const [loading, setLoading] = useState(true);
  const [locales, setLocales] = useState([]);
  const [selectedLocale, setSelectedLocale] = useState(null);
  const [currentLocale, setCurrentLocale] = useState(null);

  useEffect(() => {
    loadLocales();
    loadCurrentLocale();
  }, []);

  const loadLocales = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/i18n/locales/enabled`);
      const data = await response.json();

      if (data.success) {
        setLocales(data.data);
      }
    } catch (error) {
      console.error('Error loading locales:', error);
      Alert.alert('Error', 'Failed to load languages');
    } finally {
      setLoading(false);
    }
  };

  const loadCurrentLocale = async () => {
    try {
      // Load from storage
      const saved = await AsyncStorage.getItem('app_locale');
      if (saved) {
        setCurrentLocale(saved);
        setSelectedLocale(saved);
      } else {
        // Load default
        const response = await fetch(`${API_BASE_URL}/i18n/locales/default`);
        const data = await response.json();
        if (data.success) {
          setCurrentLocale(data.data.code);
          setSelectedLocale(data.data.code);
        }
      }
    } catch (error) {
      console.error('Error loading current locale:', error);
    }
  };

  const handleSelectLanguage = async (locale) => {
    try {
      setSelectedLocale(locale.code);

      // Save to API
      await fetch(`${API_BASE_URL}/i18n/user/locale`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: locale.code }),
      });

      // Save to local storage
      await AsyncStorage.setItem('app_locale', locale.code);

      // Check if RTL change requires app reload
      if (locale.direction !== (currentLocale === 'AR' ? 'rtl' : 'ltr')) {
        Alert.alert(
          'Language Changed',
          'The app needs to reload to apply text direction changes. Reload now?',
          [
            {
              text: 'Later',
              onPress: () => {
                setCurrentLocale(locale.code);
                if (route.params?.onLanguageChange) {
                  route.params.onLanguageChange(locale.code);
                }
                navigation.goBack();
              },
            },
            {
              text: 'Reload',
              onPress: async () => {
                // Update RTL setting
                I18nManager.forceRTL(locale.direction === 'rtl');
                // In production, reload the app
                setCurrentLocale(locale.code);
                if (route.params?.onLanguageChange) {
                  route.params.onLanguageChange(locale.code);
                }
                navigation.goBack();
              },
            },
          ]
        );
      } else {
        setCurrentLocale(locale.code);
        Alert.alert('Success', `Language changed to ${locale.nativeName}`, [
          {
            text: 'OK',
            onPress: () => {
              if (route.params?.onLanguageChange) {
                route.params.onLanguageChange(locale.code);
              }
              navigation.goBack();
            },
          },
        ]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to change language');
    }
  };

  const renderLocaleItem = ({ item: locale }) => {
    const isSelected = selectedLocale === locale.code;
    const isCurrent = currentLocale === locale.code;

    return (
      <TouchableOpacity
        style={[
          styles.localeCard,
          isSelected && styles.localeCardSelected,
        ]}
        onPress={() => handleSelectLanguage(locale)}
        activeOpacity={0.7}
      >
        <View style={styles.localeHeader}>
          <View style={styles.localeInfo}>
            {locale.flag && (
              <Text style={styles.localeFlag}>{locale.flag}</Text>
            )}
            <View style={styles.localeNames}>
              <Text style={styles.localeName}>{locale.nativeName}</Text>
              <Text style={styles.localeEnglishName}>{locale.englishName}</Text>
            </View>
          </View>

          {isCurrent && (
            <View style={styles.currentBadge}>
              <Text style={styles.currentBadgeText}>Current</Text>
            </View>
          )}

          {isSelected && !isCurrent && (
            <View style={styles.checkmark}>
              <Text style={styles.checkmarkIcon}>✓</Text>
            </View>
          )}
        </View>

        {locale.direction === 'rtl' && (
          <View style={styles.rtlBadge}>
            <Text style={styles.rtlBadgeText}>RTL (Right-to-Left)</Text>
          </View>
        )}

        {locale.inBeta && (
          <View style={styles.betaBadge}>
            <Text style={styles.betaBadgeText}>Beta</Text>
          </View>
        )}

        {/* Translation Progress */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${locale.translationProgress || 0}%`,
                  backgroundColor: getProgressColor(locale.translationProgress || 0),
                },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {locale.translationProgress?.toFixed(0) || 0}% translated
          </Text>
        </View>

        {/* Region Code */}
        {locale.fullCode && (
          <Text style={styles.localeCode}>{locale.fullCode}</Text>
        )}
      </TouchableOpacity>
    );
  };

  const getProgressColor = (progress) => {
    if (progress >= 90) return '#4CAF50';
    if (progress >= 70) return '#8BC34A';
    if (progress >= 50) return '#FF9800';
    return '#F44336';
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.title}>Select Language</Text>
      <Text style={styles.subtitle}>
        Choose your preferred language for the app
      </Text>
    </View>
  );

  const renderFooter = () => (
    <View style={styles.footer}>
      <Text style={styles.footerText}>
        Missing a language? Help us translate!
      </Text>
      <TouchableOpacity
        style={styles.footerButton}
        onPress={() => navigation.navigate('TranslationContribution')}
      >
        <Text style={styles.footerButtonText}>Become a Translator</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00C1CA" />
        <Text style={styles.loadingText}>Loading languages...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={locales}
        renderItem={renderLocaleItem}
        keyExtractor={(item) => item.code}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  header: {
    padding: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  listContainer: {
    paddingBottom: 20,
  },
  localeCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  localeCardSelected: {
    borderColor: '#00C1CA',
    backgroundColor: '#F0F9FA',
  },
  localeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  localeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  localeFlag: {
    fontSize: 32,
    marginRight: 12,
  },
  localeNames: {
    flex: 1,
  },
  localeName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  localeEnglishName: {
    fontSize: 14,
    color: '#666',
  },
  currentBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  currentBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  checkmark: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#00C1CA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkIcon: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  rtlBadge: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  rtlBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  betaBadge: {
    backgroundColor: '#9C27B0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  betaBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  progressContainer: {
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
  },
  localeCode: {
    fontSize: 11,
    color: '#999',
    fontFamily: 'monospace',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    textAlign: 'center',
  },
  footerButton: {
    backgroundColor: '#00C1CA',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  footerButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default withMetrics(LanguageSelectionScreen, 'LanguageSelectionScreen', {
  category: 'Screens',
  type: 'settings',
  description: 'Language selection screen with translation progress and RTL support',
  version: '1.0.0',
  props: ['navigation', 'route']
});
