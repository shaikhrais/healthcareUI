import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TextInput,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  ActivityIndicator,
  Chip,
  Menu,
  Switch,
  Avatar,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { spacing, colors } from '../../theme/janeTheme';
import NavigationHeader from '../../components/NavigationHeader';

export default function MessageComposer({ navigation, route }) {
  const { mode = 'new', recipientId, recipientName, recipientType } = route.params || {};
  
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [activeTab, setActiveTab] = useState('patients');
  
  // Message composition state
  const [messageData, setMessageData] = useState({
    recipientId: recipientId || '',
    recipientName: recipientName || '',
    recipientType: recipientType || 'patient',
    subject: '',
    content: '',
    priority: 'normal',
    isUrgent: false,
    requiresResponse: false,
    tags: [],
    attachments: [],
    encryptionEnabled: true,
  });
  
  // UI state
  const [recipients, setRecipients] = useState([]);
  const [filteredRecipients, setFilteredRecipients] = useState([]);
  const [recipientSearch, setRecipientSearch] = useState('');
  const [showRecipientList, setShowRecipientList] = useState(false);
  const [availableTags, setAvailableTags] = useState([]);
  const [menuVisible, setMenuVisible] = useState({});

  useEffect(() => {
    loadRecipients();
    loadAvailableTags();
  }, []);

  useEffect(() => {
    filterRecipients();
  }, [recipients, recipientSearch]);

  const loadRecipients = async () => {
    try {
      setLoading(true);
      
      // Mock recipients data - replace with actual API call
      const mockRecipients = [
        {
          id: 'PAT-001',
          name: 'Sarah Johnson',
          type: 'patient',
          email: 'sarah.j@email.com',
          phone: '(555) 123-4567',
          lastContact: '2025-10-14T10:00:00Z',
          avatar: null,
        },
        {
          id: 'PAT-002',
          name: 'Robert Martinez',
          type: 'patient',
          email: 'r.martinez@email.com',
          phone: '(555) 234-5678',
          lastContact: '2025-10-13T14:30:00Z',
          avatar: null,
        },
        {
          id: 'PROV-001',
          name: 'Dr. Michael Chen',
          type: 'provider',
          email: 'mchen@clinic.com',
          specialty: 'Family Medicine',
          lastContact: '2025-10-15T09:00:00Z',
          avatar: null,
        },
        {
          id: 'PROV-002',
          name: 'Dr. Emily Rodriguez',
          type: 'provider',
          email: 'erodriguez@clinic.com',
          specialty: 'Cardiology',
          lastContact: '2025-10-14T16:00:00Z',
          avatar: null,
        },
        {
          id: 'PAT-003',
          name: 'Emma Davis',
          type: 'patient',
          email: 'emma.davis@email.com',
          phone: '(555) 345-6789',
          lastContact: '2025-10-12T11:00:00Z',
          avatar: null,
        },
      ];
      
      setRecipients(mockRecipients);
    } catch (error) {
      console.error('Error loading recipients:', error);
      Alert.alert('Error', 'Failed to load recipients');
    } finally {
      setLoading(false);
    }
  };

  const loadAvailableTags = async () => {
    try {
      // Mock tags data - replace with actual API call
      const mockTags = [
        'appointment',
        'medication',
        'follow-up',
        'urgent',
        'prescription',
        'lab-results',
        'symptoms',
        'consultation',
        'referral',
        'billing',
      ];
      
      setAvailableTags(mockTags);
    } catch (error) {
      console.error('Error loading tags:', error);
    }
  };

  const filterRecipients = () => {
    if (!recipientSearch.trim()) {
      setFilteredRecipients(recipients);
      return;
    }
    
    const query = recipientSearch.toLowerCase();
    const filtered = recipients.filter(recipient =>
      recipient.name.toLowerCase().includes(query) ||
      recipient.email.toLowerCase().includes(query) ||
      (recipient.phone && recipient.phone.includes(query)) ||
      (recipient.specialty && recipient.specialty.toLowerCase().includes(query))
    );
    
    setFilteredRecipients(filtered);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const updateMessageData = (field, value) => {
    setMessageData(prev => ({ ...prev, [field]: value }));
  };

  const selectRecipient = (recipient) => {
    updateMessageData('recipientId', recipient.id);
    updateMessageData('recipientName', recipient.name);
    updateMessageData('recipientType', recipient.type);
    setRecipientSearch(recipient.name);
    setShowRecipientList(false);
  };

  const addTag = (tag) => {
    if (!messageData.tags.includes(tag)) {
      updateMessageData('tags', [...messageData.tags, tag]);
    }
  };

  const removeTag = (tagToRemove) => {
    updateMessageData('tags', messageData.tags.filter(tag => tag !== tagToRemove));
  };

  const toggleMenu = (menuName) => {
    setMenuVisible(prev => ({
      ...prev,
      [menuName]: !prev[menuName],
    }));
  };

  const validateMessage = () => {
    if (!messageData.recipientId) {
      Alert.alert('Error', 'Please select a recipient');
      return false;
    }
    
    if (!messageData.subject.trim()) {
      Alert.alert('Error', 'Please enter a subject');
      return false;
    }
    
    if (!messageData.content.trim()) {
      Alert.alert('Error', 'Please enter message content');
      return false;
    }
    
    return true;
  };

  const handleSendMessage = async () => {
    if (!validateMessage()) return;
    
    try {
      setSending(true);
      
      // Mock API call to send message
      const messageToSend = {
        ...messageData,
        id: `msg-${Date.now()}`,
        senderId: 'current-user-id',
        timestamp: new Date().toISOString(),
        status: 'sent',
      };
      
      console.log('Sending message:', messageToSend);
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      Alert.alert(
        'Message Sent',
        `Your message has been sent to ${messageData.recipientName}`,
        [
          {
            text: 'Send Another',
            onPress: () => {
              setMessageData({
                recipientId: '',
                recipientName: '',
                recipientType: 'patient',
                subject: '',
                content: '',
                priority: 'normal',
                isUrgent: false,
                requiresResponse: false,
                tags: [],
                attachments: [],
                encryptionEnabled: true,
              });
              setRecipientSearch('');
            },
          },
          {
            text: 'View Conversation',
            onPress: () => {
              navigation.navigate('ChatScreen', {
                conversationId: `conv-${Date.now()}`,
                participantName: messageData.recipientName,
                participantType: messageData.recipientType,
                participantId: messageData.recipientId,
              });
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Error', 'Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!messageData.content.trim() && !messageData.subject.trim()) {
      Alert.alert('Error', 'Cannot save empty draft');
      return;
    }
    
    try {
      setSending(true);
      
      // Mock API call to save draft
      const draftData = {
        ...messageData,
        id: `draft-${Date.now()}`,
        status: 'draft',
        savedAt: new Date().toISOString(),
      };
      
      console.log('Saving draft:', draftData);
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      Alert.alert('Draft Saved', 'Your message has been saved as a draft');
    } catch (error) {
      console.error('Error saving draft:', error);
      Alert.alert('Error', 'Failed to save draft');
    } finally {
      setSending(false);
    }
  };

  const renderRecipientList = () => (
    <Card style={styles.recipientListCard}>
      <Card.Content>
        <Text style={styles.recipientListTitle}>Select Recipient</Text>
        {filteredRecipients.map((recipient) => (
          <TouchableOpacity
            key={recipient.id}
            style={styles.recipientItem}
            onPress={() => selectRecipient(recipient)}
          >
            <Avatar.Icon
              size={40}
              icon={recipient.type === 'patient' ? 'person' : 'medical'}
              style={styles.recipientAvatar}
            />
            
            <View style={styles.recipientDetails}>
              <Text style={styles.recipientName}>{recipient.name}</Text>
              <Text style={styles.recipientInfo}>
                {recipient.type === 'patient' ? 'Patient' : 'Provider'}
                {recipient.specialty && ` • ${recipient.specialty}`}
              </Text>
              <Text style={styles.recipientContact}>
                {recipient.email}
                {recipient.phone && ` • ${recipient.phone}`}
              </Text>
            </View>
            
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        ))}
      </Card.Content>
    </Card>
  );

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

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        
        <View style={styles.headerContent}>
          <Text style={styles.title}>New Message</Text>
          <Text style={styles.subtitle}>Compose secure message</Text>
        </View>
        
        <TouchableOpacity
          style={styles.draftButton}
          onPress={handleSaveDraft}
          disabled={sending}
        >
          <Ionicons name="bookmark-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Recipient Selection */}
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Recipient *</Text>
            
            <View style={styles.recipientInputContainer}>
              <TextInput
                style={styles.recipientInput}
                placeholder="Search patients or providers..."
                value={recipientSearch}
                onChangeText={(value) => {
                  setRecipientSearch(value);
                  setShowRecipientList(true);
                }}
                onFocus={() => setShowRecipientList(true)}
              />
              
              {messageData.recipientId && (
                <TouchableOpacity
                  style={styles.clearRecipientButton}
                  onPress={() => {
                    updateMessageData('recipientId', '');
                    updateMessageData('recipientName', '');
                    setRecipientSearch('');
                  }}
                >
                  <Ionicons name="close" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              )}
            </View>
            
            {messageData.recipientId && (
              <View style={styles.selectedRecipient}>
                <Avatar.Icon
                  size={32}
                  icon={messageData.recipientType === 'patient' ? 'person' : 'medical'}
                  style={styles.selectedRecipientAvatar}
                />
                <Text style={styles.selectedRecipientName}>
                  {messageData.recipientName}
                </Text>
                <Chip
                  mode="flat"
                  style={styles.recipientTypeChip}
                  textStyle={styles.recipientTypeText}
                >
                  {messageData.recipientType}
                </Chip>
              </View>
            )}
          </Card.Content>
        </Card>

        {/* Recipient List */}
        {showRecipientList && !messageData.recipientId && renderRecipientList()}

        {/* Message Details */}
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Message Details</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Subject *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter message subject..."
                value={messageData.subject}
                onChangeText={(value) => updateMessageData('subject', value)}
                maxLength={100}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Priority</Text>
              <Menu
                visible={menuVisible.priority}
                onDismiss={() => toggleMenu('priority')}
                anchor={
                  <TouchableOpacity
                    style={styles.selectButton}
                    onPress={() => toggleMenu('priority')}
                  >
                    <Text style={styles.selectButtonText}>
                      {messageData.priority.charAt(0).toUpperCase() + messageData.priority.slice(1)}
                    </Text>
                    <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
                  </TouchableOpacity>
                }
              >
                {['low', 'normal', 'high', 'urgent'].map(priority => (
                  <Menu.Item
                    key={priority}
                    onPress={() => {
                      updateMessageData('priority', priority);
                      if (priority === 'urgent') {
                        updateMessageData('isUrgent', true);
                      }
                      toggleMenu('priority');
                    }}
                    title={priority.charAt(0).toUpperCase() + priority.slice(1)}
                  />
                ))}
              </Menu>
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Mark as urgent</Text>
              <Switch
                value={messageData.isUrgent}
                onValueChange={(value) => {
                  updateMessageData('isUrgent', value);
                  if (value) {
                    updateMessageData('priority', 'urgent');
                  }
                }}
                color={colors.primary}
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Requires response</Text>
              <Switch
                value={messageData.requiresResponse}
                onValueChange={(value) => updateMessageData('requiresResponse', value)}
                color={colors.primary}
              />
            </View>
          </Card.Content>
        </Card>

        {/* Message Content */}
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Message Content *</Text>
            
            <TextInput
              style={styles.messageTextArea}
              placeholder="Type your secure message here..."
              value={messageData.content}
              onChangeText={(value) => updateMessageData('content', value)}
              multiline
              numberOfLines={8}
              maxLength={2000}
              textAlignVertical="top"
            />
            
            <View style={styles.characterCount}>
              <Text style={styles.characterCountText}>
                {messageData.content.length}/2000 characters
              </Text>
            </View>
          </Card.Content>
        </Card>

        {/* Tags */}
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Tags</Text>
            <Text style={styles.sectionDescription}>
              Add relevant tags to help categorize this message
            </Text>
            
            <View style={styles.tagsContainer}>
              {availableTags.map((tag) => (
                <TouchableOpacity
                  key={tag}
                  style={[
                    styles.tagOption,
                    messageData.tags.includes(tag) && styles.tagOptionSelected,
                  ]}
                  onPress={() => {
                    if (messageData.tags.includes(tag)) {
                      removeTag(tag);
                    } else {
                      addTag(tag);
                    }
                  }}
                >
                  <Text style={[
                    styles.tagOptionText,
                    messageData.tags.includes(tag) && styles.tagOptionTextSelected,
                  ]}>
                    {tag}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            {messageData.tags.length > 0 && (
              <View style={styles.selectedTags}>
                <Text style={styles.selectedTagsTitle}>Selected Tags:</Text>
                <View style={styles.selectedTagsList}>
                  {messageData.tags.map((tag) => (
                    <Chip
                      key={tag}
                      mode="flat"
                      style={styles.selectedTag}
                      onClose={() => removeTag(tag)}
                    >
                      {tag}
                    </Chip>
                  ))}
                </View>
              </View>
            )}
          </Card.Content>
        </Card>

        {/* Security Settings */}
        <Card style={styles.formCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Security</Text>
            
            <View style={styles.securityRow}>
              <View style={styles.securityInfo}>
                <Ionicons name="lock-closed" size={20} color={colors.primary} />
                <Text style={styles.securityLabel}>End-to-end encryption</Text>
              </View>
              <Switch
                value={messageData.encryptionEnabled}
                onValueChange={(value) => updateMessageData('encryptionEnabled', value)}
                color={colors.primary}
              />
            </View>
            
            <Text style={styles.securityNote}>
              All messages are HIPAA compliant and stored securely. Encryption ensures 
              only you and the recipient can read the message content.
            </Text>
          </Card.Content>
        </Card>

        {/* Action Buttons */}
        <View style={styles.actionSection}>
          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            style={styles.cancelButton}
            disabled={sending}
          >
            Cancel
          </Button>
          
          <Button
            mode="contained"
            onPress={handleSendMessage}
            style={styles.sendButton}
            loading={sending}
            disabled={sending || !messageData.recipientId || !messageData.subject.trim() || !messageData.content.trim()}
            icon="send"
          >
            Send Message
          </Button>
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: spacing.sm,
    marginRight: spacing.sm,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  draftButton: {
    padding: spacing.sm,
  },
  content: {
    flex: 1,
  },
  formCard: {
    margin: spacing.md,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  sectionDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  formGroup: {
    marginBottom: spacing.md,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: spacing.md,
    fontSize: 16,
  },
  selectButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: spacing.md,
  },
  selectButtonText: {
    fontSize: 16,
    color: colors.text,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  switchLabel: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  recipientInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    marginBottom: spacing.sm,
  },
  recipientInput: {
    flex: 1,
    padding: spacing.md,
    fontSize: 16,
  },
  clearRecipientButton: {
    padding: spacing.md,
  },
  selectedRecipient: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: spacing.md,
    borderRadius: 8,
    gap: spacing.sm,
  },
  selectedRecipientAvatar: {
    backgroundColor: colors.primary + '20',
  },
  selectedRecipientName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
  },
  recipientTypeChip: {
    height: 24,
    backgroundColor: colors.primary + '20',
  },
  recipientTypeText: {
    fontSize: 10,
    color: colors.primary,
  },
  recipientListCard: {
    margin: spacing.md,
    marginTop: 0,
    marginBottom: spacing.sm,
  },
  recipientListTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  recipientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  recipientAvatar: {
    marginRight: spacing.md,
    backgroundColor: colors.primary + '20',
  },
  recipientDetails: {
    flex: 1,
  },
  recipientName: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
  },
  recipientInfo: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  recipientContact: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  messageTextArea: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: spacing.md,
    fontSize: 16,
    minHeight: 120,
  },
  characterCount: {
    alignItems: 'flex-end',
    marginTop: spacing.sm,
  },
  characterCountText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  tagOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: 'white',
  },
  tagOptionSelected: {
    backgroundColor: colors.primary + '20',
    borderColor: colors.primary,
  },
  tagOptionText: {
    fontSize: 12,
    color: colors.text,
  },
  tagOptionTextSelected: {
    color: colors.primary,
    fontWeight: '500',
  },
  selectedTags: {
    marginTop: spacing.md,
  },
  selectedTagsTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  selectedTagsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  selectedTag: {
    height: 28,
    backgroundColor: colors.primary + '20',
  },
  securityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  securityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  securityLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  securityNote: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  actionSection: {
    flexDirection: 'row',
    padding: spacing.lg,
    gap: spacing.md,
  },
  cancelButton: {
    flex: 1,
    borderColor: '#666',
  },
  sendButton: {
    flex: 2,
    backgroundColor: colors.primary,
  },
});