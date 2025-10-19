import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Title, Text, Button } from 'react-native-paper';

const AppointmentConfirmationScreen = ({ navigation, route }) => {
  const { appointment } = route.params || {};

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>✅</Text>
          </View>
          
          <Title style={styles.title}>Appointment Confirmed!</Title>
          
          <Text style={styles.message}>
            Your appointment has been successfully scheduled.
          </Text>

          {appointment && (
            <View style={styles.appointmentDetails}>
              <Text style={styles.detailLabel}>Doctor:</Text>
              <Text style={styles.detailValue}>{appointment.doctorName}</Text>
              
              <Text style={styles.detailLabel}>Date:</Text>
              <Text style={styles.detailValue}>{appointment.date}</Text>
              
              <Text style={styles.detailLabel}>Time:</Text>
              <Text style={styles.detailValue}>{appointment.time}</Text>
              
              <Text style={styles.detailLabel}>Type:</Text>
              <Text style={styles.detailValue}>{appointment.type}</Text>
            </View>
          )}

          <Text style={styles.note}>
            A confirmation email has been sent to your registered email address.
          </Text>
        </Card.Content>
      </Card>

      <View style={styles.buttonContainer}>
        <Button
          mode="contained"
          onPress={() => navigation.navigate('AppointmentList')}
          style={styles.button}
        >
          View My Appointments
        </Button>
        
        <Button
          mode="outlined"
          onPress={() => navigation.navigate('Dashboard')}
          style={styles.button}
        >
          Back to Dashboard
        </Button>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
    justifyContent: 'center',
  },
  card: {
    elevation: 4,
    marginBottom: 24,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    fontSize: 64,
  },
  title: {
    textAlign: 'center',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#2c3e50',
  },
  message: {
    textAlign: 'center',
    fontSize: 16,
    marginBottom: 24,
    color: '#666',
  },
  appointmentDetails: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  detailLabel: {
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 4,
  },
  detailValue: {
    marginBottom: 8,
    color: '#333',
  },
  note: {
    textAlign: 'center',
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  buttonContainer: {
    gap: 12,
  },
  button: {
    marginVertical: 4,
  },
});

export default AppointmentConfirmationScreen;