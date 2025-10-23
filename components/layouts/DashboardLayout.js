import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useLayout } from '../Layout';

/**
 * StatCard Component - Displays a single stat with icon, value, and trend
 */
export const StatCard = ({
  title,
  value,
  icon,
  iconColor,
  trend,
  trendDirection = 'up', // 'up' or 'down'
  subtitle,
  onPress,
}) => {
  const { theme, fonts, spacing, shadows } = useTheme();
  const layout = useLayout();

  const trendColor = trendDirection === 'up' ? theme.colors.success : theme.colors.error;
  const trendIcon = trendDirection === 'up' ? 'trending-up' : 'trending-down';

  return (
    <TouchableOpacity
      style={[
        styles.statCard,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: spacing[2],
          padding: spacing[4],
          ...shadows.sm,
          flex: layout.isPhone ? 1 : 0,
          minWidth: layout.isPhone ? 0 : 200,
        },
      ]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={[styles.statCardHeader, { marginBottom: spacing[2] }]}>
        <View style={[styles.iconContainer, { backgroundColor: iconColor + '20' }]}>
          <MaterialCommunityIcons name={icon} size={24} color={iconColor} />
        </View>
        {trend && (
          <View style={[styles.trendContainer, { backgroundColor: trendColor + '20' }]}>
            <MaterialCommunityIcons name={trendIcon} size={16} color={trendColor} />
            <Text style={[styles.trendText, { color: trendColor, fontFamily: fonts.semiBold }]}>
              {trend}
            </Text>
          </View>
        )}
      </View>

      <Text style={[styles.statValue, { fontFamily: fonts.bold, color: theme.colors.text }]}>
        {value}
      </Text>

      <Text style={[styles.statTitle, { fontFamily: fonts.medium, color: theme.colors.textSecondary }]}>
        {title}
      </Text>

      {subtitle && (
        <Text style={[styles.statSubtitle, { fontFamily: fonts.regular, color: theme.colors.textTertiary, marginTop: spacing[1] }]}>
          {subtitle}
        </Text>
      )}
    </TouchableOpacity>
  );
};

/**
 * ChartCard Component - Container for charts with header
 */
export const ChartCard = ({
  title,
  subtitle,
  children,
  headerRight,
  height = 300,
}) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  return (
    <View
      style={[
        styles.chartCard,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: spacing[2],
          padding: spacing[4],
          ...shadows.sm,
          height,
        },
      ]}
    >
      <View style={[styles.chartCardHeader, { marginBottom: spacing[3] }]}>
        <View>
          <Text style={[styles.chartTitle, { fontFamily: fonts.semiBold, color: theme.colors.text }]}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[styles.chartSubtitle, { fontFamily: fonts.regular, color: theme.colors.textSecondary, marginTop: spacing[1] }]}>
              {subtitle}
            </Text>
          )}
        </View>
        {headerRight}
      </View>

      <View style={styles.chartContent}>
        {children}
      </View>
    </View>
  );
};

/**
 * QuickActionCard Component - Quick action buttons
 */
export const QuickActionCard = ({
  icon,
  title,
  subtitle,
  color,
  onPress,
}) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.quickActionCard,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: spacing[2],
          padding: spacing[4],
          ...shadows.sm,
        },
      ]}
      onPress={onPress}
    >
      <View style={[styles.quickActionIcon, { backgroundColor: color + '20' }]}>
        <MaterialCommunityIcons name={icon} size={28} color={color} />
      </View>

      <Text style={[styles.quickActionTitle, { fontFamily: fonts.semiBold, color: theme.colors.text, marginTop: spacing[2] }]}>
        {title}
      </Text>

      {subtitle && (
        <Text style={[styles.quickActionSubtitle, { fontFamily: fonts.regular, color: theme.colors.textSecondary, marginTop: spacing[1] }]}>
          {subtitle}
        </Text>
      )}
    </TouchableOpacity>
  );
};

/**
 * DashboardLayout Component - Main dashboard layout with stats, charts, and quick actions
 */
const DashboardLayout = ({
  stats = [],
  charts = [],
  quickActions = [],
  recentActivity,
  headerRight,
}) => {
  const { theme, spacing } = useTheme();
  const layout = useLayout();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={{ padding: spacing[4] }}
      showsVerticalScrollIndicator={false}
    >
      {/* Stats Section */}
      {stats.length > 0 && (
        <View style={[styles.section, { marginBottom: spacing[4] }]}>
          <View style={[
            styles.statsGrid,
            {
              gap: spacing[3],
              flexDirection: layout.isPhone ? 'column' : 'row',
              flexWrap: layout.isPhone ? 'nowrap' : 'wrap',
            },
          ]}>
            {stats.map((stat, index) => (
              <StatCard key={index} {...stat} />
            ))}
          </View>
        </View>
      )}

      {/* Quick Actions Section */}
      {quickActions.length > 0 && (
        <View style={[styles.section, { marginBottom: spacing[4] }]}>
          <View style={[
            styles.quickActionsGrid,
            {
              gap: spacing[3],
              flexDirection: 'row',
              flexWrap: 'wrap',
            },
          ]}>
            {quickActions.map((action, index) => (
              <View
                key={index}
                style={{
                  width: layout.isPhone
                    ? `${(100 / 2) - 1.5}%`
                    : layout.isTablet
                    ? `${(100 / 3) - 2}%`
                    : `${(100 / 4) - 2.25}%`,
                }}
              >
                <QuickActionCard {...action} />
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Charts Section */}
      {charts.length > 0 && (
        <View style={[styles.section, { marginBottom: spacing[4] }]}>
          <View style={{ gap: spacing[3] }}>
            {charts.map((chart, index) => (
              <ChartCard key={index} {...chart}>
                {chart.content}
              </ChartCard>
            ))}
          </View>
        </View>
      )}

      {/* Recent Activity Section */}
      {recentActivity && (
        <View style={[styles.section, { marginBottom: spacing[4] }]}>
          {recentActivity}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    width: '100%',
  },

  // StatCard Styles
  statCard: {
    minHeight: 140,
  },
  statCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  trendText: {
    fontSize: 12,
  },
  statValue: {
    fontSize: 32,
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 14,
  },
  statSubtitle: {
    fontSize: 12,
  },

  // ChartCard Styles
  chartCard: {
    width: '100%',
  },
  chartCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  chartTitle: {
    fontSize: 18,
  },
  chartSubtitle: {
    fontSize: 14,
  },
  chartContent: {
    flex: 1,
  },

  // QuickActionCard Styles
  quickActionCard: {
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionTitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  quickActionSubtitle: {
    fontSize: 12,
    textAlign: 'center',
  },

  // Grid Styles
  statsGrid: {
    width: '100%',
  },
  quickActionsGrid: {
    width: '100%',
  },
});

export default DashboardLayout;
