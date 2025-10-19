import React, { useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Card, Title, Text, Button, FAB, Chip } from 'react-native-paper';

const DocumentsScreen = ({ navigation }) => {
  const [documents] = useState([
    {
      id: '1',
      name: 'Lab Results - Blood Work',
      type: 'Lab Report',
      date: '2024-10-15',
      size: '2.3 MB',
      status: 'available'
    },
    {
      id: '2',
      name: 'Chest X-Ray Report',
      type: 'Imaging',
      date: '2024-10-10',
      size: '5.1 MB',
      status: 'available'
    },
    {
      id: '3',
      name: 'Prescription History',
      type: 'Prescription',
      date: '2024-10-08',
      size: '1.2 MB',
      status: 'available'
    },
    {
      id: '4',
      name: 'Insurance Card',
      type: 'Insurance',
      date: '2024-01-01',
      size: '0.8 MB',
      status: 'available'
    }
  ]);

  const getDocumentIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'lab report': return '🧪';
      case 'imaging': return '📸';
      case 'prescription': return '💊';
      case 'insurance': return '🏥';
      default: return '📄';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return '#4CAF50';
      case 'pending': return '#FF9800';
      case 'expired': return '#F44336';
      default: return '#666';
    }
  };

  const renderDocument = ({ item }) => (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.documentHeader}>
          <View style={styles.documentInfo}>
            <Text style={styles.documentIcon}>{getDocumentIcon(item.type)}</Text>
            <View style={styles.documentDetails}>
              <Title style={styles.documentName}>{item.name}</Title>
              <Text style={styles.documentType}>{item.type}</Text>
              <View style={styles.documentMeta}>
                <Text style={styles.metaText}>📅 {item.date}</Text>
                <Text style={styles.metaText}>📊 {item.size}</Text>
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
        <Button onPress={() => {}}>View</Button>
        <Button onPress={() => {}}>Download</Button>
        <Button onPress={() => {}}>Share</Button>
      </Card.Actions>
    </Card>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={documents}
        renderItem={renderDocument}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No documents available</Text>
            <Button 
              mode="contained" 
              onPress={() => {}}
              style={styles.uploadButton}
            >
              Upload Document
            </Button>
          </View>
        }
      />
      <FAB
        style={styles.fab}
        icon="plus"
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
  listContainer: {
    padding: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  documentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  documentInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  documentIcon: {
    fontSize: 32,
    marginRight: 12,
    marginTop: 4,
  },
  documentDetails: {
    flex: 1,
  },
  documentName: {
    fontSize: 16,
    marginBottom: 4,
  },
  documentType: {
    color: '#666',
    fontSize: 14,
    marginBottom: 8,
  },
  documentMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  metaText: {
    color: '#888',
    fontSize: 12,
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
  uploadButton: {
    marginTop: 10,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});

export default DocumentsScreen;