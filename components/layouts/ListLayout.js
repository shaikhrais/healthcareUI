import React, { useState } from 'react';
import { View, Text, ScrollView, FlatList, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useLayout } from '../Layout';

/**
 * SearchBar Component - Search input with filter button
 */
export const SearchBar = ({
  placeholder = 'Search...',
  value,
  onChangeText,
  onFilterPress,
  showFilter = true,
}) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  return (
    <View style={[styles.searchBar, { marginBottom: spacing[3] }]}>
      <View
        style={[
          styles.searchInput,
          {
            backgroundColor: theme.colors.surface,
            borderRadius: spacing[2],
            paddingHorizontal: spacing[3],
            ...shadows.sm,
            flex: 1,
          },
        ]}
      >
        <MaterialCommunityIcons name="magnify" size={20} color={theme.colors.textSecondary} />
        <TextInput
          style={[
            styles.input,
            {
              fontFamily: fonts.regular,
              color: theme.colors.text,
              marginLeft: spacing[2],
              flex: 1,
            },
          ]}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textTertiary}
          value={value}
          onChangeText={onChangeText}
        />
      </View>

      {showFilter && (
        <TouchableOpacity
          style={[
            styles.filterButton,
            {
              backgroundColor: theme.colors.surface,
              borderRadius: spacing[2],
              padding: spacing[3],
              marginLeft: spacing[2],
              ...shadows.sm,
            },
          ]}
          onPress={onFilterPress}
        >
          <MaterialCommunityIcons name="filter-variant" size={20} color={theme.colors.primary} />
        </TouchableOpacity>
      )}
    </View>
  );
};

/**
 * FilterChip Component - Chip for active filters
 */
export const FilterChip = ({ label, onRemove }) => {
  const { theme, fonts, spacing } = useTheme();

  return (
    <View
      style={[
        styles.filterChip,
        {
          backgroundColor: theme.colors.primary + '20',
          borderRadius: spacing[4],
          paddingHorizontal: spacing[3],
          paddingVertical: spacing[1],
          flexDirection: 'row',
          alignItems: 'center',
          marginRight: spacing[2],
          marginBottom: spacing[2],
        },
      ]}
    >
      <Text style={[styles.filterChipText, { fontFamily: fonts.medium, color: theme.colors.primary }]}>
        {label}
      </Text>
      <TouchableOpacity onPress={onRemove} style={{ marginLeft: spacing[1] }}>
        <MaterialCommunityIcons name="close-circle" size={16} color={theme.colors.primary} />
      </TouchableOpacity>
    </View>
  );
};

/**
 * ViewToggle Component - Toggle between list and grid views
 */
export const ViewToggle = ({ view = 'list', onViewChange }) => {
  const { theme, spacing, shadows } = useTheme();

  return (
    <View
      style={[
        styles.viewToggle,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: spacing[2],
          padding: 4,
          flexDirection: 'row',
          ...shadows.sm,
        },
      ]}
    >
      <TouchableOpacity
        style={[
          styles.viewToggleButton,
          {
            backgroundColor: view === 'list' ? theme.colors.primary : 'transparent',
            borderRadius: spacing[1],
            padding: spacing[2],
          },
        ]}
        onPress={() => onViewChange('list')}
      >
        <MaterialCommunityIcons
          name="format-list-bulleted"
          size={20}
          color={view === 'list' ? '#FFFFFF' : theme.colors.textSecondary}
        />
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.viewToggleButton,
          {
            backgroundColor: view === 'grid' ? theme.colors.primary : 'transparent',
            borderRadius: spacing[1],
            padding: spacing[2],
          },
        ]}
        onPress={() => onViewChange('grid')}
      >
        <MaterialCommunityIcons
          name="view-grid"
          size={20}
          color={view === 'grid' ? '#FFFFFF' : theme.colors.textSecondary}
        />
      </TouchableOpacity>
    </View>
  );
};

/**
 * SortButton Component - Button to show sort options
 */
export const SortButton = ({ label = 'Sort', onPress }) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.sortButton,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: spacing[2],
          paddingHorizontal: spacing[3],
          paddingVertical: spacing[2],
          flexDirection: 'row',
          alignItems: 'center',
          ...shadows.sm,
        },
      ]}
      onPress={onPress}
    >
      <MaterialCommunityIcons name="sort" size={18} color={theme.colors.textSecondary} />
      <Text
        style={[
          styles.sortButtonText,
          {
            fontFamily: fonts.medium,
            color: theme.colors.text,
            marginLeft: spacing[1],
          },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

/**
 * ListItem Component - Generic list item
 */
export const ListItem = ({
  title,
  subtitle,
  description,
  leftIcon,
  leftIconColor,
  leftImage,
  rightContent,
  badge,
  badgeColor,
  onPress,
}) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.listItem,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: spacing[2],
          padding: spacing[4],
          marginBottom: spacing[3],
          ...shadows.sm,
        },
      ]}
      onPress={onPress}
    >
      <View style={styles.listItemContent}>
        {/* Left Section */}
        {(leftIcon || leftImage) && (
          <View style={[styles.listItemLeft, { marginRight: spacing[3] }]}>
            {leftIcon && (
              <View
                style={[
                  styles.listItemIcon,
                  {
                    backgroundColor: leftIconColor ? leftIconColor + '20' : theme.colors.primary + '20',
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    justifyContent: 'center',
                    alignItems: 'center',
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name={leftIcon}
                  size={24}
                  color={leftIconColor || theme.colors.primary}
                />
              </View>
            )}
            {leftImage && leftImage}
          </View>
        )}

        {/* Center Section */}
        <View style={styles.listItemCenter}>
          <View style={styles.listItemHeader}>
            <Text
              style={[
                styles.listItemTitle,
                {
                  fontFamily: fonts.semiBold,
                  color: theme.colors.text,
                },
              ]}
              numberOfLines={1}
            >
              {title}
            </Text>
            {badge && (
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor: badgeColor || theme.colors.primary,
                    borderRadius: spacing[3],
                    paddingHorizontal: spacing[2],
                    paddingVertical: spacing[1],
                    marginLeft: spacing[2],
                  },
                ]}
              >
                <Text style={[styles.badgeText, { fontFamily: fonts.semiBold, color: '#FFFFFF', fontSize: 11 }]}>
                  {badge}
                </Text>
              </View>
            )}
          </View>

          {subtitle && (
            <Text
              style={[
                styles.listItemSubtitle,
                {
                  fontFamily: fonts.medium,
                  color: theme.colors.textSecondary,
                  marginTop: spacing[1],
                },
              ]}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          )}

          {description && (
            <Text
              style={[
                styles.listItemDescription,
                {
                  fontFamily: fonts.regular,
                  color: theme.colors.textTertiary,
                  marginTop: spacing[1],
                },
              ]}
              numberOfLines={2}
            >
              {description}
            </Text>
          )}
        </View>

        {/* Right Section */}
        {rightContent && <View style={[styles.listItemRight, { marginLeft: spacing[3] }]}>{rightContent}</View>}
      </View>
    </TouchableOpacity>
  );
};

/**
 * GridItem Component - Generic grid item
 */
export const GridItem = ({
  title,
  subtitle,
  icon,
  iconColor,
  image,
  badge,
  badgeColor,
  onPress,
}) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.gridItem,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: spacing[2],
          padding: spacing[4],
          ...shadows.sm,
          alignItems: 'center',
        },
      ]}
      onPress={onPress}
    >
      {badge && (
        <View
          style={[
            styles.gridBadge,
            {
              position: 'absolute',
              top: spacing[2],
              right: spacing[2],
              backgroundColor: badgeColor || theme.colors.error,
              borderRadius: spacing[3],
              paddingHorizontal: spacing[2],
              paddingVertical: spacing[1],
            },
          ]}
        >
          <Text style={[styles.badgeText, { fontFamily: fonts.semiBold, color: '#FFFFFF', fontSize: 10 }]}>
            {badge}
          </Text>
        </View>
      )}

      {icon && (
        <View
          style={[
            styles.gridItemIcon,
            {
              backgroundColor: iconColor ? iconColor + '20' : theme.colors.primary + '20',
              width: 64,
              height: 64,
              borderRadius: 32,
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: spacing[3],
            },
          ]}
        >
          <MaterialCommunityIcons name={icon} size={32} color={iconColor || theme.colors.primary} />
        </View>
      )}

      {image && <View style={{ marginBottom: spacing[3] }}>{image}</View>}

      <Text
        style={[
          styles.gridItemTitle,
          {
            fontFamily: fonts.semiBold,
            color: theme.colors.text,
            textAlign: 'center',
          },
        ]}
        numberOfLines={2}
      >
        {title}
      </Text>

      {subtitle && (
        <Text
          style={[
            styles.gridItemSubtitle,
            {
              fontFamily: fonts.regular,
              color: theme.colors.textSecondary,
              marginTop: spacing[1],
              textAlign: 'center',
            },
          ]}
          numberOfLines={1}
        >
          {subtitle}
        </Text>
      )}
    </TouchableOpacity>
  );
};

/**
 * ListLayout Component - Main list/grid layout with search, filters, and view toggle
 */
const ListLayout = ({
  data = [],
  renderItem,
  keyExtractor,
  searchPlaceholder = 'Search...',
  onSearch,
  filters = [],
  onFilterRemove,
  onFilterPress,
  showViewToggle = true,
  onSortPress,
  sortLabel,
  emptyMessage = 'No items found',
  emptyIcon = 'inbox',
  headerRight,
  ListHeaderComponent,
}) => {
  const { theme, fonts, spacing } = useTheme();
  const layout = useLayout();
  const [searchValue, setSearchValue] = useState('');
  const [view, setView] = useState('list');

  const handleSearch = (text) => {
    setSearchValue(text);
    onSearch?.(text);
  };

  const numColumns = view === 'grid' ? (layout.isPhone ? 2 : layout.isTablet ? 3 : 4) : 1;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header Section */}
      <View style={[styles.header, { padding: spacing[4] }]}>
        <SearchBar
          placeholder={searchPlaceholder}
          value={searchValue}
          onChangeText={handleSearch}
          onFilterPress={onFilterPress}
          showFilter={!!onFilterPress}
        />

        {/* Active Filters */}
        {filters.length > 0 && (
          <View style={[styles.filtersContainer, { flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing[3] }]}>
            {filters.map((filter, index) => (
              <FilterChip key={index} label={filter.label} onRemove={() => onFilterRemove?.(filter)} />
            ))}
          </View>
        )}

        {/* Actions Row */}
        <View style={[styles.actionsRow, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
            {onSortPress && <SortButton label={sortLabel} onPress={onSortPress} />}
            {headerRight}
          </View>

          {showViewToggle && <ViewToggle view={view} onViewChange={setView} />}
        </View>
      </View>

      {/* List/Grid Content */}
      {data.length === 0 ? (
        <View style={[styles.emptyContainer, { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing[8] }]}>
          <MaterialCommunityIcons name={emptyIcon} size={64} color={theme.colors.textTertiary} />
          <Text
            style={[
              styles.emptyText,
              {
                fontFamily: fonts.medium,
                color: theme.colors.textSecondary,
                fontSize: 16,
                marginTop: spacing[4],
                textAlign: 'center',
              },
            ]}
          >
            {emptyMessage}
          </Text>
        </View>
      ) : (
        <FlatList
          key={`${view}-${numColumns}`}
          data={data}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          numColumns={numColumns}
          contentContainerStyle={{ padding: spacing[4], paddingTop: 0 }}
          columnWrapperStyle={view === 'grid' ? { gap: spacing[3] } : null}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={ListHeaderComponent}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    width: '100%',
  },

  // SearchBar Styles
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
  },
  input: {
    fontSize: 14,
    paddingVertical: 0,
  },
  filterButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // FilterChip Styles
  filterChip: {},
  filterChipText: {
    fontSize: 13,
  },

  // ViewToggle Styles
  viewToggle: {},
  viewToggleButton: {},

  // SortButton Styles
  sortButton: {},
  sortButtonText: {
    fontSize: 14,
  },

  // Actions Row
  actionsRow: {},
  filtersContainer: {},

  // ListItem Styles
  listItem: {},
  listItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  listItemLeft: {},
  listItemIcon: {},
  listItemCenter: {
    flex: 1,
  },
  listItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  listItemTitle: {
    fontSize: 16,
  },
  listItemSubtitle: {
    fontSize: 14,
  },
  listItemDescription: {
    fontSize: 13,
  },
  listItemRight: {},

  // GridItem Styles
  gridItem: {
    flex: 1,
    minHeight: 160,
  },
  gridBadge: {},
  gridItemIcon: {},
  gridItemTitle: {
    fontSize: 14,
  },
  gridItemSubtitle: {
    fontSize: 12,
  },

  // Badge Styles
  badge: {},
  badgeText: {},

  // Empty State
  emptyContainer: {},
  emptyText: {},
});

export default ListLayout;
