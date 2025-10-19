import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  Alert,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const PatientTagManager = ({ 
  patientId, 
  currentTags = [], 
  onTagsUpdated,
  visible = false,
  onClose 
}) => {
  const [allTags, setAllTags] = useState([]);
  const [selectedTags, setSelectedTags] = useState(currentTags);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateTag, setShowCreateTag] = useState(false);
  const [newTag, setNewTag] = useState({
    name: '',
    category: 'other',
    color: '#2196F3',
    description: '',
  });
  const [filterCategory, setFilterCategory] = useState('all');

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'medical', label: 'Medical' },
    { value: 'administrative', label: 'Administrative' },
    { value: 'behavior', label: 'Behavior' },
    { value: 'demographics', label: 'Demographics' },
    { value: 'financial', label: 'Financial' },
    { value: 'other', label: 'Other' },
  ];

  const tagColors = [
    '#2196F3', '#4CAF50', '#FF9800', '#F44336', '#9C27B0', 
    '#607D8B', '#795548', '#E91E63', '#00BCD4', '#8BC34A'
  ];

  useEffect(() => {
    if (visible) {
      fetchTags();
      setSelectedTags(currentTags);
    }
  }, [visible]);

  const fetchTags = async () => {
    setLoading(true);
    try {
      let url = '/api/patient-organization/tags';
      const params = [];
      
      if (filterCategory !== 'all') {
        params.push(`category=${filterCategory}`);
      }
      if (searchTerm) {
        params.push(`search=${encodeURIComponent(searchTerm)}`);
      }
      
      if (params.length > 0) {
        url += `?${params.join('&')}`;
      }

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${await getAuthToken()}`,
        },
      });

      const result = await response.json();
      
      if (result.success) {
        setAllTags(result.data);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch tags');
    } finally {
      setLoading(false);
    }
  };

  const getAuthToken = async () => {
    // Implement your auth token retrieval logic
    return 'your-auth-token';
  };

  const toggleTag = (tag) => {
    const isSelected = selectedTags.some(t => t._id === tag._id);
    
    if (isSelected) {
      setSelectedTags(selectedTags.filter(t => t._id !== tag._id));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const createNewTag = async () => {
    if (!newTag.name.trim()) {
      Alert.alert('Error', 'Tag name is required');
      return;
    }

    try {
      const response = await fetch('/api/patient-organization/tags', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await getAuthToken()}`,
        },
        body: JSON.stringify(newTag),
      });

      const result = await response.json();
      
      if (result.success) {
        setAllTags([...allTags, result.data]);
        setSelectedTags([...selectedTags, result.data]);
        setNewTag({ name: '', category: 'other', color: '#2196F3', description: '' });
        setShowCreateTag(false);
        Alert.alert('Success', 'Tag created successfully');
      } else {
        Alert.alert('Error', result.message || 'Failed to create tag');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create tag');
    }
  };

  const saveTags = async () => {
    setLoading(true);
    try {
      // Get current tag IDs
      const currentTagIds = currentTags.map(t => t._id);
      const newTagIds = selectedTags.map(t => t._id);
      
      // Find tags to add and remove
      const tagsToAdd = newTagIds.filter(id => !currentTagIds.includes(id));
      const tagsToRemove = currentTagIds.filter(id => !newTagIds.includes(id));

      // Update patient tags
      if (tagsToAdd.length > 0) {
        await fetch('/api/patient-organization/bulk/add-tags', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${await getAuthToken()}`,
          },
          body: JSON.stringify({
            patientIds: [patientId],
            tagIds: tagsToAdd,
          }),
        });
      }

      if (tagsToRemove.length > 0) {
        await fetch('/api/patient-organization/bulk/remove-tags', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${await getAuthToken()}`,
          },
          body: JSON.stringify({
            patientIds: [patientId],
            tagIds: tagsToRemove,
          }),
        });
      }

      onTagsUpdated?.(selectedTags);
      onClose?.();
      Alert.alert('Success', 'Patient tags updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update patient tags');
    } finally {
      setLoading(false);
    }
  };

  const filteredTags = allTags.filter(tag => {
    const matchesSearch = searchTerm === '' || 
      tag.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || tag.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const renderTag = ({ item: tag }) => {
    const isSelected = selectedTags.some(t => t._id === tag._id);
    
    return (
      <TouchableOpacity
        style={[
          styles.tagItem,
          { borderColor: tag.color },
          isSelected && { backgroundColor: tag.color + '20' }
        ]}
        onPress={() => toggleTag(tag)}
      >
        <View style={styles.tagContent}>
          <View style={[styles.tagColorDot, { backgroundColor: tag.color }]} />
          <View style={styles.tagInfo}>
            <Text style={[styles.tagName, isSelected && { fontWeight: 'bold' }]}>
              {tag.name}
            </Text>
            {tag.description && (
              <Text style={styles.tagDescription}>{tag.description}</Text>
            )}
            <Text style={styles.tagCategory}>{tag.category}</Text>
          </View>
          {isSelected && (
            <Ionicons name="checkmark-circle" size={24} color={tag.color} />
          )}
        </View>
        <Text style={styles.patientCount}>{tag.patientCount || 0} patients</Text>
      </TouchableOpacity>
    );
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Manage Patient Tags</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Search and Filter */}
          <View style={styles.searchSection}>
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color="#666" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search tags..."
                value={searchTerm}
                onChangeText={setSearchTerm}
                onSubmitEditing={fetchTags}
              />
            </View>
            
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.categoryFilter}
            >
              {categories.map(category => (
                <TouchableOpacity
                  key={category.value}
                  style={[
                    styles.categoryChip,
                    filterCategory === category.value && styles.categoryChipActive
                  ]}
                  onPress={() => {
                    setFilterCategory(category.value);
                    fetchTags();
                  }}
                >
                  <Text style={[
                    styles.categoryChipText,
                    filterCategory === category.value && styles.categoryChipTextActive
                  ]}>
                    {category.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Selected Tags Summary */}
          {selectedTags.length > 0 && (
            <View style={styles.selectedSection}>
              <Text style={styles.selectedTitle}>
                Selected Tags ({selectedTags.length})
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {selectedTags.map(tag => (
                  <View 
                    key={tag._id} 
                    style={[styles.selectedTag, { backgroundColor: tag.color }]}
                  >
                    <Text style={styles.selectedTagText}>{tag.name}</Text>
                    <TouchableOpacity onPress={() => toggleTag(tag)}>
                      <Ionicons name="close" size={16} color="white" />
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Tags List */}
          <View style={styles.tagsList}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2196F3" />
                <Text style={styles.loadingText}>Loading tags...</Text>
              </View>
            ) : (
              <FlatList
                data={filteredTags}
                renderItem={renderTag}
                keyExtractor={(item) => item._id}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                  <View style={styles.emptyContainer}>
                    <Ionicons name="pricetag" size={48} color="#CCC" />
                    <Text style={styles.emptyText}>No tags found</Text>
                    <TouchableOpacity 
                      style={styles.createFirstTagButton}
                      onPress={() => setShowCreateTag(true)}
                    >
                      <Text style={styles.createFirstTagText}>Create New Tag</Text>
                    </TouchableOpacity>
                  </View>
                }
              />
            )}
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity 
              style={styles.createTagButton}
              onPress={() => setShowCreateTag(true)}
            >
              <Ionicons name="add" size={20} color="white" />
              <Text style={styles.createTagButtonText}>New Tag</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.saveButton}
              onPress={saveTags}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Text style={styles.saveButtonText}>Save Changes</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Create Tag Modal */}
      {showCreateTag && (
        <Modal
          visible={showCreateTag}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowCreateTag(false)}
        >
          <View style={styles.overlay}>
            <View style={styles.createTagContainer}>
              <View style={styles.header}>
                <Text style={styles.title}>Create New Tag</Text>
                <TouchableOpacity 
                  onPress={() => setShowCreateTag(false)} 
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.createTagForm}>
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Tag Name *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="Enter tag name..."
                    value={newTag.name}
                    onChangeText={(text) => setNewTag({ ...newTag, name: text })}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Description</Text>
                  <TextInput
                    style={[styles.formInput, { height: 60 }]}
                    placeholder="Enter description..."
                    value={newTag.description}
                    onChangeText={(text) => setNewTag({ ...newTag, description: text })}
                    multiline
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Category</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {categories.slice(1).map(category => (
                      <TouchableOpacity
                        key={category.value}
                        style={[
                          styles.categoryOption,
                          newTag.category === category.value && styles.categoryOptionActive
                        ]}
                        onPress={() => setNewTag({ ...newTag, category: category.value })}
                      >
                        <Text style={[
                          styles.categoryOptionText,
                          newTag.category === category.value && styles.categoryOptionTextActive
                        ]}>
                          {category.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Color</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {tagColors.map(color => (
                      <TouchableOpacity
                        key={color}
                        style={[
                          styles.colorOption,
                          { backgroundColor: color },
                          newTag.color === color && styles.colorOptionActive
                        ]}
                        onPress={() => setNewTag({ ...newTag, color })}
                      >
                        {newTag.color === color && (
                          <Ionicons name="checkmark" size={20} color="white" />
                        )}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </ScrollView>

              <View style={styles.createTagActions}>
                <TouchableOpacity 
                  style={styles.cancelButton}
                  onPress={() => setShowCreateTag(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.createButton}
                  onPress={createNewTag}
                >
                  <Text style={styles.createButtonText}>Create Tag</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '90%',
    height: '85%',
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  searchSection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  categoryFilter: {
    flexDirection: 'row',
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F0F0F0',
    marginRight: 8,
  },
  categoryChipActive: {
    backgroundColor: '#2196F3',
  },
  categoryChipText: {
    fontSize: 14,
    color: '#666',
  },
  categoryChipTextActive: {
    color: 'white',
  },
  selectedSection: {
    padding: 16,
    backgroundColor: '#F8F9FA',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  selectedTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  selectedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  selectedTagText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
    marginRight: 6,
  },
  tagsList: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  tagItem: {
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 12,
    padding: 16,
  },
  tagContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  tagColorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  tagInfo: {
    flex: 1,
  },
  tagName: {
    fontSize: 16,
    color: '#333',
  },
  tagDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  tagCategory: {
    fontSize: 12,
    color: '#999',
    textTransform: 'capitalize',
    marginTop: 2,
  },
  patientCount: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
    marginBottom: 20,
  },
  createFirstTagButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#2196F3',
    borderRadius: 8,
  },
  createFirstTagText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  createTagButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    marginRight: 12,
  },
  createTagButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 4,
  },
  saveButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#2196F3',
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  
  // Create Tag Modal Styles
  createTagContainer: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
  },
  createTagForm: {
    flex: 1,
    padding: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  formInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
  },
  categoryOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 16,
    marginRight: 8,
  },
  categoryOptionActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  categoryOptionText: {
    fontSize: 14,
    color: '#666',
  },
  categoryOptionTextActive: {
    color: 'white',
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorOptionActive: {
    borderWidth: 3,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  createTagActions: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  cancelButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#666',
    borderRadius: 8,
    marginRight: 12,
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
  },
  createButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    alignItems: 'center',
  },
  createButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PatientTagManager;