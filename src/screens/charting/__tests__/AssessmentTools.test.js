/**
 * AssessmentTools.test.js
 * Comprehensive test suite for clinical assessment tools and scoring
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import AssessmentTools from '../charting/AssessmentTools';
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

// Mock expo-haptics for feedback
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
}));

describe('AssessmentTools', () => {
  const mockAssessments = [
    {
      id: 'assess-1',
      name: 'PHQ-9 Depression Screening',
      category: 'mental-health',
      description: 'Patient Health Questionnaire-9 for depression screening',
      questions: [
        {
          id: 'q1',
          text: 'Little interest or pleasure in doing things',
          type: 'scale',
          options: [
            { value: 0, label: 'Not at all', score: 0 },
            { value: 1, label: 'Several days', score: 1 },
            { value: 2, label: 'More than half the days', score: 2 },
            { value: 3, label: 'Nearly every day', score: 3 },
          ],
        },
        {
          id: 'q2',
          text: 'Feeling down, depressed, or hopeless',
          type: 'scale',
          options: [
            { value: 0, label: 'Not at all', score: 0 },
            { value: 1, label: 'Several days', score: 1 },
            { value: 2, label: 'More than half the days', score: 2 },
            { value: 3, label: 'Nearly every day', score: 3 },
          ],
        },
        // ... more questions
      ],
      scoring: {
        totalRange: { min: 0, max: 27 },
        interpretation: [
          { range: [0, 4], level: 'minimal', recommendation: 'No action needed' },
          { range: [5, 9], level: 'mild', recommendation: 'Watchful waiting; repeat PHQ-9 at follow-up' },
          { range: [10, 14], level: 'moderate', recommendation: 'Treatment plan, consider counseling, follow-up and/or pharmacotherapy' },
          { range: [15, 19], level: 'moderately-severe', recommendation: 'Active treatment with pharmacotherapy and/or psychotherapy' },
          { range: [20, 27], level: 'severe', recommendation: 'Immediate initiation of pharmacotherapy and, if severe impairment or poor response to therapy, expedited referral to mental health specialist' },
        ],
      },
      isActive: true,
      createdBy: 'prov-1',
      createdAt: '2024-01-01T00:00:00Z',
      usageCount: 156,
    },
    {
      id: 'assess-2',
      name: 'GAD-7 Anxiety Screening',
      category: 'mental-health',
      description: 'Generalized Anxiety Disorder 7-item scale',
      questions: [
        {
          id: 'q1',
          text: 'Feeling nervous, anxious, or on edge',
          type: 'scale',
          options: [
            { value: 0, label: 'Not at all', score: 0 },
            { value: 1, label: 'Several days', score: 1 },
            { value: 2, label: 'More than half the days', score: 2 },
            { value: 3, label: 'Nearly every day', score: 3 },
          ],
        },
        // ... more questions
      ],
      scoring: {
        totalRange: { min: 0, max: 21 },
        interpretation: [
          { range: [0, 4], level: 'minimal', recommendation: 'No action needed' },
          { range: [5, 9], level: 'mild', recommendation: 'Monitor symptoms' },
          { range: [10, 14], level: 'moderate', recommendation: 'Consider treatment options' },
          { range: [15, 21], level: 'severe', recommendation: 'Immediate intervention required' },
        ],
      },
      isActive: true,
      createdBy: 'prov-1',
      createdAt: '2024-01-05T00:00:00Z',
      usageCount: 89,
    },
    {
      id: 'assess-3',
      name: 'Pain Assessment Scale',
      category: 'pain-management',
      description: 'Numeric pain rating scale',
      questions: [
        {
          id: 'q1',
          text: 'On a scale of 0-10, how would you rate your pain?',
          type: 'numeric',
          min: 0,
          max: 10,
          labels: {
            0: 'No pain',
            5: 'Moderate pain',
            10: 'Worst pain imaginable',
          },
        },
        {
          id: 'q2',
          text: 'How does this pain affect your daily activities?',
          type: 'multiple-choice',
          options: [
            { value: 'none', label: 'Not at all', score: 0 },
            { value: 'mild', label: 'Mildly affects', score: 1 },
            { value: 'moderate', label: 'Moderately affects', score: 2 },
            { value: 'severe', label: 'Severely affects', score: 3 },
          ],
        },
      ],
      scoring: {
        totalRange: { min: 0, max: 13 },
        interpretation: [
          { range: [0, 3], level: 'mild', recommendation: 'Monitor and manage with OTC medications' },
          { range: [4, 7], level: 'moderate', recommendation: 'Consider prescription medications, physical therapy' },
          { range: [8, 13], level: 'severe', recommendation: 'Urgent pain management consultation' },
        ],
      },
      isActive: true,
      createdBy: 'prov-2',
      createdAt: '2024-01-03T00:00:00Z',
      usageCount: 234,
    },
  ];

  const mockPatient = {
    id: 'pat-1',
    name: 'John Doe',
    dateOfBirth: '1985-03-15',
    gender: 'male',
  };

  const mockUser = {
    id: 'prov-1',
    name: 'Dr. Sarah Johnson',
    specialty: 'family-medicine',
    role: 'physician',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.assessments = {
      getAssessments: jest.fn().mockResolvedValue(mockAssessments),
      getAssessment: jest.fn(),
      createAssessment: jest.fn(),
      updateAssessment: jest.fn(),
      deleteAssessment: jest.fn(),
      submitAssessment: jest.fn(),
      getAssessmentResults: jest.fn(),
      getAssessmentHistory: jest.fn(),
      validateAssessment: jest.fn(),
      calculateScore: jest.fn(),
      getInterpretation: jest.fn(),
    };
    CoreLibrary.patients = {
      getPatient: jest.fn().mockResolvedValue(mockPatient),
    };
    CoreLibrary.auth = {
      getCurrentUser: jest.fn().mockResolvedValue(mockUser),
    };
  });

  describe('Initial Render and Assessment Loading', () => {
    it('renders assessment tools interface', () => {
      render(<AssessmentTools />);

      expect(screen.getByText('Clinical Assessment Tools')).toBeTruthy();
      expect(screen.getByText('Start New Assessment')).toBeTruthy();
      expect(screen.getByText('View Assessment History')).toBeTruthy();
      expect(screen.getByText('Filter by Category')).toBeTruthy();
    });

    it('loads available assessments on mount', () => {
      render(<AssessmentTools />);

      expect(CoreLibrary.assessments.getAssessments).toHaveBeenCalled();
    });

    it('displays assessment list', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        expect(screen.getByText('PHQ-9 Depression Screening')).toBeTruthy();
        expect(screen.getByText('GAD-7 Anxiety Screening')).toBeTruthy();
        expect(screen.getByText('Pain Assessment Scale')).toBeTruthy();
      });
    });

    it('shows loading state while fetching assessments', () => {
      render(<AssessmentTools />);

      expect(screen.getByText('Loading assessments...')).toBeTruthy();
    });

    it('displays assessment metadata', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        expect(screen.getByText('Mental Health')).toBeTruthy();
        expect(screen.getByText('Used 156 times')).toBeTruthy();
        expect(screen.getByText('Patient Health Questionnaire-9 for depression screening')).toBeTruthy();
      });
    });
  });

  describe('Assessment Selection and Patient Assignment', () => {
    it('allows selecting an assessment for a patient', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
      });

      expect(screen.getByText('Select Patient')).toBeTruthy();
      expect(screen.getByPlaceholderText('Search patients...')).toBeTruthy();
    });

    it('searches and selects patient', async () => {
      CoreLibrary.patients.searchPatients = jest.fn().mockResolvedValue([mockPatient]);

      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
      });

      const searchInput = screen.getByPlaceholderText('Search patients...');
      fireEvent.changeText(searchInput, 'John Doe');

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeTruthy();
        expect(screen.getByText('Male, Age 39')).toBeTruthy();
      });

      fireEvent.press(screen.getByText('John Doe'));
      fireEvent.press(screen.getByText('Start Assessment'));

      expect(screen.getByText('PHQ-9 Depression Screening')).toBeTruthy();
      expect(screen.getByText('Patient: John Doe')).toBeTruthy();
    });

    it('validates patient selection', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      expect(screen.getByText('Please select a patient')).toBeTruthy();
    });
  });

  describe('Assessment Administration', () => {
    it('displays assessment questions sequentially', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      expect(screen.getByText('Little interest or pleasure in doing things')).toBeTruthy();
      expect(screen.getByText('Not at all')).toBeTruthy();
      expect(screen.getByText('Several days')).toBeTruthy();
      expect(screen.getByText('More than half the days')).toBeTruthy();
      expect(screen.getByText('Nearly every day')).toBeTruthy();
    });

    it('allows answering scale questions', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      fireEvent.press(screen.getByText('Several days'));
      fireEvent.press(screen.getByText('Next Question'));

      expect(screen.getByText('Feeling down, depressed, or hopeless')).toBeTruthy();
    });

    it('handles numeric input questions', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Pain Assessment Scale'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      const numericInput = screen.getByPlaceholderText('Enter value (0-10)');
      fireEvent.changeText(numericInput, '7');

      expect(numericInput.props.value).toBe('7');
    });

    it('validates numeric input ranges', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Pain Assessment Scale'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      const numericInput = screen.getByPlaceholderText('Enter value (0-10)');
      fireEvent.changeText(numericInput, '15'); // Out of range

      expect(screen.getByText('Value must be between 0 and 10')).toBeTruthy();
    });

    it('handles multiple choice questions', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Pain Assessment Scale'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      // Skip to second question
      const numericInput = screen.getByPlaceholderText('Enter value (0-10)');
      fireEvent.changeText(numericInput, '7');
      fireEvent.press(screen.getByText('Next Question'));

      fireEvent.press(screen.getByText('Moderately affects'));
      expect(screen.getByText('Moderately affects')).toBeTruthy();
    });

    it('allows going back to previous questions', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      // Answer first question
      fireEvent.press(screen.getByText('Several days'));
      fireEvent.press(screen.getByText('Next Question'));

      // Go back
      fireEvent.press(screen.getByText('Previous Question'));

      expect(screen.getByText('Little interest or pleasure in doing things')).toBeTruthy();
    });

    it('shows progress indicator', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      expect(screen.getByText('Question 1 of 9')).toBeTruthy();
      expect(screen.getByText('Progress: 11%')).toBeTruthy();
    });

    it('auto-saves assessment progress', async () => {
      CoreLibrary.assessments.submitAssessment.mockResolvedValue({ success: true });

      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      fireEvent.press(screen.getByText('Several days'));

      // Wait for auto-save
      await waitFor(() => {
        expect(CoreLibrary.assessments.submitAssessment).toHaveBeenCalledWith(
          expect.objectContaining({
            assessmentId: 'assess-1',
            patientId: 'pat-1',
            responses: expect.any(Object),
            status: 'in-progress',
          })
        );
      });
    });
  });

  describe('Assessment Scoring and Interpretation', () => {
    it('calculates total score correctly', async () => {
      CoreLibrary.assessments.calculateScore.mockReturnValue(12);

      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      // Answer questions to get score
      fireEvent.press(screen.getByText('Several days'));
      fireEvent.press(screen.getByText('Next Question'));
      fireEvent.press(screen.getByText('More than half the days'));
      // ... continue answering

      fireEvent.press(screen.getByText('Complete Assessment'));

      await waitFor(() => {
        expect(screen.getByText('Total Score: 12')).toBeTruthy();
      });
    });

    it('provides clinical interpretation', async () => {
      CoreLibrary.assessments.getInterpretation.mockReturnValue({
        level: 'moderate',
        recommendation: 'Treatment plan, consider counseling, follow-up and/or pharmacotherapy',
      });

      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      // Complete assessment
      fireEvent.press(screen.getByText('Complete Assessment'));

      await waitFor(() => {
        expect(screen.getByText('Severity Level: Moderate')).toBeTruthy();
        expect(screen.getByText('Treatment plan, consider counseling, follow-up and/or pharmacotherapy')).toBeTruthy();
      });
    });

    it('shows score breakdown by question', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      fireEvent.press(screen.getByText('Complete Assessment'));
      fireEvent.press(screen.getByText('View Score Breakdown'));

      expect(screen.getByText('Question Scores')).toBeTruthy();
      expect(screen.getByText('Q1: Several days (1 point)')).toBeTruthy();
      expect(screen.getByText('Q2: More than half the days (2 points)')).toBeTruthy();
    });

    it('generates clinical recommendations', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      fireEvent.press(screen.getByText('Complete Assessment'));

      expect(screen.getByText('Clinical Recommendations')).toBeTruthy();
      expect(screen.getByText('• Schedule follow-up appointment in 2 weeks')).toBeTruthy();
      expect(screen.getByText('• Consider referral to mental health specialist')).toBeTruthy();
      expect(screen.getByText('• Educate patient about depression management')).toBeTruthy();
    });
  });

  describe('Assessment Results Management', () => {
    it('saves completed assessment', async () => {
      CoreLibrary.assessments.submitAssessment.mockResolvedValue({
        id: 'result-1',
        success: true,
      });

      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      // Complete assessment
      fireEvent.press(screen.getByText('Complete Assessment'));
      fireEvent.press(screen.getByText('Save Results'));

      await waitFor(() => {
        expect(CoreLibrary.assessments.submitAssessment).toHaveBeenCalledWith(
          expect.objectContaining({
            assessmentId: 'assess-1',
            patientId: 'pat-1',
            status: 'completed',
            totalScore: expect.any(Number),
            interpretation: expect.any(Object),
          })
        );
      });
    });

    it('allows editing incomplete assessments', async () => {
      CoreLibrary.assessments.getAssessmentResults.mockResolvedValue({
        id: 'result-1',
        status: 'in-progress',
        responses: { q1: 1 },
      });

      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('View Assessment History'));
        fireEvent.press(screen.getByText('PHQ-9 - In Progress'));
        fireEvent.press(screen.getByText('Resume Assessment'));
      });

      expect(screen.getByText('Question 2 of 9')).toBeTruthy(); // Resumes from where left off
    });

    it('displays assessment history', async () => {
      const mockHistory = [
        {
          id: 'result-1',
          assessmentName: 'PHQ-9 Depression Screening',
          patientName: 'John Doe',
          score: 12,
          interpretation: 'moderate',
          completedAt: '2024-01-15T10:00:00Z',
          status: 'completed',
        },
        {
          id: 'result-2',
          assessmentName: 'GAD-7 Anxiety Screening',
          patientName: 'John Doe',
          score: 8,
          interpretation: 'mild',
          completedAt: '2024-01-10T10:00:00Z',
          status: 'completed',
        },
      ];

      CoreLibrary.assessments.getAssessmentHistory.mockResolvedValue(mockHistory);

      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('View Assessment History'));
      });

      expect(screen.getByText('PHQ-9 Depression Screening')).toBeTruthy();
      expect(screen.getByText('Score: 12 (Moderate)')).toBeTruthy();
      expect(screen.getByText('Completed: January 15, 2024')).toBeTruthy();
    });

    it('allows comparing assessment results', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('View Assessment History'));
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Compare Results'));
      });

      expect(screen.getByText('Assessment Comparison')).toBeTruthy();
      expect(screen.getByText('Trend Analysis')).toBeTruthy();
    });
  });

  describe('Assessment Categories and Filtering', () => {
    it('filters assessments by category', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Filter by Category'));
        fireEvent.press(screen.getByText('Mental Health'));
      });

      expect(screen.getByText('PHQ-9 Depression Screening')).toBeTruthy();
      expect(screen.getByText('GAD-7 Anxiety Screening')).toBeTruthy();
      expect(screen.queryByText('Pain Assessment Scale')).toBeNull();
    });

    it('searches assessments by name', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText('Search assessments...');
        fireEvent.changeText(searchInput, 'Depression');
      });

      expect(screen.getByText('PHQ-9 Depression Screening')).toBeTruthy();
      expect(screen.queryByText('GAD-7 Anxiety Screening')).toBeNull();
    });

    it('shows assessment usage statistics', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Usage Statistics'));
      });

      expect(screen.getByText('Most Used: Pain Assessment Scale (234 uses)')).toBeTruthy();
      expect(screen.getByText('Total Assessments: 3')).toBeTruthy();
    });
  });

  describe('Clinical Decision Support', () => {
    it('provides clinical alerts for critical scores', async () => {
      CoreLibrary.assessments.calculateScore.mockReturnValue(25); // Severe depression

      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      fireEvent.press(screen.getByText('Complete Assessment'));

      expect(screen.getByText('CRITICAL: Severe Depression')).toBeTruthy();
      expect(screen.getByText('Immediate psychiatric evaluation recommended')).toBeTruthy();
    });

    it('suggests follow-up assessments', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      fireEvent.press(screen.getByText('Complete Assessment'));

      expect(screen.getByText('Suggested Follow-up Assessments')).toBeTruthy();
      expect(screen.getByText('GAD-7 Anxiety Screening')).toBeTruthy();
      expect(screen.getByText('Suicide Risk Assessment')).toBeTruthy();
    });

    it('integrates with treatment planning', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      fireEvent.press(screen.getByText('Complete Assessment'));
      fireEvent.press(screen.getByText('Create Treatment Plan'));

      expect(screen.getByText('Treatment Plan Integration')).toBeTruthy();
      expect(screen.getByText('Assessment-driven recommendations added')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles assessment loading failures', async () => {
      CoreLibrary.assessments.getAssessments.mockRejectedValue(
        new Error('Failed to load assessments')
      );

      render(<AssessmentTools />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load assessments')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });

    it('handles submission failures', async () => {
      CoreLibrary.assessments.submitAssessment.mockRejectedValue(
        new Error('Failed to save assessment')
      );

      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      fireEvent.press(screen.getByText('Complete Assessment'));
      fireEvent.press(screen.getByText('Save Results'));

      await waitFor(() => {
        expect(screen.getByText('Failed to save assessment')).toBeTruthy();
      });
    });

    it('validates assessment responses', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      // Try to complete without answering required questions
      fireEvent.press(screen.getByText('Complete Assessment'));

      expect(screen.getByText('Please answer all required questions')).toBeTruthy();
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs assessment activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'assessment_started',
        userId: 'prov-1',
        patientId: 'pat-1',
        assessmentId: 'assess-1',
        timestamp: expect.any(Date),
      });
    });

    it('encrypts assessment responses', async () => {
      CoreLibrary.encryption = {
        encrypt: jest.fn().mockReturnValue('encrypted-responses'),
      };

      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      fireEvent.press(screen.getByText('Several days'));
      fireEvent.press(screen.getByText('Complete Assessment'));
      fireEvent.press(screen.getByText('Save Results'));

      expect(CoreLibrary.encryption.encrypt).toHaveBeenCalled();
    });

    it('requires patient consent for sensitive assessments', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      expect(screen.getByText('Patient Consent Required')).toBeTruthy();
      expect(screen.getByText('This assessment collects sensitive mental health information. Patient consent is required.')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible assessment navigation', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        const assessmentItem = screen.getByText('PHQ-9 Depression Screening');
        expect(assessmentItem.props.accessible).toBe(true);
        expect(assessmentItem.props.accessibilityLabel).toBe(
          'PHQ-9 Depression Screening, Mental Health category, Used 156 times'
        );
      });
    });

    it('supports screen reader for question responses', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      fireEvent.press(screen.getByText('Several days'));

      expect(screen.getByText('Selected: Several days')).toBeTruthy();
    });

    it('provides haptic feedback for interactions', async () => {
      const { impactAsync } = require('expo-haptics');

      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      fireEvent.press(screen.getByText('Several days'));

      expect(impactAsync).toHaveBeenCalled();
    });
  });

  describe('Performance', () => {
    it('lazy loads assessment questions', async () => {
      const largeAssessment = {
        ...mockAssessments[0],
        questions: Array(50).fill().map((_, i) => ({
          id: `q${i}`,
          text: `Question ${i}`,
          type: 'scale',
          options: [
            { value: 0, label: 'Not at all', score: 0 },
            { value: 1, label: 'Several days', score: 1 },
          ],
        })),
      };

      CoreLibrary.assessments.getAssessment.mockResolvedValue(largeAssessment);

      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      // Should only load current question
      expect(screen.getByText('Question 0')).toBeTruthy();
      expect(screen.queryByText('Question 10')).toBeNull();
    });

    it('caches assessment results', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('View Assessment History'));
        expect(CoreLibrary.assessments.getAssessmentHistory).toHaveBeenCalledTimes(1);
      });

      // Switch views and come back
      fireEvent.press(screen.getByText('Start New Assessment'));
      fireEvent.press(screen.getByText('View Assessment History'));

      // Should use cached results
      expect(CoreLibrary.assessments.getAssessmentHistory).toHaveBeenCalledTimes(1);
    });

    it('debounces auto-save', async () => {
      render(<AssessmentTools />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('PHQ-9 Depression Screening'));
        fireEvent.press(screen.getByText('Select for Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Start Assessment'));
      });

      // Rapid responses
      fireEvent.press(screen.getByText('Several days'));
      fireEvent.press(screen.getByText('More than half the days'));
      fireEvent.press(screen.getByText('Nearly every day'));

      // Should only auto-save once after debounce
      await waitFor(() => {
        expect(CoreLibrary.assessments.submitAssessment).toHaveBeenCalledTimes(1);
      });
    });
  });
});