import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  ActivityIndicator,
  Chip,
  SearchBar,
  Menu,
  FAB,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { format, differenceInDays, isToday, isYesterday } from 'date-fns';
import { spacing, colors } from '../../theme/janeTheme';
import NavigationHeader from '../../components/NavigationHeader';

export default function UnsignedNotesScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [signing, setSigning] = useState({});
  const [activeTab, setActiveTab] = useState('patients');
  
  // State management
  const [unsignedNotes, setUnsignedNotes] = useState([]);
  const [filteredNotes, setFilteredNotes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('all');
  const [sortBy, setSortBy] = useState('date_desc');
  const [showFilters, setShowFilters] = useState(false);
  
  // Menu states
  const [menuVisible, setMenuVisible] = useState({});
  
  // Mock data
  const [providers, setProviders] = useState([]);
  const [statistics, setStatistics] = useState({
    total: 0,
    overdue: 0,
    today: 0,
    thisWeek: 0,
  });

  useEffect(() => {
    loadUnsignedNotes();
    loadProviders();
  }, []);

  useEffect(() => {
    filterAndSortNotes();
  }, [unsignedNotes, searchQuery, selectedProvider, sortBy]);

  const loadUnsignedNotes = async () => {
    try {
      setLoading(true);
      
      // Mock unsigned notes data - replace with actual API call
      const mockNotes = [
        {
          _id: '1',
          type: 'progress',
          patientName: 'John Smith',
          patientId: 'PAT-001',
          providerId: '1',
          providerName: 'Dr. Sarah Johnson',
          createdDate: '2025-10-14T10:30:00Z',
          appointmentDate: '2025-10-14T14:00:00Z',
          chiefComplaint: 'Annual physical examination',
          status: 'pending_signature',
          priority: 'normal',
          noteLength: 'comprehensive',
          daysOverdue: 1,
        },
        {
          _id: '2',
          type: 'soap',
          patientName: 'Maria Garcia',
          patientId: 'PAT-002',
          providerId: '2',
          providerName: 'Dr. Michael Chen',
          createdDate: '2025-10-15T09:15:00Z',
          appointmentDate: '2025-10-15T11:30:00Z',
          chiefComplaint: 'Follow-up hypertension',
          status: 'pending_signature',
          priority: 'high',
          noteLength: 'standard',
          daysOverdue: 0,
        },
        {
          _id: '3',
          type: 'consultation',
          patientName: 'Robert Wilson',
          patientId: 'PAT-003',
          providerId: '1',
          providerName: 'Dr. Sarah Johnson',
          createdDate: '2025-10-13T16:45:00Z',
          appointmentDate: '2025-10-13T15:00:00Z',
          chiefComplaint: 'Chest pain evaluation',
          status: 'pending_signature',
          priority: 'urgent',
          noteLength: 'detailed',
          daysOverdue: 2,
        },
        {
          _id: '4',
          type: 'procedure',
          patientName: 'Lisa Chen',
          patientId: 'PAT-004',
          providerId: '3',
          providerName: 'Dr. Emily Rodriguez',
          createdDate: '2025-10-15T13:20:00Z',
          appointmentDate: '2025-10-15T13:00:00Z',
          chiefComplaint: 'Joint injection - knee',
          status: 'pending_signature',
          priority: 'normal',
          noteLength: 'brief',
          daysOverdue: 0,
        },
        {
          _id: '5',
          type: 'progress',
          patientName: 'David Johnson',
          patientId: 'PAT-005',
          providerId: '2',
          providerName: 'Dr. Michael Chen',
          createdDate: '2025-10-12T11:00:00Z',
          appointmentDate: '2025-10-12T10:00:00Z',
          chiefComplaint: 'Diabetes management',
          status: 'pending_signature',
          priority: 'high',
          noteLength: 'comprehensive',
          daysOverdue: 3,
        },
      ];
      
      setUnsignedNotes(mockNotes);
      
      // Calculate statistics
      const stats = {
        total: mockNotes.length,
        overdue: mockNotes.filter(note => note.daysOverdue > 0).length,
        today: mockNotes.filter(note => isToday(new Date(note.createdDate))).length,
        thisWeek: mockNotes.filter(note => {
          const noteDate = new Date(note.createdDate);
          const daysDiff = differenceInDays(new Date(), noteDate);
          return daysDiff <= 7;
        }).length,
      };
      
      setStatistics(stats);
    } catch (error) {
      console.error('Error loading unsigned notes:', error);
      Alert.alert('Error', 'Failed to load unsigned notes');
    } finally {
      setLoading(false);
    }
  };

  const loadProviders = async () => {
    try {
      // Mock providers data - replace with actual API call
      const mockProviders = [
        { id: '1', name: 'Dr. Sarah Johnson', specialty: 'Internal Medicine' },
        { id: '2', name: 'Dr. Michael Chen', specialty: 'Family Medicine' },
        { id: '3', name: 'Dr. Emily Rodriguez', specialty: 'Cardiology' },
      ];
      
      setProviders(mockProviders);
    } catch (error) {
      console.error('Error loading providers:', error);
    }
  };

  const filterAndSortNotes = () => {
    let filtered = [...unsignedNotes];
    
    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(note =>
        note.patientName.toLowerCase().includes(query) ||
        note.providerName.toLowerCase().includes(query) ||
        note.chiefComplaint.toLowerCase().includes(query) ||
        note.type.toLowerCase().includes(query)
      );
    }
    
    // Apply provider filter
    if (selectedProvider !== 'all') {
      filtered = filtered.filter(note => note.providerId === selectedProvider);
    }
    
    // Apply sorting
    switch (sortBy) {
      case 'date_desc':
        filtered.sort((a, b) => new Date(b.createdDate) - new Date(a.createdDate));
        break;
      case 'date_asc':
        filtered.sort((a, b) => new Date(a.createdDate) - new Date(b.createdDate));
        break;
      case 'overdue_first':
        filtered.sort((a, b) => b.daysOverdue - a.daysOverdue);
        break;
      case 'priority':
        const priorityOrder = { urgent: 3, high: 2, normal: 1 };
        filtered.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
        break;
      case 'patient_name':
        filtered.sort((a, b) => a.patientName.localeCompare(b.patientName));
        break;
      default:
        break;
    }
    
    setFilteredNotes(filtered);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadUnsignedNotes();
    setRefreshing(false);
  };

  const toggleMenu = (menuName, noteId = null) => {
    const key = noteId ? `${menuName}_${noteId}` : menuName;
    setMenuVisible(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSignNote = async (note) => {
    try {
      setSigning(prev => ({ ...prev, [note._id]: true }));
      
      // Mock API call to sign note
      console.log('Signing note:', note._id);
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Remove from unsigned notes
      setUnsignedNotes(prev => prev.filter(n => n._id !== note._id));
      
      Alert.alert('Success', `Note for ${note.patientName} has been signed successfully!`);
    } catch (error) {
      console.error('Error signing note:', error);
      Alert.alert('Error', 'Failed to sign note. Please try again.');
    } finally {
      setSigning(prev => ({ ...prev, [note._id]: false }));
    }
  };

  const handleEditNote = (note) => {
    if (note.type === 'soap') {
      navigation.navigate('SOAPNoteScreen', {
        noteId: note._id,
        patientId: note.patientId,
      });
    } else {
      navigation.navigate('ClinicalNoteEditorScreen', {
        noteId: note._id,
        patientId: note.patientId,
        noteType: note.type,
      });
    }
  };

  const handleBulkSign = () => {
    Alert.alert(
      'Bulk Sign Notes',
      `Sign all ${filteredNotes.length} filtered notes?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign All',
          onPress: async () => {
            try {
              // Mock bulk signing
              console.log('Bulk signing notes:', filteredNotes.map(n => n._id));
              
              await new Promise(resolve => setTimeout(resolve, 3000));
              
              // Remove all filtered notes
              setUnsignedNotes(prev => 
                prev.filter(note => !filteredNotes.some(fn => fn._id === note._id))
              );
              
              Alert.alert('Success', `${filteredNotes.length} notes have been signed!`);
            } catch (error) {
              console.error('Error bulk signing:', error);
              Alert.alert('Error', 'Failed to sign notes. Please try again.');
            }
          },
        },
      ]
    );
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return '#ff4444';
      case 'high': return '#ff8800';
      case 'normal': return '#4CAF50';
      default: return '#666';
    }
  };

  const getOverdueStatus = (daysOverdue) => {
    if (daysOverdue === 0) return null;
    return {
      text: `${daysOverdue} day${daysOverdue > 1 ? 's' : ''} overdue`,
      color: daysOverdue > 2 ? '#ff4444' : '#ff8800',
    };
  };

  const formatNoteDate = (dateString) => {
    const date = new Date(dateString);
    if (isToday(date)) return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'MMM d, yyyy');
  };

  const renderNoteCard = ({ item: note }) => {
    const overdueStatus = getOverdueStatus(note.daysOverdue);
    
    return (
      <Card style={[
        styles.noteCard,
        note.daysOverdue > 2 && styles.urgentCard,
      ]}>
        <Card.Content>
          <View style={styles.noteHeader}>
            <View style={styles.noteInfo}>
              <Text style={styles.patientName}>{note.patientName}</Text>
              <Text style={styles.noteType}>
                {note.type.toUpperCase()} Note • {formatNoteDate(note.createdDate)}
              </Text>
            </View>
            
            <View style={styles.noteStatus}>
              <Chip
                mode="flat"
                style={[
                  styles.priorityChip,
                  { backgroundColor: getPriorityColor(note.priority) + '20' },
                ]}
                textStyle={[
                  styles.priorityText,
                  { color: getPriorityColor(note.priority) },
                ]}
              >
                {note.priority.toUpperCase()}
              </Chip>
              
              {overdueStatus && (
                <Chip
                  mode="flat"
                  style={[
                    styles.overdueChip,
                    { backgroundColor: overdueStatus.color + '20' },
                  ]}
                  textStyle={[
                    styles.overdueText,
                    { color: overdueStatus.color },
                  ]}
                  icon="alert-circle"
                >
                  {overdueStatus.text}
                </Chip>
              )}
            </View>
          </View>

          <Text style={styles.providerName}>Provider: {note.providerName}</Text>
          <Text style={styles.chiefComplaint}>{note.chiefComplaint}</Text>
          
          <View style={styles.noteFooter}>
            <Text style={styles.appointmentDate}>
              Appointment: {format(new Date(note.appointmentDate), 'MMM d, yyyy h:mm a')}
            </Text>
            
            <View style={styles.noteActions}>
              <Button
                mode="outlined"
                onPress={() => handleEditNote(note)}
                style={styles.editButton}
                labelStyle={styles.editButtonLabel}
                icon="pencil"
              >
                Edit
              </Button>
              
              <Button
                mode="contained"
                onPress={() => handleSignNote(note)}
                loading={signing[note._id]}
                disabled={signing[note._id]}
                style={styles.signButton}
                labelStyle={styles.signButtonLabel}
                icon="draw"
              >
                Sign
              </Button>
            </View>
          </View>
        </Card.Content>
      </Card>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="checkmark-circle-outline" size={64} color={colors.primary} />
      <Text style={styles.emptyTitle}>All Notes Signed!</Text>
      <Text style={styles.emptySubtitle}>
        No unsigned notes found. Great job keeping up with documentation!
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading unsigned notes...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Navigation Header */}
      <NavigationHeader
        activeTab={activeTab}
        onTabChange={handleTabChange}
        clinicName="ExpoJane Clinic"
        userName="Provider"
        userInitials="PR"
        onHelpPress={() => console.log('Help pressed')}
        onProfilePress={() => console.log('Profile pressed')}
        onLogout={() => console.log('Logout pressed')}
      />

      {/* Header with Statistics */}
      <View style={styles.header}>
        <Text style={styles.title}>Unsigned Notes</Text>
        <Text style={styles.subtitle}>Notes requiring electronic signature</Text>
        
        <View style={styles.statisticsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{statistics.total}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={[styles.statCard, styles.overdueStatCard]}>
            <Text style={[styles.statNumber, styles.overdueStatNumber]}>
              {statistics.overdue}
            </Text>
            <Text style={styles.statLabel}>Overdue</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{statistics.today}</Text>
            <Text style={styles.statLabel}>Today</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{statistics.thisWeek}</Text>
            <Text style={styles.statLabel}>This Week</Text>
          </View>
        </View>
      </View>

      {/* Search and Filters */}
      <View style={styles.searchSection}>
        <SearchBar
          placeholder="Search notes, patients, or providers..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
        />
        
        <View style={styles.filtersRow}>
          <Menu
            visible={menuVisible.provider}
            onDismiss={() => toggleMenu('provider')}
            anchor={
              <TouchableOpacity
                style={styles.filterButton}
                onPress={() => toggleMenu('provider')}
              >
                <Text style={styles.filterButtonText}>
                  {selectedProvider === 'all' ? 'All Providers' : 
                   providers.find(p => p.id === selectedProvider)?.name || 'Provider'}
                </Text>
                <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
              </TouchableOpacity>
            }
          >
            <Menu.Item
              onPress={() => {
                setSelectedProvider('all');
                toggleMenu('provider');
              }}
              title="All Providers"
            />
            {providers.map(provider => (
              <Menu.Item
                key={provider.id}
                onPress={() => {
                  setSelectedProvider(provider.id);
                  toggleMenu('provider');
                }}
                title={provider.name}
              />
            ))}
          </Menu>
          
          <Menu
            visible={menuVisible.sort}
            onDismiss={() => toggleMenu('sort')}
            anchor={
              <TouchableOpacity
                style={styles.filterButton}
                onPress={() => toggleMenu('sort')}
              >
                <Text style={styles.filterButtonText}>Sort</Text>
                <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
              </TouchableOpacity>
            }
          >
            <Menu.Item
              onPress={() => { setSortBy('overdue_first'); toggleMenu('sort'); }}
              title="Overdue First"
            />
            <Menu.Item
              onPress={() => { setSortBy('priority'); toggleMenu('sort'); }}
              title="Priority"
            />
            <Menu.Item
              onPress={() => { setSortBy('date_desc'); toggleMenu('sort'); }}
              title="Newest First"
            />
            <Menu.Item
              onPress={() => { setSortBy('date_asc'); toggleMenu('sort'); }}
              title="Oldest First"
            />
            <Menu.Item
              onPress={() => { setSortBy('patient_name'); toggleMenu('sort'); }}
              title="Patient Name"
            />
          </Menu>
        </View>
      </View>

      {/* Notes List */}
      <FlatList
        data={filteredNotes}
        renderItem={renderNoteCard}
        keyExtractor={(item) => item._id}
        style={styles.notesList}
        contentContainerStyle={filteredNotes.length === 0 ? styles.emptyContainer : null}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      />

      {/* Bulk Actions FAB */}
      {filteredNotes.length > 0 && (
        <FAB
          icon="check-all"
          label={`Sign All (${filteredNotes.length})`}
          onPress={handleBulkSign}
          style={styles.fab}
          color="white"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: 16,
    color: '#666',
  },
  header: {
    padding: spacing.lg,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  statisticsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  overdueStatCard: {
    backgroundColor: '#fff5f5',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
  },
  overdueStatNumber: {
    color: '#ff4444',
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  searchSection: {
    padding: spacing.md,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchBar: {
    marginBottom: spacing.md,
  },
  filtersRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    gap: spacing.xs,
  },
  filterButtonText: {
    fontSize: 14,
    color: colors.text,
  },
  notesList: {
    flex: 1,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  noteCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
  },
  urgentCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#ff4444',
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  noteInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  noteType: {
    fontSize: 12,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  noteStatus: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  priorityChip: {
    height: 24,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '600',
  },
  overdueChip: {
    height: 24,
  },
  overdueText: {
    fontSize: 10,
    fontWeight: '600',
  },
  providerName: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
    marginBottom: spacing.xs,
  },
  chiefComplaint: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    lineHeight: 18,
  },
  noteFooter: {
    marginTop: spacing.sm,
  },
  appointmentDate: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  noteActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  editButton: {
    borderColor: colors.textSecondary,
  },
  editButtonLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  signButton: {
    backgroundColor: colors.primary,
  },
  signButtonLabel: {
    fontSize: 12,
    color: 'white',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary,
  },
});