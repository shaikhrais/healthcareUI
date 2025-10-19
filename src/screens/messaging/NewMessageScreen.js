import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { TextInput, Button, Card, Title, Text, Chip } from 'react-native-paper';

const NewMessageScreen = ({ navigation }) => {
  const [recipient, setRecipient] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState('normal');

  const providers = [
    { id: '1', name: 'Dr. Sarah Johnson', specialty: 'Cardiology' },
    { id: '2', name: 'Dr. Michael Chen', specialty: 'Dermatology' },
    { id: '3', name: 'Dr. Emily Rodriguez', specialty: 'General Practice' }
  ];

  const handleSend = () => {
    if (!recipient || !subject || !message) {
      return;
    }

    // Simulate sending message
    navigation.goBack();
  };

  const selectProvider = (provider) => {
    setRecipient(provider.name);
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title>Select Provider</Title>
          <View style={styles.providersContainer}>
            {providers.map((provider) => (
              <Chip
                key={provider.id}
                mode={recipient === provider.name ? 'flat' : 'outlined'}
                selected={recipient === provider.name}
                onPress={() => selectProvider(provider)}
                style={styles.providerChip}
              >
                {provider.name}
              </Chip>
            ))}
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>Message Details</Title>
          
          <TextInput
            mode="outlined"
            label="To"
            value={recipient}
            onChangeText={setRecipient}
            style={styles.input}
            placeholder="Select a provider or enter name"
          />

          <TextInput
            mode="outlined"
            label="Subject"
            value={subject}
            onChangeText={setSubject}
            style={styles.input}
            placeholder="Enter message subject"
          />

          <View style={styles.priorityContainer}>
            <Text style={styles.priorityLabel}>Priority:</Text>
            <View style={styles.priorityChips}>
              {['low', 'normal', 'high', 'urgent'].map((level) => (
                <Chip
                  key={level}
                  mode={priority === level ? 'flat' : 'outlined'}
                  selected={priority === level}
                  onPress={() => setPriority(level)}
                  style={styles.priorityChip}
                >
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </Chip>
              ))}
            </View>
          </View>

          <TextInput
            mode="outlined"
            label="Message"
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={6}
            style={styles.messageInput}
            placeholder="Type your message here..."
          />
        </Card.Content>
      </Card>

      <View style={styles.buttonContainer}>
        <Button
          mode="contained"
          onPress={handleSend}
          disabled={!recipient || !subject || !message}
          style={styles.sendButton}
        >
          Send Message
        </Button>
        
        <Button
          mode="outlined"
          onPress={() => navigation.goBack()}
          style={styles.cancelButton}
        >
          Cancel
        </Button>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  card: {
    margin: 16,
    marginBottom: 8,
    elevation: 2,
  },
  providersContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  providerChip: {
    marginRight: 8,
    marginBottom: 8,
  },
  input: {
    marginBottom: 16,
  },
  messageInput: {
    marginBottom: 16,
    minHeight: 120,
  },
  priorityContainer: {
    marginBottom: 16,
  },
  priorityLabel: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  priorityChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  priorityChip: {
    marginRight: 8,
    marginBottom: 8,
  },
  buttonContainer: {
    padding: 16,
    gap: 12,
  },
  sendButton: {
    marginBottom: 8,
  },
  cancelButton: {
    marginBottom: 16,
  },
});

export default NewMessageScreen;