/**
 * Secure Messaging Screen
 * HIPAA-compliant messaging interface with providers
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  Alert,
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Image,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import CoreLibrary from '../../core/registry';
import { ErrorManager } from '../../shared/ErrorManager';

const SecureMessagingScreen = ({ navigation, route }) => {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [showAttachmentOptions, setShowAttachmentOptions] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredConversations, setFilteredConversations] = useState([]);
  const scrollViewRef = useRef(null);
  const messageInputRef = useRef(null);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation.id);
    }
  }, [selectedConversation]);

  useEffect(() => {
    filterConversations();
  }, [conversations, searchQuery]);

  const loadConversations = async () => {
    try {
      setIsLoading(true);
      const convos = await CoreLibrary.getSecureConversations();
      setConversations(convos);
    } catch (error) {
      ErrorManager.logError({
        component: 'SecureMessagingScreen',
        error: 'Failed to load conversations',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to load conversations. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadMessages = async (conversationId) => {
    try {
      const msgs = await CoreLibrary.getSecureMessages(conversationId);
      setMessages(msgs);
      // Scroll to bottom after loading messages
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (error) {
      ErrorManager.logError({
        component: 'SecureMessagingScreen',
        error: 'Failed to load messages',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to load messages. Please try again.');
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      setIsSending(true);
      const messageData = {
        conversationId: selectedConversation.id,
        content: newMessage.trim(),
        type: 'text',
        timestamp: new Date().toISOString(),
      };

      const result = await CoreLibrary.sendSecureMessage(messageData);

      if (result.success) {
        // Add message to local state
        const newMsg = {
          id: result.messageId,
          ...messageData,
          sender: 'patient',
          status: 'sent',
        };
        setMessages(prev => [...prev, newMsg]);
        setNewMessage('');

        // Update conversation last message
        setConversations(prev => prev.map(conv =>
          conv.id === selectedConversation.id
            ? { ...conv, lastMessage: newMsg, lastMessageTime: newMsg.timestamp, unreadCount: 0 }
            : conv
        ));

        // Scroll to bottom
        setTimeout(() => {
          scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      ErrorManager.logError({
        component: 'SecureMessagingScreen',
        error: 'Failed to send message',
        stack: error.stack
      });
      Alert.alert('Error', 'Failed to send message. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const filterConversations = () => {
    if (!searchQuery.trim()) {
      setFilteredConversations(conversations);
    } else {
      const filtered = conversations.filter(conv =>
        conv.providerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        conv.lastMessage?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredConversations(filtered);
    }
  };

  const formatMessageTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 168) { // 7 days
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const renderConversationItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.conversationItem,
        selectedConversation?.id === item.id && styles.conversationItemSelected
      ]}
      onPress={() => setSelectedConversation(item)}
    >
      <View style={styles.conversationAvatar}>
        <MaterialIcons name="local-hospital" size={24} color="#007AFF" />
      </View>

      <View style={styles.conversationContent}>
        <View style={styles.conversationHeader}>
          <Text style={styles.conversationName} numberOfLines={1}>
            {item.providerName}
          </Text>
          <Text style={styles.conversationTime}>
            {formatMessageTime(item.lastMessageTime)}
          </Text>
        </View>

        <View style={styles.conversationFooter}>
          <Text style={styles.conversationMessage} numberOfLines={1}>
            {item.lastMessage || 'No messages yet'}
          </Text>
          {item.unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadCount}>{item.unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderMessageItem = ({ item }) => (
    <View style={[
      styles.messageContainer,
      item.sender === 'patient' ? styles.messageSent : styles.messageReceived
    ]}>
      {item.type === 'text' ? (
        <Text style={[
          styles.messageText,
          item.sender === 'patient' ? styles.messageTextSent : styles.messageTextReceived
        ]}>
          {item.content}
        </Text>
      ) : item.type === 'image' ? (
        <Image source={{ uri: item.content }} style={styles.messageImage} />
      ) : (
        <View style={styles.messageAttachment}>
          <MaterialIcons name="attach-file" size={20} color="#666" />
          <Text style={styles.attachmentText}>{item.filename}</Text>
        </View>
      )}

      <View style={styles.messageFooter}>
        <Text style={styles.messageTime}>
          {formatMessageTime(item.timestamp)}
        </Text>
        {item.sender === 'patient' && (
          <MaterialIcons
            name={item.status === 'read' ? 'done-all' : 'done'}
            size={16}
            color={item.status === 'read' ? '#007AFF' : '#666'}
          />
        )}
      </View>
    </View>
  );

  const renderAttachmentOptions = () => (
    <View style={styles.attachmentOptions}>
      <TouchableOpacity
        style={styles.attachmentOption}
        onPress={() => {
          // Handle photo library selection
          setShowAttachmentOptions(false);
        }}
      >
        <Ionicons name="images" size={24} color="#007AFF" />
        <Text style={styles.attachmentOptionText}>Photo Library</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.attachmentOption}
        onPress={() => {
          // Handle camera capture
          setShowAttachmentOptions(false);
        }}
      >
        <Ionicons name="camera" size={24} color="#007AFF" />
        <Text style={styles.attachmentOptionText}>Take Photo</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.attachmentOption}
        onPress={() => {
          // Handle document selection
          setShowAttachmentOptions(false);
        }}
      >
        <Ionicons name="document" size={24} color="#007AFF" />
        <Text style={styles.attachmentOptionText}>Documents</Text>
      </TouchableOpacity>
    </View>
  );

  if (isLoading && conversations.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading conversations...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Secure Messages</Text>
        <TouchableOpacity
          style={styles.newMessageButton}
          onPress={() => navigation.navigate('NewMessage')}
        >
          <MaterialIcons name="add" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {/* Conversations List */}
        {!selectedConversation ? (
          <View style={styles.conversationsContainer}>
            {/* Search Bar */}
            <View style={styles.searchContainer}>
              <MaterialIcons name="search" size={20} color="#666" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search conversations..."
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery ? (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <MaterialIcons name="clear" size={20} color="#666" />
                </TouchableOpacity>
              ) : null}
            </View>

            {/* Conversations List */}
            <FlatList
              data={filteredConversations}
              renderItem={renderConversationItem}
              keyExtractor={(item) => item.id}
              style={styles.conversationsList}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <MaterialIcons name="message" size={64} color="#CCC" />
                  <Text style={styles.emptyTitle}>No conversations yet</Text>
                  <Text style={styles.emptyText}>
                    Start a secure conversation with your healthcare provider
                  </Text>
                </View>
              }
            />
          </View>
        ) : (
          /* Chat View */
          <View style={styles.chatContainer}>
            {/* Chat Header */}
            <View style={styles.chatHeader}>
              <TouchableOpacity
                onPress={() => setSelectedConversation(null)}
                style={styles.backToConversations}
              >
                <MaterialIcons name="arrow-back" size={24} color="#333" />
              </TouchableOpacity>

              <View style={styles.chatHeaderInfo}>
                <MaterialIcons name="local-hospital" size={20} color="#007AFF" />
                <Text style={styles.chatHeaderName} numberOfLines={1}>
                  {selectedConversation.providerName}
                </Text>
              </View>

              <TouchableOpacity style={styles.chatMenuButton}>
                <MaterialIcons name="more-vert" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            {/* Messages */}
            <ScrollView
              ref={scrollViewRef}
              style={styles.messagesContainer}
              contentContainerStyle={styles.messagesContent}
              showsVerticalScrollIndicator={false}
            >
              {messages.map((message, index) => (
                <View key={message.id || index}>
                  {renderMessageItem({ item: message })}
                </View>
              ))}
            </ScrollView>

            {/* Message Input */}
            <View style={styles.messageInputContainer}>
              <TouchableOpacity
                style={styles.attachmentButton}
                onPress={() => setShowAttachmentOptions(!showAttachmentOptions)}
              >
                <MaterialIcons name="attach-file" size={24} color="#666" />
              </TouchableOpacity>

              <TextInput
                ref={messageInputRef}
                style={styles.messageInput}
                placeholder="Type a secure message..."
                value={newMessage}
                onChangeText={setNewMessage}
                multiline
                maxLength={1000}
              />

              <TouchableOpacity
                style={[
                  styles.sendButton,
                  (!newMessage.trim() || isSending) && styles.sendButtonDisabled
                ]}
                onPress={sendMessage}
                disabled={!newMessage.trim() || isSending}
              >
                {isSending ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <MaterialIcons name="send" size={20} color="#FFF" />
                )}
              </TouchableOpacity>
            </View>

            {/* Attachment Options */}
            {showAttachmentOptions && renderAttachmentOptions()}
          </View>
        )}
      </View>

      {/* HIPAA Notice */}
      <View style={styles.hipaaNotice}>
        <MaterialIcons name="security" size={16} color="#666" />
        <Text style={styles.hipaaText}>
          All messages are encrypted and HIPAA compliant
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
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
  newMessageButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  conversationsContainer: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    margin: 20,
    marginBottom: 0,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#333',
  },
  conversationsList: {
    flex: 1,
    padding: 20,
  },
  conversationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  conversationItemSelected: {
    backgroundColor: '#F0F8FF',
    borderColor: '#007AFF',
    borderWidth: 1,
  },
  conversationAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F0F8FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  conversationContent: {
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
    color: '#333',
    flex: 1,
  },
  conversationTime: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
  },
  conversationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  conversationMessage: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  unreadBadge: {
    backgroundColor: '#DC3545',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  unreadCount: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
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
    paddingHorizontal: 40,
  },
  chatContainer: {
    flex: 1,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  backToConversations: {
    padding: 8,
  },
  chatHeaderInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
  },
  chatHeaderName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
    flex: 1,
  },
  chatMenuButton: {
    padding: 8,
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  messagesContent: {
    padding: 20,
  },
  messageContainer: {
    marginBottom: 12,
    maxWidth: '80%',
  },
  messageSent: {
    alignSelf: 'flex-end',
  },
  messageReceived: {
    alignSelf: 'flex-start',
  },
  messageText: {
    padding: 12,
    borderRadius: 18,
    fontSize: 16,
    lineHeight: 20,
  },
  messageTextSent: {
    backgroundColor: '#007AFF',
    color: '#FFF',
  },
  messageTextReceived: {
    backgroundColor: '#FFF',
    color: '#333',
  },
  messageImage: {
    width: 200,
    height: 200,
    borderRadius: 12,
  },
  messageAttachment: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  attachmentText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
  },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 4,
    paddingHorizontal: 4,
  },
  messageTime: {
    fontSize: 12,
    color: '#666',
    marginRight: 4,
  },
  messageInputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 20,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  attachmentButton: {
    padding: 12,
    marginRight: 8,
  },
  messageInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#F8F9FA',
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  sendButtonDisabled: {
    backgroundColor: '#CCC',
  },
  attachmentOptions: {
    position: 'absolute',
    bottom: 80,
    left: 20,
    right: 20,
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
  attachmentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  attachmentOptionText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
  },
  hipaaNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  hipaaText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
  },
});

export default SecureMessagingScreen;