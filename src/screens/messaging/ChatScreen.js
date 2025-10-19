import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, FlatList, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Text, Card, TextInput, IconButton, Avatar, Chip, Portal, Modal, Button, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import MessagingController from '../../controllers/messaging/MessagingController';
import BaseView from '../../views/BaseView';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';

class ChatScreen extends BaseView {
  constructor(props) {
    super(props);
    this.controller = new MessagingController();
    this.flatListRef = useRef(null);
    this.state = {
      ...this.state,
      messages: [],
      messageText: '',
      loading: false,
      sending: false,
      typing: false,
      participants: [],
      showAttachmentModal: false,
      attachmentUploading: false,
      conversationName: '',
      isOnline: true
    };
  }

  componentDidMount() {
    super.componentDidMount();
    this.setupController();
    this.loadConversationData();
  }

  componentWillUnmount() {
    super.componentWillUnmount();
    this.controller.cleanup();
  }

  setupController() {
    this.controller.on('loading', (loading) => this.setState({ loading }));
    this.controller.on('messagesLoaded', (messages) => {
      this.setState({ messages });
      this.scrollToBottom();
    });
    this.controller.on('messageSent', (message) => {
      this.setState(prevState => ({
        messages: [...prevState.messages, message],
        messageText: ''
      }));
      this.scrollToBottom();
    });
    this.controller.on('newMessage', (message) => {
      this.setState(prevState => ({
        messages: [...prevState.messages, message]
      }));
      this.scrollToBottom();
    });
    this.controller.on('messageDeleted', (messageId) => {
      this.setState(prevState => ({
        messages: prevState.messages.filter(msg => msg.id !== messageId)
      }));
    });
    this.controller.on('typingIndicator', (data) => {
      if (data.userId !== this.controller.currentUserId) {
        this.setState({ typing: data.isTyping });
      }
    });
    this.controller.on('sending', (sending) => this.setState({ sending }));
    this.controller.on('attachmentDownloaded', (data) => {
      this.showMessage(`Downloaded ${data.fileName}`, 'success');
    });
    this.controller.on('showMessage', (message) => this.showMessage(message.message, message.type));
  }

  async loadConversationData() {
    try {
      const { conversationId, conversationName, participants } = this.props.route.params;

      this.setState({
        conversationName: conversationName || 'Chat',
        participants: participants || []
      });

      const userId = this.getCurrentUserId();
      await this.controller.initializeMessaging(userId, 'patient');

      await this.controller.loadConversationMessages(conversationId);
    } catch (error) {
      this.showMessage('Failed to load conversation', 'error');
    }
  }

  getCurrentUserId() {
    return this.props.route?.params?.userId || 'current_user';
  }

  getConversationId() {
    return this.props.route?.params?.conversationId;
  }

  scrollToBottom = () => {
    setTimeout(() => {
      if (this.flatListRef.current) {
        this.flatListRef.current.scrollToEnd({ animated: true });
      }
    }, 100);
  };

  handleSendMessage = async () => {
    const { messageText } = this.state;

    if (!messageText.trim()) {
      return;
    }

    try {
      await this.controller.sendTextMessage(messageText.trim());
    } catch (error) {
      this.showMessage('Failed to send message', 'error');
    }
  };

  handleTyping = (text) => {
    this.setState({ messageText: text });
    this.controller.handleTyping(text.length > 0);
  };

  handleAttachmentPress = () => {
    this.setState({ showAttachmentModal: true });
  };

  handleCameraPress = async () => {
    this.setState({ showAttachmentModal: false });

    try {
      const image = await this.controller.pickImageFromCamera();
      if (image) {
        await this.sendImageMessage(image);
      }
    } catch (error) {
      this.showMessage(error.message, 'error');
    }
  };

  handleGalleryPress = async () => {
    this.setState({ showAttachmentModal: false });

    try {
      const image = await this.controller.pickImageFromGallery();
      if (image) {
        await this.sendImageMessage(image);
      }
    } catch (error) {
      this.showMessage(error.message, 'error');
    }
  };

  handleDocumentPress = async () => {
    this.setState({ showAttachmentModal: false });

    try {
      const document = await this.controller.pickDocument();
      if (document) {
        await this.sendDocumentMessage(document);
      }
    } catch (error) {
      this.showMessage(error.message, 'error');
    }
  };

  async sendImageMessage(image) {
    try {
      await this.controller.sendImageMessage(image.uri, '');
    } catch (error) {
      this.showMessage('Failed to send image', 'error');
    }
  }

  async sendDocumentMessage(document) {
    try {
      await this.controller.sendDocumentMessage(document.uri, document.name);
    } catch (error) {
      this.showMessage('Failed to send document', 'error');
    }
  }

  handleMessageLongPress = (message) => {
    if (message.senderId === this.controller.currentUserId) {
      Alert.alert(
        'Message Options',
        'What would you like to do?',
        [
          { text: 'Delete Message', style: 'destructive', onPress: () => this.deleteMessage(message.id) },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
    }
  };

  deleteMessage = async (messageId) => {
    try {
      await this.controller.deleteMessage(messageId);
    } catch (error) {
      this.showMessage('Failed to delete message', 'error');
    }
  };

  handleAttachmentDownload = async (attachment) => {
    try {
      await this.controller.downloadAttachment(attachment.id, attachment.fileName);
    } catch (error) {
      this.showMessage('Failed to download attachment', 'error');
    }
  };

  renderMessageItem = ({ item }) => {
    const isFromCurrentUser = item.isFromCurrentUser;

    return (
      <View style={[
        styles.messageContainer,
        isFromCurrentUser ? styles.sentMessageContainer : styles.receivedMessageContainer
      ]}>
        {!isFromCurrentUser && (
          <Avatar.Text
            size={32}
            label={item.senderName?.split(' ').map(n => n[0]).join('').toUpperCase() || '?'}
            style={styles.messageAvatar}
          />
        )}

        <View style={[
          styles.messageBubble,
          isFromCurrentUser ? styles.sentMessageBubble : styles.receivedMessageBubble
        ]}>
          {this.renderMessageContent(item)}
          <Text style={[
            styles.messageTime,
            isFromCurrentUser ? styles.sentMessageTime : styles.receivedMessageTime
          ]}>
            {item.formattedTime}
          </Text>
          {item.status === 'sending' && (
            <ActivityIndicator size="small" style={styles.sendingIndicator} />
          )}
        </View>
      </View>
    );
  };

  renderMessageContent = (message) => {
    switch (message.type) {
      case 'text':
        return (
          <Text style={styles.messageText}>
            {message.content}
          </Text>
        );

      case 'image':
        return (
          <View style={styles.imageMessageContainer}>
            <Card style={styles.imageCard}>
              <Card.Cover source={{ uri: message.imageUrl }} style={styles.messageImage} />
              {message.caption && (
                <Card.Content>
                  <Text style={styles.imageCaption}>{message.caption}</Text>
                </Card.Content>
              )}
            </Card>
          </View>
        );

      case 'document':
        return (
          <View style={styles.documentMessageContainer}>
            <MaterialCommunityIcons name="file-document" size={24} color="#666" />
            <View style={styles.documentInfo}>
              <Text style={styles.documentName} numberOfLines={1}>
                {message.fileName}
              </Text>
              <Text style={styles.documentSize}>
                {this.formatFileSize(message.fileSize)}
              </Text>
            </View>
            <IconButton
              icon="download"
              size={20}
              onPress={() => this.handleAttachmentDownload(message.attachment)}
            />
          </View>
        );

      default:
        return (
          <Text style={styles.messageText}>
            {message.content}
          </Text>
        );
    }
  };

  formatFileSize(bytes) {
    if (!bytes) return '';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }

  renderTypingIndicator() {
    const { typing, participants } = this.state;

    if (!typing) return null;

    const typingParticipant = participants.find(p => p.isTyping);
    const name = typingParticipant ? typingParticipant.name : 'Someone';

    return (
      <View style={styles.typingContainer}>
        <Text style={styles.typingText}>{name} is typing...</Text>
        <View style={styles.typingDots}>
          <View style={[styles.typingDot, styles.typingDot1]} />
          <View style={[styles.typingDot, styles.typingDot2]} />
          <View style={[styles.typingDot, styles.typingDot3]} />
        </View>
      </View>
    );
  }

  renderAttachmentModal() {
    return (
      <Portal>
        <Modal
          visible={this.state.showAttachmentModal}
          onDismiss={() => this.setState({ showAttachmentModal: false })}
          contentContainerStyle={styles.attachmentModalContainer}
        >
          <Text style={styles.attachmentModalTitle}>Attach File</Text>

          <View style={styles.attachmentOptions}>
            <Button
              mode="outlined"
              onPress={this.handleCameraPress}
              style={styles.attachmentButton}
              icon="camera"
            >
              Take Photo
            </Button>

            <Button
              mode="outlined"
              onPress={this.handleGalleryPress}
              style={styles.attachmentButton}
              icon="image"
            >
              Choose Photo
            </Button>

            <Button
              mode="outlined"
              onPress={this.handleDocumentPress}
              style={styles.attachmentButton}
              icon="file-document"
            >
              Choose Document
            </Button>
          </View>

          <Button
            onPress={() => this.setState({ showAttachmentModal: false })}
            style={styles.cancelAttachmentButton}
          >
            Cancel
          </Button>
        </Modal>
      </Portal>
    );
  }

  renderMessageInput() {
    const { messageText, sending } = this.state;

    return (
      <View style={styles.inputContainer}>
        <IconButton
          icon="attachment"
          size={24}
          onPress={this.handleAttachmentPress}
          style={styles.attachmentButton}
        />

        <TextInput
          value={messageText}
          onChangeText={this.handleTyping}
          placeholder="Type a message..."
          style={styles.messageInput}
          multiline
          maxLength={1000}
          right={
            <TextInput.Icon
              icon="send"
              onPress={this.handleSendMessage}
              disabled={!messageText.trim() || sending}
            />
          }
        />
      </View>
    );
  }

  render() {
    const { messages, loading, conversationName, participants } = this.state;

    return (
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <IconButton
            icon="arrow-left"
            onPress={() => this.props.navigation.goBack()}
          />
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>{conversationName}</Text>
            <Text style={styles.headerSubtitle}>
              {participants.length} participants
            </Text>
          </View>
          <IconButton
            icon="dots-vertical"
            onPress={() => {/* Show conversation options */}}
          />
        </View>

        {/* Messages List */}
        <FlatList
          ref={this.flatListRef}
          data={messages}
          keyExtractor={(item) => item.id.toString()}
          renderItem={this.renderMessageItem}
          contentContainerStyle={styles.messagesContainer}
          onContentSizeChange={this.scrollToBottom}
          onLayout={this.scrollToBottom}
        />

        {/* Typing Indicator */}
        {this.renderTypingIndicator()}

        {/* Message Input */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoidingView}
        >
          {this.renderMessageInput()}
        </KeyboardAvoidingView>

        {/* Attachment Modal */}
        {this.renderAttachmentModal()}

        {/* Loading Overlay */}
        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" />
            <Text style={styles.loadingText}>Loading messages...</Text>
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
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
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
  headerInfo: {
    flex: 1,
    marginLeft: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  messagesContainer: {
    padding: 16,
    paddingBottom: 80,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-end',
  },
  sentMessageContainer: {
    justifyContent: 'flex-end',
  },
  receivedMessageContainer: {
    justifyContent: 'flex-start',
  },
  messageAvatar: {
    marginRight: 8,
  },
  messageBubble: {
    maxWidth: '70%',
    padding: 12,
    borderRadius: 18,
  },
  sentMessageBubble: {
    backgroundColor: '#2196F3',
    borderBottomRightRadius: 4,
  },
  receivedMessageBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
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
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  sentMessageBubble: {
    backgroundColor: '#2196F3',
  },
  receivedMessageBubble: {
    backgroundColor: '#FFFFFF',
  },
  messageTime: {
    fontSize: 11,
    marginTop: 4,
  },
  sentMessageTime: {
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'right',
  },
  receivedMessageTime: {
    color: '#999',
  },
  sendingIndicator: {
    marginTop: 4,
  },
  imageMessageContainer: {
    marginBottom: 8,
  },
  imageCard: {
    maxWidth: 200,
  },
  messageImage: {
    height: 150,
  },
  imageCaption: {
    fontSize: 14,
    marginTop: 4,
  },
  documentMessageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderRadius: 8,
  },
  documentInfo: {
    flex: 1,
    marginLeft: 8,
  },
  documentName: {
    fontSize: 14,
    fontWeight: '500',
  },
  documentSize: {
    fontSize: 12,
    color: '#666',
  },
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 0,
  },
  typingText: {
    fontSize: 14,
    color: '#666',
    marginRight: 8,
  },
  typingDots: {
    flexDirection: 'row',
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#666',
    marginHorizontal: 2,
  },
  keyboardAvoidingView: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 8,
  },
  attachmentButton: {
    marginRight: 8,
  },
  messageInput: {
    flex: 1,
    maxHeight: 100,
  },
  attachmentModalContainer: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 12,
    padding: 20,
  },
  attachmentModalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  attachmentOptions: {
    marginBottom: 20,
  },
  attachmentButton: {
    marginBottom: 12,
  },
  cancelAttachmentButton: {
    marginTop: 12,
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
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
});

export default ChatScreen;