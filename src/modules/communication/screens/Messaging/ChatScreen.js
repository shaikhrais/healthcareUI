import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
  TextInput,
  Dimensions,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  ActivityIndicator,
  Chip,
  Menu,
  IconButton,
  Avatar,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { format, isToday, isYesterday, isSameDay } from 'date-fns';
import { spacing, colors } from '../../theme/janeTheme';
import NavigationHeader from '../../components/NavigationHeader';

const { width: screenWidth } = Dimensions.get('window');

export default function ChatScreen({ navigation, route }) {
  const { conversationId, participantName, participantType, participantId } = route.params;
  
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [activeTab, setActiveTab] = useState('patients');
  
  // Chat state
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [conversation, setConversation] = useState(null);
  const [typing, setTyping] = useState(false);
  const [attachmentMenuVisible, setAttachmentMenuVisible] = useState(false);
  
  // References
  const flatListRef = useRef();
  const currentUserId = 'current-user-id'; // Replace with actual current user ID

  useEffect(() => {
    loadConversation();
    loadMessages();
    
    // Mark conversation as read
    markAsRead();
    
    // Set up real-time listeners (mock)
    const interval = setInterval(() => {
      // Mock typing indicator
      if (Math.random() > 0.95) {
        setTyping(true);
        setTimeout(() => setTyping(false), 2000);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [conversationId]);

  const loadConversation = async () => {
    try {
      // Mock conversation details - replace with actual API call
      const mockConversation = {
        _id: conversationId,
        participantType,
        participantName,
        participantId,
        isEncrypted: true,
        status: 'active',
        assignedProvider: 'Dr. Michael Chen',
        tags: ['medication', 'follow-up'],
        priority: 'normal',
      };
      
      setConversation(mockConversation);
    } catch (error) {
      console.error('Error loading conversation:', error);
      Alert.alert('Error', 'Failed to load conversation details');
    }
  };

  const loadMessages = async () => {
    try {
      setLoading(true);
      
      // Mock messages data - replace with actual API call
      const mockMessages = [
        {
          _id: '1',
          content: 'Hello! I wanted to follow up on my recent appointment.',
          timestamp: '2025-10-14T09:30:00Z',
          senderId: participantId,
          senderName: participantName,
          type: 'text',
          status: 'delivered',
          isEncrypted: true,
        },
        {
          _id: '2',
          content: 'Thank you for reaching out. I\'ve reviewed your results and everything looks good. How are you feeling?',
          timestamp: '2025-10-14T09:45:00Z',
          senderId: currentUserId,
          senderName: 'Dr. Michael Chen',
          type: 'text',
          status: 'delivered',
          isEncrypted: true,
        },
        {
          _id: '3',
          content: 'I\'m feeling much better, thank you. I have a question about my medication timing.',
          timestamp: '2025-10-14T10:15:00Z',
          senderId: participantId,
          senderName: participantName,
          type: 'text',
          status: 'delivered',
          isEncrypted: true,
        },
        {
          _id: '4',
          content: 'Of course! What specifically would you like to know about the timing?',
          timestamp: '2025-10-14T10:20:00Z',
          senderId: currentUserId,
          senderName: 'Dr. Michael Chen',
          type: 'text',
          status: 'delivered',
          isEncrypted: true,
        },
        {
          _id: '5',
          content: 'Should I take it with food or on an empty stomach? The instructions weren\'t completely clear.',
          timestamp: '2025-10-15T14:30:00Z',
          senderId: participantId,
          senderName: participantName,
          type: 'text',
          status: 'delivered',
          isEncrypted: true,
        },
      ];
      
      setMessages(mockMessages);
    } catch (error) {
      console.error('Error loading messages:', error);
      Alert.alert('Error', 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async () => {
    try {
      // Mock API call to mark conversation as read
      console.log('Marking conversation as read:', conversationId);
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    
    try {
      setSending(true);
      
      const messageToSend = {
        _id: `temp-${Date.now()}`,
        content: newMessage.trim(),
        timestamp: new Date().toISOString(),
        senderId: currentUserId,
        senderName: 'Dr. Michael Chen',
        type: 'text',
        status: 'sending',
        isEncrypted: true,
      };
      
      // Add message immediately for better UX
      setMessages(prev => [...prev, messageToSend]);
      setNewMessage('');
      
      // Scroll to bottom
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
      
      // Mock API call to send message
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update message status
      setMessages(prev => 
        prev.map(msg => 
          msg._id === messageToSend._id 
            ? { ...msg, _id: `msg-${Date.now()}`, status: 'delivered' }
            : msg
        )
      );
      
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Error', 'Failed to send message');
      
      // Remove failed message
      setMessages(prev => 
        prev.filter(msg => msg._id !== messageToSend._id)
      );
    } finally {
      setSending(false);
    }
  };

  const handleAttachment = (type) => {
    setAttachmentMenuVisible(false);
    
    switch (type) {
      case 'image':
        Alert.alert('Feature Coming Soon', 'Image attachments will be available soon');
        break;
      case 'document':
        Alert.alert('Feature Coming Soon', 'Document attachments will be available soon');
        break;
      case 'voice':
        Alert.alert('Feature Coming Soon', 'Voice messages will be available soon');
        break;
      default:
        break;
    }
  };

  const getMessageStatus = (message) => {
    switch (message.status) {
      case 'sending': return 'clock-outline';
      case 'delivered': return 'checkmark';
      case 'read': return 'checkmark-done';
      case 'failed': return 'close-circle';
      default: return 'checkmark';
    }
  };

  const getMessageStatusColor = (message) => {
    switch (message.status) {
      case 'sending': return colors.textSecondary;
      case 'delivered': return colors.primary;
      case 'read': return colors.primary;
      case 'failed': return '#ff4444';
      default: return colors.primary;
    }
  };

  const formatMessageDate = (timestamp) => {
    const date = new Date(timestamp);
    if (isToday(date)) return format(date, 'h:mm a');
    if (isYesterday(date)) return `Yesterday ${format(date, 'h:mm a')}`;
    return format(date, 'MMM d, h:mm a');
  };

  const shouldShowDateSeparator = (currentMessage, previousMessage) => {
    if (!previousMessage) return true;
    
    const currentDate = new Date(currentMessage.timestamp);
    const previousDate = new Date(previousMessage.timestamp);
    
    return !isSameDay(currentDate, previousDate);
  };

  const renderDateSeparator = (timestamp) => {
    const date = new Date(timestamp);
    let dateText = '';
    
    if (isToday(date)) dateText = 'Today';
    else if (isYesterday(date)) dateText = 'Yesterday';
    else dateText = format(date, 'EEEE, MMMM d');
    
    return (
      <View style={styles.dateSeparator}>
        <Text style={styles.dateSeparatorText}>{dateText}</Text>
      </View>
    );
  };

  const renderMessage = ({ item: message, index }) => {
    const isOwnMessage = message.senderId === currentUserId;
    const previousMessage = index > 0 ? messages[index - 1] : null;
    const showDateSeparator = shouldShowDateSeparator(message, previousMessage);
    
    return (
      <View>
        {showDateSeparator && renderDateSeparator(message.timestamp)}
        
        <View style={[
          styles.messageContainer,
          isOwnMessage ? styles.ownMessageContainer : styles.otherMessageContainer,
        ]}>
          {!isOwnMessage && (
            <Avatar.Icon
              size={32}
              icon={participantType === 'patient' ? 'person' : 'medical'}
              style={styles.messageAvatar}
            />
          )}
          
          <View style={[
            styles.messageBubble,
            isOwnMessage ? styles.ownMessageBubble : styles.otherMessageBubble,
          ]}>
            <Text style={[
              styles.messageText,
              isOwnMessage ? styles.ownMessageText : styles.otherMessageText,
            ]}>
              {message.content}
            </Text>
            
            <View style={styles.messageFooter}>
              <Text style={[
                styles.messageTime,
                isOwnMessage ? styles.ownMessageTime : styles.otherMessageTime,
              ]}>
                {formatMessageDate(message.timestamp)}
              </Text>
              
              {isOwnMessage && (
                <Ionicons
                  name={getMessageStatus(message)}
                  size={12}
                  color={getMessageStatusColor(message)}
                  style={styles.messageStatusIcon}
                />
              )}
            </View>
            
            {message.isEncrypted && (
              <View style={styles.encryptionIndicator}>
                <Ionicons 
                  name="lock-closed" 
                  size={10} 
                  color={isOwnMessage ? 'white' : colors.textSecondary}
                />
              </View>
            )}
          </View>
        </View>
      </View>
    );
  };

  const renderTypingIndicator = () => {
    if (!typing) return null;
    
    return (
      <View style={[styles.messageContainer, styles.otherMessageContainer]}>
        <Avatar.Icon
          size={32}
          icon={participantType === 'patient' ? 'person' : 'medical'}
          style={styles.messageAvatar}
        />
        
        <View style={[styles.messageBubble, styles.otherMessageBubble, styles.typingBubble]}>
          <View style={styles.typingIndicator}>
            <View style={[styles.typingDot, styles.typingDot1]} />
            <View style={[styles.typingDot, styles.typingDot2]} />
            <View style={[styles.typingDot, styles.typingDot3]} />
          </View>
          <Text style={styles.typingText}>{participantName} is typing...</Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading conversation...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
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

      {/* Chat Header */}
      <View style={styles.chatHeader}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        
        <View style={styles.participantInfo}>
          <Avatar.Icon
            size={40}
            icon={participantType === 'patient' ? 'person' : 'medical'}
            style={styles.participantAvatar}
          />
          
          <View style={styles.participantDetails}>
            <Text style={styles.participantName}>{participantName}</Text>
            <Text style={styles.participantStatus}>
              {participantType === 'patient' ? 'Patient' : 'Provider'} • 
              {conversation?.isEncrypted ? ' Encrypted' : ' Standard'}
            </Text>
          </View>
        </View>
        
        <TouchableOpacity style={styles.infoButton}>
          <Ionicons name="information-circle-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Messages List */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item._id}
        style={styles.messagesList}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => {
          setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: false });
          }, 100);
        }}
        ListFooterComponent={renderTypingIndicator}
      />

      {/* Message Input */}
      <View style={styles.inputContainer}>
        <View style={styles.inputRow}>
          <Menu
            visible={attachmentMenuVisible}
            onDismiss={() => setAttachmentMenuVisible(false)}
            anchor={
              <TouchableOpacity
                style={styles.attachButton}
                onPress={() => setAttachmentMenuVisible(true)}
              >
                <Ionicons name="add" size={24} color={colors.primary} />
              </TouchableOpacity>
            }
          >
            <Menu.Item
              onPress={() => handleAttachment('image')}
              title="Photo"
              leadingIcon="image"
            />
            <Menu.Item
              onPress={() => handleAttachment('document')}
              title="Document"
              leadingIcon="document-text"
            />
            <Menu.Item
              onPress={() => handleAttachment('voice')}
              title="Voice Message"
              leadingIcon="mic"
            />
          </Menu>
          
          <TextInput
            style={styles.messageInput}
            placeholder="Type a secure message..."
            value={newMessage}
            onChangeText={setNewMessage}
            multiline
            maxLength={1000}
            placeholderTextColor={colors.textSecondary}
          />
          
          <TouchableOpacity
            style={[
              styles.sendButton,
              newMessage.trim() ? styles.sendButtonActive : styles.sendButtonInactive,
            ]}
            onPress={handleSendMessage}
            disabled={!newMessage.trim() || sending}
          >
            {sending ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Ionicons 
                name="send" 
                size={20} 
                color={newMessage.trim() ? 'white' : colors.textSecondary} 
              />
            )}
          </TouchableOpacity>
        </View>
        
        <View style={styles.inputFooter}>
          <Text style={styles.encryptionNotice}>
            <Ionicons name="lock-closed" size={12} color={colors.primary} />
            {' '}End-to-end encrypted • HIPAA compliant
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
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
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: spacing.sm,
    marginRight: spacing.sm,
  },
  participantInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  participantAvatar: {
    marginRight: spacing.md,
    backgroundColor: colors.primary + '20',
  },
  participantDetails: {
    flex: 1,
  },
  participantName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  participantStatus: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  infoButton: {
    padding: spacing.sm,
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    padding: spacing.md,
  },
  dateSeparator: {
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  dateSeparatorText: {
    fontSize: 12,
    color: colors.textSecondary,
    backgroundColor: 'white',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  ownMessageContainer: {
    justifyContent: 'flex-end',
  },
  otherMessageContainer: {
    justifyContent: 'flex-start',
  },
  messageAvatar: {
    marginRight: spacing.sm,
    backgroundColor: colors.primary + '20',
  },
  messageBubble: {
    maxWidth: screenWidth * 0.75,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 18,
    position: 'relative',
  },
  ownMessageBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  otherMessageBubble: {
    backgroundColor: 'white',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  typingBubble: {
    paddingVertical: spacing.md,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  ownMessageText: {
    color: 'white',
  },
  otherMessageText: {
    color: colors.text,
  },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  messageTime: {
    fontSize: 11,
    flex: 1,
  },
  ownMessageTime: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  otherMessageTime: {
    color: colors.textSecondary,
  },
  messageStatusIcon: {
    marginLeft: spacing.xs,
  },
  encryptionIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
    marginRight: spacing.xs,
  },
  typingDot1: {
    animationDelay: '0s',
  },
  typingDot2: {
    animationDelay: '0.2s',
  },
  typingDot3: {
    animationDelay: '0.4s',
  },
  typingText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  inputContainer: {
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: spacing.sm,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  attachButton: {
    padding: spacing.sm,
    marginRight: spacing.sm,
  },
  messageInput: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    borderRadius: 20,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    maxHeight: 100,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  sendButton: {
    padding: spacing.sm,
    marginLeft: spacing.sm,
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonActive: {
    backgroundColor: colors.primary,
  },
  sendButtonInactive: {
    backgroundColor: '#f8f9fa',
  },
  inputFooter: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  encryptionNotice: {
    fontSize: 10,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});