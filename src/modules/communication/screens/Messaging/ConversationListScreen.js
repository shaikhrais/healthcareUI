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
  Badge,
  Avatar,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { format, isToday, isYesterday, differenceInMinutes, differenceInHours, differenceInDays } from 'date-fns';
import { spacing, colors } from '../../theme/janeTheme';
import NavigationHeader from '../../components/NavigationHeader';

export default function ConversationListScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('patients');
  
  // State management
  const [conversations, setConversations] = useState([]);
  const [filteredConversations, setFilteredConversations] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  
  // Menu states
  const [menuVisible, setMenuVisible] = useState({});
  
  // Statistics
  const [messageStats, setMessageStats] = useState({
    total: 0,
    unread: 0,
    urgent: 0,
    today: 0,
  });

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    filterAndSortConversations();
  }, [conversations, searchQuery, filterType, sortBy]);

  const loadConversations = async () => {
    try {
      setLoading(true);
      
      // Mock conversations data - replace with actual API call
      const mockConversations = [
        {
          _id: '1',
          participantType: 'patient',
          participantName: 'Sarah Johnson',
          participantId: 'PAT-001',
          participantAvatar: null,
          lastMessage: {
            content: 'Thank you for the follow-up instructions. I have a question about my medication timing.',
            timestamp: '2025-10-15T14:30:00Z',
            senderId: 'PAT-001',
            senderName: 'Sarah Johnson',
            type: 'text',
          },
          unreadCount: 2,
          priority: 'normal',
          status: 'active',
          isEncrypted: true,
          tags: ['medication', 'follow-up'],
          assignedProvider: 'Dr. Michael Chen',
          lastActivity: '2025-10-15T14:30:00Z',
        },
        {
          _id: '2',
          participantType: 'patient',
          participantName: 'Robert Martinez',
          participantId: 'PAT-002',
          participantAvatar: null,
          lastMessage: {
            content: 'I need to reschedule my appointment for next week. Are there any morning slots available?',
            timestamp: '2025-10-15T11:45:00Z',
            senderId: 'PAT-002',
            senderName: 'Robert Martinez',
            type: 'text',
          },
          unreadCount: 1,
          priority: 'normal',
          status: 'active',
          isEncrypted: true,
          tags: ['scheduling'],
          assignedProvider: 'Dr. Sarah Johnson',
          lastActivity: '2025-10-15T11:45:00Z',
        },
        {
          _id: '3',
          participantType: 'patient',
          participantName: 'Emma Davis',
          participantId: 'PAT-003',
          participantAvatar: null,
          lastMessage: {
            content: 'I\'m experiencing chest pain and shortness of breath. Should I come in immediately?',
            timestamp: '2025-10-15T16:20:00Z',
            senderId: 'PAT-003',
            senderName: 'Emma Davis',
            type: 'text',
          },
          unreadCount: 1,
          priority: 'urgent',
          status: 'active',
          isEncrypted: true,
          tags: ['urgent', 'symptoms'],
          assignedProvider: 'Dr. Emily Rodriguez',
          lastActivity: '2025-10-15T16:20:00Z',
        },
        {
          _id: '4',
          participantType: 'provider',
          participantName: 'Dr. James Wilson',
          participantId: 'PROV-004',
          participantAvatar: null,
          lastMessage: {
            content: 'Can you review the lab results for patient Martinez? Values seem concerning.',
            timestamp: '2025-10-15T13:15:00Z',
            senderId: 'PROV-004',
            senderName: 'Dr. James Wilson',
            type: 'text',
          },
          unreadCount: 0,
          priority: 'high',
          status: 'active',
          isEncrypted: true,
          tags: ['consultation', 'lab-results'],
          assignedProvider: 'Dr. Michael Chen',
          lastActivity: '2025-10-15T13:15:00Z',
        },
        {
          _id: '5',
          participantType: 'patient',
          participantName: 'Lisa Chen',
          participantId: 'PAT-005',
          participantAvatar: null,
          lastMessage: {
            content: 'Thank you for the prescription. The pharmacy says it will be ready tomorrow.',
            timestamp: '2025-10-14T17:30:00Z',
            senderId: 'PAT-005',
            senderName: 'Lisa Chen',
            type: 'text',
          },
          unreadCount: 0,
          priority: 'normal',
          status: 'resolved',
          isEncrypted: true,
          tags: ['prescription'],
          assignedProvider: 'Dr. Sarah Johnson',
          lastActivity: '2025-10-14T17:30:00Z',
        },
      ];
      
      setConversations(mockConversations);
      
      // Calculate statistics
      const stats = {
        total: mockConversations.length,
        unread: mockConversations.reduce((sum, conv) => sum + conv.unreadCount, 0),
        urgent: mockConversations.filter(conv => conv.priority === 'urgent').length,
        today: mockConversations.filter(conv => isToday(new Date(conv.lastActivity))).length,
      };
      
      setMessageStats(stats);
    } catch (error) {
      console.error('Error loading conversations:', error);
      Alert.alert('Error', 'Failed to load conversations');
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortConversations = () => {
    let filtered = [...conversations];
    
    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(conv =>
        conv.participantName.toLowerCase().includes(query) ||
        conv.lastMessage.content.toLowerCase().includes(query) ||
        conv.tags.some(tag => tag.toLowerCase().includes(query)) ||
        conv.assignedProvider.toLowerCase().includes(query)
      );
    }
    
    // Apply type filter
    switch (filterType) {
      case 'unread':
        filtered = filtered.filter(conv => conv.unreadCount > 0);
        break;
      case 'urgent':
        filtered = filtered.filter(conv => conv.priority === 'urgent');
        break;
      case 'patients':
        filtered = filtered.filter(conv => conv.participantType === 'patient');
        break;
      case 'providers':
        filtered = filtered.filter(conv => conv.participantType === 'provider');
        break;
      case 'active':
        filtered = filtered.filter(conv => conv.status === 'active');
        break;
      default:
        break;
    }
    
    // Apply sorting
    switch (sortBy) {
      case 'recent':
        filtered.sort((a, b) => new Date(b.lastActivity) - new Date(a.lastActivity));
        break;
      case 'unread':
        filtered.sort((a, b) => b.unreadCount - a.unreadCount);
        break;
      case 'priority':
        const priorityOrder = { urgent: 4, high: 3, normal: 2, low: 1 };
        filtered.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
        break;
      case 'name':
        filtered.sort((a, b) => a.participantName.localeCompare(b.participantName));
        break;
      default:
        break;
    }
    
    setFilteredConversations(filtered);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadConversations();
    setRefreshing(false);
  };

  const toggleMenu = (menuName) => {
    setMenuVisible(prev => ({
      ...prev,
      [menuName]: !prev[menuName],
    }));
  };

  const handleConversationPress = (conversation) => {
    // Mark as read when opening
    if (conversation.unreadCount > 0) {
      setConversations(prev => 
        prev.map(conv => 
          conv._id === conversation._id 
            ? { ...conv, unreadCount: 0 }
            : conv
        )
      );
    }
    
    navigation.navigate('ChatScreen', {
      conversationId: conversation._id,
      participantName: conversation.participantName,
      participantType: conversation.participantType,
      participantId: conversation.participantId,
    });
  };

  const handleNewMessage = () => {
    navigation.navigate('MessageComposer', {
      mode: 'new',
    });
  };

  const handleArchiveConversation = async (conversationId) => {
    try {
      // Mock API call to archive conversation
      console.log('Archiving conversation:', conversationId);
      
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setConversations(prev => 
        prev.map(conv => 
          conv._id === conversationId 
            ? { ...conv, status: 'archived' }
            : conv
        )
      );
      
      Alert.alert('Success', 'Conversation archived');
    } catch (error) {
      console.error('Error archiving conversation:', error);
      Alert.alert('Error', 'Failed to archive conversation');
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return '#ff4444';
      case 'high': return '#ff8800';
      case 'normal': return '#4CAF50';
      case 'low': return '#666';
      default: return '#666';
    }
  };

  const getParticipantIcon = (participantType) => {
    return participantType === 'patient' ? 'person' : 'medical';
  };

  const formatMessageTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    
    const minutesAgo = differenceInMinutes(now, date);
    const hoursAgo = differenceInHours(now, date);
    const daysAgo = differenceInDays(now, date);
    
    if (minutesAgo < 1) return 'Just now';
    if (minutesAgo < 60) return `${minutesAgo}m ago`;
    if (hoursAgo < 24) return `${hoursAgo}h ago`;
    if (daysAgo === 1) return 'Yesterday';
    if (daysAgo < 7) return `${daysAgo}d ago`;
    return format(date, 'MMM d');
  };

  const renderConversationCard = ({ item: conversation }) => {
    return (
      <TouchableOpacity
        onPress={() => handleConversationPress(conversation)}
        activeOpacity={0.7}
      >
        <Card style={[
          styles.conversationCard,
          conversation.unreadCount > 0 && styles.unreadCard,
          conversation.priority === 'urgent' && styles.urgentCard,
        ]}>
          <Card.Content style={styles.conversationContent}>
            <View style={styles.conversationHeader}>
              <View style={styles.participantInfo}>
                <View style={styles.avatarContainer}>
                  {conversation.participantAvatar ? (
                    <Avatar.Image 
                      size={48} 
                      source={{ uri: conversation.participantAvatar }}
                    />
                  ) : (
                    <Avatar.Icon
                      size={48}
                      icon={getParticipantIcon(conversation.participantType)}
                      style={[
                        styles.participantAvatar,
                        { backgroundColor: colors.primary + '20' },
                      ]}
                    />
                  )}
                  
                  {conversation.unreadCount > 0 && (
                    <Badge
                      style={styles.unreadBadge}
                      size={18}
                    >
                      {conversation.unreadCount}
                    </Badge>
                  )}
                </View>
                
                <View style={styles.participantDetails}>
                  <View style={styles.nameRow}>
                    <Text style={styles.participantName}>
                      {conversation.participantName}
                    </Text>
                    
                    {conversation.priority === 'urgent' && (
                      <Chip
                        mode="flat"
                        style={styles.urgentChip}
                        textStyle={styles.urgentChipText}
                        icon="alert-circle"
                      >
                        URGENT
                      </Chip>
                    )}
                  </View>
                  
                  <Text style={styles.participantType}>
                    {conversation.participantType === 'patient' ? 'Patient' : 'Provider'} • 
                    Assigned to {conversation.assignedProvider}
                  </Text>
                </View>
              </View>
              
              <View style={styles.conversationMeta}>
                <Text style={styles.messageTime}>
                  {formatMessageTime(conversation.lastMessage.timestamp)}
                </Text>
                
                <View style={styles.messageStatus}>
                  {conversation.isEncrypted && (
                    <Ionicons 
                      name="lock-closed" 
                      size={12} 
                      color={colors.primary} 
                      style={styles.encryptionIcon}
                    />
                  )}
                  
                  <Ionicons 
                    name="chevron-forward" 
                    size={16} 
                    color={colors.textSecondary}
                  />
                </View>
              </View>
            </View>
            
            <View style={styles.lastMessage}>
              <Text 
                style={[
                  styles.messagePreview,
                  conversation.unreadCount > 0 && styles.unreadMessagePreview,
                ]}
                numberOfLines={2}
              >
                {conversation.lastMessage.senderName === conversation.participantName 
                  ? conversation.lastMessage.content
                  : `You: ${conversation.lastMessage.content}`
                }
              </Text>
            </View>
            
            {conversation.tags.length > 0 && (
              <View style={styles.tagsContainer}>
                {conversation.tags.slice(0, 3).map((tag, index) => (
                  <Chip
                    key={index}
                    mode="flat"
                    style={styles.tagChip}
                    textStyle={styles.tagChipText}
                  >
                    {tag}
                  </Chip>
                ))}
                {conversation.tags.length > 3 && (
                  <Text style={styles.moreTags}>+{conversation.tags.length - 3} more</Text>
                )}
              </View>
            )}
          </Card.Content>
        </Card>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="chatbubbles-outline" size={64} color={colors.primary} />
      <Text style={styles.emptyTitle}>No Conversations</Text>
      <Text style={styles.emptySubtitle}>
        {searchQuery || filterType !== 'all'
          ? 'No conversations match your current filters'
          : 'Start a new conversation with patients or providers'
        }
      </Text>
      
      {!searchQuery && filterType === 'all' && (
        <Button
          mode="contained"
          onPress={handleNewMessage}
          style={styles.newMessageButton}
          icon="plus"
        >
          New Message
        </Button>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading conversations...</Text>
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
        <Text style={styles.title}>Messages</Text>
        <Text style={styles.subtitle}>Secure patient and provider communication</Text>
        
        <View style={styles.statisticsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{messageStats.total}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={[styles.statCard, messageStats.unread > 0 && styles.unreadStatCard]}>
            <Text style={[
              styles.statNumber, 
              messageStats.unread > 0 && styles.unreadStatNumber
            ]}>
              {messageStats.unread}
            </Text>
            <Text style={styles.statLabel}>Unread</Text>
          </View>
          <View style={[styles.statCard, messageStats.urgent > 0 && styles.urgentStatCard]}>
            <Text style={[
              styles.statNumber,
              messageStats.urgent > 0 && styles.urgentStatNumber
            ]}>
              {messageStats.urgent}
            </Text>
            <Text style={styles.statLabel}>Urgent</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{messageStats.today}</Text>
            <Text style={styles.statLabel}>Today</Text>
          </View>
        </View>
      </View>

      {/* Search and Filters */}
      <View style={styles.searchSection}>
        <SearchBar
          placeholder="Search conversations, participants, or content..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
        />
        
        <View style={styles.filtersRow}>
          <Menu
            visible={menuVisible.filter}
            onDismiss={() => toggleMenu('filter')}
            anchor={
              <TouchableOpacity
                style={styles.filterButton}
                onPress={() => toggleMenu('filter')}
              >
                <Text style={styles.filterButtonText}>
                  {filterType === 'all' ? 'All Messages' : filterType.charAt(0).toUpperCase() + filterType.slice(1)}
                </Text>
                <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
              </TouchableOpacity>
            }
          >
            <Menu.Item
              onPress={() => { setFilterType('all'); toggleMenu('filter'); }}
              title="All Messages"
            />
            <Menu.Item
              onPress={() => { setFilterType('unread'); toggleMenu('filter'); }}
              title="Unread"
            />
            <Menu.Item
              onPress={() => { setFilterType('urgent'); toggleMenu('filter'); }}
              title="Urgent"
            />
            <Menu.Item
              onPress={() => { setFilterType('patients'); toggleMenu('filter'); }}
              title="Patients"
            />
            <Menu.Item
              onPress={() => { setFilterType('providers'); toggleMenu('filter'); }}
              title="Providers"
            />
            <Menu.Item
              onPress={() => { setFilterType('active'); toggleMenu('filter'); }}
              title="Active"
            />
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
              onPress={() => { setSortBy('recent'); toggleMenu('sort'); }}
              title="Most Recent"
            />
            <Menu.Item
              onPress={() => { setSortBy('unread'); toggleMenu('sort'); }}
              title="Unread First"
            />
            <Menu.Item
              onPress={() => { setSortBy('priority'); toggleMenu('sort'); }}
              title="Priority"
            />
            <Menu.Item
              onPress={() => { setSortBy('name'); toggleMenu('sort'); }}
              title="Name A-Z"
            />
          </Menu>
        </View>
      </View>

      {/* Conversations List */}
      <FlatList
        data={filteredConversations}
        renderItem={renderConversationCard}
        keyExtractor={(item) => item._id}
        style={styles.conversationsList}
        contentContainerStyle={filteredConversations.length === 0 ? styles.emptyContainer : null}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      />

      {/* New Message FAB */}
      <FAB
        icon="plus"
        onPress={handleNewMessage}
        style={styles.fab}
        color="white"
      />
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
  unreadStatCard: {
    backgroundColor: '#fff5f5',
  },
  urgentStatCard: {
    backgroundColor: '#fff5f5',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
  },
  unreadStatNumber: {
    color: '#ff8800',
  },
  urgentStatNumber: {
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
  conversationsList: {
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
    marginBottom: spacing.lg,
  },
  newMessageButton: {
    backgroundColor: colors.primary,
  },
  conversationCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
  },
  unreadCard: {
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  urgentCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#ff4444',
  },
  conversationContent: {
    padding: spacing.md,
  },
  conversationHeader: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  participantInfo: {
    flex: 1,
    flexDirection: 'row',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: spacing.md,
  },
  participantAvatar: {
    backgroundColor: colors.primary + '20',
  },
  unreadBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: colors.primary,
  },
  participantDetails: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  participantName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    flex: 1,
  },
  urgentChip: {
    height: 20,
    backgroundColor: '#ff4444',
  },
  urgentChipText: {
    fontSize: 8,
    color: 'white',
    fontWeight: 'bold',
  },
  participantType: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  conversationMeta: {
    alignItems: 'flex-end',
  },
  messageTime: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  messageStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  encryptionIcon: {
    marginRight: spacing.xs,
  },
  lastMessage: {
    marginBottom: spacing.sm,
  },
  messagePreview: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  unreadMessagePreview: {
    color: colors.text,
    fontWeight: '500',
  },
  tagsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  tagChip: {
    height: 20,
    backgroundColor: colors.primary + '10',
  },
  tagChipText: {
    fontSize: 10,
    color: colors.primary,
  },
  moreTags: {
    fontSize: 10,
    color: colors.textSecondary,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary,
  },
});