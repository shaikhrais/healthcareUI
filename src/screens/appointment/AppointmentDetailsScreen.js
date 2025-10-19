import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Card, Title, Subtitle, Button, Text, Chip } from 'react-native-paper';

const AppointmentDetailsScreen = ({ navigation, route }) => {
  const { appointment } = route.params || {};

  if (!appointment) {
    return (
      <View style={styles.centerContainer}>
        <Text>Appointment not found</Text>
      </View>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return '#4CAF50';
      case 'pending': return '#FF9800';
      case 'cancelled': return '#F44336';
      default: return '#666';
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.header}>
            <Title>Appointment Details</Title>
            <Chip 
              style={[styles.statusChip, { backgroundColor: getStatusColor(appointment.status) }]}
              textStyle={{ color: 'white' }}
            >
              {appointment.status.toUpperCase()}
            </Chip>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>Healthcare Provider</Title>
          <Text style={styles.doctorName}>{appointment.doctorName}</Text>
          <Text style={styles.specialty}>{appointment.specialty}</Text>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>Appointment Information</Title>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Type:</Text>
            <Text style={styles.value}>{appointment.type}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Date:</Text>
            <Text style={styles.value}>{appointment.date}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Time:</Text>
            <Text style={styles.value}>{appointment.time}</Text>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>Actions</Title>
          <View style={styles.actionContainer}>
            <Button
              mode="contained"
              onPress={() => navigation.navigate('Reschedule', { appointment })}
              style={styles.actionButton}
            >
              Reschedule
            </Button>
            <Button
              mode="outlined"
              onPress={() => {/* Handle cancel */}}
              style={styles.actionButton}
            >
              Cancel
            </Button>
          </View>
          <View style={styles.actionContainer}>
            <Button
              mode="outlined"
              onPress={() => navigation.navigate('TelehealthWaiting', { appointment })}
              style={styles.actionButton}
            >
              Join Telehealth
            </Button>
            <Button
              mode="outlined"
              onPress={() => {/* Handle directions */}}
              style={styles.actionButton}
            >
              Get Directions
            </Button>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>Preparation Instructions</Title>
          <Text style={styles.instructions}>
            • Arrive 15 minutes early for check-in{'\n'}
            • Bring a valid ID and insurance card{'\n'}
            • Bring a list of current medications{'\n'}
            • Fast for 12 hours if blood work is required
          </Text>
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    margin: 16,
    marginBottom: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusChip: {
    paddingHorizontal: 8,
  },
  doctorName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginVertical: 4,
  },
  specialty: {
    fontSize: 16,
    color: '#666',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  label: {
    fontWeight: 'bold',
    flex: 1,
  },
  value: {
    flex: 2,
    textAlign: 'right',
  },
  actionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 8,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  instructions: {
    lineHeight: 22,
    color: '#333',
  },
});

export default AppointmentDetailsScreen;