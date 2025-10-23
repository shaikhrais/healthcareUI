import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export default function MedicalRecordsScreen() {
  const { theme } = useTheme();

  const records = [
    { id: 1, type: 'Lab Results', date: '2025-10-20', doctor: 'Dr. Sarah Johnson', icon: 'flask' },
    { id: 2, type: 'X-Ray', date: '2025-10-15', doctor: 'Dr. Michael Chen', icon: 'radiobox-marked' },
    { id: 3, type: 'Prescription', date: '2025-10-10', doctor: 'Dr. Sarah Johnson', icon: 'pill' },
    { id: 4, type: 'Visit Summary', date: '2025-10-05', doctor: 'Dr. Emily Rodriguez', icon: 'file-document' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Medical Records</Text>
          <TouchableOpacity style={[styles.filterButton, { backgroundColor: theme.card }]}>
            <Icon name="filter-variant" size={20} color={theme.primary} />
          </TouchableOpacity>
        </View>

        {records.map((record) => (
          <TouchableOpacity
            key={record.id}
            style={[styles.recordCard, { backgroundColor: theme.card }]}
          >
            <View style={[styles.iconCircle, { backgroundColor: theme.primaryLight }]}>
              <Icon name={record.icon} size={24} color={theme.primary} />
            </View>
            <View style={styles.recordInfo}>
              <Text style={[styles.recordType, { color: theme.text }]}>{record.type}</Text>
              <Text style={[styles.doctor, { color: theme.textSecondary }]}>{record.doctor}</Text>
              <Text style={[styles.date, { color: theme.textSecondary }]}>{record.date}</Text>
            </View>
            <Icon name="download" size={24} color={theme.primary} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold' },
  filterButton: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  recordCard: { flexDirection: 'row', alignItems: 'center', padding: 16, marginHorizontal: 16, marginBottom: 12, borderRadius: 12 },
  iconCircle: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  recordInfo: { flex: 1, marginLeft: 12 },
  recordType: { fontSize: 16, fontWeight: '600' },
  doctor: { fontSize: 14, marginTop: 2 },
  date: { fontSize: 12, marginTop: 2 },
});
