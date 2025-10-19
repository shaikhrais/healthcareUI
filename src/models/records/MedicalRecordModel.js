import BaseModel from '../BaseModel.js';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as FileSystem from 'expo-file-system';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

class MedicalRecordModel extends BaseModel {
  constructor() {
    super();
    this.recordTypes = {
      VISIT_HISTORY: 'visit_history',
      CLINICAL_NOTES: 'clinical_notes',
      TEST_RESULTS: 'test_results',
      PRESCRIPTIONS: 'prescriptions',
      DOCUMENTS: 'documents',
      IMAGING: 'imaging',
      VACCINATIONS: 'vaccinations',
      ALLERGIES: 'allergies'
    };
  }

  // Get all medical records for a patient
  async getMedicalRecords(patientId, filters = {}) {
    try {
      const endpoint = `/api/patients/${patientId}/medical-records`;
      const params = new URLSearchParams();

      if (filters.type) params.append('type', filters.type);
      if (filters.dateFrom) params.append('date_from', filters.dateFrom);
      if (filters.dateTo) params.append('date_to', filters.dateTo);
      if (filters.providerId) params.append('provider_id', filters.providerId);
      if (filters.search) params.append('search', filters.search);

      const response = await this.apiRequest(`${endpoint}?${params.toString()}`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load medical records');
    }
  }

  // Get visit history
  async getVisitHistory(patientId, page = 1, limit = 20) {
    try {
      const endpoint = `/api/patients/${patientId}/visits`;
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString()
      });

      const response = await this.apiRequest(`${endpoint}?${params.toString()}`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load visit history');
    }
  }

  // Get clinical notes for a specific visit
  async getClinicalNotes(visitId) {
    try {
      const response = await this.apiRequest(`/api/visits/${visitId}/notes`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load clinical notes');
    }
  }

  // Get test results
  async getTestResults(patientId, filters = {}) {
    try {
      const endpoint = `/api/patients/${patientId}/test-results`;
      const params = new URLSearchParams();

      if (filters.category) params.append('category', filters.category);
      if (filters.dateFrom) params.append('date_from', filters.dateFrom);
      if (filters.dateTo) params.append('date_to', filters.dateTo);
      if (filters.status) params.append('status', filters.status);

      const response = await this.apiRequest(`${endpoint}?${params.toString()}`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load test results');
    }
  }

  // Get prescriptions
  async getPrescriptions(patientId, filters = {}) {
    try {
      const endpoint = `/api/patients/${patientId}/prescriptions`;
      const params = new URLSearchParams();

      if (filters.status) params.append('status', filters.status); // active, inactive, all
      if (filters.dateFrom) params.append('date_from', filters.dateFrom);
      if (filters.dateTo) params.append('date_to', filters.dateTo);

      const response = await this.apiRequest(`${endpoint}?${params.toString()}`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load prescriptions');
    }
  }

  // Get documents
  async getDocuments(patientId, category = null) {
    try {
      const endpoint = `/api/patients/${patientId}/documents`;
      const params = category ? `?category=${category}` : '';

      const response = await this.apiRequest(`${endpoint}${params}`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load documents');
    }
  }

  // Upload document
  async uploadDocument(patientId, fileUri, fileName, category, description = '') {
    try {
      const formData = new FormData();

      // Get file info
      const fileInfo = await FileSystem.getInfoAsync(fileUri);
      const fileType = this.getFileType(fileName);

      formData.append('file', {
        uri: fileUri,
        name: fileName,
        type: fileType
      });
      formData.append('category', category);
      if (description) formData.append('description', description);

      const response = await this.apiRequest(`/api/patients/${patientId}/documents`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });

      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to upload document');
    }
  }

  // Capture document with camera
  async captureDocumentWithCamera(options = {}) {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

      if (permissionResult.granted === false) {
        throw new Error('Camera permission is required to capture documents');
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        ...options
      });

      if (!result.canceled) {
        return result.assets[0];
      }

      return null;
    } catch (error) {
      throw this.handleError(error, 'Failed to capture document');
    }
  }

  // Pick document from device
  async pickDocumentFromDevice(options = {}) {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: options.type || '*/*',
        copyToCacheDirectory: true,
        multiple: options.multiple || false
      });

      if (result.type === 'success') {
        return result;
      }

      return null;
    } catch (error) {
      throw this.handleError(error, 'Failed to pick document');
    }
  }

  // OCR text extraction from image
  async extractTextFromImage(imageUri) {
    try {
      // This would integrate with an OCR service like Google Cloud Vision
      // For now, return placeholder functionality
      const response = await this.apiRequest('/api/ocr/extract-text', {
        method: 'POST',
        body: JSON.stringify({ imageUri }),
        headers: {
          'Content-Type': 'application/json'
        }
      });

      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to extract text from image');
    }
  }

  // Auto-categorize document based on content
  async categorizeDocument(content, fileName) {
    try {
      const response = await this.apiRequest('/api/documents/categorize', {
        method: 'POST',
        body: JSON.stringify({
          content: content.substring(0, 1000), // Limit content for API
          fileName
        }),
        headers: {
          'Content-Type': 'application/json'
        }
      });

      return this.handleResponse(response);
    } catch (error) {
      // Fallback categorization based on filename
      return this.fallbackCategorization(fileName);
    }
  }

  // Get imaging studies
  async getImagingStudies(patientId, filters = {}) {
    try {
      const endpoint = `/api/patients/${patientId}/imaging`;
      const params = new URLSearchParams();

      if (filters.modality) params.append('modality', filters.modality);
      if (filters.dateFrom) params.append('date_from', filters.dateFrom);
      if (filters.dateTo) params.append('date_to', filters.dateTo);
      if (filters.bodyPart) params.append('body_part', filters.bodyPart);

      const response = await this.apiRequest(`${endpoint}?${params.toString()}`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load imaging studies');
    }
  }

  // Get vaccinations
  async getVaccinations(patientId) {
    try {
      const response = await this.apiRequest(`/api/patients/${patientId}/vaccinations`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load vaccination records');
    }
  }

  // Get allergies
  async getAllergies(patientId) {
    try {
      const response = await this.apiRequest(`/api/patients/${patientId}/allergies`);
      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to load allergy information');
    }
  }

  // Share medical record with provider
  async shareRecord(recordId, providerId, permissions = {}) {
    try {
      const response = await this.apiRequest(`/api/medical-records/${recordId}/share`, {
        method: 'POST',
        body: JSON.stringify({
          providerId,
          permissions: {
            view: true,
            edit: false,
            ...permissions
          }
        }),
        headers: {
          'Content-Type': 'application/json'
        }
      });

      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to share medical record');
    }
  }

  // Download medical record
  async downloadRecord(recordId, format = 'pdf') {
    try {
      const response = await this.apiRequest(`/api/medical-records/${recordId}/download?format=${format}`, {
        responseType: 'blob'
      });

      return this.handleResponse(response);
    } catch (error) {
      throw this.handleError(error, 'Failed to download medical record');
    }
  }

  // Helper methods
  getFileType(fileName) {
    const extension = fileName.split('.').pop().toLowerCase();
    const mimeTypes = {
      'pdf': 'application/pdf',
      'doc': 'application/msword',
      'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'gif': 'image/gif'
    };

    return mimeTypes[extension] || 'application/octet-stream';
  }

  fallbackCategorization(fileName) {
    const name = fileName.toLowerCase();

    if (name.includes('lab') || name.includes('test') || name.includes('result')) {
      return 'test_results';
    } else if (name.includes('prescription') || name.includes('rx') || name.includes('medication')) {
      return 'prescriptions';
    } else if (name.includes('visit') || name.includes('appointment') || name.includes('note')) {
      return 'clinical_notes';
    } else if (name.includes('insurance') || name.includes('policy')) {
      return 'insurance';
    } else {
      return 'documents';
    }
  }

  // Offline storage methods
  async saveRecordOffline(record) {
    try {
      const offlineRecords = await this.getOfflineRecords();
      offlineRecords.push({
        ...record,
        offline: true,
        timestamp: new Date().toISOString()
      });

      await SecureStore.setItemAsync('offline_medical_records', JSON.stringify(offlineRecords));
      return true;
    } catch (error) {
      throw this.handleError(error, 'Failed to save record offline');
    }
  }

  async getOfflineRecords() {
    try {
      const records = await SecureStore.getItemAsync('offline_medical_records');
      return records ? JSON.parse(records) : [];
    } catch (error) {
      return [];
    }
  }

  async syncOfflineRecords() {
    try {
      const offlineRecords = await this.getOfflineRecords();
      const syncedRecords = [];

      for (const record of offlineRecords) {
        try {
          // Attempt to sync each record
          await this.uploadDocument(
            record.patientId,
            record.fileUri,
            record.fileName,
            record.category,
            record.description
          );
          syncedRecords.push(record);
        } catch (error) {
          console.warn('Failed to sync record:', error);
        }
      }

      // Remove synced records from offline storage
      const remainingRecords = offlineRecords.filter(record =>
        !syncedRecords.includes(record)
      );

      await SecureStore.setItemAsync('offline_medical_records', JSON.stringify(remainingRecords));
      return syncedRecords.length;
    } catch (error) {
      throw this.handleError(error, 'Failed to sync offline records');
    }
  }
}

export default MedicalRecordModel;