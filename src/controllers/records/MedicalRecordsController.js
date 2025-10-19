import BaseController from '../BaseController.js';
import MedicalRecordModel from '../records/MedicalRecordModel.js';
import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import NetInfo from '@react-native-community/netinfo';

class MedicalRecordsController extends BaseController {
  constructor() {
    super();
    this.model = new MedicalRecordModel();
    this.currentFilters = {
      type: null,
      dateFrom: null,
      dateTo: null,
      search: '',
      category: null
    };
  }

  // Initialize medical records view
  async initializeMedicalRecords(patientId) {
    try {
      this.emit('loading', true);

      // Check network status for offline capabilities
      const networkState = await NetInfo.fetch();
      this.isOnline = networkState.isConnected;

      // Load initial data
      const records = await this.loadMedicalRecords(patientId);

      this.emit('recordsLoaded', records);
      this.emit('loading', false);

      return records;
    } catch (error) {
      this.handleError(error, 'Failed to initialize medical records');
      this.emit('loading', false);
      throw error;
    }
  }

  // Load medical records with current filters
  async loadMedicalRecords(patientId, filters = {}) {
    try {
      this.currentFilters = { ...this.currentFilters, ...filters };

      if (this.isOnline) {
        const records = await this.model.getMedicalRecords(patientId, this.currentFilters);
        return records;
      } else {
        // Load from offline storage
        const offlineRecords = await this.model.getOfflineRecords();
        return this.filterOfflineRecords(offlineRecords, this.currentFilters);
      }
    } catch (error) {
      throw this.handleError(error, 'Failed to load medical records');
    }
  }

  // Load visit history
  async loadVisitHistory(patientId, page = 1) {
    try {
      this.emit('loading', true);

      const visits = await this.model.getVisitHistory(patientId, page);
      this.emit('visitsLoaded', visits);

      return visits;
    } catch (error) {
      this.handleError(error, 'Failed to load visit history');
    } finally {
      this.emit('loading', false);
    }
  }

  // Load clinical notes for a visit
  async loadClinicalNotes(visitId) {
    try {
      this.emit('loading', true);

      const notes = await this.model.getClinicalNotes(visitId);
      this.emit('notesLoaded', notes);

      return notes;
    } catch (error) {
      this.handleError(error, 'Failed to load clinical notes');
    } finally {
      this.emit('loading', false);
    }
  }

  // Load test results
  async loadTestResults(patientId, filters = {}) {
    try {
      this.emit('loading', true);

      const results = await this.model.getTestResults(patientId, filters);
      this.emit('testResultsLoaded', results);

      return results;
    } catch (error) {
      this.handleError(error, 'Failed to load test results');
    } finally {
      this.emit('loading', false);
    }
  }

  // Load prescriptions
  async loadPrescriptions(patientId, filters = {}) {
    try {
      this.emit('loading', true);

      const prescriptions = await this.model.getPrescriptions(patientId, filters);
      this.emit('prescriptionsLoaded', prescriptions);

      return prescriptions;
    } catch (error) {
      this.handleError(error, 'Failed to load prescriptions');
    } finally {
      this.emit('loading', false);
    }
  }

  // Load documents
  async loadDocuments(patientId, category = null) {
    try {
      this.emit('loading', true);

      const documents = await this.model.getDocuments(patientId, category);
      this.emit('documentsLoaded', documents);

      return documents;
    } catch (error) {
      this.handleError(error, 'Failed to load documents');
    } finally {
      this.emit('loading', false);
    }
  }

  // Upload document from camera
  async uploadFromCamera(patientId) {
    try {
      this.emit('uploading', true);

      const imageResult = await this.model.captureDocumentWithCamera();

      if (imageResult) {
        // Extract text using OCR
        const extractedText = await this.model.extractTextFromImage(imageResult.uri);

        // Auto-categorize based on content
        const category = await this.model.categorizeDocument(
          extractedText.text || '',
          imageResult.fileName || 'captured_image.jpg'
        );

        // Upload the document
        const uploadResult = await this.model.uploadDocument(
          patientId,
          imageResult.uri,
          imageResult.fileName || `capture_${Date.now()}.jpg`,
          category.category,
          `Auto-categorized: ${category.category}`
        );

        this.emit('documentUploaded', uploadResult);
        this.emit('showMessage', {
          type: 'success',
          message: 'Document captured and uploaded successfully'
        });

        return uploadResult;
      }
    } catch (error) {
      this.handleError(error, 'Failed to capture and upload document');
      this.emit('showMessage', {
        type: 'error',
        message: error.message
      });
    } finally {
      this.emit('uploading', false);
    }
  }

  // Upload document from device
  async uploadFromDevice(patientId) {
    try {
      this.emit('uploading', true);

      const documentResult = await this.model.pickDocumentFromDevice();

      if (documentResult) {
        // For offline mode, save locally first
        if (!this.isOnline) {
          const offlineRecord = {
            patientId,
            fileUri: documentResult.uri,
            fileName: documentResult.name,
            category: 'documents',
            description: 'Uploaded offline'
          };

          await this.model.saveRecordOffline(offlineRecord);
          this.emit('documentSavedOffline', offlineRecord);
          this.emit('showMessage', {
            type: 'info',
            message: 'Document saved offline. Will sync when online.'
          });

          return offlineRecord;
        }

        // Online upload
        const uploadResult = await this.model.uploadDocument(
          patientId,
          documentResult.uri,
          documentResult.name,
          'documents',
          'Uploaded from device'
        );

        this.emit('documentUploaded', uploadResult);
        this.emit('showMessage', {
          type: 'success',
          message: 'Document uploaded successfully'
        });

        return uploadResult;
      }
    } catch (error) {
      this.handleError(error, 'Failed to upload document');
      this.emit('showMessage', {
        type: 'error',
        message: error.message
      });
    } finally {
      this.emit('uploading', false);
    }
  }

  // Share medical record
  async shareRecord(recordId, providerId, permissions = {}) {
    try {
      this.emit('sharing', true);

      const result = await this.model.shareRecord(recordId, providerId, permissions);

      this.emit('recordShared', result);
      this.emit('showMessage', {
        type: 'success',
        message: 'Medical record shared successfully'
      });

      return result;
    } catch (error) {
      this.handleError(error, 'Failed to share medical record');
      this.emit('showMessage', {
        type: 'error',
        message: error.message
      });
    } finally {
      this.emit('sharing', false);
    }
  }

  // Download medical record
  async downloadRecord(recordId, format = 'pdf') {
    try {
      this.emit('downloading', true);

      const result = await this.model.downloadRecord(recordId, format);

      this.emit('recordDownloaded', result);
      this.emit('showMessage', {
        type: 'success',
        message: 'Medical record downloaded successfully'
      });

      return result;
    } catch (error) {
      this.handleError(error, 'Failed to download medical record');
      this.emit('showMessage', {
        type: 'error',
        message: error.message
      });
    } finally {
      this.emit('downloading', false);
    }
  }

  // Load imaging studies
  async loadImagingStudies(patientId, filters = {}) {
    try {
      this.emit('loading', true);

      const studies = await this.model.getImagingStudies(patientId, filters);
      this.emit('imagingLoaded', studies);

      return studies;
    } catch (error) {
      this.handleError(error, 'Failed to load imaging studies');
    } finally {
      this.emit('loading', false);
    }
  }

  // Load vaccinations
  async loadVaccinations(patientId) {
    try {
      this.emit('loading', true);

      const vaccinations = await this.model.getVaccinations(patientId);
      this.emit('vaccinationsLoaded', vaccinations);

      return vaccinations;
    } catch (error) {
      this.handleError(error, 'Failed to load vaccination records');
    } finally {
      this.emit('loading', false);
    }
  }

  // Load allergies
  async loadAllergies(patientId) {
    try {
      this.emit('loading', true);

      const allergies = await this.model.getAllergies(patientId);
      this.emit('allergiesLoaded', allergies);

      return allergies;
    } catch (error) {
      this.handleError(error, 'Failed to load allergy information');
    } finally {
      this.emit('loading', false);
    }
  }

  // Sync offline records when coming back online
  async syncOfflineRecords() {
    try {
      this.emit('syncing', true);

      const syncedCount = await this.model.syncOfflineRecords();

      if (syncedCount > 0) {
        this.emit('syncComplete', syncedCount);
        this.emit('showMessage', {
          type: 'success',
          message: `${syncedCount} offline records synced successfully`
        });
      }

      return syncedCount;
    } catch (error) {
      this.handleError(error, 'Failed to sync offline records');
    } finally {
      this.emit('syncing', false);
    }
  }

  // Update filters
  updateFilters(newFilters) {
    this.currentFilters = { ...this.currentFilters, ...newFilters };
    this.emit('filtersUpdated', this.currentFilters);
  }

  // Clear filters
  clearFilters() {
    this.currentFilters = {
      type: null,
      dateFrom: null,
      dateTo: null,
      search: '',
      category: null
    };
    this.emit('filtersCleared', this.currentFilters);
  }

  // Search records
  async searchRecords(patientId, query) {
    try {
      this.updateFilters({ search: query });
      return await this.loadMedicalRecords(patientId);
    } catch (error) {
      this.handleError(error, 'Failed to search records');
    }
  }

  // Filter offline records (for offline mode)
  filterOfflineRecords(records, filters) {
    return records.filter(record => {
      // Apply type filter
      if (filters.type && record.type !== filters.type) {
        return false;
      }

      // Apply date filters
      if (filters.dateFrom) {
        const recordDate = new Date(record.date);
        const fromDate = new Date(filters.dateFrom);
        if (recordDate < fromDate) return false;
      }

      if (filters.dateTo) {
        const recordDate = new Date(record.date);
        const toDate = new Date(filters.dateTo);
        if (recordDate > toDate) return false;
      }

      // Apply search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const searchableText = [
          record.title,
          record.description,
          record.providerName,
          record.category
        ].join(' ').toLowerCase();

        if (!searchableText.includes(searchLower)) return false;
      }

      // Apply category filter
      if (filters.category && record.category !== filters.category) {
        return false;
      }

      return true;
    });
  }

  // Validate medical record data
  validateRecordData(data) {
    const errors = [];

    if (!data.title || data.title.trim().length === 0) {
      errors.push('Title is required');
    }

    if (!data.category) {
      errors.push('Category is required');
    }

    if (data.date && isNaN(Date.parse(data.date))) {
      errors.push('Invalid date format');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Get record categories
  getRecordCategories() {
    return [
      { value: 'visit_history', label: 'Visit History' },
      { value: 'clinical_notes', label: 'Clinical Notes' },
      { value: 'test_results', label: 'Test Results' },
      { value: 'prescriptions', label: 'Prescriptions' },
      { value: 'documents', label: 'Documents' },
      { value: 'imaging', label: 'Imaging' },
      { value: 'vaccinations', label: 'Vaccinations' },
      { value: 'allergies', label: 'Allergies' },
      { value: 'insurance', label: 'Insurance' }
    ];
  }

  // Get test result categories
  getTestCategories() {
    return [
      { value: 'blood', label: 'Blood Tests' },
      { value: 'urine', label: 'Urine Tests' },
      { value: 'imaging', label: 'Imaging' },
      { value: 'cardiac', label: 'Cardiac Tests' },
      { value: 'pulmonary', label: 'Pulmonary Tests' },
      { value: 'other', label: 'Other Tests' }
    ];
  }

  // Get imaging modalities
  getImagingModalities() {
    return [
      { value: 'xray', label: 'X-Ray' },
      { value: 'ct', label: 'CT Scan' },
      { value: 'mri', label: 'MRI' },
      { value: 'ultrasound', label: 'Ultrasound' },
      { value: 'mammogram', label: 'Mammogram' },
      { value: 'other', label: 'Other' }
    ];
  }
}

export default MedicalRecordsController;