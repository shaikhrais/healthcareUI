import React, { useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Card, Title, Text, Button, FAB, Chip } from 'react-native-paper';

const FormsScreen = ({ navigation }) => {
  const [forms] = useState([
    {
      id: '1',
      name: 'Patient Intake Form',
      description: 'Complete your medical history and current symptoms',
      status: 'pending',
      dueDate: '2024-10-25',
      required: true
    },
    {
      id: '2',
      name: 'Insurance Verification',
      description: 'Verify your insurance information and coverage',
      status: 'completed',
      completedDate: '2024-10-15',
      required: true
    },
    {
      id: '3',
      name: 'Consent for Treatment',
      description: 'Consent forms for medical treatment and procedures',
      status: 'pending',
      dueDate: '2024-10-25',
      required: true
    },
    {
      id: '4',
      name: 'Health Assessment',
      description: 'Annual health assessment questionnaire',
      status: 'optional',
      dueDate: '2024-11-01',
      required: false
    }
  ]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#4CAF50';
      case 'pending': return '#FF9800';
      case 'optional': return '#2196F3';
      default: return '#666';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return '✅';
      case 'pending': return '⏳';
      case 'optional': return 'ℹ️';
      default: return '📄';
    }
  };

  const renderForm = ({ item }) => (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.formHeader}>
          <View style={styles.formInfo}>
            <Text style={styles.formIcon}>{getStatusIcon(item.status)}</Text>
            <View style={styles.formDetails}>
              <Title style={styles.formName}>{item.name}</Title>
              <Text style={styles.formDescription}>{item.description}</Text>
              <View style={styles.formMeta}>
                {item.status === 'completed' ? (
                  <Text style={styles.metaText}>Completed: {item.completedDate}</Text>
                ) : (
                  <Text style={styles.metaText}>Due: {item.dueDate}</Text>
                )}
                {item.required && (
                  <Text style={styles.requiredText}>Required</Text>
                )}
              </View>
            </View>
          </View>
          <Chip 
            style={[styles.statusChip, { backgroundColor: getStatusColor(item.status) }]}
            textStyle={{ color: 'white', fontSize: 12 }}
          >
            {item.status.toUpperCase()}
          </Chip>
        </View>
      </Card.Content>
      <Card.Actions>
        {item.status === 'completed' ? (
          <>
            <Button onPress={() => {}}>View</Button>
            <Button onPress={() => {}}>Download</Button>
          </>
        ) : (
          <>
            <Button onPress={() => navigation.navigate('IntakeForm', { form: item })}>
              {item.status === 'pending' ? 'Complete' : 'Start'}
            </Button>
            {item.status === 'pending' && (
              <Button onPress={() => {}}>Save Draft</Button>
            )}
          </>
        )}
      </Card.Actions>
    </Card>
  );

  const pendingForms = forms.filter(form => form.status === 'pending').length;

  return (
    <View style={styles.container}>
      {pendingForms > 0 && (
        <Card style={styles.alertCard}>
          <Card.Content>
            <Title style={styles.alertTitle}>⚠️ Action Required</Title>
            <Text style={styles.alertText}>
              You have {pendingForms} pending form{pendingForms > 1 ? 's' : ''} that need to be completed.
            </Text>
          </Card.Content>
        </Card>
      )}

      <FlatList
        data={forms}
        renderItem={renderForm}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No forms available</Text>
          </View>
        }
      />

      <FAB
        style={styles.fab}
        icon="upload"
        onPress={() => navigation.navigate('DocumentUpload')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  alertCard: {
    margin: 16,
    marginBottom: 8,
    backgroundColor: '#FFF3E0',
    elevation: 2,
  },
  alertTitle: {
    color: '#FF9800',
    fontSize: 18,
  },
  alertText: {
    color: '#F57C00',
    marginTop: 4,
  },
  listContainer: {
    padding: 16,
    paddingTop: 8,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  formInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  formIcon: {
    fontSize: 32,
    marginRight: 12,
    marginTop: 4,
  },
  formDetails: {
    flex: 1,
  },
  formName: {
    fontSize: 16,
    marginBottom: 4,
  },
  formDescription: {
    color: '#666',
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },
  formMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaText: {
    color: '#888',
    fontSize: 12,
  },
  requiredText: {
    color: '#F44336',
    fontSize: 12,
    fontWeight: 'bold',
  },
  statusChip: {
    paddingHorizontal: 8,
    height: 28,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});

export default FormsScreen;