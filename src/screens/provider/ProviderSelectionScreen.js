/**
 * Provider Selection Screen
 * Browse and select healthcare providers by specialty, location, and availability
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Platform,
  Alert,
  ActivityIndicator,
  TextInput,
  Dimensions,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import CoreLibrary from '../../core/registry';
import { ErrorManager } from '../../shared/ErrorManager';

const { width } = Dimensions.get('window');

const ProviderSelectionScreen = ({ navigation, route }) => {
  const { serviceType, preferredLocation, returnTo } = route.params || {};

  const [providers, setProviders] = useState([]);
  const [filteredProviders, setFilteredProviders] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState(serviceType || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('rating'); // rating, distance, name
  const [isLoading, setIsLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const scrollViewRef = useRef(null);

  useEffect(() => {
    loadProviders();
    loadSpecialties();
  }, []);

  useEffect(() => {
    filterAndSortProviders();
  }, [providers, selectedSpecialty, searchQuery, sortBy]);

  const loadProviders = async () => {
    setIsLoading(true);
    try {
      const providersData = await CoreLibrary.getProviders({
        location: preferredLocation,
        includeAvailability: true,
      });
      setProviders(providersData);
    } catch (error) {
      ErrorManager.logError({
        component: 'ProviderSelectionScreen',
        error: 'Failed to load providers',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to load providers. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadSpecialties = async () => {
    try {
      const specialtiesData = await CoreLibrary.getSpecialties();
      setSpecialties(specialtiesData);
    } catch (error) {
      ErrorManager.logError({
        component: 'ProviderSelectionScreen',
        error: 'Failed to load specialties',
        stack: error.stack
      });
    }
  };

  const filterAndSortProviders = () => {
    let filtered = [...providers];

    // Filter by specialty
    if (selectedSpecialty) {
      filtered = filtered.filter(provider =>
        provider.specialty.toLowerCase().includes(selectedSpecialty.toLowerCase()) ||
        provider.specialties?.some(spec => spec.toLowerCase().includes(selectedSpecialty.toLowerCase()))
      );
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(provider =>
        provider.name.toLowerCase().includes(query) ||
        provider.specialty.toLowerCase().includes(query) ||
        provider.bio?.toLowerCase().includes(query)
      );
    }

    // Sort providers
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'distance':
          return (a.distance || 0) - (b.distance || 0);
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    setFilteredProviders(filtered);
  };

  const handleProviderSelect = (provider) => {
    if (returnTo) {
      navigation.navigate(returnTo, { selectedProvider: provider });
    } else {
      navigation.navigate('AppointmentAvailability', {
        providerId: provider.id,
        serviceType: selectedSpecialty
      });
    }
  };

  const handleSpecialtySelect = (specialty) => {
    setSelectedSpecialty(specialty === selectedSpecialty ? null : specialty);
  };

  const renderSearchBar = () => (
    <View style={styles.searchContainer}>
      <View style={styles.searchBar}>
        <MaterialIcons name="search" size={20} color="#666" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search providers by name or specialty..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <MaterialIcons name="clear" size={20} color="#666" />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );

  const renderFilters = () => (
    <View style={styles.filtersContainer}>
      <TouchableOpacity
        style={styles.filterToggle}
        onPress={() => setShowFilters(!showFilters)}
      >
        <MaterialIcons name="filter-list" size={20} color="#007AFF" />
        <Text style={styles.filterToggleText}>Filters</Text>
        <MaterialIcons
          name={showFilters ? "expand-less" : "expand-more"}
          size={20}
          color="#007AFF"
        />
      </TouchableOpacity>

      {showFilters && (
        <View style={styles.filtersContent}>
          {/* Specialty Filter */}
          <View style={styles.filterSection}>
            <Text style={styles.filterSectionTitle}>Specialty</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.specialtyList}>
              {specialties.map((specialty) => (
                <TouchableOpacity
                  key={specialty.id}
                  style={[
                    styles.specialtyChip,
                    selectedSpecialty === specialty.name && styles.specialtyChipSelected
                  ]}
                  onPress={() => handleSpecialtySelect(specialty.name)}
                >
                  <Text style={[
                    styles.specialtyChipText,
                    selectedSpecialty === specialty.name && styles.specialtyChipTextSelected
                  ]}>
                    {specialty.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Sort Options */}
          <View style={styles.filterSection}>
            <Text style={styles.filterSectionTitle}>Sort By</Text>
            <View style={styles.sortOptions}>
              {[
                { key: 'rating', label: 'Rating', icon: 'star' },
                { key: 'distance', label: 'Distance', icon: 'location-on' },
                { key: 'name', label: 'Name', icon: 'sort-by-alpha' },
              ].map((option) => (
                <TouchableOpacity
                  key={option.key}
                  style={[
                    styles.sortOption,
                    sortBy === option.key && styles.sortOptionSelected
                  ]}
                  onPress={() => setSortBy(option.key)}
                >
                  <MaterialIcons
                    name={option.icon}
                    size={16}
                    color={sortBy === option.key ? '#007AFF' : '#666'}
                  />
                  <Text style={[
                    styles.sortOptionText,
                    sortBy === option.key && styles.sortOptionTextSelected
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      )}
    </View>
  );

  const renderProviderCard = ({ item: provider }) => (
    <TouchableOpacity
      style={styles.providerCard}
      onPress={() => handleProviderSelect(provider)}
    >
      <View style={styles.providerHeader}>
        <View style={styles.providerAvatar}>
          <Text style={styles.providerInitials}>
            {provider.name.split(' ').map(n => n[0]).join('')}
          </Text>
        </View>
        <View style={styles.providerInfo}>
          <Text style={styles.providerName}>{provider.name}</Text>
          <Text style={styles.providerSpecialty}>{provider.specialty}</Text>
          <View style={styles.providerRating}>
            <MaterialIcons name="star" size={14} color="#FFD700" />
            <Text style={styles.ratingText}>{provider.rating || '4.8'}</Text>
            <Text style={styles.reviewCount}>({provider.reviewCount || 0} reviews)</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.favoriteButton}>
          <MaterialIcons
            name={provider.isFavorite ? "favorite" : "favorite-border"}
            size={24}
            color={provider.isFavorite ? "#FF6B6B" : "#CCC"}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.providerDetails}>
        {provider.distance && (
          <View style={styles.detailRow}>
            <MaterialIcons name="location-on" size={16} color="#666" />
            <Text style={styles.detailText}>{provider.distance} miles away</Text>
          </View>
        )}

        <View style={styles.detailRow}>
          <MaterialIcons name="schedule" size={16} color="#666" />
          <Text style={styles.detailText}>
            {provider.nextAvailable ? `Next available: ${provider.nextAvailable}` : 'Check availability'}
          </Text>
        </View>

        {provider.languages && provider.languages.length > 0 && (
          <View style={styles.detailRow}>
            <MaterialIcons name="language" size={16} color="#666" />
            <Text style={styles.detailText}>
              {provider.languages.slice(0, 3).join(', ')}
              {provider.languages.length > 3 && ` +${provider.languages.length - 3} more`}
            </Text>
          </View>
        )}
      </View>

      {provider.bio && (
        <Text style={styles.providerBio} numberOfLines={2}>
          {provider.bio}
        </Text>
      )}

      <View style={styles.providerActions}>
        <TouchableOpacity
          style={styles.viewProfileButton}
          onPress={() => navigation.navigate('ProviderProfile', { providerId: provider.id })}
        >
          <Text style={styles.viewProfileText}>View Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bookAppointmentButton}
          onPress={() => handleProviderSelect(provider)}
        >
          <Text style={styles.bookAppointmentText}>Book Now</Text>
          <MaterialIcons name="arrow-forward" size={16} color="#FFF" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <MaterialIcons name="search-off" size={64} color="#CCC" />
      <Text style={styles.emptyTitle}>No providers found</Text>
      <Text style={styles.emptyText}>
        Try adjusting your search criteria or filters to find more providers.
      </Text>
      <TouchableOpacity
        style={styles.clearFiltersButton}
        onPress={() => {
          setSelectedSpecialty(null);
          setSearchQuery('');
          setSortBy('rating');
        }}
      >
        <Text style={styles.clearFiltersText}>Clear Filters</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Find a Provider</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Search and Filters */}
      {renderSearchBar()}
      {renderFilters()}

      {/* Provider List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Finding providers...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredProviders}
          renderItem={renderProviderCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.providersList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmptyState}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFF',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#DEE2E6',
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: '#333',
  },
  filtersContainer: {
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  filterToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  filterToggleText: {
    fontSize: 16,
    color: '#007AFF',
    marginLeft: 8,
    flex: 1,
  },
  filtersContent: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  filterSection: {
    marginBottom: 16,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  specialtyList: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  specialtyChip: {
    backgroundColor: '#F8F9FA',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#DEE2E6',
  },
  specialtyChipSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  specialtyChipText: {
    fontSize: 14,
    color: '#666',
  },
  specialtyChipTextSelected: {
    color: '#FFF',
  },
  sortOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F8F9FA',
  },
  sortOptionSelected: {
    backgroundColor: '#E3F2FD',
  },
  sortOptionText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  sortOptionTextSelected: {
    color: '#007AFF',
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  providersList: {
    padding: 20,
  },
  providerCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  providerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  providerAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  providerInitials: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
  },
  providerInfo: {
    flex: 1,
  },
  providerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  providerSpecialty: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  providerRating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  ratingText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 4,
    fontWeight: '500',
  },
  reviewCount: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  favoriteButton: {
    padding: 4,
  },
  providerDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  providerBio: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
  },
  providerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  viewProfileButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 8,
  },
  viewProfileText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  bookAppointmentButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#28A745',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  bookAppointmentText: {
    fontSize: 14,
    color: '#FFF',
    fontWeight: '600',
    marginRight: 4,
  },
  separator: {
    height: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  clearFiltersButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  clearFiltersText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '500',
  },
});

export default ProviderSelectionScreen;