import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Card, Title, Text, List, Button, Searchbar } from 'react-native-paper';

const HelpScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const helpTopics = [
    {
      id: '1',
      title: 'Booking Appointments',
      description: 'How to schedule, reschedule, and cancel appointments',
      icon: '📅'
    },
    {
      id: '2',
      title: 'Accessing Medical Records',
      description: 'View test results, prescriptions, and visit history',
      icon: '📋'
    },
    {
      id: '3',
      title: 'Messaging Providers',
      description: 'Send secure messages to your healthcare team',
      icon: '💬'
    },
    {
      id: '4',
      title: 'Billing & Payments',
      description: 'Manage bills, make payments, and view history',
      icon: '💳'
    },
    {
      id: '5',
      title: 'Telehealth Sessions',
      description: 'Join video calls with your healthcare provider',
      icon: '🎥'
    },
    {
      id: '6',
      title: 'Account Settings',
      description: 'Update profile, notifications, and security settings',
      icon: '⚙️'
    }
  ];

  const contactOptions = [
    {
      id: '1',
      title: 'Call Support',
      description: '1-800-HEALTH (24/7)',
      icon: '📞',
      action: 'call'
    },
    {
      id: '2',
      title: 'Email Support',
      description: 'support@healthcare.com',
      icon: '📧',
      action: 'email'
    },
    {
      id: '3',
      title: 'Live Chat',
      description: 'Available 9 AM - 5 PM',
      icon: '💬',
      action: 'chat'
    }
  ];

  const filteredTopics = helpTopics.filter(topic =>
    topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    topic.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title>How can we help you?</Title>
          <Searchbar
            placeholder="Search help topics..."
            onChangeText={setSearchQuery}
            value={searchQuery}
            style={styles.searchbar}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>Help Topics</Title>
          {filteredTopics.map((topic) => (
            <List.Item
              key={topic.id}
              title={topic.title}
              description={topic.description}
              left={() => <Text style={styles.topicIcon}>{topic.icon}</Text>}
              right={() => <List.Icon icon="chevron-right" />}
              onPress={() => {}}
              style={styles.listItem}
            />
          ))}
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>Contact Support</Title>
          {contactOptions.map((option) => (
            <List.Item
              key={option.id}
              title={option.title}
              description={option.description}
              left={() => <Text style={styles.contactIcon}>{option.icon}</Text>}
              right={() => <List.Icon icon="chevron-right" />}
              onPress={() => {}}
              style={styles.listItem}
            />
          ))}
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>Quick Actions</Title>
          <View style={styles.quickActions}>
            <Button
              mode="outlined"
              onPress={() => navigation.navigate('AppointmentList')}
              style={styles.quickButton}
            >
              My Appointments
            </Button>
            <Button
              mode="outlined"
              onPress={() => navigation.navigate('MedicalRecords')}
              style={styles.quickButton}
            >
              Medical Records
            </Button>
            <Button
              mode="outlined"
              onPress={() => navigation.navigate('BillingOverview')}
              style={styles.quickButton}
            >
              Billing
            </Button>
            <Button
              mode="outlined"
              onPress={() => navigation.navigate('Settings')}
              style={styles.quickButton}
            >
              Settings
            </Button>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>App Information</Title>
          <View style={styles.appInfo}>
            <Text style={styles.infoText}>Version: 1.0.0</Text>
            <Text style={styles.infoText}>Last Updated: October 2024</Text>
            <Text style={styles.infoText}>Build: 2024.10.18</Text>
          </View>
        </Card.Content>
      </Card>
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
  searchbar: {
    marginTop: 16,
  },
  listItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  topicIcon: {
    fontSize: 24,
    marginTop: 8,
  },
  contactIcon: {
    fontSize: 24,
    marginTop: 8,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickButton: {
    marginRight: 8,
    marginBottom: 8,
  },
  appInfo: {
    paddingTop: 8,
  },
  infoText: {
    color: '#666',
    marginBottom: 4,
  },
});

export default HelpScreen;