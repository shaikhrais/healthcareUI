/**
 * SOAPNotesInterface.test.js
 * Comprehensive test suite for SOAP notes interface with rich text editing
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import SOAPNotesInterface from '../charting/SOAPNotesInterface';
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

// Mock react-native-rich-editor
jest.mock('react-native-rich-editor', () => ({
  RichEditor: 'RichEditor',
  RichToolbar: 'RichToolbar',
}));

// Mock expo-file-system for auto-save
jest.mock('expo-file-system', () => ({
  documentDirectory: 'file:///test/',
  writeAsStringAsync: jest.fn(),
  readAsStringAsync: jest.fn(),
  deleteAsync: jest.fn(),
}));

describe('SOAPNotesInterface', () => {
  const mockAppointment = {
    id: 'appt-1',
    patient: {
      id: 'pat-1',
      name: 'John Doe',
      dob: '1985-03-15',
      mrn: 'MRN123456',
    },
    provider: {
      id: 'prov-1',
      name: 'Dr. Sarah Johnson',
    },
    date: '2024-01-15',
    time: '10:00',
    type: 'followup',
  };

  const mockExistingNote = {
    id: 'note-1',
    appointmentId: 'appt-1',
    subjective: 'Patient reports improved symptoms with new medication. Mild headache persists.',
    objective: 'BP: 128/82, HR: 72, RR: 16, Temp: 98.6°F\nPatient appears well, no acute distress.',
    assessment: 'Hypertension - well controlled\nMigraine headache - improving',
    plan: 'Continue current medication regimen\nFollow up in 3 months\nCall if symptoms worsen',
    lastModified: '2024-01-15T10:30:00Z',
    status: 'draft',
    templates: ['followup', 'hypertension'],
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.charting = {
      getSOAPNote: jest.fn().mockResolvedValue(mockExistingNote),
      saveSOAPNote: jest.fn(),
      updateSOAPNote: jest.fn(),
      finalizeSOAPNote: jest.fn(),
      getClinicalTemplates: jest.fn(),
      validateSOAPNote: jest.fn(),
      autoSaveSOAPNote: jest.fn(),
    };
    CoreLibrary.encryption = {
      encrypt: jest.fn().mockReturnValue('encrypted-data'),
      decrypt: jest.fn().mockReturnValue(mockExistingNote),
    };
  });

  describe('Initial Render and Note Loading', () => {
    it('renders SOAP notes interface', () => {
      render(<SOAPNotesInterface appointment={mockAppointment} />);

      expect(screen.getByText('SOAP Notes')).toBeTruthy();
      expect(screen.getByText('Subjective')).toBeTruthy();
      expect(screen.getByText('Objective')).toBeTruthy();
      expect(screen.getByText('Assessment')).toBeTruthy();
      expect(screen.getByText('Plan')).toBeTruthy();
    });

    it('loads existing SOAP note', () => {
      render(<SOAPNotesInterface appointment={mockAppointment} />);

      expect(CoreLibrary.charting.getSOAPNote).toHaveBeenCalledWith('appt-1');
    });

    it('displays patient information', () => {
      render(<SOAPNotesInterface appointment={mockAppointment} />);

      expect(screen.getByText('John Doe')).toBeTruthy();
      expect(screen.getByText('MRN: MRN123456')).toBeTruthy();
      expect(screen.getByText('January 15, 2024')).toBeTruthy();
    });

    it('shows loading state while fetching note', () => {
      render(<SOAPNotesInterface appointment={mockAppointment} />);

      expect(screen.getByText('Loading SOAP note...')).toBeTruthy();
    });

    it('displays existing note content', async () => {
      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        expect(screen.getByDisplayValue('Patient reports improved symptoms with new medication. Mild headache persists.')).toBeTruthy();
        expect(screen.getByDisplayValue('BP: 128/82, HR: 72, RR: 16, Temp: 98.6°F\nPatient appears well, no acute distress.')).toBeTruthy();
      });
    });
  });

  describe('Rich Text Editing', () => {
    it('allows rich text editing in each section', async () => {
      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        // Test Subjective section
        const subjectiveEditor = screen.getByTestId('subjective-editor');
        fireEvent(subjectiveEditor, 'onChange', {
          nativeEvent: { text: 'Updated subjective notes' }
        });

        expect(subjectiveEditor.props.value).toBe('Updated subjective notes');
      });
    });

    it('provides formatting toolbar for each section', async () => {
      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        expect(screen.getByTestId('subjective-toolbar')).toBeTruthy();
        expect(screen.getByTestId('objective-toolbar')).toBeTruthy();
        expect(screen.getByTestId('assessment-toolbar')).toBeTruthy();
        expect(screen.getByTestId('plan-toolbar')).toBeTruthy();
      });
    });

    it('supports text formatting options', async () => {
      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByTestId('bold-button-subjective'));
        fireEvent.press(screen.getByTestId('italic-button-subjective'));
        fireEvent.press(screen.getByTestId('underline-button-subjective'));
      });

      // Verify formatting commands were applied
      expect(screen.getByTestId('subjective-editor')).toHaveBeenCalledWith(
        expect.objectContaining({
          command: 'bold',
        })
      );
    });

    it('allows inserting clinical templates', async () => {
      CoreLibrary.charting.getClinicalTemplates.mockResolvedValue([
        {
          id: 'temp-1',
          name: 'Vital Signs Template',
          content: 'BP: ___/___, HR: ___, RR: ___, Temp: ___°F',
          category: 'objective',
        },
      ]);

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Templates'));
        fireEvent.press(screen.getByText('Vital Signs Template'));
        fireEvent.press(screen.getByText('Insert into Objective'));
      });

      expect(screen.getByDisplayValue('BP: ___/___, HR: ___, RR: ___, Temp: ___°F')).toBeTruthy();
    });

    it('supports undo/redo operations', async () => {
      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByTestId('undo-subjective'));
        fireEvent.press(screen.getByTestId('redo-subjective'));
      });

      // Verify undo/redo commands
      expect(screen.getByTestId('subjective-editor')).toHaveBeenCalledWith(
        expect.objectContaining({ command: 'undo' })
      );
    });
  });

  describe('Auto-Save Functionality', () => {
    it('auto-saves note changes periodically', async () => {
      jest.useFakeTimers();

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        // Make a change
        const subjectiveEditor = screen.getByTestId('subjective-editor');
        fireEvent(subjectiveEditor, 'onChange', {
          nativeEvent: { text: 'Auto-save test content' }
        });
      });

      // Fast-forward time
      jest.advanceTimersByTime(30000); // 30 seconds

      await waitFor(() => {
        expect(CoreLibrary.charting.autoSaveSOAPNote).toHaveBeenCalledWith(
          'appt-1',
          expect.objectContaining({
            subjective: 'Auto-save test content',
          })
        );
      });

      jest.useRealTimers();
    });

    it('saves to local storage for offline capability', async () => {
      const { writeAsStringAsync } = require('expo-file-system');

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        const subjectiveEditor = screen.getByTestId('subjective-editor');
        fireEvent(subjectiveEditor, 'onChange', {
          nativeEvent: { text: 'Offline save test' }
        });
      });

      // Trigger manual save
      fireEvent.press(screen.getByText('Save Draft'));

      await waitFor(() => {
        expect(writeAsStringAsync).toHaveBeenCalledWith(
          'file:///test/soap_notes_appt-1.json',
          expect.any(String)
        );
      });
    });

    it('restores auto-saved content on reload', async () => {
      const { readAsStringAsync } = require('expo-file-system');
      readAsStringAsync.mockResolvedValue(JSON.stringify({
        ...mockExistingNote,
        subjective: 'Auto-saved content',
      }));

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        expect(screen.getByDisplayValue('Auto-saved content')).toBeTruthy();
        expect(screen.getByText('Draft auto-saved')).toBeTruthy();
      });
    });

    it('handles auto-save failures gracefully', async () => {
      CoreLibrary.charting.autoSaveSOAPNote.mockRejectedValue(
        new Error('Auto-save failed')
      );

      jest.useFakeTimers();

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        const subjectiveEditor = screen.getByTestId('subjective-editor');
        fireEvent(subjectiveEditor, 'onChange', {
          nativeEvent: { text: 'Test content' }
        });
      });

      jest.advanceTimersByTime(30000);

      await waitFor(() => {
        expect(screen.getByText('Auto-save failed - manual save recommended')).toBeTruthy();
      });

      jest.useRealTimers();
    });
  });

  describe('Clinical Validation', () => {
    it('validates required SOAP sections', async () => {
      CoreLibrary.charting.validateSOAPNote.mockResolvedValue({
        valid: false,
        errors: ['Subjective section is required', 'Assessment section is required'],
      });

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Finalize Note'));
      });

      expect(screen.getByText('Subjective section is required')).toBeTruthy();
      expect(screen.getByText('Assessment section is required')).toBeTruthy();
    });

    it('validates clinical content quality', async () => {
      CoreLibrary.charting.validateSOAPNote.mockResolvedValue({
        valid: false,
        warnings: ['Consider adding more specific symptoms', 'Assessment could be more detailed'],
      });

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Validate Note'));
      });

      expect(screen.getByText('Consider adding more specific symptoms')).toBeTruthy();
      expect(screen.getByText('Assessment could be more detailed')).toBeTruthy();
    });

    it('checks for medical terminology accuracy', async () => {
      CoreLibrary.charting.validateSOAPNote.mockResolvedValue({
        valid: true,
        suggestions: ['Consider using "hypertensive" instead of "high blood pressure"'],
      });

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Validate Note'));
      });

      expect(screen.getByText('Consider using "hypertensive" instead of "high blood pressure"')).toBeTruthy();
    });

    it('validates billing code compatibility', async () => {
      CoreLibrary.charting.validateSOAPNote.mockResolvedValue({
        valid: true,
        billingCodes: ['99214', '401.1'],
        warnings: ['Documentation may support higher complexity code'],
      });

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Check Billing Codes'));
      });

      expect(screen.getByText('Suggested codes: 99214, 401.1')).toBeTruthy();
      expect(screen.getByText('Documentation may support higher complexity code')).toBeTruthy();
    });
  });

  describe('Note Finalization', () => {
    it('finalizes note with all validations passed', async () => {
      CoreLibrary.charting.validateSOAPNote.mockResolvedValue({ valid: true });
      CoreLibrary.charting.finalizeSOAPNote.mockResolvedValue({
        id: 'note-1',
        status: 'finalized',
      });

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Finalize Note'));
        fireEvent.press(screen.getByText('Confirm Finalization'));
      });

      await waitFor(() => {
        expect(CoreLibrary.charting.finalizeSOAPNote).toHaveBeenCalledWith('note-1');
        expect(screen.getByText('SOAP note finalized successfully')).toBeTruthy();
      });
    });

    it('prevents finalization with validation errors', async () => {
      CoreLibrary.charting.validateSOAPNote.mockResolvedValue({
        valid: false,
        errors: ['Assessment section incomplete'],
      });

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Finalize Note'));
      });

      expect(screen.getByText('Cannot finalize: Assessment section incomplete')).toBeTruthy();
      expect(CoreLibrary.charting.finalizeSOAPNote).not.toHaveBeenCalled();
    });

    it('creates audit trail on finalization', async () => {
      CoreLibrary.audit = jest.fn();
      CoreLibrary.charting.validateSOAPNote.mockResolvedValue({ valid: true });
      CoreLibrary.charting.finalizeSOAPNote.mockResolvedValue({
        id: 'note-1',
        status: 'finalized',
      });

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Finalize Note'));
        fireEvent.press(screen.getByText('Confirm Finalization'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'soap_note_finalized',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        noteId: 'note-1',
        appointmentId: 'appt-1',
        patientId: 'pat-1',
      });
    });
  });

  describe('Template Management', () => {
    it('loads and displays clinical templates', async () => {
      CoreLibrary.charting.getClinicalTemplates.mockResolvedValue([
        {
          id: 'temp-1',
          name: 'Physical Exam Template',
          category: 'objective',
          content: 'General: Alert and oriented\nHEENT: Normocephalic, atraumatic\nCV: Regular rate and rhythm',
        },
        {
          id: 'temp-2',
          name: 'Hypertension Assessment',
          category: 'assessment',
          content: 'Essential hypertension, stage 1\nBlood pressure well controlled on current regimen',
        },
      ]);

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Templates'));
      });

      expect(screen.getByText('Physical Exam Template')).toBeTruthy();
      expect(screen.getByText('Hypertension Assessment')).toBeTruthy();
    });

    it('filters templates by category', async () => {
      CoreLibrary.charting.getClinicalTemplates.mockResolvedValue([
        { id: 'temp-1', name: 'ROS Template', category: 'subjective' },
        { id: 'temp-2', name: 'Physical Exam', category: 'objective' },
        { id: 'temp-3', name: 'Diagnosis', category: 'assessment' },
      ]);

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Templates'));
        fireEvent.press(screen.getByText('Objective'));
      });

      expect(screen.getByText('Physical Exam')).toBeTruthy();
      expect(screen.queryByText('ROS Template')).toBeNull();
    });

    it('allows creating custom templates', async () => {
      CoreLibrary.charting.saveSOAPNote.mockResolvedValue({ success: true });

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Templates'));
        fireEvent.press(screen.getByText('Create Template'));
      });

      const templateNameInput = screen.getByPlaceholderText('Template name');
      const templateContentInput = screen.getByPlaceholderText('Template content');

      fireEvent.changeText(templateNameInput, 'My Custom Template');
      fireEvent.changeText(templateContentInput, 'Custom template content');

      fireEvent.press(screen.getByText('Subjective'));
      fireEvent.press(screen.getByText('Save Template'));

      expect(CoreLibrary.charting.saveSOAPNote).toHaveBeenCalledWith(
        expect.objectContaining({
          templates: expect.arrayContaining([
            expect.objectContaining({
              name: 'My Custom Template',
              content: 'Custom template content',
              category: 'subjective',
            }),
          ]),
        })
      );
    });
  });

  describe('Note History and Versioning', () => {
    it('displays note modification history', async () => {
      const noteWithHistory = {
        ...mockExistingNote,
        history: [
          {
            timestamp: '2024-01-15T10:15:00Z',
            user: 'Dr. Sarah Johnson',
            changes: 'Initial draft created',
          },
          {
            timestamp: '2024-01-15T10:30:00Z',
            user: 'Dr. Sarah Johnson',
            changes: 'Updated assessment section',
          },
        ],
      };

      CoreLibrary.charting.getSOAPNote.mockResolvedValue(noteWithHistory);

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('View History'));
      });

      expect(screen.getByText('January 15, 2024 10:15 AM - Initial draft created')).toBeTruthy();
      expect(screen.getByText('January 15, 2024 10:30 AM - Updated assessment section')).toBeTruthy();
    });

    it('allows reverting to previous versions', async () => {
      const noteWithHistory = {
        ...mockExistingNote,
        history: [
          {
            timestamp: '2024-01-15T10:15:00Z',
            version: 1,
            content: { subjective: 'Original content' },
          },
        ],
      };

      CoreLibrary.charting.getSOAPNote.mockResolvedValue(noteWithHistory);

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('View History'));
        fireEvent.press(screen.getByText('Revert to v1'));
        fireEvent.press(screen.getByText('Confirm Revert'));
      });

      expect(screen.getByDisplayValue('Original content')).toBeTruthy();
    });
  });

  describe('Collaboration Features', () => {
    it('shows when note is being edited by another provider', async () => {
      CoreLibrary.charting.getSOAPNote.mockResolvedValue({
        ...mockExistingNote,
        lockedBy: {
          userId: 'prov-2',
          name: 'Dr. Michael Chen',
          timestamp: '2024-01-15T10:35:00Z',
        },
      });

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        expect(screen.getByText('Note currently being edited by Dr. Michael Chen')).toBeTruthy();
        expect(screen.getByText('Last edited: January 15, 2024 10:35 AM')).toBeTruthy();
      });
    });

    it('allows requesting edit access', async () => {
      CoreLibrary.charting.getSOAPNote.mockResolvedValue({
        ...mockExistingNote,
        lockedBy: { userId: 'prov-2', name: 'Dr. Michael Chen' },
      });

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Request Edit Access'));
      });

      expect(screen.getByText('Edit access request sent to Dr. Michael Chen')).toBeTruthy();
    });

    it('supports adding co-signers', async () => {
      CoreLibrary.charting.finalizeSOAPNote.mockResolvedValue({
        id: 'note-1',
        status: 'finalized',
        coSigners: ['prov-2'],
      });

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Add Co-signer'));
        fireEvent.press(screen.getByText('Dr. Michael Chen'));
        fireEvent.press(screen.getByText('Finalize Note'));
        fireEvent.press(screen.getByText('Confirm Finalization'));
      });

      expect(CoreLibrary.charting.finalizeSOAPNote).toHaveBeenCalledWith(
        'note-1',
        expect.objectContaining({ coSigners: ['prov-2'] })
      );
    });
  });

  describe('Error Handling', () => {
    it('handles note loading failures', async () => {
      CoreLibrary.charting.getSOAPNote.mockRejectedValue(
        new Error('Failed to load SOAP note')
      );

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load SOAP note')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });

    it('handles save failures with retry option', async () => {
      CoreLibrary.charting.saveSOAPNote.mockRejectedValue(
        new Error('Save failed')
      );

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Save Draft'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to save SOAP note')).toBeTruthy();
        expect(screen.getByText('Retry Save')).toBeTruthy();
      });
    });

    it('handles template loading failures', async () => {
      CoreLibrary.charting.getClinicalTemplates.mockRejectedValue(
        new Error('Failed to load templates')
      );

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Templates'));
      });

      expect(screen.getByText('Failed to load templates')).toBeTruthy();
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs SOAP note access activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Finalize Note'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'soap_note_access',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        noteId: 'note-1',
        appointmentId: 'appt-1',
        patientId: 'pat-1',
      });
    });

    it('requires authentication for note finalization', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Finalize Note'));
      });

      expect(CoreLibrary.auth.requireReauth).toHaveBeenCalled();
    });

    it('encrypts note content', async () => {
      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Save Draft'));
      });

      expect(CoreLibrary.encryption.encrypt).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible rich text editing', async () => {
      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        const subjectiveEditor = screen.getByTestId('subjective-editor');
        expect(subjectiveEditor.props.accessible).toBe(true);
        expect(subjectiveEditor.props.accessibilityLabel).toBe('Subjective section rich text editor');
      });
    });

    it('announces validation results for screen readers', async () => {
      CoreLibrary.charting.validateSOAPNote.mockResolvedValue({
        valid: false,
        errors: ['Subjective section is empty'],
      });

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Validate Note'));
      });

      expect(screen.getByText('Validation error: Subjective section is empty')).toBeTruthy();
    });

    it('supports keyboard navigation for toolbar', async () => {
      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        const boldButton = screen.getByTestId('bold-button-subjective');
        boldButton.focus();

        expect(boldButton).toHaveFocus();
      });
    });
  });

  describe('Performance', () => {
    it('lazy loads rich text editors', async () => {
      render(<SOAPNotesInterface appointment={mockAppointment} />);

      // Initially only basic text inputs shown
      expect(screen.getByTestId('subjective-basic')).toBeTruthy();

      // Rich editor loads on focus
      fireEvent.press(screen.getByTestId('subjective-basic'));

      await waitFor(() => {
        expect(screen.getByTestId('subjective-editor')).toBeTruthy();
      });
    });

    it('debounces auto-save operations', async () => {
      jest.useFakeTimers();

      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        // Rapid changes
        const editor = screen.getByTestId('subjective-editor');
        fireEvent(editor, 'onChange', { nativeEvent: { text: 'Change 1' } });
        fireEvent(editor, 'onChange', { nativeEvent: { text: 'Change 2' } });
        fireEvent(editor, 'onChange', { nativeEvent: { text: 'Change 3' } });
      });

      jest.advanceTimersByTime(30000);

      // Should only auto-save once
      await waitFor(() => {
        expect(CoreLibrary.charting.autoSaveSOAPNote).toHaveBeenCalledTimes(1);
      });

      jest.useRealTimers();
    });

    it('caches clinical templates', async () => {
      render(<SOAPNotesInterface appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Templates'));
        expect(CoreLibrary.charting.getClinicalTemplates).toHaveBeenCalledTimes(1);
      });

      // Switch sections and back
      fireEvent.press(screen.getByText('Objective'));
      fireEvent.press(screen.getByText('Templates'));

      // Should use cached templates
      expect(CoreLibrary.charting.getClinicalTemplates).toHaveBeenCalledTimes(1);
    });
  });
});