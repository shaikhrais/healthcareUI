import React, { useState, useRef, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useLayout } from '../Layout';

/**
 * ConversationItem Component - Single conversation in list
 */
export const ConversationItem = ({
  id,
  name,
  avatar,
  lastMessage,
  timestamp,
  unreadCount = 0,
  isOnline = false,
  onPress,
}) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.conversationItem,
        {
          backgroundColor: theme.colors.surface,
          paddingHorizontal: spacing[4],
          paddingVertical: spacing[3],
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.border,
        },
      ]}
      onPress={() => onPress?.(id)}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {/* Avatar */}
        <View style={{ position: 'relative', marginRight: spacing[3] }}>
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: theme.colors.primary,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            {avatar ? (
              avatar
            ) : (
              <Text style={{ fontFamily: fonts.semiBold, color: '#FFFFFF', fontSize: 18 }}>
                {name.charAt(0).toUpperCase()}
              </Text>
            )}
          </View>
          {isOnline && (
            <View
              style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: theme.colors.success,
                borderWidth: 2,
                borderColor: theme.colors.surface,
              }}
            />
          )}
        </View>

        {/* Content */}
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing[1] }}>
            <Text style={{ fontFamily: fonts.semiBold, color: theme.colors.text, fontSize: 16 }} numberOfLines={1}>
              {name}
            </Text>
            <Text style={{ fontFamily: fonts.regular, color: theme.colors.textTertiary, fontSize: 12 }}>
              {timestamp}
            </Text>
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text
              style={{ fontFamily: fonts.regular, color: theme.colors.textSecondary, fontSize: 14, flex: 1 }}
              numberOfLines={1}
            >
              {lastMessage}
            </Text>
            {unreadCount > 0 && (
              <View
                style={{
                  backgroundColor: theme.colors.primary,
                  borderRadius: 10,
                  minWidth: 20,
                  height: 20,
                  paddingHorizontal: 6,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginLeft: spacing[2],
                }}
              >
                <Text style={{ fontFamily: fonts.semiBold, color: '#FFFFFF', fontSize: 11 }}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

/**
 * MessageBubble Component - Single message bubble
 */
export const MessageBubble = ({
  message,
  timestamp,
  isOwn = false,
  senderName,
  senderAvatar,
  status, // 'sending', 'sent', 'delivered', 'read'
  attachments = [],
}) => {
  const { theme, fonts, spacing, shadows } = useTheme();

  return (
    <View
      style={[
        styles.messageBubble,
        {
          flexDirection: 'row',
          justifyContent: isOwn ? 'flex-end' : 'flex-start',
          marginBottom: spacing[3],
          paddingHorizontal: spacing[4],
        },
      ]}
    >
      {/* Sender Avatar (for received messages) */}
      {!isOwn && (
        <View style={{ marginRight: spacing[2] }}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: theme.colors.primary,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            {senderAvatar ? (
              senderAvatar
            ) : (
              <Text style={{ fontFamily: fonts.semiBold, color: '#FFFFFF', fontSize: 12 }}>
                {senderName?.charAt(0).toUpperCase()}
              </Text>
            )}
          </View>
        </View>
      )}

      {/* Message Content */}
      <View style={{ maxWidth: '70%' }}>
        {/* Sender Name (for received messages) */}
        {!isOwn && senderName && (
          <Text style={{ fontFamily: fonts.medium, color: theme.colors.textSecondary, fontSize: 12, marginBottom: spacing[1] }}>
            {senderName}
          </Text>
        )}

        {/* Message Bubble */}
        <View
          style={[
            styles.bubble,
            {
              backgroundColor: isOwn ? theme.colors.primary : theme.colors.surface,
              borderRadius: spacing[3],
              padding: spacing[3],
              ...shadows.sm,
            },
          ]}
        >
          <Text
            style={{
              fontFamily: fonts.regular,
              color: isOwn ? '#FFFFFF' : theme.colors.text,
              fontSize: 15,
              lineHeight: 20,
            }}
          >
            {message}
          </Text>

          {/* Attachments */}
          {attachments.length > 0 && (
            <View style={{ marginTop: spacing[2] }}>
              {attachments.map((attachment, index) => (
                <View
                  key={index}
                  style={{
                    backgroundColor: isOwn ? 'rgba(255,255,255,0.2)' : theme.colors.background,
                    borderRadius: spacing[2],
                    padding: spacing[2],
                    marginTop: spacing[1],
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}
                >
                  <MaterialCommunityIcons
                    name={attachment.type === 'image' ? 'image' : 'file-document'}
                    size={16}
                    color={isOwn ? '#FFFFFF' : theme.colors.primary}
                  />
                  <Text
                    style={{
                      fontFamily: fonts.regular,
                      color: isOwn ? '#FFFFFF' : theme.colors.text,
                      fontSize: 13,
                      marginLeft: spacing[1],
                    }}
                  >
                    {attachment.name}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Timestamp & Status */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing[1], justifyContent: isOwn ? 'flex-end' : 'flex-start' }}>
          <Text style={{ fontFamily: fonts.regular, color: theme.colors.textTertiary, fontSize: 11 }}>
            {timestamp}
          </Text>
          {isOwn && status && (
            <View style={{ marginLeft: spacing[1] }}>
              {status === 'sending' && <MaterialCommunityIcons name="clock-outline" size={12} color={theme.colors.textTertiary} />}
              {status === 'sent' && <MaterialCommunityIcons name="check" size={12} color={theme.colors.textTertiary} />}
              {status === 'delivered' && <MaterialCommunityIcons name="check-all" size={12} color={theme.colors.textTertiary} />}
              {status === 'read' && <MaterialCommunityIcons name="check-all" size={12} color={theme.colors.primary} />}
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

/**
 * ChatInput Component - Message input with actions
 */
export const ChatInput = ({
  value,
  onChangeText,
  onSend,
  placeholder = 'Type a message...',
  onAttach,
  onVoice,
  disabled = false,
}) => {
  const { theme, fonts, spacing, shadows } = useTheme();
  const [inputHeight, setInputHeight] = useState(40);

  const handleSend = () => {
    if (value.trim()) {
      onSend?.(value);
    }
  };

  return (
    <View
      style={[
        styles.chatInput,
        {
          backgroundColor: theme.colors.surface,
          paddingHorizontal: spacing[4],
          paddingVertical: spacing[3],
          borderTopWidth: 1,
          borderTopColor: theme.colors.border,
          ...shadows.md,
        },
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing[2] }}>
        {/* Attach Button */}
        {onAttach && (
          <TouchableOpacity
            onPress={onAttach}
            style={{ padding: spacing[2], marginBottom: spacing[1] }}
            disabled={disabled}
          >
            <MaterialCommunityIcons name="attachment" size={24} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        )}

        {/* Input Field */}
        <View
          style={{
            flex: 1,
            backgroundColor: theme.colors.background,
            borderRadius: spacing[4],
            paddingHorizontal: spacing[3],
            minHeight: 40,
            maxHeight: 120,
            justifyContent: 'center',
          }}
        >
          <TextInput
            style={{
              fontFamily: fonts.regular,
              color: theme.colors.text,
              fontSize: 15,
              height: Math.max(40, inputHeight),
              paddingVertical: spacing[2],
            }}
            placeholder={placeholder}
            placeholderTextColor={theme.colors.textTertiary}
            value={value}
            onChangeText={onChangeText}
            multiline
            onContentSizeChange={(e) => setInputHeight(e.nativeEvent.contentSize.height)}
            editable={!disabled}
          />
        </View>

        {/* Send / Voice Button */}
        {value.trim() ? (
          <TouchableOpacity
            onPress={handleSend}
            style={{
              backgroundColor: theme.colors.primary,
              width: 40,
              height: 40,
              borderRadius: 20,
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: spacing[1],
            }}
            disabled={disabled}
          >
            <MaterialCommunityIcons name="send" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        ) : onVoice ? (
          <TouchableOpacity
            onPress={onVoice}
            style={{ padding: spacing[2], marginBottom: spacing[1] }}
            disabled={disabled}
          >
            <MaterialCommunityIcons name="microphone" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

/**
 * ChatLayout Component - Main chat/messaging layout
 */
const ChatLayout = ({
  conversations = [],
  messages = [],
  activeConversation,
  onConversationSelect,
  onSendMessage,
  currentUserId,
  headerRight,
}) => {
  const { theme, fonts, spacing } = useTheme();
  const layout = useLayout();
  const [messageText, setMessageText] = useState('');
  const [showConversations, setShowConversations] = useState(!activeConversation);
  const scrollViewRef = useRef(null);

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: true });
    }
  }, [messages]);

  const handleSend = (text) => {
    onSendMessage?.(text);
    setMessageText('');
  };

  const handleConversationPress = (conversationId) => {
    onConversationSelect?.(conversationId);
    if (layout.isPhone) {
      setShowConversations(false);
    }
  };

  const activeConversationData = conversations.find((c) => c.id === activeConversation);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, flex: 1 }]}>
      <View style={{ flex: 1, flexDirection: 'row' }}>
        {/* Conversations List */}
        {((layout.isPhone && showConversations) || !layout.isPhone) && (
          <View
            style={{
              width: layout.isPhone ? '100%' : 320,
              borderRightWidth: layout.isPhone ? 0 : 1,
              borderRightColor: theme.colors.border,
              backgroundColor: theme.colors.surface,
            }}
          >
            {/* Conversations Header */}
            <View
              style={{
                paddingHorizontal: spacing[4],
                paddingVertical: spacing[4],
                borderBottomWidth: 1,
                borderBottomColor: theme.colors.border,
              }}
            >
              <Text style={{ fontFamily: fonts.bold, color: theme.colors.text, fontSize: 20 }}>
                Messages
              </Text>
            </View>

            {/* Search */}
            <View style={{ paddingHorizontal: spacing[4], paddingVertical: spacing[3] }}>
              <View
                style={{
                  backgroundColor: theme.colors.background,
                  borderRadius: spacing[2],
                  paddingHorizontal: spacing[3],
                  paddingVertical: spacing[2],
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                <MaterialCommunityIcons name="magnify" size={20} color={theme.colors.textSecondary} />
                <TextInput
                  style={{
                    fontFamily: fonts.regular,
                    color: theme.colors.text,
                    fontSize: 14,
                    marginLeft: spacing[2],
                    flex: 1,
                  }}
                  placeholder="Search conversations..."
                  placeholderTextColor={theme.colors.textTertiary}
                />
              </View>
            </View>

            {/* Conversations List */}
            <FlatList
              data={conversations}
              renderItem={({ item }) => (
                <ConversationItem {...item} onPress={handleConversationPress} />
              )}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
            />
          </View>
        )}

        {/* Chat View */}
        {((layout.isPhone && !showConversations && activeConversation) || (!layout.isPhone && activeConversation)) && (
          <View style={{ flex: 1 }}>
            {/* Chat Header */}
            <View
              style={{
                backgroundColor: theme.colors.surface,
                paddingHorizontal: spacing[4],
                paddingVertical: spacing[3],
                borderBottomWidth: 1,
                borderBottomColor: theme.colors.border,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                {/* Back Button (Phone) */}
                {layout.isPhone && (
                  <TouchableOpacity
                    onPress={() => setShowConversations(true)}
                    style={{ marginRight: spacing[3] }}
                  >
                    <MaterialCommunityIcons name="chevron-left" size={24} color={theme.colors.text} />
                  </TouchableOpacity>
                )}

                {/* Avatar */}
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: theme.colors.primary,
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: spacing[3],
                  }}
                >
                  <Text style={{ fontFamily: fonts.semiBold, color: '#FFFFFF', fontSize: 16 }}>
                    {activeConversationData?.name.charAt(0).toUpperCase()}
                  </Text>
                </View>

                {/* Name & Status */}
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: fonts.semiBold, color: theme.colors.text, fontSize: 16 }}>
                    {activeConversationData?.name}
                  </Text>
                  {activeConversationData?.isOnline && (
                    <Text style={{ fontFamily: fonts.regular, color: theme.colors.success, fontSize: 12 }}>
                      Online
                    </Text>
                  )}
                </View>
              </View>

              {/* Actions */}
              <View style={{ flexDirection: 'row', gap: spacing[2] }}>
                <TouchableOpacity style={{ padding: spacing[2] }}>
                  <MaterialCommunityIcons name="phone" size={20} color={theme.colors.text} />
                </TouchableOpacity>
                <TouchableOpacity style={{ padding: spacing[2] }}>
                  <MaterialCommunityIcons name="video" size={20} color={theme.colors.text} />
                </TouchableOpacity>
                <TouchableOpacity style={{ padding: spacing[2] }}>
                  <MaterialCommunityIcons name="dots-vertical" size={20} color={theme.colors.text} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Messages */}
            <KeyboardAvoidingView
              style={{ flex: 1 }}
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
              <ScrollView
                ref={scrollViewRef}
                style={{ flex: 1, backgroundColor: theme.colors.background }}
                contentContainerStyle={{ paddingVertical: spacing[4] }}
                showsVerticalScrollIndicator={false}
              >
                {messages.map((message, index) => (
                  <MessageBubble
                    key={index}
                    {...message}
                    isOwn={message.senderId === currentUserId}
                  />
                ))}
              </ScrollView>

              {/* Input */}
              <ChatInput
                value={messageText}
                onChangeText={setMessageText}
                onSend={handleSend}
                onAttach={() => console.log('Attach')}
                onVoice={() => console.log('Voice')}
              />
            </KeyboardAvoidingView>
          </View>
        )}

        {/* Empty State */}
        {!layout.isPhone && !activeConversation && (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing[8] }}>
            <MaterialCommunityIcons name="message-text-outline" size={64} color={theme.colors.textTertiary} />
            <Text style={{ fontFamily: fonts.medium, color: theme.colors.textSecondary, fontSize: 16, marginTop: spacing[4] }}>
              Select a conversation to start messaging
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // ConversationItem Styles
  conversationItem: {},

  // MessageBubble Styles
  messageBubble: {},
  bubble: {},

  // ChatInput Styles
  chatInput: {},
});

export default ChatLayout;
