import BaseModel from '../BaseModel.js';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as FileSystem from 'expo-file-system';
import * as DocumentPicker from 'expo-document-picker';

class MessageModel extends BaseModel {
  constructor() {
    super();
    this.messageTypes = {
      TEXT: 'text',
      IMAGE: 'image',
      DOCUMENT: 'document',
      AUDIO: 'audio',
      SYSTEM: 'system'
    };

    this.messageStatus = {
      SENDING: 'sending',
      SENT: 'sent',
      DELIVERED: 'delivered',
      READ: 'read',
      FAILED: 'failed'
    };
  }

  // Get all conversations for a user
  async getConversations(userId, userType = 'patient') {
    try {
      const endpoint = `/api/${userType}s/${userId}/conversations`;
      const response = await this.apiRequest(endpoint);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load conversations');
    }
  }

  // Get messages for a specific conversation
  async getMessages(conversationId, page = 1, limit = 50) {
    try {
      const endpoint = `/api/conversations/${conversationId}/messages`;
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString()
      });

      const response = await this.apiRequest(`${endpoint}?${params.toString()}`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load messages');
    }
  }

  // Send a message
  async sendMessage(conversationId, messageData) {
    try {
      const endpoint = `/api/conversations/${conversationId}/messages`;
      const response = await this.apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify({
          ...messageData,
          timestamp: new Date().toISOString(),
          status: this.messageStatus.SENDING
        }),
        headers: {
          'Content-Type': 'application/json'
        }
      });

      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to send message');
    }
  }

  // Send text message
  async sendTextMessage(conversationId, text, senderId, senderType = 'patient') {
    try {
      return await this.sendMessage(conversationId, {
        type: this.messageTypes.TEXT,
        content: text,
        senderId,
        senderType
      });
    } catch (error) {
      throw this.handleError(error, 'Failed to send text message');
    }
  }

  // Send image message
  async sendImageMessage(conversationId, imageUri, caption = '', senderId, senderType = 'patient') {
    try {
      const formData = new FormData();

      // Get file info
      const fileInfo = await FileSystem.getInfoAsync(imageUri);
      const fileName = `image_${Date.now()}.jpg`;

      formData.append('file', {
        uri: imageUri,
        name: fileName,
        type: 'image/jpeg'
      });
      formData.append('type', this.messageTypes.IMAGE);
      formData.append('caption', caption);
      formData.append('senderId', senderId);
      formData.append('senderType', senderType);

      const endpoint = `/api/conversations/${conversationId}/messages`;
      const response = await this.apiRequest(endpoint, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });

      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to send image message');
    }
  }

  // Send document message
  async sendDocumentMessage(conversationId, fileUri, fileName, senderId, senderType = 'patient') {
    try {
      const formData = new FormData();

      formData.append('file', {
        uri: fileUri,
        name: fileName,
        type: this.getFileType(fileName)
      });
      formData.append('type', this.messageTypes.DOCUMENT);
      formData.append('originalFileName', fileName);
      formData.append('senderId', senderId);
      formData.append('senderType', senderType);

      const endpoint = `/api/conversations/${conversationId}/messages`;
      const response = await this.apiRequest(endpoint, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });

      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to send document message');
    }
  }

  // Mark messages as read
  async markMessagesAsRead(conversationId, messageIds, userId) {
    try {
      const endpoint = `/api/conversations/${conversationId}/read`;
      const response = await this.apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify({
          messageIds,
          userId,
          readAt: new Date().toISOString()
        }),
        headers: {
          'Content-Type': 'application/json'
        }
      });

      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to mark messages as read');
    }
  }

  // Create new conversation
  async createConversation(participants, initiatorId, initiatorType = 'patient') {
    try {
      const endpoint = '/api/conversations';
      const response = await this.apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify({
          participants,
          initiatorId,
          initiatorType,
          createdAt: new Date().toISOString()
        }),
        headers: {
          'Content-Type': 'application/json'
        }
      });

      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to create conversation');
    }
  }

  // Get conversation participants
  async getConversationParticipants(conversationId) {
    try {
      const response = await this.apiRequest(`/api/conversations/${conversationId}/participants`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load conversation participants');
    }
  }

  // Archive conversation
  async archiveConversation(conversationId, userId) {
    try {
      const response = await this.apiRequest(`/api/conversations/${conversationId}/archive`, {
        method: 'POST',
        body: JSON.stringify({ userId }),
        headers: {
          'Content-Type': 'application/json'
        }
      });

      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to archive conversation');
    }
  }

  // Delete message (soft delete)
  async deleteMessage(messageId, userId) {
    try {
      const response = await this.apiRequest(`/api/messages/${messageId}/delete`, {
        method: 'POST',
        body: JSON.stringify({ userId }),
        headers: {
          'Content-Type': 'application/json'
        }
      });

      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to delete message');
    }
  }

  // Search messages in conversation
  async searchMessages(conversationId, query, userId) {
    try {
      const endpoint = `/api/conversations/${conversationId}/search`;
      const params = new URLSearchParams({
        q: query,
        userId
      });

      const response = await this.apiRequest(`${endpoint}?${params.toString()}`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to search messages');
    }
  }

  // Get message delivery status
  async getMessageStatus(messageId) {
    try {
      const response = await this.apiRequest(`/api/messages/${messageId}/status`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to get message status');
    }
  }

  // Upload attachment for message
  async uploadAttachment(conversationId, fileUri, fileName, fileType) {
    try {
      const formData = new FormData();

      formData.append('file', {
        uri: fileUri,
        name: fileName,
        type: fileType
      });

      const response = await this.apiRequest(`/api/conversations/${conversationId}/attachments`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });

      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to upload attachment');
    }
  }

  // Download attachment
  async downloadAttachment(attachmentId, fileName) {
    try {
      const response = await this.apiRequest(`/api/attachments/${attachmentId}/download`, {
        responseType: 'blob'
      });

      // Save to device
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(fileUri, response.data, {
        encoding: FileSystem.EncodingType.Base64
      });

      return fileUri;
    } catch (error) {
      throw this.handleError(error, 'Failed to download attachment');
    }
  }

  // Get typing indicators
  async sendTypingIndicator(conversationId, userId, isTyping) {
    try {
      const response = await this.apiRequest(`/api/conversations/${conversationId}/typing`, {
        method: 'POST',
        body: JSON.stringify({
          userId,
          isTyping
        }),
        headers: {
          'Content-Type': 'application/json'
        }
      });

      return this.handleResponse(response);
    } catch (error) {
      // Typing indicators are not critical, so we don't throw errors
      console.warn('Failed to send typing indicator:', error);
    }
  }

  // Encrypt message content (client-side encryption)
  async encryptMessage(content, encryptionKey) {
    try {
      // This would implement proper encryption
      // For now, return base64 encoded content
      return btoa(content);
    } catch (error) {
      throw this.handleError(error, 'Failed to encrypt message');
    }
  }

  // Decrypt message content
  async decryptMessage(encryptedContent, encryptionKey) {
    try {
      // This would implement proper decryption
      // For now, return base64 decoded content
      return atob(encryptedContent);
    } catch (error) {
      throw this.handleError(error, 'Failed to decrypt message');
    }
  }

  // Helper methods
  getFileType(fileName) {
    const extension = fileName.split('.').pop().toLowerCase();
    const mimeTypes = {
      'pdf': 'application/pdf',
      'doc': 'application/msword',
      'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'gif': 'image/gif',
      'mp3': 'audio/mpeg',
      'wav': 'audio/wav',
      'mp4': 'video/mp4'
    };

    return mimeTypes[extension] || 'application/octet-stream';
  }

  // Format message timestamp
  formatMessageTime(timestamp) {
    const messageDate = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - messageDate) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return messageDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 168) { // 7 days
      return messageDate.toLocaleDateString([], { weekday: 'short' });
    } else {
      return messageDate.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  }

  // Check if message is from current user
  isMessageFromCurrentUser(message, currentUserId) {
    return message.senderId === currentUserId;
  }

  // Get conversation display name
  getConversationDisplayName(conversation, currentUserId, currentUserType) {
    if (conversation.name) {
      return conversation.name;
    }

    // For one-on-one conversations, show the other participant's name
    const otherParticipant = conversation.participants.find(
      p => !(p.id === currentUserId && p.type === currentUserType)
    );

    return otherParticipant ? `${otherParticipant.firstName} ${otherParticipant.lastName}` : 'Unknown';
  }

  // Get unread message count for conversation
  getUnreadCount(conversation, currentUserId) {
    return conversation.messages?.filter(
      msg => !msg.readBy?.includes(currentUserId)
    ).length || 0;
  }

  // Offline storage methods
  async saveMessageOffline(conversationId, message) {
    try {
      const offlineMessages = await this.getOfflineMessages();
      const key = `offline_messages_${conversationId}`;

      const existingMessages = offlineMessages[key] || [];
      existingMessages.push({
        ...message,
        offline: true,
        timestamp: new Date().toISOString()
      });

      offlineMessages[key] = existingMessages;
      await SecureStore.setItemAsync('offline_messages', JSON.stringify(offlineMessages));

      return true;
    } catch (error) {
      throw this.handleError(error, 'Failed to save message offline');
    }
  }

  async getOfflineMessages() {
    try {
      const messages = await SecureStore.getItemAsync('offline_messages');
      return messages ? JSON.parse(messages) : {};
    } catch (error) {
      return {};
    }
  }

  async syncOfflineMessages() {
    try {
      const offlineMessages = await this.getOfflineMessages();

      for (const [conversationId, messages] of Object.entries(offlineMessages)) {
        for (const message of messages) {
          try {
            await this.sendMessage(conversationId, message);
          } catch (error) {
            console.warn('Failed to sync message:', error);
          }
        }
      }

      // Clear offline messages after sync
      await SecureStore.deleteItemAsync('offline_messages');
      return Object.keys(offlineMessages).length;
    } catch (error) {
      throw this.handleError(error, 'Failed to sync offline messages');
    }
  }

  // Real-time subscription methods (would integrate with WebSocket/Socket.io)
  subscribeToConversation(conversationId, callback) {
    // This would set up real-time listeners
    // Implementation depends on the real-time service used
    console.log(`Subscribed to conversation ${conversationId}`);
  }

  unsubscribeFromConversation(conversationId) {
    // Clean up real-time listeners
    console.log(`Unsubscribed from conversation ${conversationId}`);
  }

  // HIPAA compliance helpers
  validateMessageContent(content) {
    // Basic validation for HIPAA compliance
    const errors = [];

    if (!content || content.trim().length === 0) {
      errors.push('Message content cannot be empty');
    }

    if (content.length > 10000) {
      errors.push('Message content is too long');
    }

    // Check for potential PHI exposure (basic check)
    const phiPatterns = [
      /\b\d{3}-\d{2}-\d{4}\b/, // SSN
      /\b\d{10}\b/, // Phone numbers
      /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/ // Email
    ];

    for (const pattern of phiPatterns) {
      if (pattern.test(content)) {
        errors.push('Message may contain protected health information. Please review before sending.');
        break;
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

export default MessageModel;