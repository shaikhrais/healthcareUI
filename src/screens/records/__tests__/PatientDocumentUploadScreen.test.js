/**
 * PatientDocumentUploadScreen.test.js
 * Comprehensive test suite for patient document upload and management
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import PatientDocumentUploadScreen from '../records/PatientDocumentUploadScreen';
import CoreLibrary from '../../../core/registry';

// Mock dependencies
jest.mock('../../../core/registry');
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
}));

// Mock Alert
const mockAlert = jest.spyOn(Alert, 'alert');

// Mock expo-document-picker
jest.mock('expo-document-picker', () => ({
  getDocumentAsync: jest.fn(),
}));

// Mock expo-image-picker
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
  requestMediaLibraryPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

// Mock expo-sharing
jest.mock('expo-sharing', () => ({
  shareAsync: jest.fn(),
  isAvailableAsync: jest.fn().mockResolvedValue(true),
}));

// Mock expo-file-system
jest.mock('expo-file-system', () => ({
  documentDirectory: '/documents/',
  cacheDirectory: '/cache/',
  deleteAsync: jest.fn(),
  getInfoAsync: jest.fn(),
}));

describe('PatientDocumentUploadScreen', () => {
  const mockPatient = {
    id: 'pat-1',
    firstName: 'John',
    lastName: 'Doe',
    medicalRecordNumber: 'MRN123456',
  };

  const mockDocuments = [
    {
      id: 'doc-1',
      name: 'Lab Results - Jan 2024.pdf',
      type: 'lab_result',
      category: 'Lab Results',
      uploadDate: '2024-01-15T10:30:00Z',
      fileSize: 2457600, // 2.4MB
      fileUrl: 'https://example.com/lab-results.pdf',
      uploadedBy: 'Dr. Smith',
      status: 'processed',
      tags: ['blood work', 'cholesterol'],
      description: 'Comprehensive blood panel results',
      isConfidential: false,
    },
    {
      id: 'doc-2',
      name: 'Insurance Card.jpg',
      type: 'insurance_card',
      category: 'Insurance',
      uploadDate: '2024-01-10T14:20:00Z',
      fileSize: 512000, // 512KB
      fileUrl: 'https://example.com/insurance-card.jpg',
      uploadedBy: 'Patient',
      status: 'processed',
      tags: ['primary insurance'],
      description: 'Blue Cross Blue Shield insurance card',
      isConfidential: false,
    },
    {
      id: 'doc-3',
      name: 'Psychiatric Evaluation.pdf',
      type: 'evaluation',
      category: 'Mental Health',
      uploadDate: '2024-01-08T09:15:00Z',
      fileSize: 1843200, // 1.8MB
      fileUrl: 'https://example.com/psych-eval.pdf',
      uploadedBy: 'Dr. Johnson',
      status: 'processed',
      tags: ['psychiatric', 'confidential'],
      description: 'Initial psychiatric evaluation',
      isConfidential: true,
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.documents = {
      getPatientDocuments: jest.fn().mockResolvedValue(mockDocuments),
      uploadDocument: jest.fn(),
      deleteDocument: jest.fn(),
      downloadDocument: jest.fn(),
      shareDocument: jest.fn(),
      updateDocumentMetadata: jest.fn(),
      categorizeDocument: jest.fn(),
      searchDocuments: jest.fn(),
      getDocumentCategories: jest.fn().mockResolvedValue([
        'Lab Results',
        'Imaging',
        'Insurance',
        'Mental Health',
        'Consultation Notes',
        'Prescriptions',
        'Other',
      ]),
    };
  });

  describe('Initial Render and Document List', () => {
    it('renders document upload interface', () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      expect(screen.getByText('Patient Documents')).toBeTruthy();
      expect(screen.getByText('Upload Document')).toBeTruthy();
      expect(screen.getByText('Document Categories')).toBeTruthy();
      expect(screen.getByText('Search Documents')).toBeTruthy();
    });

    it('loads patient documents on mount', () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      expect(CoreLibrary.documents.getPatientDocuments).toHaveBeenCalledWith('pat-1');
    });

    it('displays loading state initially', () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      expect(screen.getByText('Loading documents...')).toBeTruthy();
    });

    it('displays document list with metadata', async () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        expect(screen.getByText('Lab Results - Jan 2024.pdf')).toBeTruthy();
        expect(screen.getByText('Insurance Card.jpg')).toBeTruthy();
        expect(screen.getByText('Psychiatric Evaluation.pdf')).toBeTruthy();
      });
    });

    it('shows document details', async () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        expect(screen.getByText('2.4 MB')).toBeTruthy();
        expect(screen.getByText('Uploaded by Dr. Smith')).toBeTruthy();
        expect(screen.getByText('Jan 15, 2024')).toBeTruthy();
      });
    });
  });

  describe('Document Categories and Filtering', () => {
    it('displays documents by category', async () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Lab Results'));
      });

      expect(screen.getByText('Lab Results - Jan 2024.pdf')).toBeTruthy();
      expect(screen.queryByText('Insurance Card.jpg')).toBeNull();
    });

    it('shows category counts', async () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        expect(screen.getByText('Lab Results (1)')).toBeTruthy();
        expect(screen.getByText('Insurance (1)')).toBeTruthy();
        expect(screen.getByText('Mental Health (1)')).toBeTruthy();
      });
    });

    it('filters documents by search term', async () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText('Search documents...');
        fireEvent.changeText(searchInput, 'lab');
      });

      expect(screen.getByText('Lab Results - Jan 2024.pdf')).toBeTruthy();
      expect(screen.queryByText('Insurance Card.jpg')).toBeNull();
    });

    it('shows all documents when no filter applied', async () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        expect(screen.getByText('Lab Results - Jan 2024.pdf')).toBeTruthy();
        expect(screen.getByText('Insurance Card.jpg')).toBeTruthy();
        expect(screen.getByText('Psychiatric Evaluation.pdf')).toBeTruthy();
      });
    });
  });

  describe('Document Upload', () => {
    it('opens upload options modal', async () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      fireEvent.press(screen.getByText('Upload Document'));

      expect(screen.getByText('Choose Upload Method')).toBeTruthy();
      expect(screen.getByText('Take Photo')).toBeTruthy();
      expect(screen.getByText('Choose from Gallery')).toBeTruthy();
      expect(screen.getByText('Select File')).toBeTruthy();
    });

    it('uploads document from file picker', async () => {
      const { getDocumentAsync } = require('expo-document-picker');
      getDocumentAsync.mockResolvedValue({
        type: 'success',
        name: 'new-lab-results.pdf',
        size: 1024000,
        uri: 'file://new-lab-results.pdf',
        mimeType: 'application/pdf',
      });

      CoreLibrary.documents.uploadDocument.mockResolvedValue({
        success: true,
        document: {
          id: 'doc-4',
          name: 'new-lab-results.pdf',
          type: 'lab_result',
          category: 'Lab Results',
        },
      });

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      fireEvent.press(screen.getByText('Upload Document'));
      fireEvent.press(screen.getByText('Select File'));

      await waitFor(() => {
        expect(getDocumentAsync).toHaveBeenCalled();
        expect(CoreLibrary.documents.uploadDocument).toHaveBeenCalledWith(
          expect.objectContaining({
            patientId: 'pat-1',
            fileName: 'new-lab-results.pdf',
            fileUri: 'file://new-lab-results.pdf',
          })
        );
        expect(screen.getByText('Document uploaded successfully')).toBeTruthy();
      });
    });

    it('uploads photo from camera', async () => {
      const { launchCameraAsync } = require('expo-image-picker');
      launchCameraAsync.mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'file://insurance-card-photo.jpg' }],
      });

      CoreLibrary.documents.uploadDocument.mockResolvedValue({
        success: true,
        document: {
          id: 'doc-5',
          name: 'insurance-card-photo.jpg',
          type: 'insurance_card',
        },
      });

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      fireEvent.press(screen.getByText('Upload Document'));
      fireEvent.press(screen.getByText('Take Photo'));

      await waitFor(() => {
        expect(launchCameraAsync).toHaveBeenCalled();
        expect(CoreLibrary.documents.uploadDocument).toHaveBeenCalled();
      });
    });

    it('uploads image from gallery', async () => {
      const { launchImageLibraryAsync } = require('expo-image-picker');
      launchImageLibraryAsync.mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'file://xray-image.jpg' }],
      });

      CoreLibrary.documents.uploadDocument.mockResolvedValue({
        success: true,
        document: {
          id: 'doc-6',
          name: 'xray-image.jpg',
          type: 'imaging',
        },
      });

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      fireEvent.press(screen.getByText('Upload Document'));
      fireEvent.press(screen.getByText('Choose from Gallery'));

      await waitFor(() => {
        expect(launchImageLibraryAsync).toHaveBeenCalled();
        expect(CoreLibrary.documents.uploadDocument).toHaveBeenCalled();
      });
    });

    it('validates file size limits', async () => {
      const { getDocumentAsync } = require('expo-document-picker');
      getDocumentAsync.mockResolvedValue({
        type: 'success',
        name: 'large-file.pdf',
        size: 100000000, // 100MB - over limit
        uri: 'file://large-file.pdf',
      });

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      fireEvent.press(screen.getByText('Upload Document'));
      fireEvent.press(screen.getByText('Select File'));

      await waitFor(() => {
        expect(screen.getByText('File size exceeds 10MB limit')).toBeTruthy();
      });
    });

    it('validates file types', async () => {
      const { getDocumentAsync } = require('expo-document-picker');
      getDocumentAsync.mockResolvedValue({
        type: 'success',
        name: 'invalid-file.exe',
        size: 1024000,
        uri: 'file://invalid-file.exe',
        mimeType: 'application/x-msdownload',
      });

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      fireEvent.press(screen.getByText('Upload Document'));
      fireEvent.press(screen.getByText('Select File'));

      await waitFor(() => {
        expect(screen.getByText('Invalid file type. Please upload PDF, JPG, PNG, or DOC files.')).toBeTruthy();
      });
    });

    it('handles camera permissions denial', async () => {
      const { requestCameraPermissionsAsync } = require('expo-image-picker');
      requestCameraPermissionsAsync.mockResolvedValue({ granted: false });

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      fireEvent.press(screen.getByText('Upload Document'));
      fireEvent.press(screen.getByText('Take Photo'));

      expect(screen.getByText('Camera access is required to take photos')).toBeTruthy();
    });
  });

  describe('Document Management', () => {
    it('allows downloading documents', async () => {
      CoreLibrary.documents.downloadDocument.mockResolvedValue({
        success: true,
        filePath: '/downloads/lab-results.pdf',
      });

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        const downloadButton = screen.getByTestId('download-doc-1');
        fireEvent.press(downloadButton);
      });

      await waitFor(() => {
        expect(CoreLibrary.documents.downloadDocument).toHaveBeenCalledWith('doc-1');
        expect(screen.getByText('Document downloaded successfully')).toBeTruthy();
      });
    });

    it('allows sharing documents', async () => {
      const { shareAsync } = require('expo-sharing');

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        const shareButton = screen.getByTestId('share-doc-1');
        fireEvent.press(shareButton);
      });

      await waitFor(() => {
        expect(shareAsync).toHaveBeenCalled();
      });
    });

    it('shows document actions menu', async () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        const menuButton = screen.getByTestId('menu-doc-1');
        fireEvent.press(menuButton);
      });

      expect(screen.getByText('View Details')).toBeTruthy();
      expect(screen.getByText('Edit Metadata')).toBeTruthy();
      expect(screen.getByText('Change Category')).toBeTruthy();
      expect(screen.getByText('Delete Document')).toBeTruthy();
    });

    it('allows editing document metadata', async () => {
      CoreLibrary.documents.updateDocumentMetadata.mockResolvedValue({ success: true });

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        const menuButton = screen.getByTestId('menu-doc-1');
        fireEvent.press(menuButton);
        fireEvent.press(screen.getByText('Edit Metadata'));
      });

      const descriptionInput = screen.getByTestId('description-input');
      fireEvent.changeText(descriptionInput, 'Updated description');

      const tagsInput = screen.getByTestId('tags-input');
      fireEvent.changeText(tagsInput, 'updated, tags');

      fireEvent.press(screen.getByText('Save Changes'));

      await waitFor(() => {
        expect(CoreLibrary.documents.updateDocumentMetadata).toHaveBeenCalledWith(
          'doc-1',
          expect.objectContaining({
            description: 'Updated description',
            tags: ['updated', 'tags'],
          })
        );
      });
    });

    it('allows changing document category', async () => {
      CoreLibrary.documents.categorizeDocument.mockResolvedValue({ success: true });

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        const menuButton = screen.getByTestId('menu-doc-1');
        fireEvent.press(menuButton);
        fireEvent.press(screen.getByText('Change Category'));
      });

      fireEvent.press(screen.getByText('Imaging'));

      await waitFor(() => {
        expect(CoreLibrary.documents.categorizeDocument).toHaveBeenCalledWith('doc-1', 'Imaging');
      });
    });

    it('allows deleting documents with confirmation', async () => {
      CoreLibrary.documents.deleteDocument.mockResolvedValue({ success: true });

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        const menuButton = screen.getByTestId('menu-doc-1');
        fireEvent.press(menuButton);
        fireEvent.press(screen.getByText('Delete Document'));
      });

      // Confirm deletion
      fireEvent.press(screen.getByText('Delete'));

      await waitFor(() => {
        expect(CoreLibrary.documents.deleteDocument).toHaveBeenCalledWith('doc-1');
        expect(screen.getByText('Document deleted successfully')).toBeTruthy();
      });
    });

    it('cancels document deletion', async () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        const menuButton = screen.getByTestId('menu-doc-1');
        fireEvent.press(menuButton);
        fireEvent.press(screen.getByText('Delete Document'));
      });

      fireEvent.press(screen.getByText('Cancel'));

      expect(CoreLibrary.documents.deleteDocument).not.toHaveBeenCalled();
    });
  });

  describe('Document Details View', () => {
    it('shows detailed document information', async () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        const menuButton = screen.getByTestId('menu-doc-1');
        fireEvent.press(menuButton);
        fireEvent.press(screen.getByText('View Details'));
      });

      expect(screen.getByText('Document Details')).toBeTruthy();
      expect(screen.getByText('Comprehensive blood panel results')).toBeTruthy();
      expect(screen.getByText('Tags: blood work, cholesterol')).toBeTruthy();
      expect(screen.getByText('Uploaded: January 15, 2024 at 10:30 AM')).toBeTruthy();
    });

    it('shows confidentiality indicators', async () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        const menuButton = screen.getByTestId('menu-doc-3');
        fireEvent.press(menuButton);
        fireEvent.press(screen.getByText('View Details'));
      });

      expect(screen.getByText('🔒 Confidential Document')).toBeTruthy();
      expect(screen.getByText('This document contains sensitive information')).toBeTruthy();
    });

    it('allows viewing document preview', async () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        const menuButton = screen.getByTestId('menu-doc-1');
        fireEvent.press(menuButton);
        fireEvent.press(screen.getByText('View Details'));
      });

      fireEvent.press(screen.getByText('Preview Document'));

      expect(screen.getByTestId('document-preview-modal')).toBeTruthy();
    });
  });

  describe('Bulk Operations', () => {
    it('allows selecting multiple documents', async () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select'));
      });

      const checkbox1 = screen.getByTestId('select-doc-1');
      const checkbox2 = screen.getByTestId('select-doc-2');

      fireEvent.press(checkbox1);
      fireEvent.press(checkbox2);

      expect(screen.getByText('2 documents selected')).toBeTruthy();
      expect(screen.getByText('Download Selected')).toBeTruthy();
      expect(screen.getByText('Delete Selected')).toBeTruthy();
    });

    it('allows bulk download of selected documents', async () => {
      CoreLibrary.documents.downloadDocument.mockResolvedValue({ success: true });

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select'));
      });

      fireEvent.press(screen.getByTestId('select-doc-1'));
      fireEvent.press(screen.getByTestId('select-doc-2'));

      fireEvent.press(screen.getByText('Download Selected'));

      await waitFor(() => {
        expect(CoreLibrary.documents.downloadDocument).toHaveBeenCalledTimes(2);
      });
    });

    it('allows bulk deletion with confirmation', async () => {
      CoreLibrary.documents.deleteDocument.mockResolvedValue({ success: true });

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select'));
      });

      fireEvent.press(screen.getByTestId('select-doc-1'));
      fireEvent.press(screen.getByTestId('select-doc-2'));

      fireEvent.press(screen.getByText('Delete Selected'));
      fireEvent.press(screen.getByText('Delete 2 Documents'));

      await waitFor(() => {
        expect(CoreLibrary.documents.deleteDocument).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('Error Handling', () => {
    it('handles upload failures', async () => {
      const { getDocumentAsync } = require('expo-document-picker');
      getDocumentAsync.mockResolvedValue({
        type: 'success',
        name: 'test.pdf',
        uri: 'file://test.pdf',
      });

      CoreLibrary.documents.uploadDocument.mockRejectedValue(
        new Error('Upload failed')
      );

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      fireEvent.press(screen.getByText('Upload Document'));
      fireEvent.press(screen.getByText('Select File'));

      await waitFor(() => {
        expect(screen.getByText('Failed to upload document')).toBeTruthy();
      });
    });

    it('handles download failures', async () => {
      CoreLibrary.documents.downloadDocument.mockRejectedValue(
        new Error('Download failed')
      );

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        const downloadButton = screen.getByTestId('download-doc-1');
        fireEvent.press(downloadButton);
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to download document')).toBeTruthy();
      });
    });

    it('handles deletion failures', async () => {
      CoreLibrary.documents.deleteDocument.mockRejectedValue(
        new Error('Deletion failed')
      );

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        const menuButton = screen.getByTestId('menu-doc-1');
        fireEvent.press(menuButton);
        fireEvent.press(screen.getByText('Delete Document'));
        fireEvent.press(screen.getByText('Delete'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to delete document')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs document access for audit', async () => {
      CoreLibrary.audit = jest.fn();

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        const menuButton = screen.getByTestId('menu-doc-1');
        fireEvent.press(menuButton);
        fireEvent.press(screen.getByText('View Details'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'document_access',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        documentId: 'doc-1',
        patientId: 'pat-1',
        actionType: 'view',
      });
    });

    it('requires re-authentication for confidential documents', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        const menuButton = screen.getByTestId('menu-doc-3'); // Confidential document
        fireEvent.press(menuButton);
        fireEvent.press(screen.getByText('View Details'));
      });

      expect(CoreLibrary.auth.requireReauth).toHaveBeenCalled();
    });

    it('encrypts document metadata', async () => {
      CoreLibrary.encryption = {
        encryptDocumentMetadata: jest.fn().mockReturnValue('encrypted-data'),
      };

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        const menuButton = screen.getByTestId('menu-doc-1');
        fireEvent.press(menuButton);
        fireEvent.press(screen.getByText('Edit Metadata'));
        fireEvent.press(screen.getByText('Save Changes'));
      });

      expect(CoreLibrary.encryption.encryptDocumentMetadata).toHaveBeenCalled();
    });

    it('shows data handling notice', () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      expect(screen.getByText('All documents are encrypted and stored securely')).toBeTruthy();
      expect(screen.getByText('Access is logged for HIPAA compliance')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible document list', async () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        const documentItem = screen.getByText('Lab Results - Jan 2024.pdf');
        expect(documentItem.props.accessible).toBe(true);
        expect(documentItem.props.accessibilityLabel).toBe(
          'Lab Results - Jan 2024.pdf, 2.4 MB, uploaded January 15, 2024'
        );
      });
    });

    it('announces upload progress', async () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      fireEvent.press(screen.getByText('Upload Document'));
      fireEvent.press(screen.getByText('Select File'));

      expect(screen.getByTestId('upload-progress-announcer')).toHaveProp('accessible', true);
    });

    it('supports keyboard navigation for actions', async () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        const firstDocMenu = screen.getByTestId('menu-doc-1');
        firstDocMenu.focus();

        expect(firstDocMenu).toHaveFocus();
      });
    });
  });

  describe('Performance', () => {
    it('lazy loads document thumbnails', async () => {
      const manyDocuments = Array(50).fill().map((_, i) => ({
        ...mockDocuments[0],
        id: `doc-${i}`,
        name: `Document ${i}.pdf`,
      }));

      CoreLibrary.documents.getPatientDocuments.mockResolvedValue(manyDocuments);

      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        // Initially loads first 20
        expect(screen.getAllByTestId(/doc-item-/)).toHaveLength(20);
        expect(screen.getByText('Load More')).toBeTruthy();
      });

      fireEvent.press(screen.getByText('Load More'));

      await waitFor(() => {
        expect(screen.getAllByTestId(/doc-item-/)).toHaveLength(40);
      });
    });

    it('caches document metadata', async () => {
      render(<PatientDocumentUploadScreen patient={mockPatient} />);

      await waitFor(() => {
        // First load
        expect(CoreLibrary.documents.getPatientDocuments).toHaveBeenCalledTimes(1);
      });

      // Navigate away and back
      fireEvent.press(screen.getByText('Lab Results'));
      fireEvent.press(screen.getByText('All Documents'));

      // Should use cached data
      expect(CoreLibrary.documents.getPatientDocuments).toHaveBeenCalledTimes(1);
    });
  });
});