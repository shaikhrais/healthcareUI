import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, Platform } from 'react-native';
import { Text, Card, Title, Paragraph, Avatar, Searchbar, FAB, Portal, Modal, Button, TextInput, Chip } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import MessagingController from '../../controllers/messaging/MessagingController';
import BaseView from '../../views/BaseView';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import NetInfo from '@react-native-community/netinfo';

class MessagingScreen extends BaseView {
  constructor(props) {
    super(props);
    this.controller = new MessagingController();
    this.state = {
      ...this.state,
      conversations: [],
      filteredConversations: [],
      loading: false,
      refreshing: false,
      searchQuery: '',
      showNewMessageModal: false,
      availableProviders: [],
      selectedProvider: null,
      isOnline: true,
      syncing: false
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.setupController();
    this.checkNetworkStatus();
    this.loadInitialData();
  }

  componentWillUnmount() {
    super.componentWillUnmount();
    this.controller.cleanup();
  }

  setupController() {
    this.controller.on('loading', (loading) => this.setState({ loading }));
    this.controller.on('conversationsLoaded', (conversations) => {
      this.setState({
        conversations,
        filteredConversations: conversations
      });
    });
    this.controller.on('conversationCreated', (conversation) => {
      this.setState(prevState => ({
        conversations: [conversation, ...prevState.conversations],
        filteredConversations: [conversation, ...prevState.filteredConversations],
        showNewMessageModal: false,
        selectedProvider: null
      }));
      // Navigate to the new conversation
      this.navigateToChat(conversation);
    });
    this.controller.on('conversationArchived', (conversationId) => {
      this.setState(prevState => ({
        conversations: prevState.conversations.filter(c => c.id !== conversationId),
        filteredConversations: prevState.filteredConversations.filter(c => c.id !== conversationId)
      }));
    });
    this.controller.on('syncComplete', (count) => {
      this.setState({ syncing: false });
      this.showMessage(`${count} conversations synced`, 'success');
    });
    this.controller.on('showMessage', (message) => this.showMessage(message.message, message.type));
  }

  async checkNetworkStatus() {
    const networkState = await NetInfo.fetch();
    this.setState({ isOnline: networkState.isConnected });

    // Listen for network changes
    this.unsubscribe = NetInfo.addEventListener(state => {
      this.setState({ isOnline: state.isConnected });
      if (state.isConnected && !this.state.syncing) {
        // Auto-sync when coming back online
        this.syncOfflineMessages();
      }
    });
  }

  async loadInitialData() {
    try {
      const userId = this.getCurrentUserId();
      await this.controller.initializeMessaging(userId, 'patient');
    } catch (error) {
      this.showMessage('Failed to load conversations', 'error');
    }
  }

  getCurrentUserId() {
    // Get from auth context or navigation params
    return this.props.route?.params?.userId || 'current_user';
  }

  handleSearch = (query) => {
    this.setState({ searchQuery: query });

    if (query.trim() === '') {
      this.setState({ filteredConversations: this.state.conversations });
    } else {
      const filtered = this.state.conversations.filter(conversation =>
        conversation.displayName.toLowerCase().includes(query.toLowerCase()) ||
        conversation.lastMessage?.content?.toLowerCase().includes(query.toLowerCase())
      );
      this.setState({ filteredConversations: filtered });
    }
  };

  handleRefresh = async () => {
    this.setState({ refreshing: true });
    await this.loadInitialData();
    this.setState({ refreshing: false });
  };

  navigateToChat = (conversation) => {
    this.props.navigation.navigate('Chat', {
      conversationId: conversation.id,
      conversationName: conversation.displayName,
      participants: conversation.participants
    });
  };

  handleNewMessage = async () => {
    try {
      this.setState({ showNewMessageModal: true });
      const providers = await this.controller.getAvailableProviders();
      this.setState({ availableProviders: providers });
    } catch (error) {
      this.showMessage('Failed to load providers', 'error');
    }
  };

  handleProviderSelect = (provider) => {
    this.setState({ selectedProvider: provider });
  };

  handleStartConversation = async () => {
    if (!this.state.selectedProvider) {
      this.showMessage('Please select a provider', 'warning');
      return;
    }

    try {
      await this.controller.createNewConversation(
        this.state.selectedProvider.id,
        'provider'
      );
    } catch (error) {
      this.showMessage('Failed to start conversation', 'error');
    }
  };

  handleArchiveConversation = async (conversationId) => {
    try {
      await this.controller.archiveConversation(conversationId);
    } catch (error) {
      this.showMessage('Failed to archive conversation', 'error');
    }
  };

  syncOfflineMessages = async () => {
    this.setState({ syncing: true });
    await this.controller.syncOfflineMessages();
  };

  renderConversationItem = ({ item }) => {
    const hasUnread = item.unreadCount > 0;

    return (
      <Card
        style={[styles.conversationCard, hasUnread && styles.unreadCard]}
        onPress={() => this.navigateToChat(item)}
      >
        <Card.Content style={styles.conversationContent}>
          <Avatar.Text
            size={50}
            label={item.displayName.split(' ').map(n => n[0]).join('').toUpperCase()}
            style={styles.avatar}
          />
          <View style={styles.conversationInfo}>
            <View style={styles.conversationHeader}>
              <Title style={[styles.conversationName, hasUnread && styles.unreadText]}>
                {item.displayName}
              </Title>
              <Text style={styles.timestamp}>
                {item.lastMessageTime}
              </Text>
            </View>
            <Paragraph
              numberOfLines={1}
              style={[styles.lastMessage, hasUnread && styles.unreadText]}
            >
              {item.lastMessage?.content || 'No messages yet'}
            </Paragraph>
          </View>
          {hasUnread && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadCount}>{item.unreadCount}</Text>
            </View>
          )}
        </Card.Content>
      </Card>
    );
  };

  renderEmptyState() {
    return (
      <View style={styles.emptyContainer}>
        <MaterialCommunityIcons name="message-outline" size={64} color="#BDBDBD" />
        <Title style={styles.emptyTitle}>No conversations yet</Title>
        <Paragraph style={styles.emptyText}>
          Start a conversation with your healthcare provider to get started.
        </Paragraph>
      </View>
    );
  }

  renderNewMessageModal() {
    const { showNewMessageModal, availableProviders, selectedProvider } = this.state;

    return (
      <Portal>
        <Modal
          visible={showNewMessageModal}
          onDismiss={() => this.setState({ showNewMessageModal: false, selectedProvider: null })}
          contentContainerStyle={styles.modalContainer}
        >
          <Title style={styles.modalTitle}>Start New Conversation</Title>
          <Text style={styles.modalSubtitle}>Select a healthcare provider</Text>

          <FlatList
            data={availableProviders}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <Card
                style={[
                  styles.providerCard,
                  selectedProvider?.id === item.id && styles.selectedProviderCard
                ]}
                onPress={() => this.handleProviderSelect(item)}
              >
                <Card.Content style={styles.providerContent}>
                  <Avatar.Text
                    size={40}
                    label={`${item.firstName[0]}${item.lastName[0]}`}
                    style={styles.providerAvatar}
                  />
                  <View style={styles.providerInfo}>
                    <Text style={styles.providerName}>
                      Dr. {item.firstName} {item.lastName}
                    </Text>
                    <Text style={styles.providerSpecialty}>
                      {item.specialty}
                    </Text>
                  </View>
                  {selectedProvider?.id === item.id && (
                    <MaterialCommunityIcons name="check-circle" size={24} color="#4CAF50" />
                  )}
                </Card.Content>
              </Card>
            )}
            style={styles.providersList}
          />

          <View style={styles.modalActions}>
            <Button
              onPress={() => this.setState({ showNewMessageModal: false, selectedProvider: null })}
              style={styles.cancelButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={this.handleStartConversation}
              disabled={!selectedProvider}
              style={styles.startButton}
            >
              Start Conversation
            </Button>
          </View>
        </Modal>
      </Portal>
    );
  }

  renderHeader() {
    const { isOnline, syncing } = this.state;

    return (
      <View style={styles.header}>
        <Title style={styles.headerTitle}>Messages</Title>
        {!isOnline && (
          <Chip icon="wifi-off" style={styles.offlineChip}>
            Offline Mode
          </Chip>
        )}
        {syncing && (
          <Chip icon="sync" style={styles.syncingChip}>
            Syncing...
          </Chip>
        )}
      </View>
    );
  }

  render() {
    const { filteredConversations, loading, refreshing, searchQuery } = this.state;

    return (
      <SafeAreaView style={styles.container}>
        {/* Header */}
        {this.renderHeader()}

        {/* Search Bar */}
        <Searchbar
          placeholder="Search conversations..."
          onChangeText={this.handleSearch}
          value={searchQuery}
          style={styles.searchBar}
        />

        {/* Conversations List */}
        <FlatList
          data={filteredConversations}
          keyExtractor={(item) => item.id.toString()}
          renderItem={this.renderConversationItem}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={this.handleRefresh} />
          }
          ListEmptyComponent={!loading && this.renderEmptyState()}
          contentContainerStyle={filteredConversations.length === 0 && styles.emptyList}
          style={styles.conversationsList}
        />

        {/* New Message Modal */}
        {this.renderNewMessageModal()}

        {/* FAB for New Message */}
        <FAB
          icon="plus"
          onPress={this.handleNewMessage}
          style={styles.fab}
        />

        {/* Loading Overlay */}
        {loading && (
          <View style={styles.loadingOverlay}>
            <Text>Loading conversations...</Text>
          </View>
        )}
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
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
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  offlineChip: {
    backgroundColor: '#FFF3E0',
  },
  syncingChip: {
    backgroundColor: '#E3F2FD',
  },
  searchBar: {
    margin: 16,
    marginTop: 8,
    marginBottom: 8,
  },
  conversationsList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  conversationCard: {
    marginBottom: 8,
    borderRadius: 12,
  },
  unreadCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  conversationContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    marginRight: 12,
  },
  conversationInfo: {
    flex: 1,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  conversationName: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  unreadText: {
    fontWeight: 'bold',
    color: '#1976D2',
  },
  timestamp: {
    fontSize: 12,
    color: '#666',
  },
  lastMessage: {
    fontSize: 14,
    color: '#666',
  },
  unreadBadge: {
    backgroundColor: '#2196F3',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  unreadCount: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    lineHeight: 24,
  },
  emptyList: {
    flexGrow: 1,
  },
  modalContainer: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 12,
    maxHeight: '80%',
  },
  modalTitle: {
    textAlign: 'center',
    marginBottom: 8,
    padding: 16,
    paddingBottom: 0,
  },
  modalSubtitle: {
    textAlign: 'center',
    color: '#666',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  providersList: {
    maxHeight: 300,
    marginHorizontal: 16,
  },
  providerCard: {
    marginBottom: 8,
  },
  selectedProviderCard: {
    borderColor: '#2196F3',
    borderWidth: 2,
  },
  providerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  providerAvatar: {
    marginRight: 12,
  },
  providerInfo: {
    flex: 1,
  },
  providerName: {
    fontSize: 16,
    fontWeight: '600',
  },
  providerSpecialty: {
    fontSize: 14,
    color: '#666',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
  },
  cancelButton: {
    flex: 1,
    marginRight: 8,
  },
  startButton: {
    flex: 1,
    marginLeft: 8,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default MessagingScreen;