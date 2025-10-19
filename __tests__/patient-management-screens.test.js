import React from 'react';
import { render, fireEvent, waitFor, screen } from '../test-utils';
import PatientRegistrationScreen from '../../src/screens/PatientRegistrationScreen';
import MedicalHistoryScreen from '../../src/screens/MedicalHistoryScreen';
import ConsentFormScreen from '../../src/screens/ConsentFormScreen';
import DocumentUploadScreen from '../../src/screens/DocumentUploadScreen';
import PatientSearchScreen from '../../src/screens/PatientSearchScreen';
import { mockNavigation, mockRoute } from '../test-utils';

// Mock external dependencies
jest.mock('axios');
jest.mock('expo-image-picker');
jest.mock('expo-document-picker');

/**
 * Comprehensive UI Component Tests for Sprint 3-4: Patient Management
 */

describe('Patient Management Screens', () => {
  const mockAuthValue = {
    user: { id: '1', role: 'nurse' },
    token: 'mock-token'
  };

  describe('PatientRegistrationScreen', () => {
    test('should render patient registration form correctly', () => {
      render(<PatientRegistrationScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      
      expect(screen.getByText('Patient Registration')).toBeTruthy();
      expect(screen.getByPlaceholderText('Enter first name')).toBeTruthy();
      expect(screen.getByPlaceholderText('Enter last name')).toBeTruthy();
      expect(screen.getByPlaceholderText('MM/DD/YYYY')).toBeTruthy();
      expect(screen.getByPlaceholderText('Enter phone number')).toBeTruthy();
      expect(screen.getByPlaceholderText('Enter email address')).toBeTruthy();
      expect(screen.getByText('Register Patient')).toBeTruthy();
    });

    test('should validate required fields', async () => {
      render(<PatientRegistrationScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      
      const registerButton = screen.getByText('Register Patient');
      fireEvent.press(registerButton);

      await waitFor(() => {
        expect(screen.getByText('Please fill in all required fields')).toBeTruthy();
      });
    });

    test('should validate date of birth format', async () => {
      render(<PatientRegistrationScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      
      const dobInput = screen.getByPlaceholderText('MM/DD/YYYY');
      fireEvent.changeText(dobInput, 'invalid-date');
      
      const registerButton = screen.getByText('Register Patient');
      fireEvent.press(registerButton);

      await waitFor(() => {
        expect(screen.getByText('Please enter a valid date of birth')).toBeTruthy();
      });
    });

    test('should validate phone number format', async () => {
      render(<PatientRegistrationScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      
      const phoneInput = screen.getByPlaceholderText('Enter phone number');
      fireEvent.changeText(phoneInput, '123');
      
      await waitFor(() => {
        expect(screen.getByText('Please enter a valid phone number')).toBeTruthy();
      });
    });

    test('should validate email format', async () => {
      render(<PatientRegistrationScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      
      const emailInput = screen.getByPlaceholderText('Enter email address');
      fireEvent.changeText(emailInput, 'invalid-email');
      
      await waitFor(() => {
        expect(screen.getByText('Please enter a valid email address')).toBeTruthy();
      });
    });

    test('should handle successful patient registration', async () => {
      const axios = require('axios');
      axios.post.mockResolvedValueOnce({
        data: {
          patientId: 'P123456',
          mrn: 'MRN789',
          firstName: 'John',
          lastName: 'Doe'
        }
      });

      render(<PatientRegistrationScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      
      // Fill required fields
      fireEvent.changeText(screen.getByPlaceholderText('Enter first name'), 'John');
      fireEvent.changeText(screen.getByPlaceholderText('Enter last name'), 'Doe');
      fireEvent.changeText(screen.getByPlaceholderText('MM/DD/YYYY'), '01/01/1980');
      fireEvent.changeText(screen.getByPlaceholderText('Enter phone number'), '5551234567');
      fireEvent.changeText(screen.getByPlaceholderText('Enter email address'), 'john@example.com');
      
      const registerButton = screen.getByText('Register Patient');
      fireEvent.press(registerButton);

      await waitFor(() => {
        expect(axios.post).toHaveBeenCalledWith('/api/patients', expect.any(Object));
        expect(mockNavigation.navigate).toHaveBeenCalledWith('PatientProfile', { patientId: 'P123456' });
      });
    });

    test('should handle duplicate patient check', async () => {
      const axios = require('axios');
      axios.post.mockResolvedValueOnce({
        data: {
          potentialDuplicates: [
            { patientId: 'P123', firstName: 'John', lastName: 'Doe', dateOfBirth: '1980-01-01' }
          ]
        }
      });

      render(<PatientRegistrationScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      
      fireEvent.changeText(screen.getByPlaceholderText('Enter first name'), 'John');
      fireEvent.changeText(screen.getByPlaceholderText('Enter last name'), 'Doe');
      fireEvent.changeText(screen.getByPlaceholderText('MM/DD/YYYY'), '01/01/1980');
      
      const checkDuplicatesButton = screen.getByText('Check for Duplicates');
      fireEvent.press(checkDuplicatesButton);

      await waitFor(() => {
        expect(screen.getByText('Potential duplicate patients found')).toBeTruthy();
        expect(screen.getByText('John Doe')).toBeTruthy();
      });
    });

    test('should expand insurance information section', () => {
      render(<PatientRegistrationScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      
      const insuranceSection = screen.getByText('Insurance Information');
      fireEvent.press(insuranceSection);
      
      expect(screen.getByPlaceholderText('Insurance provider')).toBeTruthy();
      expect(screen.getByPlaceholderText('Policy number')).toBeTruthy();
      expect(screen.getByPlaceholderText('Group number')).toBeTruthy();
    });

    test('should expand emergency contact section', () => {
      render(<PatientRegistrationScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      
      const emergencySection = screen.getByText('Emergency Contact');
      fireEvent.press(emergencySection);
      
      expect(screen.getByPlaceholderText('Contact name')).toBeTruthy();
      expect(screen.getByPlaceholderText('Relationship')).toBeTruthy();
      expect(screen.getByPlaceholderText('Contact phone')).toBeTruthy();
    });
  });

  describe('MedicalHistoryScreen', () => {
    const mockPatientRoute = {
      ...mockRoute,
      params: { patientId: 'P123456' }
    };

    test('should render medical history interface', () => {
      render(<MedicalHistoryScreen navigation={mockNavigation} route={mockPatientRoute} />, { authValue: mockAuthValue });
      
      expect(screen.getByText('Medical History')).toBeTruthy();
      expect(screen.getByText('Current Conditions')).toBeTruthy();
      expect(screen.getByText('Add New Condition')).toBeTruthy();
      expect(screen.getByText('Family History')).toBeTruthy();
      expect(screen.getByText('Social History')).toBeTruthy();
    });

    test('should load existing medical conditions', async () => {
      const axios = require('axios');
      axios.get.mockResolvedValueOnce({
        data: {
          conditions: [
            {
              conditionId: 'C001',
              conditionName: 'Hypertension',
              diagnosisDate: '2023-01-01',
              status: 'Active'
            }
          ]
        }
      });

      render(<MedicalHistoryScreen navigation={mockNavigation} route={mockPatientRoute} />, { authValue: mockAuthValue });

      await waitFor(() => {
        expect(screen.getByText('Hypertension')).toBeTruthy();
        expect(screen.getByText('Active')).toBeTruthy();
      });
    });

    test('should add new medical condition', async () => {
      const axios = require('axios');
      axios.post.mockResolvedValueOnce({
        data: {
          conditionId: 'C002',
          conditionName: 'Diabetes',
          icd10Code: 'E11.9',
          status: 'Active'
        }
      });

      render(<MedicalHistoryScreen navigation={mockNavigation} route={mockPatientRoute} />, { authValue: mockAuthValue });
      
      const addConditionButton = screen.getByText('Add New Condition');
      fireEvent.press(addConditionButton);

      // Fill condition form
      fireEvent.changeText(screen.getByPlaceholderText('Condition name'), 'Diabetes');
      fireEvent.changeText(screen.getByPlaceholderText('ICD-10 code'), 'E11.9');
      fireEvent.changeText(screen.getByPlaceholderText('MM/DD/YYYY'), '01/15/2023');
      
      const saveButton = screen.getByText('Save Condition');
      fireEvent.press(saveButton);

      await waitFor(() => {
        expect(axios.post).toHaveBeenCalledWith('/api/patients/P123456/conditions', expect.any(Object));
      });
    });

    test('should validate ICD-10 code format', async () => {
      render(<MedicalHistoryScreen navigation={mockNavigation} route={mockPatientRoute} />, { authValue: mockAuthValue });
      
      fireEvent.press(screen.getByText('Add New Condition'));
      
      const icdInput = screen.getByPlaceholderText('ICD-10 code');
      fireEvent.changeText(icdInput, 'INVALID');
      
      await waitFor(() => {
        expect(screen.getByText('Please enter a valid ICD-10 code')).toBeTruthy();
      });
    });

    test('should update condition status', async () => {
      const axios = require('axios');
      axios.get.mockResolvedValueOnce({
        data: {
          conditions: [
            { conditionId: 'C001', conditionName: 'Hypertension', status: 'Active' }
          ]
        }
      });
      axios.put.mockResolvedValueOnce({ data: { status: 'Resolved' } });

      render(<MedicalHistoryScreen navigation={mockNavigation} route={mockPatientRoute} />, { authValue: mockAuthValue });

      await waitFor(() => {
        const conditionItem = screen.getByText('Hypertension');
        fireEvent.press(conditionItem);
      });

      const statusDropdown = screen.getByTestId('condition-status-dropdown');
      fireEvent.press(statusDropdown);
      
      const resolvedOption = screen.getByText('Resolved');
      fireEvent.press(resolvedOption);

      await waitFor(() => {
        expect(axios.put).toHaveBeenCalledWith('/api/patients/P123456/conditions/C001', expect.any(Object));
      });
    });

    test('should add allergy information', () => {
      render(<MedicalHistoryScreen navigation={mockNavigation} route={mockPatientRoute} />, { authValue: mockAuthValue });
      
      const allergiesTab = screen.getByText('Allergies');
      fireEvent.press(allergiesTab);
      
      expect(screen.getByText('Add New Allergy')).toBeTruthy();
      
      fireEvent.press(screen.getByText('Add New Allergy'));
      
      expect(screen.getByPlaceholderText('Allergen')).toBeTruthy();
      expect(screen.getByPlaceholderText('Reaction')).toBeTruthy();
      expect(screen.getByText('Severity')).toBeTruthy();
    });

    test('should add family history', () => {
      render(<MedicalHistoryScreen navigation={mockNavigation} route={mockPatientRoute} />, { authValue: mockAuthValue });
      
      const familyHistorySection = screen.getByText('Family History');
      fireEvent.press(familyHistorySection);
      
      const addFamilyHistoryButton = screen.getByText('Add Family History');
      fireEvent.press(addFamilyHistoryButton);
      
      expect(screen.getByPlaceholderText('Relationship')).toBeTruthy();
      expect(screen.getByPlaceholderText('Condition')).toBeTruthy();
      expect(screen.getByPlaceholderText('Age of onset')).toBeTruthy();
    });
  });

  describe('ConsentFormScreen', () => {
    const mockConsentRoute = {
      ...mockRoute,
      params: { 
        patientId: 'P123456',
        formType: 'treatment-consent'
      }
    };

    test('should render consent form interface', () => {
      render(<ConsentFormScreen navigation={mockNavigation} route={mockConsentRoute} />, { authValue: mockAuthValue });
      
      expect(screen.getByText('Consent Form')).toBeTruthy();
      expect(screen.getByText('Treatment Consent')).toBeTruthy();
      expect(screen.getByText('Patient Signature')).toBeTruthy();
      expect(screen.getByText('Witness Signature')).toBeTruthy();
    });

    test('should load consent form template', async () => {
      const axios = require('axios');
      axios.get.mockResolvedValueOnce({
        data: {
          formTemplate: {
            title: 'Treatment Consent Form',
            content: 'I hereby consent to the proposed treatment...',
            fields: [
              { name: 'patientName', type: 'text', required: true },
              { name: 'treatmentType', type: 'text', required: true }
            ]
          }
        }
      });

      render(<ConsentFormScreen navigation={mockNavigation} route={mockConsentRoute} />, { authValue: mockAuthValue });

      await waitFor(() => {
        expect(screen.getByText('Treatment Consent Form')).toBeTruthy();
        expect(screen.getByText(/I hereby consent to the proposed treatment/)).toBeTruthy();
      });
    });

    test('should capture patient signature', async () => {
      render(<ConsentFormScreen navigation={mockNavigation} route={mockConsentRoute} />, { authValue: mockAuthValue });
      
      const signatureCanvas = screen.getByTestId('patient-signature-canvas');
      expect(signatureCanvas).toBeTruthy();
      
      // Simulate signature drawing
      fireEvent(signatureCanvas, 'onDraw', { signature: 'mock-signature-data' });
      
      expect(screen.getByText('Clear Signature')).toBeTruthy();
    });

    test('should validate required fields before submission', async () => {
      render(<ConsentFormScreen navigation={mockNavigation} route={mockConsentRoute} />, { authValue: mockAuthValue });
      
      const submitButton = screen.getByText('Submit Consent Form');
      fireEvent.press(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Please complete all required fields and provide signatures')).toBeTruthy();
      });
    });

    test('should submit completed consent form', async () => {
      const axios = require('axios');
      axios.post.mockResolvedValueOnce({
        data: {
          consentId: 'CONSENT123',
          status: 'completed',
          submittedAt: '2023-10-15T10:00:00Z'
        }
      });

      render(<ConsentFormScreen navigation={mockNavigation} route={mockConsentRoute} />, { authValue: mockAuthValue });
      
      // Fill required fields
      fireEvent.changeText(screen.getByPlaceholderText('Patient name'), 'John Doe');
      fireEvent.changeText(screen.getByPlaceholderText('Treatment type'), 'Physical Therapy');
      
      // Add signatures
      fireEvent(screen.getByTestId('patient-signature-canvas'), 'onDraw', { signature: 'patient-sig' });
      fireEvent(screen.getByTestId('witness-signature-canvas'), 'onDraw', { signature: 'witness-sig' });
      
      const submitButton = screen.getByText('Submit Consent Form');
      fireEvent.press(submitButton);

      await waitFor(() => {
        expect(axios.post).toHaveBeenCalledWith('/api/patients/P123456/consent', expect.any(Object));
        expect(screen.getByText('Consent form submitted successfully')).toBeTruthy();
      });
    });
  });

  describe('DocumentUploadScreen', () => {
    const mockDocumentRoute = {
      ...mockRoute,
      params: { patientId: 'P123456' }
    };

    test('should render document upload interface', () => {
      render(<DocumentUploadScreen navigation={mockNavigation} route={mockDocumentRoute} />, { authValue: mockAuthValue });
      
      expect(screen.getByText('Document Upload')).toBeTruthy();
      expect(screen.getByText('Select Document Category')).toBeTruthy();
      expect(screen.getByText('Upload Documents')).toBeTruthy();
      expect(screen.getByText('Existing Documents')).toBeTruthy();
    });

    test('should display document categories', () => {
      render(<DocumentUploadScreen navigation={mockNavigation} route={mockDocumentRoute} />, { authValue: mockAuthValue });
      
      expect(screen.getByText('Lab Results')).toBeTruthy();
      expect(screen.getByText('Insurance Cards')).toBeTruthy();
      expect(screen.getByText('Medical Records')).toBeTruthy();
      expect(screen.getByText('Identification')).toBeTruthy();
      expect(screen.getByText('Prescriptions')).toBeTruthy();
    });

    test('should handle document selection', async () => {
      const DocumentPicker = require('expo-document-picker');
      DocumentPicker.getDocumentAsync.mockResolvedValueOnce({
        type: 'success',
        uri: 'file://mock-document.pdf',
        name: 'test-document.pdf',
        size: 1024000
      });

      render(<DocumentUploadScreen navigation={mockNavigation} route={mockDocumentRoute} />, { authValue: mockAuthValue });
      
      const uploadButton = screen.getByText('Select Files');
      fireEvent.press(uploadButton);

      await waitFor(() => {
        expect(DocumentPicker.getDocumentAsync).toHaveBeenCalled();
        expect(screen.getByText('test-document.pdf')).toBeTruthy();
      });
    });

    test('should validate file size and type', async () => {
      const DocumentPicker = require('expo-document-picker');
      DocumentPicker.getDocumentAsync.mockResolvedValueOnce({
        type: 'success',
        uri: 'file://large-file.pdf',
        name: 'large-file.pdf',
        size: 15 * 1024 * 1024 // 15MB - exceeds limit
      });

      render(<DocumentUploadScreen navigation={mockNavigation} route={mockDocumentRoute} />, { authValue: mockAuthValue });
      
      const uploadButton = screen.getByText('Select Files');
      fireEvent.press(uploadButton);

      await waitFor(() => {
        expect(screen.getByText('File size exceeds 10MB limit')).toBeTruthy();
      });
    });

    test('should upload documents with metadata', async () => {
      const axios = require('axios');
      axios.post.mockResolvedValueOnce({
        data: {
          documentId: 'DOC123',
          category: 'Lab Results',
          uploadedAt: '2023-10-15T10:00:00Z'
        }
      });

      render(<DocumentUploadScreen navigation={mockNavigation} route={mockDocumentRoute} />, { authValue: mockAuthValue });
      
      // Select category
      const labResultsCategory = screen.getByText('Lab Results');
      fireEvent.press(labResultsCategory);
      
      // Add description
      fireEvent.changeText(screen.getByPlaceholderText('Document description'), 'Blood test results');
      
      // Mock document selection
      const DocumentPicker = require('expo-document-picker');
      DocumentPicker.getDocumentAsync.mockResolvedValueOnce({
        type: 'success',
        uri: 'file://lab-results.pdf',
        name: 'lab-results.pdf',
        size: 1024
      });
      
      fireEvent.press(screen.getByText('Select Files'));
      
      await waitFor(() => {
        const uploadAllButton = screen.getByText('Upload All Documents');
        fireEvent.press(uploadAllButton);
      });

      await waitFor(() => {
        expect(axios.post).toHaveBeenCalledWith('/api/patients/P123456/documents', expect.any(FormData));
      });
    });

    test('should display existing documents', async () => {
      const axios = require('axios');
      axios.get.mockResolvedValueOnce({
        data: [
          {
            documentId: 'DOC001',
            fileName: 'insurance-card.pdf',
            category: 'Insurance Cards',
            uploadedAt: '2023-10-01T10:00:00Z',
            uploadedBy: 'Nurse Johnson'
          }
        ]
      });

      render(<DocumentUploadScreen navigation={mockNavigation} route={mockDocumentRoute} />, { authValue: mockAuthValue });

      await waitFor(() => {
        expect(screen.getByText('insurance-card.pdf')).toBeTruthy();
        expect(screen.getByText('Insurance Cards')).toBeTruthy();
        expect(screen.getByText('Nurse Johnson')).toBeTruthy();
      });
    });

    test('should handle document download', async () => {
      const axios = require('axios');
      axios.get.mockResolvedValueOnce({
        data: [
          { documentId: 'DOC001', fileName: 'test-doc.pdf', category: 'Lab Results' }
        ]
      });

      render(<DocumentUploadScreen navigation={mockNavigation} route={mockDocumentRoute} />, { authValue: mockAuthValue });

      await waitFor(() => {
        const downloadButton = screen.getByTestId('download-DOC001');
        fireEvent.press(downloadButton);
      });

      // Verify download initiated (in real app, this would open the document)
      expect(screen.getByTestId('download-DOC001')).toBeTruthy();
    });
  });

  describe('PatientSearchScreen', () => {
    test('should render search interface', () => {
      render(<PatientSearchScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      
      expect(screen.getByText('Patient Search')).toBeTruthy();
      expect(screen.getByPlaceholderText('Search by name, ID, or phone')).toBeTruthy();
      expect(screen.getByText('Advanced Filters')).toBeTruthy();
      expect(screen.getByText('Recent Patients')).toBeTruthy();
    });

    test('should perform quick search', async () => {
      const axios = require('axios');
      axios.get.mockResolvedValueOnce({
        data: {
          results: [
            {
              patientId: 'P001',
              firstName: 'John',
              lastName: 'Doe',
              dateOfBirth: '1980-01-01',
              phone: '555-1234'
            }
          ],
          totalCount: 1
        }
      });

      render(<PatientSearchScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      
      const searchInput = screen.getByPlaceholderText('Search by name, ID, or phone');
      fireEvent.changeText(searchInput, 'John Doe');

      await waitFor(() => {
        expect(axios.get).toHaveBeenCalledWith('/api/patients/search?query=John Doe');
        expect(screen.getByText('John Doe')).toBeTruthy();
      });
    });

    test('should display search suggestions', async () => {
      const axios = require('axios');
      axios.get.mockResolvedValueOnce({
        data: {
          suggestions: ['John Doe', 'Jane Doe', 'John Smith']
        }
      });

      render(<PatientSearchScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      
      const searchInput = screen.getByPlaceholderText('Search by name, ID, or phone');
      fireEvent.changeText(searchInput, 'Jo');

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeTruthy();
        expect(screen.getByText('Jane Doe')).toBeTruthy();
        expect(screen.getByText('John Smith')).toBeTruthy();
      });
    });

    test('should apply advanced filters', async () => {
      render(<PatientSearchScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      
      const filtersButton = screen.getByText('Advanced Filters');
      fireEvent.press(filtersButton);

      expect(screen.getByText('Date of Birth Range')).toBeTruthy();
      expect(screen.getByText('Gender')).toBeTruthy();
      expect(screen.getByText('City')).toBeTruthy();
      expect(screen.getByText('Insurance Provider')).toBeTruthy();
      
      // Apply age range filter
      fireEvent.changeText(screen.getByPlaceholderText('Min age'), '25');
      fireEvent.changeText(screen.getByPlaceholderText('Max age'), '65');
      
      const applyFiltersButton = screen.getByText('Apply Filters');
      fireEvent.press(applyFiltersButton);

      await waitFor(() => {
        expect(screen.getByText('Active Filters: Age 25-65')).toBeTruthy();
      });
    });

    test('should navigate to patient profile', async () => {
      const axios = require('axios');
      axios.get.mockResolvedValueOnce({
        data: {
          results: [
            { patientId: 'P001', firstName: 'John', lastName: 'Doe' }
          ]
        }
      });

      render(<PatientSearchScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      
      fireEvent.changeText(screen.getByPlaceholderText('Search by name, ID, or phone'), 'John');

      await waitFor(() => {
        const patientCard = screen.getByText('John Doe');
        fireEvent.press(patientCard);
      });

      expect(mockNavigation.navigate).toHaveBeenCalledWith('PatientProfile', { patientId: 'P001' });
    });

    test('should save search filters', async () => {
      render(<PatientSearchScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      
      fireEvent.press(screen.getByText('Advanced Filters'));
      fireEvent.changeText(screen.getByPlaceholderText('City'), 'Los Angeles');
      fireEvent.press(screen.getByText('Apply Filters'));
      
      const saveFiltersButton = screen.getByText('Save Search');
      fireEvent.press(saveFiltersButton);
      
      fireEvent.changeText(screen.getByPlaceholderText('Search name'), 'LA Patients');
      fireEvent.press(screen.getByText('Save'));

      await waitFor(() => {
        expect(screen.getByText('Search filters saved')).toBeTruthy();
      });
    });

    test('should handle empty search results', async () => {
      const axios = require('axios');
      axios.get.mockResolvedValueOnce({
        data: { results: [], totalCount: 0 }
      });

      render(<PatientSearchScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      
      fireEvent.changeText(screen.getByPlaceholderText('Search by name, ID, or phone'), 'nonexistent');

      await waitFor(() => {
        expect(screen.getByText('No patients found')).toBeTruthy();
        expect(screen.getByText('Try adjusting your search criteria')).toBeTruthy();
      });
    });

    test('should paginate search results', async () => {
      const axios = require('axios');
      axios.get.mockResolvedValueOnce({
        data: {
          results: Array.from({ length: 20 }, (_, i) => ({
            patientId: `P${i + 1}`,
            firstName: `Patient${i + 1}`,
            lastName: 'Test'
          })),
          totalCount: 50,
          currentPage: 1,
          totalPages: 3
        }
      });

      render(<PatientSearchScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
      
      fireEvent.changeText(screen.getByPlaceholderText('Search by name, ID, or phone'), 'Patient');

      await waitFor(() => {
        expect(screen.getByText('Page 1 of 3')).toBeTruthy();
        expect(screen.getByText('Next Page')).toBeTruthy();
      });

      const nextPageButton = screen.getByText('Next Page');
      fireEvent.press(nextPageButton);

      await waitFor(() => {
        expect(axios.get).toHaveBeenCalledWith('/api/patients/search?query=Patient&page=2');
      });
    });
  });
});

/**
 * Integration Tests for Patient Management Workflow
 */
describe('Patient Management - Integration Tests', () => {
  const mockAuthValue = {
    user: { id: '1', role: 'nurse' },
    token: 'mock-token'
  };

  test('should complete full patient registration workflow', async () => {
    const axios = require('axios');
    
    // Mock patient registration
    axios.post.mockResolvedValueOnce({
      data: { patientId: 'P123', mrn: 'MRN456', firstName: 'John', lastName: 'Doe' }
    });

    render(<PatientRegistrationScreen navigation={mockNavigation} />, { authValue: mockAuthValue });
    
    // Fill registration form
    fireEvent.changeText(screen.getByPlaceholderText('Enter first name'), 'John');
    fireEvent.changeText(screen.getByPlaceholderText('Enter last name'), 'Doe');
    fireEvent.changeText(screen.getByPlaceholderText('MM/DD/YYYY'), '01/01/1980');
    fireEvent.changeText(screen.getByPlaceholderText('Enter phone number'), '5551234567');
    fireEvent.changeText(screen.getByPlaceholderText('Enter email address'), 'john@example.com');
    
    // Add insurance information
    fireEvent.press(screen.getByText('Insurance Information'));
    fireEvent.changeText(screen.getByPlaceholderText('Insurance provider'), 'Blue Cross');
    fireEvent.changeText(screen.getByPlaceholderText('Policy number'), 'BC123456');
    
    // Submit registration
    fireEvent.press(screen.getByText('Register Patient'));

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith('/api/patients', expect.objectContaining({
        firstName: 'John',
        lastName: 'Doe',
        primaryInsurance: expect.objectContaining({
          provider: 'Blue Cross',
          policyNumber: 'BC123456'
        })
      }));
      
      expect(mockNavigation.navigate).toHaveBeenCalledWith('PatientProfile', { patientId: 'P123' });
    });
  });
});

export default {};