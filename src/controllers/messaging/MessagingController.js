import BaseController from '../BaseController.js';
import MessageModel from '../messaging/MessageModel.js';
import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import NetInfo from '@react-native-community/netinfo';

class MessagingController extends BaseController {
  constructor() {
    super();
    this.model = new MessageModel();
    this.currentConversationId = null;
    this.currentUserId = null;
    this.currentUserType = 'patient';
    this.typingTimeouts = new Map();
    this.realTimeSubscriptions = new Map();
  }

  // Initialize messaging system
  async initializeMessaging(userId, userType = 'patient') {
    try {
      this.currentUserId = userId;
      this.currentUserType = userType;

      this.emit('loading', true);

      // Check network status
      const networkState = await NetInfo.fetch();
      this.isOnline = networkState.isConnected;

      // Load conversations
      const conversations = await this.loadConversations();

      this.emit('conversationsLoaded', conversations);
      this.emit('loading', false);

      return conversations;
    } catch (error) {
      this.handleError(error, 'Failed to initialize messaging');
      this.emit('loading', false);
      throw error;
    }
  }

  // Load conversations
  async loadConversations() {
    try {
      const conversations = await this.model.getConversations(this.currentUserId, this.currentUserType);

      // Enhance conversations with display names and unread counts
      const enhancedConversations = conversations.map(conversation => ({
        ...conversation,
        displayName: this.model.getConversationDisplayName(conversation, this.currentUserId, this.currentUserType),
        unreadCount: this.model.getUnreadCount(conversation, this.currentUserId),
        lastMessageTime: conversation.lastMessage ? this.model.formatMessageTime(conversation.lastMessage.timestamp) : null
      }));

      return enhancedConversations;
    } catch (error) {
      throw this.handleError(error, 'Failed to load conversations');
    }
  }

  // Load messages for a conversation
  async loadConversationMessages(conversationId, page = 1) {
    try {
      this.currentConversationId = conversationId;
      this.emit('loading', true);

      const messages = await this.model.getMessages(conversationId, page);

      // Mark messages as read
      const unreadMessageIds = messages
        .filter(msg => !this.model.isMessageFromCurrentUser(msg, this.currentUserId) && msg.status !== 'read')
        .map(msg => msg.id);

      if (unreadMessageIds.length > 0) {
        await this.model.markMessagesAsRead(conversationId, unreadMessageIds, this.currentUserId);
      }

      // Enhance messages with formatting
      const enhancedMessages = messages.map(message => ({
        ...message,
        formattedTime: this.model.formatMessageTime(message.timestamp),
        isFromCurrentUser: this.model.isMessageFromCurrentUser(message, this.currentUserId)
      }));

      this.emit('messagesLoaded', enhancedMessages);

      // Subscribe to real-time updates for this conversation
      this.subscribeToConversation(conversationId);

      return enhancedMessages;
    } catch (error) {
      this.handleError(error, 'Failed to load conversation messages');
    } finally {
      this.emit('loading', false);
    }
  }

  // Send text message
  async sendTextMessage(text) {
    try {
      if (!this.currentConversationId) {
        throw new Error('No active conversation');
      }

      // Validate message content
      const validation = this.model.validateMessageContent(text);
      if (!validation.isValid) {
        this.emit('validationError', validation.errors);
        return;
      }

      this.emit('sending', true);

      const message = await this.model.sendTextMessage(
        this.currentConversationId,
        text,
        this.currentUserId,
        this.currentUserType
      );

      this.emit('messageSent', message);
      this.emit('showMessage', {
        type: 'success',
        message: 'Message sent successfully'
      });

      return message;
    } catch (error) {
      this.handleError(error, 'Failed to send message');

      // Save offline if network error
      if (!this.isOnline) {
        await this.model.saveMessageOffline(this.currentConversationId, {
          type: 'text',
          content: text,
          senderId: this.currentUserId,
          senderType: this.currentUserType
        });

        this.emit('messageSavedOffline', { content: text });
        this.emit('showMessage', {
          type: 'info',
          message: 'Message saved offline. Will send when online.'
        });
      } else {
        this.emit('showMessage', {
          type: 'error',
          message: error.message
        });
      }
    } finally {
      this.emit('sending', false);
    }
  }

  // Send image message
  async sendImageMessage(imageUri, caption = '') {
    try {
      if (!this.currentConversationId) {
        throw new Error('No active conversation');
      }

      this.emit('sending', true);

      const message = await this.model.sendImageMessage(
        this.currentConversationId,
        imageUri,
        caption,
        this.currentUserId,
        this.currentUserType
      );

      this.emit('messageSent', message);
      this.emit('showMessage', {
        type: 'success',
        message: 'Image sent successfully'
      });

      return message;
    } catch (error) {
      this.handleError(error, 'Failed to send image');

      if (!this.isOnline) {
        this.emit('showMessage', {
          type: 'info',
          message: 'Image saved offline. Will send when online.'
        });
      } else {
        this.emit('showMessage', {
          type: 'error',
          message: error.message
        });
      }
    } finally {
      this.emit('sending', false);
    }
  }

  // Send document message
  async sendDocumentMessage(fileUri, fileName) {
    try {
      if (!this.currentConversationId) {
        throw new Error('No active conversation');
      }

      this.emit('sending', true);

      const message = await this.model.sendDocumentMessage(
        this.currentConversationId,
        fileUri,
        fileName,
        this.currentUserId,
        this.currentUserType
      );

      this.emit('messageSent', message);
      this.emit('showMessage', {
        type: 'success',
        message: 'Document sent successfully'
      });

      return message;
    } catch (error) {
      this.handleError(error, 'Failed to send document');

      if (!this.isOnline) {
        this.emit('showMessage', {
          type: 'info',
          message: 'Document saved offline. Will send when online.'
        });
      } else {
        this.emit('showMessage', {
          type: 'error',
          message: error.message
        });
      }
    } finally {
      this.emit('sending', false);
    }
  }

  // Create new conversation
  async createNewConversation(participantId, participantType = 'provider') {
    try {
      this.emit('creating', true);

      const participants = [
        { id: this.currentUserId, type: this.currentUserType },
        { id: participantId, type: participantType }
      ];

      const conversation = await this.model.createConversation(
        participants,
        this.currentUserId,
        this.currentUserType
      );

      this.emit('conversationCreated', conversation);
      this.emit('showMessage', {
        type: 'success',
        message: 'Conversation created successfully'
      });

      return conversation;
    } catch (error) {
      this.handleError(error, 'Failed to create conversation');
      this.emit('showMessage', {
        type: 'error',
        message: error.message
      });
    } finally {
      this.emit('creating', false);
    }
  }

  // Archive conversation
  async archiveConversation(conversationId) {
    try {
      await this.model.archiveConversation(conversationId, this.currentUserId);

      this.emit('conversationArchived', conversationId);
      this.emit('showMessage', {
        type: 'success',
        message: 'Conversation archived'
      });
    } catch (error) {
      this.handleError(error, 'Failed to archive conversation');
      this.emit('showMessage', {
        type: 'error',
        message: error.message
      });
    }
  }

  // Delete message
  async deleteMessage(messageId) {
    try {
      await this.model.deleteMessage(messageId, this.currentUserId);

      this.emit('messageDeleted', messageId);
      this.emit('showMessage', {
        type: 'success',
        message: 'Message deleted'
      });
    } catch (error) {
      this.handleError(error, 'Failed to delete message');
      this.emit('showMessage', {
        type: 'error',
        message: error.message
      });
    }
  }

  // Search messages
  async searchMessages(query) {
    try {
      if (!this.currentConversationId) {
        throw new Error('No active conversation');
      }

      this.emit('searching', true);

      const results = await this.model.searchMessages(
        this.currentConversationId,
        query,
        this.currentUserId
      );

      this.emit('searchResults', results);
      return results;
    } catch (error) {
      this.handleError(error, 'Failed to search messages');
    } finally {
      this.emit('searching', false);
    }
  }

  // Handle typing indicator
  handleTyping(isTyping) {
    if (!this.currentConversationId) return;

    // Clear existing timeout
    const timeoutKey = `typing_${this.currentConversationId}`;
    if (this.typingTimeouts.has(timeoutKey)) {
      clearTimeout(this.typingTimeouts.get(timeoutKey));
    }

    // Send typing indicator
    this.model.sendTypingIndicator(this.currentConversationId, this.currentUserId, isTyping);

    // Set timeout to stop typing indicator
    if (isTyping) {
      const timeout = setTimeout(() => {
        this.model.sendTypingIndicator(this.currentConversationId, this.currentUserId, false);
        this.typingTimeouts.delete(timeoutKey);
      }, 3000);

      this.typingTimeouts.set(timeoutKey, timeout);
    }
  }

  // Pick image from camera
  async pickImageFromCamera() {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

      if (permissionResult.granted === false) {
        throw new Error('Camera permission is required to take photos');
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        return result.assets[0];
      }

      return null;
    } catch (error) {
      this.handleError(error, 'Failed to capture image');
      throw error;
    }
  }

  // Pick image from gallery
  async pickImageFromGallery() {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (permissionResult.granted === false) {
        throw new Error('Gallery permission is required to select photos');
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        return result.assets[0];
      }

      return null;
    } catch (error) {
      this.handleError(error, 'Failed to pick image');
      throw error;
    }
  }

  // Pick document
  async pickDocument() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
        multiple: false
      });

      if (result.type === 'success') {
        return result;
      }

      return null;
    } catch (error) {
      this.handleError(error, 'Failed to pick document');
      throw error;
    }
  }

  // Download attachment
  async downloadAttachment(attachmentId, fileName) {
    try {
      this.emit('downloading', true);

      const fileUri = await this.model.downloadAttachment(attachmentId, fileName);

      this.emit('attachmentDownloaded', { fileUri, fileName });
      this.emit('showMessage', {
        type: 'success',
        message: 'Attachment downloaded successfully'
      });

      return fileUri;
    } catch (error) {
      this.handleError(error, 'Failed to download attachment');
      this.emit('showMessage', {
        type: 'error',
        message: error.message
      });
    } finally {
      this.emit('downloading', false);
    }
  }

  // Sync offline messages when coming back online
  async syncOfflineMessages() {
    try {
      this.emit('syncing', true);

      const syncedCount = await this.model.syncOfflineMessages();

      if (syncedCount > 0) {
        this.emit('syncComplete', syncedCount);
        this.emit('showMessage', {
          type: 'success',
          message: `${syncedCount} offline messages synced successfully`
        });
      }

      return syncedCount;
    } catch (error) {
      this.handleError(error, 'Failed to sync offline messages');
    } finally {
      this.emit('syncing', false);
    }
  }

  // Real-time subscription management
  subscribeToConversation(conversationId) {
    // Unsubscribe from previous conversation
    if (this.currentConversationId && this.currentConversationId !== conversationId) {
      this.unsubscribeFromConversation(this.currentConversationId);
    }

    // Subscribe to new conversation
    if (!this.realTimeSubscriptions.has(conversationId)) {
      this.model.subscribeToConversation(conversationId, (update) => {
        this.handleRealTimeUpdate(update);
      });
      this.realTimeSubscriptions.set(conversationId, true);
    }
  }

  unsubscribeFromConversation(conversationId) {
    if (this.realTimeSubscriptions.has(conversationId)) {
      this.model.unsubscribeFromConversation(conversationId);
      this.realTimeSubscriptions.delete(conversationId);
    }
  }

  handleRealTimeUpdate(update) {
    switch (update.type) {
      case 'new_message':
        this.emit('newMessage', update.message);
        break;
      case 'message_read':
        this.emit('messageRead', update.messageId);
        break;
      case 'typing_indicator':
        this.emit('typingIndicator', update);
        break;
      case 'conversation_update':
        this.emit('conversationUpdate', update.conversation);
        break;
    }
  }

  // Cleanup when component unmounts
  cleanup() {
    // Clear typing timeouts
    for (const timeout of this.typingTimeouts.values()) {
      clearTimeout(timeout);
    }
    this.typingTimeouts.clear();

    // Unsubscribe from real-time updates
    for (const conversationId of this.realTimeSubscriptions.keys()) {
      this.unsubscribeFromConversation(conversationId);
    }
    this.realTimeSubscriptions.clear();
  }

  // Get conversation participants
  async getConversationParticipants(conversationId) {
    try {
      const participants = await this.model.getConversationParticipants(conversationId);
      return participants;
    } catch (error) {
      this.handleError(error, 'Failed to load conversation participants');
      return [];
    }
  }

  // Get available providers for new conversations
  async getAvailableProviders() {
    try {
      const response = await this.model.apiRequest('/api/providers/available');
      return this.handleResponse(response);
    } catch (error) {
      this.handleError(error, 'Failed to load available providers');
      return [];
    }
  }

  // Validate message before sending
  validateMessage(message) {
    const validation = this.model.validateMessageContent(message);
    return validation;
  }

  // Get message status
  async getMessageStatus(messageId) {
    try {
      const status = await this.model.getMessageStatus(messageId);
      return status;
    } catch (error) {
      this.handleError(error, 'Failed to get message status');
      return null;
    }
  }
}

export default MessagingController;