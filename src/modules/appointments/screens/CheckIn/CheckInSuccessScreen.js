import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const CheckInSuccessScreen = ({ route, navigation }) => {
  const { checkInData, patient, appointment, practitioner, room } = route.params;

  const handleDone = () => {
    navigation.navigate('PatientCheckIn');
  };

  const handleViewQueue = () => {
    navigation.navigate('QueueDisplay');
  };

  return (
    <View style={styles.container}>
      {/* Success Animation */}
      <View style={styles.successContainer}>
        <View style={styles.successIcon}>
          <Ionicons name="checkmark-circle" size={100} color="#4CAF50" />
        </View>
        <Text style={styles.successTitle}>Check-In Complete!</Text>
        <Text style={styles.successSubtitle}>Patient is ready for appointment</Text>
      </View>

      {/* Summary Card */}
      <ScrollView style={styles.content}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Check-In Summary</Text>

          {/* Patient Info */}
          <View style={styles.summarySection}>
            <View style={styles.summaryRow}>
              <Ionicons name="person" size={20} color="#666" />
              <View style={styles.summaryText}>
                <Text style={styles.summaryLabel}>Patient</Text>
                <Text style={styles.summaryValue}>
                  {patient.firstName} {patient.lastName}
                </Text>
              </View>
            </View>

            {/* Practitioner */}
            <View style={styles.summaryRow}>
              <Ionicons name="medical" size={20} color="#666" />
              <View style={styles.summaryText}>
                <Text style={styles.summaryLabel}>Practitioner</Text>
                <Text style={styles.summaryValue}>
                  {practitioner?.firstName || 'N/A'} {practitioner?.lastName || ''}
                </Text>
              </View>
            </View>

            {/* Treatment */}
            {appointment?.treatmentType && (
              <View style={styles.summaryRow}>
                <Ionicons name="fitness" size={20} color="#666" />
                <View style={styles.summaryText}>
                  <Text style={styles.summaryLabel}>Treatment</Text>
                  <Text style={styles.summaryValue}>{appointment.treatmentType}</Text>
                </View>
              </View>
            )}

            {/* Room */}
            {room && room !== 'waiting_room' && (
              <View style={styles.summaryRow}>
                <Ionicons name="location" size={20} color="#666" />
                <View style={styles.summaryText}>
                  <Text style={styles.summaryLabel}>Room Assignment</Text>
                  <Text style={styles.summaryValue}>{room}</Text>
                </View>
              </View>
            )}

            {/* Check-In Time */}
            <View style={styles.summaryRow}>
              <Ionicons name="time" size={20} color="#666" />
              <View style={styles.summaryText}>
                <Text style={styles.summaryLabel}>Check-In Time</Text>
                <Text style={styles.summaryValue}>
                  {new Date().toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true,
                  })}
                </Text>
              </View>
            </View>

            {/* Estimated Wait */}
            {checkInData?.estimatedWaitTime && (
              <View style={styles.summaryRow}>
                <Ionicons name="hourglass" size={20} color="#666" />
                <View style={styles.summaryText}>
                  <Text style={styles.summaryLabel}>Estimated Wait</Text>
                  <Text style={styles.summaryValue}>{checkInData.estimatedWaitTime} minutes</Text>
                </View>
              </View>
            )}
          </View>

          {/* Vitals Summary (if recorded) */}
          {checkInData?.vitals && (
            <View style={styles.vitalsSection}>
              <Text style={styles.vitalsTitle}>Vitals Recorded</Text>
              <View style={styles.vitalsGrid}>
                {checkInData.vitals.bloodPressure && (
                  <View style={styles.vitalItem}>
                    <Ionicons name="fitness" size={16} color="#00C1CA" />
                    <Text style={styles.vitalLabel}>BP</Text>
                    <Text style={styles.vitalValue}>{checkInData.vitals.bloodPressure}</Text>
                  </View>
                )}
                {checkInData.vitals.heartRate && (
                  <View style={styles.vitalItem}>
                    <Ionicons name="heart" size={16} color="#00C1CA" />
                    <Text style={styles.vitalLabel}>HR</Text>
                    <Text style={styles.vitalValue}>{checkInData.vitals.heartRate} bpm</Text>
                  </View>
                )}
                {checkInData.vitals.temperature && (
                  <View style={styles.vitalItem}>
                    <Ionicons name="thermometer" size={16} color="#00C1CA" />
                    <Text style={styles.vitalLabel}>Temp</Text>
                    <Text style={styles.vitalValue}>{checkInData.vitals.temperature}°C</Text>
                  </View>
                )}
                {checkInData.vitals.weight && (
                  <View style={styles.vitalItem}>
                    <Ionicons name="scale" size={16} color="#00C1CA" />
                    <Text style={styles.vitalLabel}>Weight</Text>
                    <Text style={styles.vitalValue}>{checkInData.vitals.weight} kg</Text>
                  </View>
                )}
              </View>
            </View>
          )}

          {/* Symptoms (if provided) */}
          {checkInData?.symptoms && checkInData.symptoms.length > 0 && (
            <View style={styles.symptomsSection}>
              <Text style={styles.symptomsTitle}>Symptoms Noted</Text>
              <View style={styles.symptomsList}>
                {checkInData.symptoms.map((symptom, index) => (
                  <View key={index} style={styles.symptomChip}>
                    <Text style={styles.symptomText}>{symptom}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* Next Steps */}
        <View style={styles.nextStepsCard}>
          <Text style={styles.nextStepsTitle}>Next Steps</Text>
          <View style={styles.nextStepItem}>
            <Ionicons name="checkbox-outline" size={20} color="#00C1CA" />
            <Text style={styles.nextStepText}>Patient will wait in {room || 'waiting area'}</Text>
          </View>
          <View style={styles.nextStepItem}>
            <Ionicons name="checkbox-outline" size={20} color="#00C1CA" />
            <Text style={styles.nextStepText}>Practitioner will be notified</Text>
          </View>
          <View style={styles.nextStepItem}>
            <Ionicons name="checkbox-outline" size={20} color="#00C1CA" />
            <Text style={styles.nextStepText}>
              Estimated wait: {checkInData?.estimatedWaitTime || '15'} minutes
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.secondaryButton} onPress={handleViewQueue}>
          <Ionicons name="list" size={20} color="#00C1CA" />
          <Text style={styles.secondaryButtonText}>View Queue</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primaryButton} onPress={handleDone}>
          <Text style={styles.primaryButtonText}>Done</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  successContainer: {
    backgroundColor: '#FFF',
    alignItems: 'center',
    paddingVertical: 32,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  successIcon: {
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: 16,
    color: '#666',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  summaryCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  summarySection: {
    marginBottom: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  summaryText: {
    marginLeft: 12,
    flex: 1,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 2,
  },
  summaryValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  vitalsSection: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 16,
    marginTop: 8,
  },
  vitalsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  vitalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  vitalItem: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  vitalLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  vitalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 2,
  },
  symptomsSection: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 16,
    marginTop: 8,
  },
  symptomsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  symptomsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  symptomChip: {
    backgroundColor: '#E8F8F9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  symptomText: {
    fontSize: 14,
    color: '#00C1CA',
  },
  nextStepsCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  nextStepsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  nextStepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  nextStepText: {
    marginLeft: 12,
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    gap: 12,
  },
  primaryButton: {
    flex: 2,
    backgroundColor: '#00C1CA',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: '#00C1CA',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#00C1CA',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default CheckInSuccessScreen;
