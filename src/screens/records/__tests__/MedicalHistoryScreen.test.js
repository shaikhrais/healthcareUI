/**
 * MedicalHistoryScreen.test.js
 * Comprehensive test suite for medical history management
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import MedicalHistoryScreen from '../records/MedicalHistoryScreen';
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

// Mock DateTimePicker
jest.mock('@react-native-community/datetimepicker', () => 'DateTimePicker');

// Mock expo-image-picker for photo uploads
jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
  launchImageLibraryAsync: jest.fn(),
}));

describe('MedicalHistoryScreen', () => {
  const mockMedicalHistory = {
    personalHistory: {
      smoking: 'never',
      alcohol: 'occasional',
      exercise: 'regular',
      diet: 'balanced',
      sleep: '7-8 hours',
      stress: 'moderate',
    },
    familyHistory: [
      {
        id: 'fh-1',
        relation: 'Father',
        condition: 'Hypertension',
        ageAtDiagnosis: 45,
        status: 'deceased',
        ageAtDeath: 72,
      },
      {
        id: 'fh-2',
        relation: 'Mother',
        condition: 'Diabetes',
        ageAtDiagnosis: 50,
        status: 'alive',
      },
    ],
    surgicalHistory: [
      {
        id: 'surg-1',
        procedure: 'Appendectomy',
        date: '2015-03-15',
        hospital: 'General Hospital',
        surgeon: 'Dr. Johnson',
        complications: 'None',
        notes: 'Routine procedure',
      },
    ],
    medicationHistory: [
      {
        id: 'med-hist-1',
        medication: 'Aspirin',
        dosage: '81mg',
        frequency: 'Daily',
        startDate: '2020-01-01',
        endDate: '2023-12-31',
        reason: 'Heart health',
        prescribedBy: 'Dr. Smith',
      },
    ],
    allergies: [
      {
        id: 'allergy-1',
        allergen: 'Penicillin',
        reaction: 'Rash',
        severity: 'Moderate',
        onsetDate: '2020-05-10',
        status: 'active',
      },
    ],
    socialHistory: {
      occupation: 'Software Engineer',
      maritalStatus: 'Married',
      children: 2,
      livingSituation: 'House',
      pets: ['Dog'],
      travelHistory: 'Occasional domestic travel',
      hobbies: ['Reading', 'Hiking'],
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.records = {
      getMedicalHistory: jest.fn().mockResolvedValue(mockMedicalHistory),
      updateMedicalHistory: jest.fn().mockResolvedValue({ success: true }),
      addFamilyHistory: jest.fn().mockResolvedValue({ success: true }),
      addSurgicalHistory: jest.fn().mockResolvedValue({ success: true }),
      addMedicationHistory: jest.fn().mockResolvedValue({ success: true }),
      addAllergy: jest.fn().mockResolvedValue({ success: true }),
      uploadMedicalPhoto: jest.fn(),
    };
  });

  describe('Initial Render and Data Loading', () => {
    it('renders medical history interface with sections', () => {
      render(<MedicalHistoryScreen />);

      expect(screen.getByText('Medical History')).toBeTruthy();
      expect(screen.getByText('Personal History')).toBeTruthy();
      expect(screen.getByText('Family History')).toBeTruthy();
      expect(screen.getByText('Surgical History')).toBeTruthy();
      expect(screen.getByText('Medication History')).toBeTruthy();
    });

    it('loads medical history data on mount', () => {
      render(<MedicalHistoryScreen />);

      expect(CoreLibrary.records.getMedicalHistory).toHaveBeenCalled();
    });

    it('displays loading state initially', () => {
      render(<MedicalHistoryScreen />);

      expect(screen.getByText('Loading medical history...')).toBeTruthy();
    });

    it('displays medical history overview', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('Personal Lifestyle')).toBeTruthy();
        expect(screen.getByText('Family Medical History')).toBeTruthy();
        expect(screen.getByText('Surgical Procedures')).toBeTruthy();
      });
    });
  });

  describe('Personal History Section', () => {
    it('displays personal history information', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('Smoking: Never')).toBeTruthy();
        expect(screen.getByText('Alcohol: Occasional')).toBeTruthy();
        expect(screen.getByText('Exercise: Regular')).toBeTruthy();
      });
    });

    it('allows editing personal history', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Edit Personal History'));
      });

      const smokingSelect = screen.getByTestId('smoking-select');
      fireEvent.press(smokingSelect);
      fireEvent.press(screen.getByText('Former smoker'));

      fireEvent.press(screen.getByText('Save Changes'));

      await waitFor(() => {
        expect(CoreLibrary.records.updateMedicalHistory).toHaveBeenCalledWith(
          expect.objectContaining({
            personalHistory: expect.objectContaining({
              smoking: 'former',
            }),
          })
        );
      });
    });

    it('validates personal history input', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Edit Personal History'));
      });

      // Try to save with invalid sleep hours
      const sleepInput = screen.getByTestId('sleep-input');
      fireEvent.changeText(sleepInput, '25 hours');

      fireEvent.press(screen.getByText('Save Changes'));

      expect(screen.getByText('Please enter valid sleep hours (0-24)')).toBeTruthy();
    });
  });

  describe('Family History Section', () => {
    it('displays family history records', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('Father - Hypertension')).toBeTruthy();
        expect(screen.getByText('Mother - Diabetes')).toBeTruthy();
      });
    });

    it('shows detailed family history information', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        const fatherRecord = screen.getByText('Father - Hypertension');
        fireEvent.press(fatherRecord);
      });

      expect(screen.getByText('Age at Diagnosis: 45')).toBeTruthy();
      expect(screen.getByText('Status: Deceased (age 72)')).toBeTruthy();
    });

    it('allows adding new family history', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add Family Member'));
      });

      fireEvent.changeText(screen.getByTestId('relation-input'), 'Sister');
      fireEvent.changeText(screen.getByTestId('condition-input'), 'Asthma');
      fireEvent.changeText(screen.getByTestId('age-input'), '30');

      fireEvent.press(screen.getByText('Save Family History'));

      await waitFor(() => {
        expect(CoreLibrary.records.addFamilyHistory).toHaveBeenCalledWith(
          expect.objectContaining({
            relation: 'Sister',
            condition: 'Asthma',
            ageAtDiagnosis: 30,
          })
        );
      });
    });

    it('validates family history input', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add Family Member'));
      });

      // Missing required fields
      fireEvent.press(screen.getByText('Save Family History'));

      expect(screen.getByText('Please enter relation')).toBeTruthy();
      expect(screen.getByText('Please enter medical condition')).toBeTruthy();
    });

    it('allows editing existing family history', async () => {
      CoreLibrary.records.updateFamilyHistory = jest.fn().mockResolvedValue({ success: true });

      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        const fatherRecord = screen.getByText('Father - Hypertension');
        fireEvent.press(fatherRecord);
        fireEvent.press(screen.getByText('Edit'));
      });

      fireEvent.changeText(screen.getByTestId('age-input'), '50');
      fireEvent.press(screen.getByText('Update'));

      await waitFor(() => {
        expect(CoreLibrary.records.updateFamilyHistory).toHaveBeenCalledWith(
          'fh-1',
          expect.objectContaining({ ageAtDiagnosis: 50 })
        );
      });
    });
  });

  describe('Surgical History Section', () => {
    it('displays surgical procedures', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('Appendectomy')).toBeTruthy();
        expect(screen.getByText('March 15, 2015')).toBeTruthy();
        expect(screen.getByText('General Hospital')).toBeTruthy();
      });
    });

    it('shows surgical details', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        const surgeryRecord = screen.getByText('Appendectomy');
        fireEvent.press(surgeryRecord);
      });

      expect(screen.getByText('Surgeon: Dr. Johnson')).toBeTruthy();
      expect(screen.getByText('Complications: None')).toBeTruthy();
      expect(screen.getByText('Notes: Routine procedure')).toBeTruthy();
    });

    it('allows adding surgical history', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add Surgery'));
      });

      fireEvent.changeText(screen.getByTestId('procedure-input'), 'Knee Replacement');
      fireEvent.changeText(screen.getByTestId('hospital-input'), 'Orthopedic Center');
      fireEvent.changeText(screen.getByTestId('surgeon-input'), 'Dr. Williams');

      // Select date
      const datePicker = screen.getByTestId('surgery-date-picker');
      fireEvent.press(datePicker);

      fireEvent.press(screen.getByText('Save Surgery'));

      await waitFor(() => {
        expect(CoreLibrary.records.addSurgicalHistory).toHaveBeenCalledWith(
          expect.objectContaining({
            procedure: 'Knee Replacement',
            hospital: 'Orthopedic Center',
            surgeon: 'Dr. Williams',
          })
        );
      });
    });

    it('validates surgical history input', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add Surgery'));
      });

      // Missing required fields
      fireEvent.press(screen.getByText('Save Surgery'));

      expect(screen.getByText('Please enter procedure name')).toBeTruthy();
      expect(screen.getByText('Please select surgery date')).toBeTruthy();
    });
  });

  describe('Medication History Section', () => {
    it('displays medication history', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('Aspirin')).toBeTruthy();
        expect(screen.getByText('81mg Daily')).toBeTruthy();
        expect(screen.getByText('For: Heart health')).toBeTruthy();
      });
    });

    it('shows medication details', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        const medicationRecord = screen.getByText('Aspirin');
        fireEvent.press(medicationRecord);
      });

      expect(screen.getByText('Prescribed by: Dr. Smith')).toBeTruthy();
      expect(screen.getByText('Started: Jan 1, 2020')).toBeTruthy();
      expect(screen.getByText('Ended: Dec 31, 2023')).toBeTruthy();
    });

    it('allows adding medication history', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add Medication'));
      });

      fireEvent.changeText(screen.getByTestId('medication-input'), 'Metformin');
      fireEvent.changeText(screen.getByTestId('dosage-input'), '500mg');
      fireEvent.changeText(screen.getByTestId('frequency-input'), 'Twice daily');
      fireEvent.changeText(screen.getByTestId('reason-input'), 'Diabetes management');

      fireEvent.press(screen.getByText('Save Medication'));

      await waitFor(() => {
        expect(CoreLibrary.records.addMedicationHistory).toHaveBeenCalledWith(
          expect.objectContaining({
            medication: 'Metformin',
            dosage: '500mg',
            frequency: 'Twice daily',
            reason: 'Diabetes management',
          })
        );
      });
    });

    it('validates medication history input', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add Medication'));
      });

      // Missing required fields
      fireEvent.press(screen.getByText('Save Medication'));

      expect(screen.getByText('Please enter medication name')).toBeTruthy();
      expect(screen.getByText('Please enter dosage')).toBeTruthy();
    });

    it('handles current medications differently', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add Medication'));
      });

      const currentMedCheckbox = screen.getByTestId('current-medication-checkbox');
      fireEvent.press(currentMedCheckbox);

      // End date should be disabled for current medications
      const endDateInput = screen.getByTestId('end-date-input');
      expect(endDateInput.props.editable).toBe(false);
    });
  });

  describe('Allergies Section', () => {
    it('displays allergy information', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('Penicillin')).toBeTruthy();
        expect(screen.getByText('Reaction: Rash')).toBeTruthy();
        expect(screen.getByText('Severity: Moderate')).toBeTruthy();
      });
    });

    it('shows allergy details', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        const allergyRecord = screen.getByText('Penicillin');
        fireEvent.press(allergyRecord);
      });

      expect(screen.getByText('Onset Date: May 10, 2020')).toBeTruthy();
      expect(screen.getByText('Status: Active')).toBeTruthy();
    });

    it('allows adding new allergies', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add Allergy'));
      });

      fireEvent.changeText(screen.getByTestId('allergen-input'), 'Shellfish');
      fireEvent.changeText(screen.getByTestId('reaction-input'), 'Anaphylaxis');

      const severitySelect = screen.getByTestId('severity-select');
      fireEvent.press(severitySelect);
      fireEvent.press(screen.getByText('Severe'));

      fireEvent.press(screen.getByText('Save Allergy'));

      await waitFor(() => {
        expect(CoreLibrary.records.addAllergy).toHaveBeenCalledWith(
          expect.objectContaining({
            allergen: 'Shellfish',
            reaction: 'Anaphylaxis',
            severity: 'severe',
          })
        );
      });
    });

    it('validates allergy input', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add Allergy'));
      });

      // Missing required fields
      fireEvent.press(screen.getByText('Save Allergy'));

      expect(screen.getByText('Please enter allergen')).toBeTruthy();
      expect(screen.getByText('Please enter reaction')).toBeTruthy();
    });
  });

  describe('Social History Section', () => {
    it('displays social history information', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('Occupation: Software Engineer')).toBeTruthy();
        expect(screen.getByText('Marital Status: Married')).toBeTruthy();
        expect(screen.getByText('Children: 2')).toBeTruthy();
      });
    });

    it('allows editing social history', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Edit Social History'));
      });

      fireEvent.changeText(screen.getByTestId('occupation-input'), 'Senior Software Engineer');
      fireEvent.changeText(screen.getByTestId('hobbies-input'), 'Reading, Hiking, Photography');

      fireEvent.press(screen.getByText('Save Social History'));

      await waitFor(() => {
        expect(CoreLibrary.records.updateMedicalHistory).toHaveBeenCalledWith(
          expect.objectContaining({
            socialHistory: expect.objectContaining({
              occupation: 'Senior Software Engineer',
              hobbies: ['Reading', 'Hiking', 'Photography'],
            }),
          })
        );
      });
    });
  });

  describe('Photo Upload Functionality', () => {
    it('allows uploading medical photos', async () => {
      const { launchImageLibraryAsync } = require('expo-image-picker');
      launchImageLibraryAsync.mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'file://medical-photo.jpg' }],
      });

      CoreLibrary.records.uploadMedicalPhoto.mockResolvedValue({
        success: true,
        photoUrl: 'https://example.com/medical-photo.jpg',
      });

      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Upload Medical Photo'));
      });

      await waitFor(() => {
        expect(launchImageLibraryAsync).toHaveBeenCalled();
        expect(CoreLibrary.records.uploadMedicalPhoto).toHaveBeenCalled();
        expect(screen.getByText('Photo uploaded successfully')).toBeTruthy();
      });
    });

    it('handles photo upload permissions', async () => {
      const { requestMediaLibraryPermissionsAsync } = require('expo-image-picker');
      requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: false });

      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Upload Medical Photo'));
      });

      expect(screen.getByText('Photo library access is required')).toBeTruthy();
    });

    it('validates photo file types', async () => {
      const { launchImageLibraryAsync } = require('expo-image-picker');
      launchImageLibraryAsync.mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'file://document.pdf' }], // Invalid file type
      });

      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Upload Medical Photo'));
      });

      expect(screen.getByText('Please select a valid image file')).toBeTruthy();
    });
  });

  describe('Data Synchronization', () => {
    it('syncs changes when online', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Edit Personal History'));
      });

      fireEvent.press(screen.getByText('Save Changes'));

      await waitFor(() => {
        expect(screen.getByText('Changes saved successfully')).toBeTruthy();
      });
    });

    it('queues changes when offline', async () => {
      // Mock offline state
      CoreLibrary.records.updateMedicalHistory.mockRejectedValue(
        new Error('Network error')
      );

      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Edit Personal History'));
      });

      fireEvent.press(screen.getByText('Save Changes'));

      await waitFor(() => {
        expect(screen.getByText('Changes saved offline')).toBeTruthy();
        expect(screen.getByText('Will sync when online')).toBeTruthy();
      });
    });

    it('syncs queued changes when back online', () => {
      // Simulate coming back online
      render(<MedicalHistoryScreen />);

      // Trigger offline sync
      fireEvent.press(screen.getByText('Sync Now'));

      expect(screen.getByText('Syncing changes...')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles failed data loading', async () => {
      CoreLibrary.records.getMedicalHistory.mockRejectedValue(
        new Error('Failed to load history')
      );

      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load medical history')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });

    it('handles save failures', async () => {
      CoreLibrary.records.updateMedicalHistory.mockRejectedValue(
        new Error('Save failed')
      );

      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Edit Personal History'));
      });

      fireEvent.press(screen.getByText('Save Changes'));

      await waitFor(() => {
        expect(screen.getByText('Failed to save changes')).toBeTruthy();
      });
    });

    it('shows validation errors for invalid data', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add Family Member'));
      });

      fireEvent.changeText(screen.getByTestId('age-input'), '150'); // Invalid age
      fireEvent.press(screen.getByText('Save Family History'));

      expect(screen.getByText('Please enter a valid age')).toBeTruthy();
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs access to sensitive medical history', async () => {
      CoreLibrary.audit = jest.fn();

      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        expect(CoreLibrary.audit).toHaveBeenCalledWith({
          action: 'medical_history_access',
          userId: expect.any(String),
          timestamp: expect.any(Date),
          sectionsAccessed: expect.any(Array),
        });
      });
    });

    it('requires re-authentication for sensitive edits', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Edit Personal History'));
      });

      fireEvent.press(screen.getByText('Save Changes'));

      await waitFor(() => {
        expect(CoreLibrary.auth.requireReauth).toHaveBeenCalled();
      });
    });

    it('encrypts sensitive data before storage', async () => {
      CoreLibrary.encryption = {
        encryptMedicalData: jest.fn().mockReturnValue('encrypted-data'),
      };

      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Edit Personal History'));
      });

      fireEvent.press(screen.getByText('Save Changes'));

      await waitFor(() => {
        expect(CoreLibrary.encryption.encryptMedicalData).toHaveBeenCalled();
      });
    });
  });

  describe('Accessibility', () => {
    it('provides accessible form navigation', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add Family Member'));
      });

      const relationInput = screen.getByTestId('relation-input');
      expect(relationInput.props.accessible).toBe(true);
      expect(relationInput.props.accessibilityLabel).toBe('Family member relation');
    });

    it('announces form validation errors', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add Family Member'));
      });

      fireEvent.press(screen.getByText('Save Family History'));

      expect(screen.getByTestId('error-announcer')).toHaveProp('accessible', true);
    });

    it('supports keyboard navigation', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        const firstInput = screen.getByTestId('smoking-select');
        firstInput.focus();

        expect(firstInput).toHaveFocus();
      });
    });
  });

  describe('Performance', () => {
    it('lazy loads history sections', async () => {
      const largeHistory = {
        ...mockMedicalHistory,
        familyHistory: Array(50).fill().map((_, i) => ({
          id: `fh-${i}`,
          relation: `Relative ${i}`,
          condition: 'Condition',
          ageAtDiagnosis: 40,
        })),
      };

      CoreLibrary.records.getMedicalHistory.mockResolvedValue(largeHistory);

      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        // Initially loads first 20
        expect(screen.getAllByText(/Relative \d+ - Condition/)).toHaveLength(20);
        expect(screen.getByText('Load More')).toBeTruthy();
      });

      fireEvent.press(screen.getByText('Load More'));

      await waitFor(() => {
        expect(screen.getAllByText(/Relative \d+ - Condition/)).toHaveLength(40);
      });
    });

    it('caches form data during editing', async () => {
      render(<MedicalHistoryScreen />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Edit Personal History'));
      });

      fireEvent.changeText(screen.getByTestId('exercise-input'), 'Very active');

      // Navigate away and back
      fireEvent.press(screen.getByText('Cancel'));
      fireEvent.press(screen.getByText('Edit Personal History'));

      // Data should be restored
      expect(screen.getByTestId('exercise-input').props.value).toBe('Very active');
    });
  });
});