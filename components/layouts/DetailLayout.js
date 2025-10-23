import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useLayout } from '../Layout';

/**
 * DetailHeader Component - Header with image, title, and actions
 */
export const DetailHeader = ({
  title,
  subtitle,
  description,
  image,
  icon,
  iconColor,
  badge,
  badgeColor,
  actions = [],
  onBack,
}) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  return (
    <View style={[styles.detailHeader, { backgroundColor: theme.colors.surface, ...shadows.sm }]}>
      {onBack && (
        <TouchableOpacity
          style={[styles.backButton, { position: 'absolute', top: spacing[4], left: spacing[4], zIndex: 10 }]}
          onPress={onBack}
        >
          <View
            style={{
              backgroundColor: theme.colors.surface,
              borderRadius: 20,
              padding: spacing[2],
              ...shadows.md,
            }}
          >
            <MaterialCommunityIcons name="chevron-left" size={24} color={theme.colors.text} />
          </View>
        </TouchableOpacity>
      )}

      {/* Header Image/Icon Section */}
      <View style={[styles.headerImageSection, { padding: spacing[6], alignItems: 'center' }]}>
        {image ? (
          <View style={{ marginBottom: spacing[4] }}>{image}</View>
        ) : icon ? (
          <View
            style={[
              styles.headerIcon,
              {
                backgroundColor: iconColor ? iconColor + '20' : theme.colors.primary + '20',
                width: 80,
                height: 80,
                borderRadius: 40,
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: spacing[4],
              },
            ]}
          >
            <MaterialCommunityIcons name={icon} size={40} color={iconColor || theme.colors.primary} />
          </View>
        ) : null}

        <View style={{ alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing[2] }}>
            <Text style={[styles.headerTitle, { fontFamily: fonts.bold, color: theme.colors.text, fontSize: 24 }]}>
              {title}
            </Text>
            {badge && (
              <View
                style={[
                  styles.headerBadge,
                  {
                    backgroundColor: badgeColor || theme.colors.success,
                    borderRadius: spacing[3],
                    paddingHorizontal: spacing[3],
                    paddingVertical: spacing[1],
                    marginLeft: spacing[2],
                  },
                ]}
              >
                <Text style={[styles.badgeText, { fontFamily: fonts.semiBold, color: '#FFFFFF', fontSize: 12 }]}>
                  {badge}
                </Text>
              </View>
            )}
          </View>

          {subtitle && (
            <Text
              style={[
                styles.headerSubtitle,
                {
                  fontFamily: fonts.medium,
                  color: theme.colors.textSecondary,
                  fontSize: 16,
                  marginBottom: spacing[2],
                },
              ]}
            >
              {subtitle}
            </Text>
          )}

          {description && (
            <Text
              style={[
                styles.headerDescription,
                {
                  fontFamily: fonts.regular,
                  color: theme.colors.textTertiary,
                  fontSize: 14,
                  textAlign: 'center',
                },
              ]}
            >
              {description}
            </Text>
          )}
        </View>
      </View>

      {/* Actions */}
      {actions.length > 0 && (
        <View
          style={[
            styles.headerActions,
            {
              flexDirection: 'row',
              justifyContent: 'center',
              gap: spacing[2],
              paddingHorizontal: spacing[4],
              paddingBottom: spacing[4],
            },
          ]}
        >
          {actions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.actionButton,
                {
                  flex: 1,
                  backgroundColor: action.primary ? theme.colors.primary : theme.colors.background,
                  borderRadius: spacing[2],
                  paddingVertical: spacing[3],
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: spacing[2],
                },
              ]}
              onPress={action.onPress}
            >
              <MaterialCommunityIcons
                name={action.icon}
                size={20}
                color={action.primary ? '#FFFFFF' : theme.colors.primary}
              />
              <Text
                style={[
                  styles.actionButtonText,
                  {
                    fontFamily: fonts.semiBold,
                    color: action.primary ? '#FFFFFF' : theme.colors.primary,
                    fontSize: 14,
                  },
                ]}
              >
                {action.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

/**
 * TabBar Component - Horizontal tabs for sections
 */
export const TabBar = ({ tabs = [], activeTab, onTabChange }) => {
  const { theme, fonts, spacing } = useTheme();
  const layout = useLayout();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={[styles.tabBar, { backgroundColor: theme.colors.surface }]}
      contentContainerStyle={{ paddingHorizontal: spacing[4], gap: spacing[2] }}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <TouchableOpacity
            key={tab.id}
            style={[
              styles.tab,
              {
                paddingHorizontal: spacing[4],
                paddingVertical: spacing[3],
                borderBottomWidth: 2,
                borderBottomColor: isActive ? theme.colors.primary : 'transparent',
              },
            ]}
            onPress={() => onTabChange(tab.id)}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
              {tab.icon && (
                <MaterialCommunityIcons
                  name={tab.icon}
                  size={18}
                  color={isActive ? theme.colors.primary : theme.colors.textSecondary}
                />
              )}
              <Text
                style={[
                  styles.tabText,
                  {
                    fontFamily: isActive ? fonts.semiBold : fonts.regular,
                    color: isActive ? theme.colors.primary : theme.colors.textSecondary,
                    fontSize: 14,
                  },
                ]}
              >
                {tab.label}
              </Text>
              {tab.badge && (
                <View
                  style={[
                    styles.tabBadge,
                    {
                      backgroundColor: theme.colors.error,
                      borderRadius: spacing[3],
                      paddingHorizontal: spacing[2],
                      paddingVertical: 2,
                      minWidth: 20,
                      alignItems: 'center',
                    },
                  ]}
                >
                  <Text style={[styles.badgeText, { fontFamily: fonts.semiBold, color: '#FFFFFF', fontSize: 10 }]}>
                    {tab.badge}
                  </Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

/**
 * InfoRow Component - Key-value pair display
 */
export const InfoRow = ({ label, value, icon, iconColor, onPress }) => {
  const { theme, fonts, spacing } = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.infoRow,
        {
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: spacing[3],
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.border,
        },
      ]}
      onPress={onPress}
      disabled={!onPress}
    >
      {icon && (
        <View style={{ marginRight: spacing[3] }}>
          <MaterialCommunityIcons name={icon} size={20} color={iconColor || theme.colors.textSecondary} />
        </View>
      )}

      <View style={{ flex: 1 }}>
        <Text style={[styles.infoLabel, { fontFamily: fonts.regular, color: theme.colors.textSecondary, fontSize: 13 }]}>
          {label}
        </Text>
        <Text style={[styles.infoValue, { fontFamily: fonts.medium, color: theme.colors.text, fontSize: 15, marginTop: 2 }]}>
          {value}
        </Text>
      </View>

      {onPress && (
        <MaterialCommunityIcons name="chevron-right" size={20} color={theme.colors.textTertiary} />
      )}
    </TouchableOpacity>
  );
};

/**
 * Section Component - Section with title and content
 */
export const Section = ({ title, subtitle, rightAction, children }) => {
  const { theme, fonts, spacing } = useTheme();

  return (
    <View style={[styles.section, { marginBottom: spacing[4] }]}>
      {(title || rightAction) && (
        <View
          style={[
            styles.sectionHeader,
            {
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: spacing[3],
            },
          ]}
        >
          <View>
            {title && (
              <Text style={[styles.sectionTitle, { fontFamily: fonts.semiBold, color: theme.colors.text, fontSize: 18 }]}>
                {title}
              </Text>
            )}
            {subtitle && (
              <Text
                style={[
                  styles.sectionSubtitle,
                  {
                    fontFamily: fonts.regular,
                    color: theme.colors.textSecondary,
                    fontSize: 13,
                    marginTop: spacing[1],
                  },
                ]}
              >
                {subtitle}
              </Text>
            )}
          </View>
          {rightAction}
        </View>
      )}

      <View style={styles.sectionContent}>{children}</View>
    </View>
  );
};

/**
 * Card Component - Content card for sections
 */
export const Card = ({ title, subtitle, children, actions = [] }) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: spacing[2],
          padding: spacing[4],
          marginBottom: spacing[3],
          ...shadows.sm,
        },
      ]}
    >
      {(title || subtitle) && (
        <View style={[styles.cardHeader, { marginBottom: spacing[3] }]}>
          {title && (
            <Text style={[styles.cardTitle, { fontFamily: fonts.semiBold, color: theme.colors.text, fontSize: 16 }]}>
              {title}
            </Text>
          )}
          {subtitle && (
            <Text
              style={[
                styles.cardSubtitle,
                {
                  fontFamily: fonts.regular,
                  color: theme.colors.textSecondary,
                  fontSize: 13,
                  marginTop: spacing[1],
                },
              ]}
            >
              {subtitle}
            </Text>
          )}
        </View>
      )}

      <View style={styles.cardContent}>{children}</View>

      {actions.length > 0 && (
        <View
          style={[
            styles.cardActions,
            {
              flexDirection: 'row',
              justifyContent: 'flex-end',
              gap: spacing[2],
              marginTop: spacing[3],
              paddingTop: spacing[3],
              borderTopWidth: 1,
              borderTopColor: theme.colors.border,
            },
          ]}
        >
          {actions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.cardAction,
                {
                  paddingHorizontal: spacing[4],
                  paddingVertical: spacing[2],
                  borderRadius: spacing[2],
                  backgroundColor: action.primary ? theme.colors.primary : 'transparent',
                },
              ]}
              onPress={action.onPress}
            >
              <Text
                style={[
                  styles.cardActionText,
                  {
                    fontFamily: fonts.semiBold,
                    color: action.primary ? '#FFFFFF' : theme.colors.primary,
                    fontSize: 14,
                  },
                ]}
              >
                {action.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

/**
 * DetailLayout Component - Main detail layout with header, tabs, and scrollable content
 */
const DetailLayout = ({
  header,
  tabs = [],
  defaultTab,
  children,
  floatingActions,
}) => {
  const { theme, spacing } = useTheme();
  const [activeTab, setActiveTab] = useState(defaultTab || (tabs.length > 0 ? tabs[0].id : null));

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, flex: 1 }]}>
      {/* Header */}
      {header && <DetailHeader {...header} />}

      {/* Tabs */}
      {tabs.length > 0 && <TabBar tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />}

      {/* Content */}
      <ScrollView
        style={styles.content}
        contentContainerStyle={{ padding: spacing[4] }}
        showsVerticalScrollIndicator={false}
      >
        {typeof children === 'function' ? children(activeTab) : children}
      </ScrollView>

      {/* Floating Actions */}
      {floatingActions}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // DetailHeader Styles
  detailHeader: {},
  backButton: {},
  headerImageSection: {},
  headerIcon: {},
  headerTitle: {},
  headerSubtitle: {},
  headerDescription: {},
  headerBadge: {},
  headerActions: {},
  actionButton: {},
  actionButtonText: {},

  // TabBar Styles
  tabBar: {},
  tab: {},
  tabText: {},
  tabBadge: {},

  // InfoRow Styles
  infoRow: {},
  infoLabel: {},
  infoValue: {},

  // Section Styles
  section: {},
  sectionHeader: {},
  sectionTitle: {},
  sectionSubtitle: {},
  sectionContent: {},

  // Card Styles
  card: {},
  cardHeader: {},
  cardTitle: {},
  cardSubtitle: {},
  cardContent: {},
  cardActions: {},
  cardAction: {},
  cardActionText: {},

  // Content
  content: {
    flex: 1,
  },

  // Badge
  badgeText: {},
});

export default DetailLayout;
