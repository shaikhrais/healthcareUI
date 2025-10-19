import React, { useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Card, Title, Text, Button, Chip, FAB } from 'react-native-paper';

const NotificationsScreen = ({ navigation }) => {
  const [notifications, setNotifications] = useState([
    {
      id: '1',
      title: 'Appointment Reminder',
      message: 'Your appointment with Dr. Sarah Johnson is tomorrow at 10:00 AM',
      type: 'appointment',
      time: '2 hours ago',
      read: false,
      priority: 'high'
    },
    {
      id: '2',
      title: 'Lab Results Available',
      message: 'Your blood work results are now available in your medical records',
      type: 'results',
      time: '1 day ago',
      read: false,
      priority: 'medium'
    },
    {
      id: '3',
      title: 'Bill Payment Due',
      message: 'Payment of $150.00 is due on October 25th',
      type: 'billing',
      time: '2 days ago',
      read: true,
      priority: 'medium'
    },
    {
      id: '4',
      title: 'New Message',
      message: 'Dr. Michael Chen has sent you a secure message',
      type: 'message',
      time: '3 days ago',
      read: true,
      priority: 'low'
    },
    {
      id: '5',
      title: 'Prescription Ready',
      message: 'Your prescription is ready for pickup at CVS Pharmacy',
      type: 'prescription',
      time: '1 week ago',
      read: true,
      priority: 'medium'
    }
  ]);

  const getTypeIcon = (type) => {
    switch (type) {
      case 'appointment': return '📅';
      case 'results': return '🧪';
      case 'billing': return '💳';
      case 'message': return '💬';
      case 'prescription': return '💊';
      default: return '🔔';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#F44336';
      case 'medium': return '#FF9800';
      case 'low': return '#4CAF50';
      default: return '#666';
    }
  };

  const markAsRead = (id) => {
    setNotifications(notifications.map(notif =>
      notif.id === id ? { ...notif, read: true } : notif
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(notif => ({ ...notif, read: true })));
  };

  const deleteNotification = (id) => {
    setNotifications(notifications.filter(notif => notif.id !== id));
  };

  const renderNotification = ({ item }) => (
    <Card 
      style={[
        styles.card, 
        !item.read && styles.unreadCard
      ]}
      onPress={() => markAsRead(item.id)}
    >
      <Card.Content>
        <View style={styles.notificationHeader}>
          <View style={styles.notificationInfo}>
            <Text style={styles.notificationIcon}>{getTypeIcon(item.type)}</Text>
            <View style={styles.notificationContent}>
              <Title style={[styles.notificationTitle, !item.read && styles.unreadTitle]}>
                {item.title}
              </Title>
              <Text style={styles.notificationMessage}>{item.message}</Text>
              <Text style={styles.notificationTime}>{item.time}</Text>
            </View>
          </View>
          <View style={styles.notificationMeta}>
            <Chip 
              style={[styles.priorityChip, { backgroundColor: getPriorityColor(item.priority) }]}
              textStyle={{ color: 'white', fontSize: 10 }}
            >
              {item.priority.toUpperCase()}
            </Chip>
            {!item.read && <View style={styles.unreadDot} />}
          </View>
        </View>
      </Card.Content>
      <Card.Actions>
        {!item.read && (
          <Button onPress={() => markAsRead(item.id)}>Mark as Read</Button>
        )}
        <Button onPress={() => deleteNotification(item.id)}>Dismiss</Button>
        <Button onPress={() => {}}>View Details</Button>
      </Card.Actions>
    </Card>
  );

  const unreadCount = notifications.filter(notif => !notif.read).length;

  return (
    <View style={styles.container}>
      {unreadCount > 0 && (
        <Card style={styles.headerCard}>
          <Card.Content>
            <View style={styles.headerContent}>
              <Text style={styles.headerText}>
                You have {unreadCount} unread notification{unreadCount > 1 ? 's' : ''}
              </Text>
              <Button mode="contained" onPress={markAllAsRead} compact>
                Mark All Read
              </Button>
            </View>
          </Card.Content>
        </Card>
      )}

      <FlatList
        data={notifications}
        renderItem={renderNotification}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🔔</Text>
            <Text style={styles.emptyText}>No notifications</Text>
            <Text style={styles.emptySubtext}>
              You'll see important updates about your health here
            </Text>
          </View>
        }
      />

      <FAB
        style={styles.fab}
        icon="cog"
        onPress={() => navigation.navigate('Settings')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  headerCard: {
    margin: 16,
    marginBottom: 8,
    backgroundColor: '#E3F2FD',
    elevation: 2,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerText: {
    flex: 1,
    color: '#1976D2',
    fontWeight: '500',
  },
  listContainer: {
    padding: 16,
    paddingTop: 8,
  },
  card: {
    marginBottom: 12,
    elevation: 1,
  },
  unreadCard: {
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  notificationInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  notificationIcon: {
    fontSize: 24,
    marginRight: 12,
    marginTop: 4,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    marginBottom: 4,
  },
  unreadTitle: {
    fontWeight: 'bold',
  },
  notificationMessage: {
    color: '#666',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  notificationTime: {
    color: '#888',
    fontSize: 12,
  },
  notificationMeta: {
    alignItems: 'flex-end',
    gap: 8,
  },
  priorityChip: {
    height: 24,
    paddingHorizontal: 6,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2196F3',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    lineHeight: 20,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});

export default NotificationsScreen;