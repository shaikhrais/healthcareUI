import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { Card, Title, Text, Button, List, Chip } from 'react-native-paper';

const DocumentUploadScreen = ({ navigation }) => {
  const [uploadedFiles, setUploadedFiles] = useState([]);

  const documentTypes = [
    { id: '1', name: 'Insurance Card', icon: '🏥', description: 'Front and back of insurance card' },
    { id: '2', name: 'Photo ID', icon: '🆔', description: 'Driver\'s license or state ID' },
    { id: '3', name: 'Medical Records', icon: '📋', description: 'Previous medical records or test results' },
    { id: '4', name: 'Prescription List', icon: '💊', description: 'Current medications and dosages' },
    { id: '5', name: 'Lab Results', icon: '🧪', description: 'Recent lab work or test results' },
    { id: '6', name: 'Other', icon: '📄', description: 'Any other relevant medical documents' }
  ];

  const handleUpload = (docType) => {
    // Simulate file upload
    Alert.alert(
      'Upload Document',
      `Would you like to upload ${docType.name}?`,
      [
        { text: 'Camera', onPress: () => simulateUpload(docType, 'camera') },
        { text: 'Gallery', onPress: () => simulateUpload(docType, 'gallery') },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const simulateUpload = (docType, source) => {
    const newFile = {
      id: Date.now().toString(),
      name: `${docType.name}_${Date.now()}`,
      type: docType.name,
      source: source,
      uploadDate: new Date().toLocaleDateString(),
      size: '2.3 MB',
      status: 'uploaded'
    };
    setUploadedFiles([...uploadedFiles, newFile]);
  };

  const removeFile = (fileId) => {
    setUploadedFiles(uploadedFiles.filter(file => file.id !== fileId));
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title>Upload Documents</Title>
          <Text style={styles.description}>
            Upload required documents for your appointment. Accepted formats: JPG, PNG, PDF
          </Text>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>Document Types</Title>
          {documentTypes.map((docType) => (
            <List.Item
              key={docType.id}
              title={docType.name}
              description={docType.description}
              left={() => <Text style={styles.docIcon}>{docType.icon}</Text>}
              right={() => 
                <Button 
                  mode="outlined" 
                  onPress={() => handleUpload(docType)}
                  compact
                >
                  Upload
                </Button>
              }
              style={styles.listItem}
            />
          ))}
        </Card.Content>
      </Card>

      {uploadedFiles.length > 0 && (
        <Card style={styles.card}>
          <Card.Content>
            <Title>Uploaded Documents ({uploadedFiles.length})</Title>
            {uploadedFiles.map((file) => (
              <View key={file.id} style={styles.uploadedFile}>
                <View style={styles.fileInfo}>
                  <Text style={styles.fileName}>{file.name}</Text>
                  <Text style={styles.fileDetails}>
                    {file.type} • {file.size} • {file.uploadDate}
                  </Text>
                </View>
                <View style={styles.fileActions}>
                  <Chip 
                    style={styles.statusChip}
                    textStyle={{ color: 'white' }}
                    mode="flat"
                  >
                    ✓ UPLOADED
                  </Chip>
                  <Button 
                    mode="text" 
                    onPress={() => removeFile(file.id)}
                    textColor="#F44336"
                    compact
                  >
                    Remove
                  </Button>
                </View>
              </View>
            ))}
          </Card.Content>
        </Card>
      )}

      <Card style={styles.card}>
        <Card.Content>
          <Title>Upload Guidelines</Title>
          <Text style={styles.guidelines}>
            • Ensure documents are clear and readable{'\n'}
            • File size should not exceed 10MB{'\n'}
            • Supported formats: JPG, PNG, PDF{'\n'}
            • All personal information should be visible{'\n'}
            • Documents should not be expired
          </Text>
        </Card.Content>
      </Card>

      <View style={styles.buttonContainer}>
        <Button
          mode="contained"
          onPress={() => navigation.goBack()}
          style={styles.doneButton}
          disabled={uploadedFiles.length === 0}
        >
          Done ({uploadedFiles.length} files)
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
  description: {
    color: '#666',
    lineHeight: 20,
    marginTop: 8,
  },
  listItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  docIcon: {
    fontSize: 24,
    marginTop: 8,
  },
  uploadedFile: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  fileDetails: {
    color: '#666',
    fontSize: 12,
    marginTop: 2,
  },
  fileActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusChip: {
    backgroundColor: '#4CAF50',
    height: 28,
  },
  guidelines: {
    color: '#666',
    lineHeight: 22,
  },
  buttonContainer: {
    padding: 16,
    gap: 12,
  },
  doneButton: {
    marginBottom: 8,
  },
  cancelButton: {
    marginBottom: 16,
  },
});

export default DocumentUploadScreen;