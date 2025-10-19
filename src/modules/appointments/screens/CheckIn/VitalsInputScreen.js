import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const VitalsInputScreen = ({ route, navigation }) => {
  const { checkInId, patientName } = route.params;

  const [vitals, setVitals] = useState({
    bloodPressureSystolic: '',
    bloodPressureDiastolic: '',
    heartRate: '',
    temperature: '',
    weight: '',
    height: '',
    oxygenSaturation: '',
    respiratoryRate: '',
  });

  const [alerts, setAlerts] = useState([]);

  const checkVitalsAlerts = (updatedVitals) => {
    const newAlerts = [];

    // Blood Pressure Check
    const systolic = parseInt(updatedVitals.bloodPressureSystolic);
    const diastolic = parseInt(updatedVitals.bloodPressureDiastolic);
    if (systolic > 140 || diastolic > 90) {
      newAlerts.push({ type: 'warning', message: 'High Blood Pressure Detected' });
    } else if (systolic < 90 || diastolic < 60) {
      newAlerts.push({ type: 'warning', message: 'Low Blood Pressure Detected' });
    }

    // Heart Rate Check
    const hr = parseInt(updatedVitals.heartRate);
    if (hr > 100) {
      newAlerts.push({ type: 'warning', message: 'Elevated Heart Rate (Tachycardia)' });
    } else if (hr < 60) {
      newAlerts.push({ type: 'info', message: 'Low Heart Rate (Bradycardia)' });
    }

    // Temperature Check
    const temp = parseFloat(updatedVitals.temperature);
    if (temp > 38.0) {
      newAlerts.push({ type: 'critical', message: 'Fever Detected' });
    } else if (temp < 36.0) {
      newAlerts.push({ type: 'warning', message: 'Low Body Temperature' });
    }

    // Oxygen Saturation Check
    const o2 = parseInt(updatedVitals.oxygenSaturation);
    if (o2 < 95) {
      newAlerts.push({ type: 'critical', message: 'Low Oxygen Saturation' });
    }

    setAlerts(newAlerts);
  };

  const handleVitalChange = (field, value) => {
    const updatedVitals = { ...vitals, [field]: value };
    setVitals(updatedVitals);
    checkVitalsAlerts(updatedVitals);
  };

  const handleSaveVitals = async () => {
    try {
      // Validate required fields
      if (!vitals.bloodPressureSystolic || !vitals.bloodPressureDiastolic || !vitals.heartRate) {
        Alert.alert('Missing Information', 'Please enter at least Blood Pressure and Heart Rate');
        return;
      }

      const vitalsData = {
        bloodPressure: `${vitals.bloodPressureSystolic}/${vitals.bloodPressureDiastolic}`,
        heartRate: parseInt(vitals.heartRate),
        temperature: vitals.temperature ? parseFloat(vitals.temperature) : undefined,
        weight: vitals.weight ? parseFloat(vitals.weight) : undefined,
        height: vitals.height ? parseFloat(vitals.height) : undefined,
        oxygenSaturation: vitals.oxygenSaturation ? parseInt(vitals.oxygenSaturation) : undefined,
        respiratoryRate: vitals.respiratoryRate ? parseInt(vitals.respiratoryRate) : undefined,
      };

      await axios.put(`/api/checkin/${checkInId}/vitals`, vitalsData);

      Alert.alert('Success', 'Vitals recorded successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      console.error('Error saving vitals:', error);
      Alert.alert('Error', 'Failed to save vitals. Please try again.');
    }
  };

  const renderVitalInput = (label, field, unit, placeholder, keyboardType = 'numeric') => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={vitals[field]}
          onChangeText={(value) => handleVitalChange(field, value)}
          placeholder={placeholder}
          keyboardType={keyboardType}
        />
        {unit && <Text style={styles.unit}>{unit}</Text>}
      </View>
    </View>
  );

  const renderAlert = (alert, index) => (
    <View
      key={index}
      style={[
        styles.alertBox,
        alert.type === 'critical' && styles.alertCritical,
        alert.type === 'warning' && styles.alertWarning,
        alert.type === 'info' && styles.alertInfo,
      ]}
    >
      <Ionicons
        name={alert.type === 'critical' ? 'alert-circle' : 'warning'}
        size={20}
        color="#FFF"
      />
      <Text style={styles.alertText}>{alert.message}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Record Vitals</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Patient Info */}
        <View style={styles.patientCard}>
          <Ionicons name="person-circle" size={40} color="#00C1CA" />
          <Text style={styles.patientName}>{patientName}</Text>
        </View>

        {/* Alerts */}
        {alerts.length > 0 && (
          <View style={styles.alertsContainer}>
            {alerts.map(renderAlert)}
          </View>
        )}

        {/* Blood Pressure */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Blood Pressure *</Text>
          <View style={styles.bpContainer}>
            <View style={styles.bpInput}>
              <Text style={styles.label}>Systolic</Text>
              <TextInput
                style={styles.input}
                value={vitals.bloodPressureSystolic}
                onChangeText={(value) => handleVitalChange('bloodPressureSystolic', value)}
                placeholder="120"
                keyboardType="numeric"
              />
            </View>
            <Text style={styles.bpSeparator}>/</Text>
            <View style={styles.bpInput}>
              <Text style={styles.label}>Diastolic</Text>
              <TextInput
                style={styles.input}
                value={vitals.bloodPressureDiastolic}
                onChangeText={(value) => handleVitalChange('bloodPressureDiastolic', value)}
                placeholder="80"
                keyboardType="numeric"
              />
            </View>
            <Text style={styles.unit}>mmHg</Text>
          </View>
        </View>

        {/* Heart Rate */}
        <View style={styles.section}>
          {renderVitalInput('Heart Rate *', 'heartRate', 'bpm', '72')}
        </View>

        {/* Temperature */}
        <View style={styles.section}>
          {renderVitalInput('Temperature', 'temperature', '°C', '37.0', 'decimal-pad')}
        </View>

        {/* Weight */}
        <View style={styles.section}>
          {renderVitalInput('Weight', 'weight', 'kg', '70.0', 'decimal-pad')}
        </View>

        {/* Height */}
        <View style={styles.section}>
          {renderVitalInput('Height', 'height', 'cm', '170', 'numeric')}
        </View>

        {/* Oxygen Saturation */}
        <View style={styles.section}>
          {renderVitalInput('Oxygen Saturation (SpO2)', 'oxygenSaturation', '%', '98')}
        </View>

        {/* Respiratory Rate */}
        <View style={styles.section}>
          {renderVitalInput('Respiratory Rate', 'respiratoryRate', 'breaths/min', '16')}
        </View>

        <Text style={styles.requiredNote}>* Required fields</Text>
      </ScrollView>

      {/* Save Button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.saveButton} onPress={handleSaveVitals}>
          <Text style={styles.saveButtonText}>Save Vitals</Text>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  patientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  patientName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  alertsContainer: {
    marginBottom: 16,
  },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  alertCritical: {
    backgroundColor: '#D32F2F',
  },
  alertWarning: {
    backgroundColor: '#F57C00',
  },
  alertInfo: {
    backgroundColor: '#1976D2',
  },
  alertText: {
    color: '#FFF',
    marginLeft: 8,
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  inputGroup: {
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  unit: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    minWidth: 60,
  },
  bpContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bpInput: {
    flex: 1,
  },
  bpSeparator: {
    fontSize: 24,
    fontWeight: 'bold',
    marginHorizontal: 8,
  },
  requiredNote: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 8,
    marginBottom: 16,
  },
  footer: {
    padding: 16,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  saveButton: {
    backgroundColor: '#00C1CA',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default VitalsInputScreen;
