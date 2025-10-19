/**
 * TreatmentPlanBuilder.test.js
 * Comprehensive test suite for treatment plan creation and management
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import TreatmentPlanBuilder from '../charting/TreatmentPlanBuilder';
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

// Mock expo-calendar for appointment scheduling
jest.mock('expo-calendar', () => ({
  requestCalendarPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
  createEventAsync: jest.fn(),
  updateEventAsync: jest.fn(),
}));

describe('TreatmentPlanBuilder', () => {
  const mockPatient = {
    id: 'pat-1',
    name: 'John Doe',
    dateOfBirth: '1985-03-15',
    gender: 'male',
    conditions: ['Hypertension', 'Type 2 Diabetes'],
    allergies: ['Penicillin'],
    medications: ['Lisinopril 10mg daily', 'Metformin 500mg BID'],
  };

  const mockUser = {
    id: 'prov-1',
    name: 'Dr. Sarah Johnson',
    specialty: 'family-medicine',
    role: 'physician',
  };

  const mockTreatmentPlan = {
    id: 'plan-1',
    patientId: 'pat-1',
    providerId: 'prov-1',
    title: 'Hypertension Management Plan',
    description: 'Comprehensive treatment plan for hypertension control',
    status: 'active',
    startDate: '2024-01-15',
    endDate: '2024-07-15',
    goals: [
      {
        id: 'goal-1',
        title: 'Blood Pressure Control',
        description: 'Achieve target BP < 130/80 mmHg',
        category: 'clinical',
        targetValue: '130/80',
        currentValue: '145/90',
        targetDate: '2024-04-15',
        status: 'in-progress',
        progress: 65,
        measurements: [
          { date: '2024-01-15', value: '145/90' },
          { date: '2024-02-15', value: '140/85' },
          { date: '2024-03-15', value: '135/82' },
        ],
      },
      {
        id: 'goal-2',
        title: 'Weight Management',
        description: 'Lose 10 lbs to improve BP control',
        category: 'lifestyle',
        targetValue: '180',
        currentValue: '190',
        targetDate: '2024-06-15',
        status: 'in-progress',
        progress: 40,
        measurements: [
          { date: '2024-01-15', value: '190' },
          { date: '2024-02-15', value: '187' },
          { date: '2024-03-15', value: '185' },
        ],
      },
    ],
    interventions: [
      {
        id: 'int-1',
        title: 'Medication Management',
        type: 'medication',
        description: 'Lisinopril 10mg daily, monitor for side effects',
        status: 'active',
        startDate: '2024-01-15',
        frequency: 'daily',
        instructions: 'Take with food, monitor blood pressure weekly',
        responsibleParty: 'patient',
      },
      {
        id: 'int-2',
        title: 'Dietary Counseling',
        type: 'education',
        description: 'Low sodium DASH diet education',
        status: 'active',
        startDate: '2024-01-15',
        frequency: 'weekly',
        instructions: 'Meet with dietitian weekly for 4 weeks',
        responsibleParty: 'provider',
      },
      {
        id: 'int-3',
        title: 'Exercise Program',
        type: 'lifestyle',
        description: '30 minutes moderate exercise 5 days/week',
        status: 'active',
        startDate: '2024-01-20',
        frequency: 'daily',
        instructions: 'Walking, swimming, or cycling preferred',
        responsibleParty: 'patient',
      },
    ],
    assessments: [
      {
        id: 'assess-1',
        name: 'Blood Pressure Monitoring',
        frequency: 'weekly',
        nextDue: '2024-03-22',
        responsibleParty: 'patient',
      },
      {
        id: 'assess-2',
        name: 'Weight Check',
        frequency: 'biweekly',
        nextDue: '2024-03-29',
        responsibleParty: 'patient',
      },
    ],
    followUpSchedule: [
      {
        id: 'fu-1',
        type: 'office-visit',
        date: '2024-04-15',
        purpose: 'BP check and medication review',
        status: 'scheduled',
      },
      {
        id: 'fu-2',
        type: 'phone-call',
        date: '2024-03-22',
        purpose: 'Weekly check-in',
        status: 'pending',
      },
    ],
    createdAt: '2024-01-15T00:00:00Z',
    updatedAt: '2024-03-15T00:00:00Z',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.treatmentPlans = {
      getTreatmentPlans: jest.fn().mockResolvedValue([mockTreatmentPlan]),
      getTreatmentPlan: jest.fn().mockResolvedValue(mockTreatmentPlan),
      createTreatmentPlan: jest.fn(),
      updateTreatmentPlan: jest.fn(),
      deleteTreatmentPlan: jest.fn(),
      addGoal: jest.fn(),
      updateGoal: jest.fn(),
      addIntervention: jest.fn(),
      updateIntervention: jest.fn(),
      addAssessment: jest.fn(),
      scheduleFollowUp: jest.fn(),
      getPatientTreatmentPlans: jest.fn(),
      validateTreatmentPlan: jest.fn(),
      generateProgressReport: jest.fn(),
    };
    CoreLibrary.patients = {
      getPatient: jest.fn().mockResolvedValue(mockPatient),
    };
    CoreLibrary.auth = {
      getCurrentUser: jest.fn().mockResolvedValue(mockUser),
    };
  });

  describe('Initial Render and Plan Loading', () => {
    it('renders treatment plan builder interface', () => {
      render(<TreatmentPlanBuilder />);

      expect(screen.getByText('Treatment Plan Builder')).toBeTruthy();
      expect(screen.getByText('Create New Plan')).toBeTruthy();
      expect(screen.getByText('View Existing Plans')).toBeTruthy();
      expect(screen.getByText('Select Patient')).toBeTruthy();
    });

    it('loads patient treatment plans on selection', () => {
      render(<TreatmentPlanBuilder />);

      expect(CoreLibrary.treatmentPlans.getPatientTreatmentPlans).toHaveBeenCalled();
    });

    it('displays treatment plan list', async () => {
      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        expect(screen.getByText('Hypertension Management Plan')).toBeTruthy();
        expect(screen.getByText('Active')).toBeTruthy();
        expect(screen.getByText('Patient: John Doe')).toBeTruthy();
      });
    });

    it('shows plan metadata and progress', async () => {
      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        expect(screen.getByText('Progress: 65%')).toBeTruthy();
        expect(screen.getByText('Goals: 2')).toBeTruthy();
        expect(screen.getByText('Interventions: 3')).toBeTruthy();
        expect(screen.getByText('Next Follow-up: April 15, 2024')).toBeTruthy();
      });
    });
  });

  describe('Patient Selection and Plan Creation', () => {
    it('allows selecting a patient for treatment planning', async () => {
      CoreLibrary.patients.searchPatients = jest.fn().mockResolvedValue([mockPatient]);

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
      });

      const searchInput = screen.getByPlaceholderText('Search patients...');
      fireEvent.changeText(searchInput, 'John Doe');

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeTruthy();
        expect(screen.getByText('Male, Age 39')).toBeTruthy();
        expect(screen.getByText('Hypertension, Type 2 Diabetes')).toBeTruthy();
      });

      fireEvent.press(screen.getByText('John Doe'));

      expect(screen.getByText('Patient: John Doe')).toBeTruthy();
    });

    it('creates new treatment plan', async () => {
      CoreLibrary.treatmentPlans.createTreatmentPlan.mockResolvedValue({
        id: 'plan-new',
        success: true,
      });

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Create New Plan'));
      });

      // Fill plan details
      const titleInput = screen.getByPlaceholderText('Plan title');
      const descInput = screen.getByPlaceholderText('Plan description');
      const startDateInput = screen.getByPlaceholderText('Start date');
      const endDateInput = screen.getByPlaceholderText('End date');

      fireEvent.changeText(titleInput, 'New Treatment Plan');
      fireEvent.changeText(descInput, 'Comprehensive treatment approach');
      fireEvent.changeText(startDateInput, '2024-03-20');
      fireEvent.changeText(endDateInput, '2024-09-20');

      fireEvent.press(screen.getByText('Create Plan'));

      await waitFor(() => {
        expect(CoreLibrary.treatmentPlans.createTreatmentPlan).toHaveBeenCalledWith(
          expect.objectContaining({
            patientId: 'pat-1',
            title: 'New Treatment Plan',
            description: 'Comprehensive treatment approach',
            startDate: '2024-03-20',
            endDate: '2024-09-20',
          })
        );
      });
    });

    it('validates plan creation fields', async () => {
      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Select Patient'));
        fireEvent.press(screen.getByText('John Doe'));
        fireEvent.press(screen.getByText('Create New Plan'));
        fireEvent.press(screen.getByText('Create Plan'));
      });

      expect(screen.getByText('Plan title is required')).toBeTruthy();
      expect(screen.getByText('Start date is required')).toBeTruthy();
    });
  });

  describe('Goal Management', () => {
    it('adds new goal to treatment plan', async () => {
      CoreLibrary.treatmentPlans.addGoal.mockResolvedValue({ success: true });

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Add Goal'));
      });

      const titleInput = screen.getByPlaceholderText('Goal title');
      const descInput = screen.getByPlaceholderText('Goal description');
      const targetInput = screen.getByPlaceholderText('Target value');
      const dateInput = screen.getByPlaceholderText('Target date');

      fireEvent.changeText(titleInput, 'HbA1c Control');
      fireEvent.changeText(descInput, 'Achieve HbA1c < 7.0%');
      fireEvent.changeText(targetInput, '7.0');
      fireEvent.changeText(dateInput, '2024-06-15');

      fireEvent.press(screen.getByText('Select Category'));
      fireEvent.press(screen.getByText('Clinical'));

      fireEvent.press(screen.getByText('Add Goal'));

      await waitFor(() => {
        expect(CoreLibrary.treatmentPlans.addGoal).toHaveBeenCalledWith(
          'plan-1',
          expect.objectContaining({
            title: 'HbA1c Control',
            description: 'Achieve HbA1c < 7.0%',
            category: 'clinical',
            targetValue: '7.0',
            targetDate: '2024-06-15',
          })
        );
      });
    });

    it('updates goal progress', async () => {
      CoreLibrary.treatmentPlans.updateGoal.mockResolvedValue({ success: true });

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Blood Pressure Control'));
        fireEvent.press(screen.getByText('Update Progress'));
      });

      const valueInput = screen.getByPlaceholderText('Current value');
      fireEvent.changeText(valueInput, '132/78');

      fireEvent.press(screen.getByText('Update Goal'));

      await waitFor(() => {
        expect(CoreLibrary.treatmentPlans.updateGoal).toHaveBeenCalledWith(
          'goal-1',
          expect.objectContaining({
            currentValue: '132/78',
          })
        );
      });
    });

    it('displays goal progress chart', async () => {
      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Blood Pressure Control'));
        fireEvent.press(screen.getByText('View Progress Chart'));
      });

      expect(screen.getByText('Progress Chart')).toBeTruthy();
      expect(screen.getByText('Target: 130/80')).toBeTruthy();
      expect(screen.getByText('Current: 135/82')).toBeTruthy();
      expect(screen.getByText('Progress: 65%')).toBeTruthy();
    });

    it('marks goal as completed', async () => {
      CoreLibrary.treatmentPlans.updateGoal.mockResolvedValue({ success: true });

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Blood Pressure Control'));
        fireEvent.press(screen.getByText('Mark as Completed'));
      });

      await waitFor(() => {
        expect(CoreLibrary.treatmentPlans.updateGoal).toHaveBeenCalledWith(
          'goal-1',
          expect.objectContaining({
            status: 'completed',
          })
        );
      });
    });
  });

  describe('Intervention Management', () => {
    it('adds medication intervention', async () => {
      CoreLibrary.treatmentPlans.addIntervention.mockResolvedValue({ success: true });

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Add Intervention'));
        fireEvent.press(screen.getByText('Medication'));
      });

      const titleInput = screen.getByPlaceholderText('Intervention title');
      const descInput = screen.getByPlaceholderText('Description');
      const freqInput = screen.getByPlaceholderText('Frequency');
      const instructionsInput = screen.getByPlaceholderText('Instructions');

      fireEvent.changeText(titleInput, 'Amlodipine Addition');
      fireEvent.changeText(descInput, 'Add Amlodipine 5mg daily');
      fireEvent.changeText(freqInput, 'daily');
      fireEvent.changeText(instructionsInput, 'Take in morning, monitor for edema');

      fireEvent.press(screen.getByText('Select Responsible Party'));
      fireEvent.press(screen.getByText('Patient'));

      fireEvent.press(screen.getByText('Add Intervention'));

      await waitFor(() => {
        expect(CoreLibrary.treatmentPlans.addIntervention).toHaveBeenCalledWith(
          'plan-1',
          expect.objectContaining({
            title: 'Amlodipine Addition',
            type: 'medication',
            frequency: 'daily',
            responsibleParty: 'patient',
          })
        );
      });
    });

    it('adds education intervention', async () => {
      CoreLibrary.treatmentPlans.addIntervention.mockResolvedValue({ success: true });

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Add Intervention'));
        fireEvent.press(screen.getByText('Education'));
      });

      const titleInput = screen.getByPlaceholderText('Intervention title');
      fireEvent.changeText(titleInput, 'Diabetes Education');

      fireEvent.press(screen.getByText('Select Responsible Party'));
      fireEvent.press(screen.getByText('Provider'));

      fireEvent.press(screen.getByText('Add Intervention'));

      await waitFor(() => {
        expect(CoreLibrary.treatmentPlans.addIntervention).toHaveBeenCalledWith(
          'plan-1',
          expect.objectContaining({
            title: 'Diabetes Education',
            type: 'education',
            responsibleParty: 'provider',
          })
        );
      });
    });

    it('updates intervention status', async () => {
      CoreLibrary.treatmentPlans.updateIntervention.mockResolvedValue({ success: true });

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Medication Management'));
        fireEvent.press(screen.getByText('Mark Completed'));
      });

      await waitFor(() => {
        expect(CoreLibrary.treatmentPlans.updateIntervention).toHaveBeenCalledWith(
          'int-1',
          expect.objectContaining({
            status: 'completed',
          })
        );
      });
    });

    it('schedules intervention follow-ups', async () => {
      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Dietary Counseling'));
        fireEvent.press(screen.getByText('Schedule Follow-up'));
      });

      expect(screen.getByText('Schedule Follow-up')).toBeTruthy();
      expect(screen.getByText('Next session: March 29, 2024')).toBeTruthy();
    });
  });

  describe('Assessment Scheduling', () => {
    it('adds assessment to treatment plan', async () => {
      CoreLibrary.treatmentPlans.addAssessment.mockResolvedValue({ success: true });

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Add Assessment'));
      });

      const nameInput = screen.getByPlaceholderText('Assessment name');
      fireEvent.changeText(nameInput, 'Lab Work Monitoring');

      fireEvent.press(screen.getByText('Select Frequency'));
      fireEvent.press(screen.getByText('Monthly'));

      fireEvent.press(screen.getByText('Select Responsible Party'));
      fireEvent.press(screen.getByText('Patient'));

      fireEvent.press(screen.getByText('Add Assessment'));

      await waitFor(() => {
        expect(CoreLibrary.treatmentPlans.addAssessment).toHaveBeenCalledWith(
          'plan-1',
          expect.objectContaining({
            name: 'Lab Work Monitoring',
            frequency: 'monthly',
            responsibleParty: 'patient',
          })
        );
      });
    });

    it('displays assessment schedule', async () => {
      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('View Assessments'));
      });

      expect(screen.getByText('Blood Pressure Monitoring')).toBeTruthy();
      expect(screen.getByText('Weekly - Next: March 22, 2024')).toBeTruthy();
      expect(screen.getByText('Weight Check')).toBeTruthy();
      expect(screen.getByText('Biweekly - Next: March 29, 2024')).toBeTruthy();
    });

    it('sends assessment reminders', async () => {
      CoreLibrary.notifications = {
        scheduleNotification: jest.fn(),
      };

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Blood Pressure Monitoring'));
        fireEvent.press(screen.getByText('Send Reminder'));
      });

      expect(CoreLibrary.notifications.scheduleNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Assessment Due',
          body: 'Blood Pressure Monitoring is due',
          date: expect.any(Date),
        })
      );
    });
  });

  describe('Follow-up Scheduling', () => {
    it('schedules office visit follow-up', async () => {
      CoreLibrary.treatmentPlans.scheduleFollowUp.mockResolvedValue({ success: true });
      const { createEventAsync } = require('expo-calendar');

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Schedule Follow-up'));
        fireEvent.press(screen.getByText('Office Visit'));
      });

      const dateInput = screen.getByPlaceholderText('Appointment date');
      const purposeInput = screen.getByPlaceholderText('Purpose');

      fireEvent.changeText(dateInput, '2024-04-01');
      fireEvent.changeText(purposeInput, 'Monthly check-up');

      fireEvent.press(screen.getByText('Schedule Appointment'));

      await waitFor(() => {
        expect(CoreLibrary.treatmentPlans.scheduleFollowUp).toHaveBeenCalledWith(
          'plan-1',
          expect.objectContaining({
            type: 'office-visit',
            date: '2024-04-01',
            purpose: 'Monthly check-up',
          })
        );
        expect(createEventAsync).toHaveBeenCalled();
      });
    });

    it('schedules phone follow-up', async () => {
      CoreLibrary.treatmentPlans.scheduleFollowUp.mockResolvedValue({ success: true });

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Schedule Follow-up'));
        fireEvent.press(screen.getByText('Phone Call'));
      });

      const dateInput = screen.getByPlaceholderText('Call date');
      fireEvent.changeText(dateInput, '2024-03-25');

      fireEvent.press(screen.getByText('Schedule Call'));

      await waitFor(() => {
        expect(CoreLibrary.treatmentPlans.scheduleFollowUp).toHaveBeenCalledWith(
          'plan-1',
          expect.objectContaining({
            type: 'phone-call',
            date: '2024-03-25',
          })
        );
      });
    });

    it('displays follow-up calendar', async () => {
      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('View Follow-ups'));
      });

      expect(screen.getByText('Follow-up Schedule')).toBeTruthy();
      expect(screen.getByText('April 15, 2024 - Office Visit')).toBeTruthy();
      expect(screen.getByText('BP check and medication review')).toBeTruthy();
      expect(screen.getByText('March 22, 2024 - Phone Call')).toBeTruthy();
      expect(screen.getByText('Weekly check-in')).toBeTruthy();
    });
  });

  describe('Progress Reporting', () => {
    it('generates progress report', async () => {
      const mockReport = {
        overallProgress: 65,
        goalsAchieved: 0,
        goalsInProgress: 2,
        interventionsCompleted: 1,
        interventionsActive: 2,
        nextMilestones: ['BP target by April 15', 'Weight goal by June 15'],
        recommendations: ['Continue current regimen', 'Increase exercise frequency'],
      };

      CoreLibrary.treatmentPlans.generateProgressReport.mockResolvedValue(mockReport);

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Generate Progress Report'));
      });

      await waitFor(() => {
        expect(screen.getByText('Progress Report')).toBeTruthy();
        expect(screen.getByText('Overall Progress: 65%')).toBeTruthy();
        expect(screen.getByText('Goals in Progress: 2')).toBeTruthy();
        expect(screen.getByText('Continue current regimen')).toBeTruthy();
      });
    });

    it('exports progress report', async () => {
      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Generate Progress Report'));
        fireEvent.press(screen.getByText('Export Report'));
      });

      expect(screen.getByText('Report exported successfully')).toBeTruthy();
    });

    it('shares progress with patient', async () => {
      CoreLibrary.notifications = {
        sendPatientNotification: jest.fn(),
      };

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Generate Progress Report'));
        fireEvent.press(screen.getByText('Share with Patient'));
      });

      expect(CoreLibrary.notifications.sendPatientNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          patientId: 'pat-1',
          title: 'Treatment Plan Progress Update',
          type: 'progress-report',
        })
      );
    });
  });

  describe('Plan Status Management', () => {
    it('updates plan status', async () => {
      CoreLibrary.treatmentPlans.updateTreatmentPlan.mockResolvedValue({ success: true });

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Update Status'));
        fireEvent.press(screen.getByText('Completed'));
      });

      await waitFor(() => {
        expect(CoreLibrary.treatmentPlans.updateTreatmentPlan).toHaveBeenCalledWith(
          'plan-1',
          expect.objectContaining({
            status: 'completed',
          })
        );
      });
    });

    it('extends plan duration', async () => {
      CoreLibrary.treatmentPlans.updateTreatmentPlan.mockResolvedValue({ success: true });

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Extend Plan'));
      });

      const endDateInput = screen.getByDisplayValue('2024-07-15');
      fireEvent.changeText(endDateInput, '2024-10-15');

      fireEvent.press(screen.getByText('Update Plan'));

      await waitFor(() => {
        expect(CoreLibrary.treatmentPlans.updateTreatmentPlan).toHaveBeenCalledWith(
          'plan-1',
          expect.objectContaining({
            endDate: '2024-10-15',
          })
        );
      });
    });

    it('archives completed plan', async () => {
      CoreLibrary.treatmentPlans.updateTreatmentPlan.mockResolvedValue({ success: true });

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Archive Plan'));
        fireEvent.press(screen.getByText('Confirm Archive'));
      });

      await waitFor(() => {
        expect(CoreLibrary.treatmentPlans.updateTreatmentPlan).toHaveBeenCalledWith(
          'plan-1',
          expect.objectContaining({
            status: 'archived',
          })
        );
      });
    });
  });

  describe('Error Handling', () => {
    it('handles plan loading failures', async () => {
      CoreLibrary.treatmentPlans.getTreatmentPlans.mockRejectedValue(
        new Error('Failed to load treatment plans')
      );

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load treatment plans')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });

    it('handles goal creation failures', async () => {
      CoreLibrary.treatmentPlans.addGoal.mockRejectedValue(
        new Error('Failed to add goal')
      );

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Add Goal'));
      });

      const titleInput = screen.getByPlaceholderText('Goal title');
      fireEvent.changeText(titleInput, 'New Goal');

      fireEvent.press(screen.getByText('Add Goal'));

      await waitFor(() => {
        expect(screen.getByText('Failed to add goal')).toBeTruthy();
      });
    });

    it('validates intervention data', async () => {
      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Add Intervention'));
        fireEvent.press(screen.getByText('Medication'));
        fireEvent.press(screen.getByText('Add Intervention'));
      });

      expect(screen.getByText('Intervention title is required')).toBeTruthy();
      expect(screen.getByText('Frequency is required')).toBeTruthy();
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs treatment plan activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Add Goal'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'treatment_plan_modified',
        userId: 'prov-1',
        patientId: 'pat-1',
        planId: 'plan-1',
        timestamp: expect.any(Date),
      });
    });

    it('encrypts sensitive plan data', async () => {
      CoreLibrary.encryption = {
        encrypt: jest.fn().mockReturnValue('encrypted-data'),
      };

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Add Goal'));
      });

      const descInput = screen.getByPlaceholderText('Goal description');
      fireEvent.changeText(descInput, 'Sensitive health information');

      fireEvent.press(screen.getByText('Add Goal'));

      expect(CoreLibrary.encryption.encrypt).toHaveBeenCalled();
    });

    it('requires patient consent for plan sharing', async () => {
      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Generate Progress Report'));
        fireEvent.press(screen.getByText('Share with Patient'));
      });

      expect(screen.getByText('Patient Consent Required')).toBeTruthy();
      expect(screen.getByText('Sharing treatment plan progress requires patient consent.')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible plan navigation', async () => {
      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        const planItem = screen.getByText('Hypertension Management Plan');
        expect(planItem.props.accessible).toBe(true);
        expect(planItem.props.accessibilityLabel).toBe(
          'Hypertension Management Plan, Active, Progress 65%, 2 goals, 3 interventions'
        );
      });
    });

    it('supports keyboard navigation for goal editing', async () => {
      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Blood Pressure Control'));
        fireEvent.press(screen.getByText('Update Progress'));
      });

      const valueInput = screen.getByPlaceholderText('Current value');
      valueInput.focus();

      expect(valueInput).toHaveFocus();
    });

    it('announces progress updates', async () => {
      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Blood Pressure Control'));
        fireEvent.press(screen.getByText('Update Progress'));
      });

      const valueInput = screen.getByPlaceholderText('Current value');
      fireEvent.changeText(valueInput, '132/78');

      expect(screen.getByText('Progress updated to 75%')).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('lazy loads plan details', async () => {
      const largePlan = {
        ...mockTreatmentPlan,
        goals: Array(20).fill().map((_, i) => ({
          ...mockTreatmentPlan.goals[0],
          id: `goal-${i}`,
          title: `Goal ${i}`,
        })),
      };

      CoreLibrary.treatmentPlans.getTreatmentPlan.mockResolvedValue(largePlan);

      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
      });

      // Should only load basic info initially
      expect(screen.getByText('Hypertension Management Plan')).toBeTruthy();

      // Load details on demand
      fireEvent.press(screen.getByText('View Details'));

      expect(CoreLibrary.treatmentPlans.getTreatmentPlan).toHaveBeenCalledWith('plan-1', { includeDetails: true });
    });

    it('caches plan data', async () => {
      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        expect(CoreLibrary.treatmentPlans.getTreatmentPlan).toHaveBeenCalledTimes(1);
      });

      // Switch views and come back
      fireEvent.press(screen.getByText('View Existing Plans'));
      fireEvent.press(screen.getByText('Hypertension Management Plan'));

      // Should use cached data
      expect(CoreLibrary.treatmentPlans.getTreatmentPlan).toHaveBeenCalledTimes(1);
    });

    it('debounces progress updates', async () => {
      render(<TreatmentPlanBuilder />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Hypertension Management Plan'));
        fireEvent.press(screen.getByText('Blood Pressure Control'));
        fireEvent.press(screen.getByText('Update Progress'));
      });

      const valueInput = screen.getByPlaceholderText('Current value');

      // Rapid updates
      fireEvent.changeText(valueInput, '140/85');
      fireEvent.changeText(valueInput, '138/82');
      fireEvent.changeText(valueInput, '135/80');

      // Should only save once after debounce
      await waitFor(() => {
        expect(CoreLibrary.treatmentPlans.updateGoal).toHaveBeenCalledTimes(1);
      });
    });
  });
});