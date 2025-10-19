/**
 * ClinicalNoteTemplates.test.js
 * Comprehensive test suite for clinical note templates management
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import ClinicalNoteTemplates from '../charting/ClinicalNoteTemplates';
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

// Mock expo-file-system for template import/export
jest.mock('expo-file-system', () => ({
  documentDirectory: 'file:///test/',
  writeAsStringAsync: jest.fn(),
  readAsStringAsync: jest.fn(),
  deleteAsync: jest.fn(),
  getInfoAsync: jest.fn(),
}));

describe('ClinicalNoteTemplates', () => {
  const mockTemplates = [
    {
      id: 'temp-1',
      name: 'Annual Physical Exam',
      category: 'physical',
      specialty: 'family-medicine',
      description: 'Comprehensive annual physical examination template',
      content: {
        subjective: 'Patient presents for annual physical examination. No acute complaints.',
        objective: 'Vital Signs: BP {{bloodPressure}}, HR {{heartRate}}, RR {{respiratoryRate}}, Temp {{temperature}}°F\nGeneral: Alert and oriented, no acute distress\nHEENT: Normocephalic, atraumatic\nCV: Regular rate and rhythm\nResp: Clear to auscultation\nAbd: Soft, non-tender, no organomegaly\nExt: No edema, full range of motion',
        assessment: '1. Hypertension - well controlled\n2. Hyperlipidemia - well controlled\n3. No new issues identified',
        plan: '1. Continue current medications\n2. Lifestyle counseling: diet and exercise\n3. Return in 1 year for annual physical\n4. Labs: CBC, CMP, Lipid panel due',
      },
      variables: ['bloodPressure', 'heartRate', 'respiratoryRate', 'temperature'],
      tags: ['annual', 'physical', 'preventive'],
      createdBy: 'prov-1',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-10T00:00:00Z',
      usageCount: 45,
      isActive: true,
      isDefault: true,
    },
    {
      id: 'temp-2',
      name: 'Follow-up Visit',
      category: 'followup',
      specialty: 'family-medicine',
      description: 'Standard follow-up visit template',
      content: {
        subjective: 'Patient returns for follow-up of {{condition}}. Reports {{symptoms}}.',
        objective: 'Vital Signs: BP {{bloodPressure}}, HR {{heartRate}}\n{{physicalExam}}',
        assessment: '{{assessment}}',
        plan: '{{plan}}',
      },
      variables: ['condition', 'symptoms', 'bloodPressure', 'heartRate', 'physicalExam', 'assessment', 'plan'],
      tags: ['followup', 'chronic-care'],
      createdBy: 'prov-1',
      createdAt: '2024-01-05T00:00:00Z',
      updatedAt: '2024-01-08T00:00:00Z',
      usageCount: 78,
      isActive: true,
      isDefault: false,
    },
    {
      id: 'temp-3',
      name: 'Cardiology Consultation',
      category: 'consultation',
      specialty: 'cardiology',
      description: 'Cardiology consultation template',
      content: {
        subjective: 'Patient referred for {{reason}}.',
        objective: 'CV: {{cardiacExam}}\nResp: {{respiratoryExam}}',
        assessment: '{{cardiacAssessment}}',
        plan: '{{cardiacPlan}}',
      },
      variables: ['reason', 'cardiacExam', 'respiratoryExam', 'cardiacAssessment', 'cardiacPlan'],
      tags: ['cardiology', 'consultation'],
      createdBy: 'prov-2',
      createdAt: '2024-01-03T00:00:00:00Z',
      updatedAt: '2024-01-12T00:00:00Z',
      usageCount: 23,
      isActive: true,
      isDefault: false,
    },
  ];

  const mockUser = {
    id: 'prov-1',
    name: 'Dr. Sarah Johnson',
    specialty: 'family-medicine',
    role: 'physician',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.templates = {
      getTemplates: jest.fn().mockResolvedValue(mockTemplates),
      createTemplate: jest.fn(),
      updateTemplate: jest.fn(),
      deleteTemplate: jest.fn(),
      duplicateTemplate: jest.fn(),
      importTemplates: jest.fn(),
      exportTemplates: jest.fn(),
      getTemplateCategories: jest.fn(),
      getTemplateVariables: jest.fn(),
      validateTemplate: jest.fn(),
    };
    CoreLibrary.auth = {
      getCurrentUser: jest.fn().mockResolvedValue(mockUser),
    };
  });

  describe('Initial Render and Template Loading', () => {
    it('renders template management interface', () => {
      render(<ClinicalNoteTemplates />);

      expect(screen.getByText('Clinical Note Templates')).toBeTruthy();
      expect(screen.getByText('Create Template')).toBeTruthy();
      expect(screen.getByText('Import Templates')).toBeTruthy();
      expect(screen.getByText('Filter by Category')).toBeTruthy();
    });

    it('loads templates on mount', () => {
      render(<ClinicalNoteTemplates />);

      expect(CoreLibrary.templates.getTemplates).toHaveBeenCalled();
    });

    it('displays template list', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        expect(screen.getByText('Annual Physical Exam')).toBeTruthy();
        expect(screen.getByText('Follow-up Visit')).toBeTruthy();
        expect(screen.getByText('Cardiology Consultation')).toBeTruthy();
      });
    });

    it('shows loading state while fetching templates', () => {
      render(<ClinicalNoteTemplates />);

      expect(screen.getByText('Loading templates...')).toBeTruthy();
    });

    it('displays template metadata', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        expect(screen.getByText('Physical')).toBeTruthy();
        expect(screen.getByText('Used 45 times')).toBeTruthy();
        expect(screen.getByText('Default')).toBeTruthy();
      });
    });
  });

  describe('Template Filtering and Search', () => {
    it('filters templates by category', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Filter by Category'));
        fireEvent.press(screen.getByText('Physical'));
      });

      expect(screen.getByText('Annual Physical Exam')).toBeTruthy();
      expect(screen.queryByText('Follow-up Visit')).toBeNull();
    });

    it('filters by specialty', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Filter by Specialty'));
        fireEvent.press(screen.getByText('Cardiology'));
      });

      expect(screen.getByText('Cardiology Consultation')).toBeTruthy();
      expect(screen.queryByText('Annual Physical Exam')).toBeNull();
    });

    it('searches templates by name', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText('Search templates...');
        fireEvent.changeText(searchInput, 'Follow-up');
      });

      expect(screen.getByText('Follow-up Visit')).toBeTruthy();
      expect(screen.queryByText('Annual Physical Exam')).toBeNull();
    });

    it('filters by tags', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Filter by Tags'));
        fireEvent.press(screen.getByText('annual'));
      });

      expect(screen.getByText('Annual Physical Exam')).toBeTruthy();
      expect(screen.queryByText('Follow-up Visit')).toBeNull();
    });

    it('shows only user-created templates', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('My Templates'));
      });

      expect(screen.getByText('Annual Physical Exam')).toBeTruthy();
      expect(screen.getByText('Follow-up Visit')).toBeTruthy();
      expect(screen.queryByText('Cardiology Consultation')).toBeNull(); // Created by different provider
    });

    it('combines multiple filters', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Filter by Category'));
        fireEvent.press(screen.getByText('Follow-up'));

        fireEvent.press(screen.getByText('My Templates'));
      });

      expect(screen.getByText('Follow-up Visit')).toBeTruthy();
      expect(screen.queryByText('Annual Physical Exam')).toBeNull();
    });
  });

  describe('Template Details View', () => {
    it('displays detailed template information', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical Exam'));
      });

      expect(screen.getByText('Template Details')).toBeTruthy();
      expect(screen.getByText('Comprehensive annual physical examination template')).toBeTruthy();
      expect(screen.getByText('Created: January 1, 2024')).toBeTruthy();
      expect(screen.getByText('Last updated: January 10, 2024')).toBeTruthy();
    });

    it('shows template content preview', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical Exam'));
        fireEvent.press(screen.getByText('Preview Content'));
      });

      expect(screen.getByText('Patient presents for annual physical examination.')).toBeTruthy();
      expect(screen.getByText('Vital Signs: BP {{bloodPressure}}, HR {{heartRate}}')).toBeTruthy();
    });

    it('displays template variables', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical Exam'));
      });

      expect(screen.getByText('Variables: bloodPressure, heartRate, respiratoryRate, temperature')).toBeTruthy();
    });

    it('shows usage statistics', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical Exam'));
      });

      expect(screen.getByText('Usage Count: 45')).toBeTruthy();
      expect(screen.getByText('Last Used: Recently')).toBeTruthy();
    });
  });

  describe('Creating New Templates', () => {
    it('opens template creation form', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Create Template'));
      });

      expect(screen.getByText('Create New Template')).toBeTruthy();
      expect(screen.getByPlaceholderText('Template name')).toBeTruthy();
      expect(screen.getByText('Select Category')).toBeTruthy();
    });

    it('creates template with valid data', async () => {
      CoreLibrary.templates.createTemplate.mockResolvedValue({
        id: 'temp-new',
        success: true,
      });

      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Create Template'));
      });

      // Fill form
      const nameInput = screen.getByPlaceholderText('Template name');
      const descInput = screen.getByPlaceholderText('Description');
      const subjectiveInput = screen.getByPlaceholderText('Subjective content');

      fireEvent.changeText(nameInput, 'New Template');
      fireEvent.changeText(descInput, 'A new clinical template');
      fireEvent.changeText(subjectiveInput, 'Patient presents with {{symptoms}}.');

      fireEvent.press(screen.getByText('Select Category'));
      fireEvent.press(screen.getByText('General'));

      fireEvent.press(screen.getByText('Create Template'));

      await waitFor(() => {
        expect(CoreLibrary.templates.createTemplate).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'New Template',
            description: 'A new clinical template',
            category: 'general',
            content: expect.objectContaining({
              subjective: 'Patient presents with {{symptoms}}.',
            }),
          })
        );
      });
    });

    it('validates required fields', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Create Template'));
        fireEvent.press(screen.getByText('Create Template'));
      });

      expect(screen.getByText('Template name is required')).toBeTruthy();
      expect(screen.getByText('Category is required')).toBeTruthy();
    });

    it('validates template variables', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Create Template'));
      });

      const subjectiveInput = screen.getByPlaceholderText('Subjective content');
      fireEvent.changeText(subjectiveInput, 'Patient has {{invalidVar}}.');

      fireEvent.press(screen.getByText('Create Template'));

      expect(screen.getByText('Undefined variable: invalidVar')).toBeTruthy();
    });

    it('allows adding custom variables', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Create Template'));
        fireEvent.press(screen.getByText('Add Variable'));
      });

      const varNameInput = screen.getByPlaceholderText('Variable name');
      const varDescInput = screen.getByPlaceholderText('Variable description');

      fireEvent.changeText(varNameInput, 'customVar');
      fireEvent.changeText(varDescInput, 'A custom variable');
      fireEvent.press(screen.getByText('Add Variable'));

      const subjectiveInput = screen.getByPlaceholderText('Subjective content');
      fireEvent.changeText(subjectiveInput, 'Patient has {{customVar}}.');

      fireEvent.press(screen.getByText('Create Template'));

      expect(screen.queryByText('Undefined variable: customVar')).toBeNull();
    });
  });

  describe('Editing Templates', () => {
    it('opens edit form for existing template', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical Exam'));
        fireEvent.press(screen.getByText('Edit Template'));
      });

      expect(screen.getByText('Edit Template')).toBeTruthy();

      const nameInput = screen.getByDisplayValue('Annual Physical Exam');
      expect(nameInput).toBeTruthy();
    });

    it('updates template content', async () => {
      CoreLibrary.templates.updateTemplate.mockResolvedValue({ success: true });

      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical Exam'));
        fireEvent.press(screen.getByText('Edit Template'));
      });

      const descInput = screen.getByDisplayValue('Comprehensive annual physical examination template');
      fireEvent.changeText(descInput, 'Updated description');

      fireEvent.press(screen.getByText('Update Template'));

      await waitFor(() => {
        expect(CoreLibrary.templates.updateTemplate).toHaveBeenCalledWith(
          'temp-1',
          expect.objectContaining({
            description: 'Updated description',
          })
        );
      });
    });

    it('modifies template variables', async () => {
      CoreLibrary.templates.updateTemplate.mockResolvedValue({ success: true });

      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical Exam'));
        fireEvent.press(screen.getByText('Edit Template'));
        fireEvent.press(screen.getByText('Manage Variables'));
      });

      // Add new variable
      fireEvent.press(screen.getByText('Add Variable'));
      const varNameInput = screen.getByPlaceholderText('Variable name');
      fireEvent.changeText(varNameInput, 'newVariable');
      fireEvent.press(screen.getByText('Add'));

      fireEvent.press(screen.getByText('Update Template'));

      await waitFor(() => {
        expect(CoreLibrary.templates.updateTemplate).toHaveBeenCalledWith(
          'temp-1',
          expect.objectContaining({
            variables: expect.arrayContaining(['bloodPressure', 'heartRate', 'respiratoryRate', 'temperature', 'newVariable']),
          })
        );
      });
    });

    it('updates template tags', async () => {
      CoreLibrary.templates.updateTemplate.mockResolvedValue({ success: true });

      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical Exam'));
        fireEvent.press(screen.getByText('Edit Template'));
        fireEvent.press(screen.getByText('Manage Tags'));
      });

      fireEvent.press(screen.getByText('Add Tag'));
      const tagInput = screen.getByPlaceholderText('New tag');
      fireEvent.changeText(tagInput, 'comprehensive');
      fireEvent.press(screen.getByText('Add Tag'));

      fireEvent.press(screen.getByText('Update Template'));

      await waitFor(() => {
        expect(CoreLibrary.templates.updateTemplate).toHaveBeenCalledWith(
          'temp-1',
          expect.objectContaining({
            tags: expect.arrayContaining(['annual', 'physical', 'preventive', 'comprehensive']),
          })
        );
      });
    });
  });

  describe('Template Duplication', () => {
    it('duplicates existing template', async () => {
      CoreLibrary.templates.duplicateTemplate.mockResolvedValue({
        id: 'temp-duplicate',
        success: true,
      });

      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical Exam'));
        fireEvent.press(screen.getByText('Duplicate Template'));
      });

      expect(screen.getByText('Enter name for duplicate template')).toBeTruthy();

      const nameInput = screen.getByPlaceholderText('Template name');
      fireEvent.changeText(nameInput, 'Annual Physical Exam (Copy)');
      fireEvent.press(screen.getByText('Create Duplicate'));

      await waitFor(() => {
        expect(CoreLibrary.templates.duplicateTemplate).toHaveBeenCalledWith('temp-1', 'Annual Physical Exam (Copy)');
      });
    });

    it('validates duplicate name uniqueness', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical Exam'));
        fireEvent.press(screen.getByText('Duplicate Template'));
      });

      const nameInput = screen.getByPlaceholderText('Template name');
      fireEvent.changeText(nameInput, 'Annual Physical Exam'); // Same name
      fireEvent.press(screen.getByText('Create Duplicate'));

      expect(screen.getByText('Template name must be unique')).toBeTruthy();
    });
  });

  describe('Template Import/Export', () => {
    it('exports templates to file', async () => {
      const { writeAsStringAsync } = require('expo-file-system');

      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Export Templates'));
        fireEvent.press(screen.getByText('Export Selected'));
      });

      // Select templates
      fireEvent.press(screen.getByText('Annual Physical Exam'));
      fireEvent.press(screen.getByText('Follow-up Visit'));
      fireEvent.press(screen.getByText('Confirm Export'));

      await waitFor(() => {
        expect(writeAsStringAsync).toHaveBeenCalled();
        expect(screen.getByText('Templates exported successfully')).toBeTruthy();
      });
    });

    it('imports templates from file', async () => {
      const { readAsStringAsync } = require('expo-file-system');
      readAsStringAsync.mockResolvedValue(JSON.stringify([mockTemplates[0]]));

      CoreLibrary.templates.importTemplates.mockResolvedValue({
        imported: 1,
        skipped: 0,
      });

      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Import Templates'));
        fireEvent.press(screen.getByText('Select File'));
        // Simulate file selection
        fireEvent(screen.getByTestId('file-picker'), 'onFileSelected', {
          uri: 'file:///test/templates.json',
        });
      });

      await waitFor(() => {
        expect(readAsStringAsync).toHaveBeenCalledWith('file:///test/templates.json');
        expect(CoreLibrary.templates.importTemplates).toHaveBeenCalled();
        expect(screen.getByText('Successfully imported 1 template')).toBeTruthy();
      });
    });

    it('handles import validation errors', async () => {
      const { readAsStringAsync } = require('expo-file-system');
      readAsStringAsync.mockResolvedValue('invalid json');

      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Import Templates'));
        fireEvent.press(screen.getByText('Select File'));
        fireEvent(screen.getByTestId('file-picker'), 'onFileSelected', {
          uri: 'file:///test/invalid.json',
        });
      });

      expect(screen.getByText('Invalid template file format')).toBeTruthy();
    });
  });

  describe('Template Deletion', () => {
    it('deletes template with confirmation', async () => {
      CoreLibrary.templates.deleteTemplate.mockResolvedValue({ success: true });

      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical Exam'));
        fireEvent.press(screen.getByText('Delete Template'));
        fireEvent.press(screen.getByText('Confirm Deletion'));
      });

      await waitFor(() => {
        expect(CoreLibrary.templates.deleteTemplate).toHaveBeenCalledWith('temp-1');
        expect(screen.getByText('Template deleted successfully')).toBeTruthy();
      });
    });

    it('prevents deletion of default templates', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical Exam'));
        fireEvent.press(screen.getByText('Delete Template'));
      });

      expect(screen.getByText('Cannot delete default template')).toBeTruthy();
    });

    it('shows usage warning for deletion', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Follow-up Visit'));
        fireEvent.press(screen.getByText('Delete Template'));
      });

      expect(screen.getByText('This template has been used 78 times. Deleting it may affect existing notes.')).toBeTruthy();
    });
  });

  describe('Template Categories and Organization', () => {
    it('displays templates by category', async () => {
      CoreLibrary.templates.getTemplateCategories.mockResolvedValue([
        { id: 'physical', name: 'Physical Exams', count: 1 },
        { id: 'followup', name: 'Follow-up Visits', count: 1 },
        { id: 'consultation', name: 'Consultations', count: 1 },
      ]);

      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Browse by Category'));
      });

      expect(screen.getByText('Physical Exams (1)')).toBeTruthy();
      expect(screen.getByText('Follow-up Visits (1)')).toBeTruthy();
      expect(screen.getByText('Consultations (1)')).toBeTruthy();
    });

    it('allows creating category-specific templates', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Browse by Category'));
        fireEvent.press(screen.getByText('Physical Exams (1)'));
        fireEvent.press(screen.getByText('Create Template in Category'));
      });

      expect(screen.getByText('Category: Physical Exams')).toBeTruthy();
    });

    it('shows template usage analytics', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Usage Analytics'));
      });

      expect(screen.getByText('Most Used: Follow-up Visit (78 uses)')).toBeTruthy();
      expect(screen.getByText('Least Used: Cardiology Consultation (23 uses)')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles template loading failures', async () => {
      CoreLibrary.templates.getTemplates.mockRejectedValue(
        new Error('Failed to load templates')
      );

      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load templates')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });

    it('handles creation failures', async () => {
      CoreLibrary.templates.createTemplate.mockRejectedValue(
        new Error('Failed to create template')
      );

      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Create Template'));
      });

      const nameInput = screen.getByPlaceholderText('Template name');
      fireEvent.changeText(nameInput, 'New Template');

      fireEvent.press(screen.getByText('Select Category'));
      fireEvent.press(screen.getByText('General'));

      fireEvent.press(screen.getByText('Create Template'));

      await waitFor(() => {
        expect(screen.getByText('Failed to create template')).toBeTruthy();
      });
    });

    it('handles import/export failures', async () => {
      const { writeAsStringAsync } = require('expo-file-system');
      writeAsStringAsync.mockRejectedValue(new Error('File system error'));

      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Export Templates'));
        fireEvent.press(screen.getByText('Export All'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to export templates')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs template management activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Create Template'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'template_created',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        templateId: expect.any(String),
      });
    });

    it('requires authentication for template modifications', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical Exam'));
        fireEvent.press(screen.getByText('Edit Template'));
      });

      expect(CoreLibrary.auth.requireReauth).toHaveBeenCalled();
    });

    it('encrypts template content', async () => {
      CoreLibrary.encryption = {
        encrypt: jest.fn().mockReturnValue('encrypted-template'),
      };

      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Create Template'));
      });

      const nameInput = screen.getByPlaceholderText('Template name');
      fireEvent.changeText(nameInput, 'Test Template');

      fireEvent.press(screen.getByText('Select Category'));
      fireEvent.press(screen.getByText('General'));

      fireEvent.press(screen.getByText('Create Template'));

      expect(CoreLibrary.encryption.encrypt).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible template navigation', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        const templateItem = screen.getByText('Annual Physical Exam');
        expect(templateItem.props.accessible).toBe(true);
        expect(templateItem.props.accessibilityLabel).toBe(
          'Annual Physical Exam, Physical category, Used 45 times, Default template'
        );
      });
    });

    it('announces form validation errors', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Create Template'));
        fireEvent.press(screen.getByText('Create Template'));
      });

      expect(screen.getByText('Template name is required')).toBeTruthy();
    });

    it('supports keyboard navigation for template editing', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Annual Physical Exam'));
        fireEvent.press(screen.getByText('Edit Template'));
      });

      const nameInput = screen.getByDisplayValue('Annual Physical Exam');
      nameInput.focus();

      expect(nameInput).toHaveFocus();
    });
  });

  describe('Performance', () => {
    it('lazy loads template content', async () => {
      const manyTemplates = Array(100).fill().map((_, i) => ({
        ...mockTemplates[0],
        id: `temp-${i}`,
        name: `Template ${i}`,
      }));

      CoreLibrary.templates.getTemplates.mockResolvedValue(manyTemplates);

      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        // Initially shows basic list
        expect(screen.getAllByText(/Template \d+/)).toHaveLength(20); // First page
      });

      // Load details on demand
      fireEvent.press(screen.getByText('Template 5'));

      expect(CoreLibrary.templates.getTemplates).toHaveBeenCalledWith(
        expect.objectContaining({ includeContent: true })
      );
    });

    it('caches template categories', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Browse by Category'));
        expect(CoreLibrary.templates.getTemplateCategories).toHaveBeenCalledTimes(1);
      });

      // Switch views
      fireEvent.press(screen.getByText('All Templates'));
      fireEvent.press(screen.getByText('Browse by Category'));

      // Should use cached categories
      expect(CoreLibrary.templates.getTemplateCategories).toHaveBeenCalledTimes(1);
    });

    it('debounces search input', async () => {
      render(<ClinicalNoteTemplates />);

      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText('Search templates...');

        // Rapid typing
        fireEvent.changeText(searchInput, 'A');
        fireEvent.changeText(searchInput, 'An');
        fireEvent.changeText(searchInput, 'Ann');
        fireEvent.changeText(searchInput, 'Annu');
        fireEvent.changeText(searchInput, 'Annual');
      });

      // Should only trigger search once after debounce
      await waitFor(() => {
        expect(CoreLibrary.templates.getTemplates).toHaveBeenCalledTimes(2); // Initial + final search
      });
    });
  });
});