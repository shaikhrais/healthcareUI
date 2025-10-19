/**
 * VitalsRecording.test.js
 * Comprehensive test suite for vital signs recording and validation
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import VitalsRecording from '../charting/VitalsRecording';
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

describe('VitalsRecording', () => {
  const mockPatient = {
    id: 'pat-1',
    name: 'John Doe',
    dob: '1985-03-15',
    age: 38,
    gender: 'male',
  };

  const mockAppointment = {
    id: 'appt-1',
    patientId: 'pat-1',
    providerId: 'prov-1',
    date: '2024-01-15',
  };

  const mockExistingVitals = {
    id: 'vitals-1',
    patientId: 'pat-1',
    appointmentId: 'appt-1',
    recordedAt: '2024-01-15T10:15:00Z',
    recordedBy: 'prov-1',
    bloodPressure: {
      systolic: 128,
      diastolic: 82,
      position: 'sitting',
      arm: 'left',
      cuffSize: 'standard',
    },
    heartRate: 72,
    respiratoryRate: 16,
    temperature: 98.6,
    temperatureMethod: 'oral',
    oxygenSaturation: 98,
    oxygenMethod: 'room air',
    weight: 180.5,
    weightUnit: 'lbs',
    height: 70,
    heightUnit: 'inches',
    bmi: 25.9,
    painScale: 0,
    glucose: null,
    chiefComplaint: 'Annual physical',
    notes: 'Patient appears well',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.vitals = {
      getPatientVitals: jest.fn().mockResolvedValue([mockExistingVitals]),
      saveVitals: jest.fn(),
      updateVitals: jest.fn(),
      validateVitals: jest.fn(),
      getNormalRanges: jest.fn(),
      calculateBMI: jest.fn(),
      getVitalsHistory: jest.fn(),
    };
    CoreLibrary.patients = {
      getPatient: jest.fn().mockResolvedValue(mockPatient),
    };
  });

  describe('Initial Render and Data Loading', () => {
    it('renders vitals recording interface', () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      expect(screen.getByText('Vital Signs')).toBeTruthy();
      expect(screen.getByText('Blood Pressure')).toBeTruthy();
      expect(screen.getByText('Heart Rate')).toBeTruthy();
      expect(screen.getByText('Temperature')).toBeTruthy();
      expect(screen.getByText('Save Vitals')).toBeTruthy();
    });

    it('loads patient information', () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      expect(CoreLibrary.patients.getPatient).toHaveBeenCalledWith('pat-1');
    });

    it('loads existing vitals for appointment', () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      expect(CoreLibrary.vitals.getPatientVitals).toHaveBeenCalledWith('pat-1', 'appt-1');
    });

    it('displays patient demographics', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeTruthy();
        expect(screen.getByText('38 years old')).toBeTruthy();
        expect(screen.getByText('Male')).toBeTruthy();
      });
    });

    it('shows loading state while fetching data', () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      expect(screen.getByText('Loading vitals...')).toBeTruthy();
    });

    it('displays existing vitals data', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        expect(screen.getByDisplayValue('128')).toBeTruthy(); // Systolic
        expect(screen.getByDisplayValue('82')).toBeTruthy();  // Diastolic
        expect(screen.getByDisplayValue('72')).toBeTruthy();  // Heart rate
        expect(screen.getByDisplayValue('98.6')).toBeTruthy(); // Temperature
      });
    });
  });

  describe('Blood Pressure Recording', () => {
    it('allows entering blood pressure values', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const systolicInput = screen.getByPlaceholderText('Systolic');
        const diastolicInput = screen.getByPlaceholderText('Diastolic');

        fireEvent.changeText(systolicInput, '135');
        fireEvent.changeText(diastolicInput, '85');

        expect(systolicInput.props.value).toBe('135');
        expect(diastolicInput.props.value).toBe('85');
      });
    });

    it('validates blood pressure ranges', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const systolicInput = screen.getByPlaceholderText('Systolic');
        const diastolicInput = screen.getByPlaceholderText('Diastolic');

        // Invalid systolic (too high)
        fireEvent.changeText(systolicInput, '250');
        fireEvent.changeText(diastolicInput, '80');

        expect(screen.getByText('Systolic pressure seems unusually high')).toBeTruthy();
      });
    });

    it('allows selecting measurement position', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Position'));
        fireEvent.press(screen.getByText('Standing'));
      });

      expect(screen.getByText('Standing')).toBeTruthy();
    });

    it('allows selecting arm and cuff size', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Arm: Left'));
        fireEvent.press(screen.getByText('Right'));

        fireEvent.press(screen.getByText('Cuff: Standard'));
        fireEvent.press(screen.getByText('Large'));
      });

      expect(screen.getByText('Right')).toBeTruthy();
      expect(screen.getByText('Large')).toBeTruthy();
    });

    it('calculates mean arterial pressure', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const systolicInput = screen.getByPlaceholderText('Systolic');
        const diastolicInput = screen.getByPlaceholderText('Diastolic');

        fireEvent.changeText(systolicInput, '120');
        fireEvent.changeText(diastolicInput, '80');
      });

      expect(screen.getByText('MAP: 93 mmHg')).toBeTruthy();
    });
  });

  describe('Heart Rate Recording', () => {
    it('allows entering heart rate', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const hrInput = screen.getByPlaceholderText('Heart Rate (bpm)');
        fireEvent.changeText(hrInput, '75');

        expect(hrInput.props.value).toBe('75');
      });
    });

    it('validates heart rate ranges', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const hrInput = screen.getByPlaceholderText('Heart Rate (bpm)');
        fireEvent.changeText(hrInput, '45'); // Bradycardia

        expect(screen.getByText('Heart rate is below normal range')).toBeTruthy();
      });
    });

    it('provides normal range indicators', async () => {
      CoreLibrary.vitals.getNormalRanges.mockResolvedValue({
        heartRate: { min: 60, max: 100, unit: 'bpm' },
      });

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        expect(screen.getByText('Normal: 60-100 bpm')).toBeTruthy();
      });
    });

    it('shows heart rate trend from previous visits', async () => {
      const vitalsHistory = [
        { ...mockExistingVitals, heartRate: 68, recordedAt: '2023-12-15T10:00:00Z' },
        { ...mockExistingVitals, heartRate: 72, recordedAt: '2024-01-15T10:15:00Z' },
      ];

      CoreLibrary.vitals.getVitalsHistory.mockResolvedValue(vitalsHistory);

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('View Trends'));
      });

      expect(screen.getByText('Previous: 68 bpm (Dec 15, 2023)')).toBeTruthy();
      expect(screen.getByText('Current: 72 bpm')).toBeTruthy();
    });
  });

  describe('Temperature Recording', () => {
    it('allows entering temperature with method selection', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const tempInput = screen.getByPlaceholderText('Temperature');
        fireEvent.changeText(tempInput, '98.8');

        fireEvent.press(screen.getByText('Method: Oral'));
        fireEvent.press(screen.getByText('Axillary'));

        expect(tempInput.props.value).toBe('98.8');
        expect(screen.getByText('Axillary')).toBeTruthy();
      });
    });

    it('converts temperature between units', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const tempInput = screen.getByPlaceholderText('Temperature');
        fireEvent.changeText(tempInput, '37'); // Celsius

        fireEvent.press(screen.getByText('°C'));
        fireEvent.press(screen.getByText('°F'));

        expect(screen.getByText('98.6°F')).toBeTruthy();
      });
    });

    it('validates temperature ranges by method', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const tempInput = screen.getByPlaceholderText('Temperature');
        fireEvent.changeText(tempInput, '95'); // Too low for oral

        expect(screen.getByText('Temperature seems unusually low for oral method')).toBeTruthy();
      });
    });
  });

  describe('Respiratory Rate and Oxygen Saturation', () => {
    it('allows entering respiratory rate', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const rrInput = screen.getByPlaceholderText('Respiratory Rate (breaths/min)');
        fireEvent.changeText(rrInput, '18');

        expect(rrInput.props.value).toBe('18');
      });
    });

    it('allows entering oxygen saturation', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const o2Input = screen.getByPlaceholderText('O2 Saturation (%)');
        fireEvent.changeText(o2Input, '96');

        fireEvent.press(screen.getByText('On Room Air'));
        fireEvent.press(screen.getByText('On Oxygen'));

        expect(o2Input.props.value).toBe('96');
        expect(screen.getByText('On Oxygen')).toBeTruthy();
      });
    });

    it('validates oxygen saturation ranges', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const o2Input = screen.getByPlaceholderText('O2 Saturation (%)');
        fireEvent.changeText(o2Input, '85'); // Hypoxemic

        expect(screen.getByText('Oxygen saturation is below normal range')).toBeTruthy();
      });
    });
  });

  describe('Weight, Height, and BMI Calculation', () => {
    it('allows entering weight and height', async () => {
      CoreLibrary.vitals.calculateBMI.mockReturnValue(24.2);

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const weightInput = screen.getByPlaceholderText('Weight');
        const heightInput = screen.getByPlaceholderText('Height');

        fireEvent.changeText(weightInput, '170');
        fireEvent.changeText(heightInput, '68');

        expect(weightInput.props.value).toBe('170');
        expect(heightInput.props.value).toBe('68');
      });

      expect(screen.getByText('BMI: 24.2')).toBeTruthy();
    });

    it('converts weight units', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const weightInput = screen.getByPlaceholderText('Weight');
        fireEvent.changeText(weightInput, '77'); // kg

        fireEvent.press(screen.getByText('kg'));
        fireEvent.press(screen.getByText('lbs'));

        expect(screen.getByText('170 lbs')).toBeTruthy();
      });
    });

    it('converts height units', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const heightInput = screen.getByPlaceholderText('Height');
        fireEvent.changeText(heightInput, '1.73'); // meters

        fireEvent.press(screen.getByText('m'));
        fireEvent.press(screen.getByText('ft'));

        expect(screen.getByText('5\'8"')).toBeTruthy();
      });
    });

    it('categorizes BMI ranges', async () => {
      CoreLibrary.vitals.calculateBMI.mockReturnValue(27.5); // Overweight

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const weightInput = screen.getByPlaceholderText('Weight');
        const heightInput = screen.getByPlaceholderText('Height');

        fireEvent.changeText(weightInput, '180');
        fireEvent.changeText(heightInput, '68');
      });

      expect(screen.getByText('BMI: 27.5 (Overweight)')).toBeTruthy();
    });
  });

  describe('Pain Scale and Glucose', () => {
    it('allows selecting pain scale', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Pain Scale: 0'));
        fireEvent.press(screen.getByText('5'));
      });

      expect(screen.getByText('5')).toBeTruthy();
    });

    it('allows entering glucose levels', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const glucoseInput = screen.getByPlaceholderText('Glucose (mg/dL)');
        fireEvent.changeText(glucoseInput, '95');

        expect(glucoseInput.props.value).toBe('95');
      });
    });

    it('validates glucose ranges', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const glucoseInput = screen.getByPlaceholderText('Glucose (mg/dL)');
        fireEvent.changeText(glucoseInput, '350'); // Very high

        expect(screen.getByText('Glucose level is critically high')).toBeTruthy();
      });
    });
  });

  describe('Validation and Normal Ranges', () => {
    it('displays normal ranges for all vitals', async () => {
      CoreLibrary.vitals.getNormalRanges.mockResolvedValue({
        bloodPressure: { systolic: { min: 90, max: 140 }, diastolic: { min: 60, max: 90 } },
        heartRate: { min: 60, max: 100 },
        respiratoryRate: { min: 12, max: 20 },
        temperature: { min: 97.0, max: 99.0 },
        oxygenSaturation: { min: 95, max: 100 },
        bmi: { min: 18.5, max: 24.9 },
      });

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Show Normal Ranges'));
      });

      expect(screen.getByText('BP: 90-140/60-90 mmHg')).toBeTruthy();
      expect(screen.getByText('HR: 60-100 bpm')).toBeTruthy();
      expect(screen.getByText('RR: 12-20 breaths/min')).toBeTruthy();
    });

    it('highlights abnormal values', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const hrInput = screen.getByPlaceholderText('Heart Rate (bpm)');
        fireEvent.changeText(hrInput, '120'); // Tachycardia

        expect(screen.getByTestId('heart-rate-warning')).toBeTruthy();
      });
    });

    it('provides age and gender specific ranges', async () => {
      CoreLibrary.vitals.getNormalRanges.mockResolvedValue({
        heartRate: { min: 50, max: 85 }, // Pediatric range for 38-year-old
      });

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        expect(screen.getByText('Normal range adjusted for age/gender')).toBeTruthy();
      });
    });

    it('validates all vitals before saving', async () => {
      CoreLibrary.vitals.validateVitals.mockResolvedValue({
        valid: false,
        errors: ['Blood pressure diastolic cannot be higher than systolic'],
      });

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Save Vitals'));
      });

      expect(screen.getByText('Blood pressure diastolic cannot be higher than systolic')).toBeTruthy();
    });
  });

  describe('Saving and Updating Vitals', () => {
    it('saves new vitals data', async () => {
      CoreLibrary.vitals.saveVitals.mockResolvedValue({
        id: 'vitals-new',
        success: true,
      });

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        // Enter some vitals
        const systolicInput = screen.getByPlaceholderText('Systolic');
        const diastolicInput = screen.getByPlaceholderText('Diastolic');
        const hrInput = screen.getByPlaceholderText('Heart Rate (bpm)');

        fireEvent.changeText(systolicInput, '125');
        fireEvent.changeText(diastolicInput, '78');
        fireEvent.changeText(hrInput, '70');

        fireEvent.press(screen.getByText('Save Vitals'));
      });

      await waitFor(() => {
        expect(CoreLibrary.vitals.saveVitals).toHaveBeenCalledWith(
          expect.objectContaining({
            patientId: 'pat-1',
            appointmentId: 'appt-1',
            bloodPressure: expect.objectContaining({
              systolic: 125,
              diastolic: 78,
            }),
            heartRate: 70,
          })
        );
      });
    });

    it('updates existing vitals', async () => {
      CoreLibrary.vitals.updateVitals.mockResolvedValue({ success: true });

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        // Modify existing vitals
        const hrInput = screen.getByDisplayValue('72');
        fireEvent.changeText(hrInput, '75');

        fireEvent.press(screen.getByText('Update Vitals'));
      });

      await waitFor(() => {
        expect(CoreLibrary.vitals.updateVitals).toHaveBeenCalledWith(
          'vitals-1',
          expect.objectContaining({ heartRate: 75 })
        );
      });
    });

    it('includes chief complaint and notes', async () => {
      CoreLibrary.vitals.saveVitals.mockResolvedValue({
        id: 'vitals-new',
        success: true,
      });

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const complaintInput = screen.getByPlaceholderText('Chief complaint');
        const notesInput = screen.getByPlaceholderText('Additional notes');

        fireEvent.changeText(complaintInput, 'Headache');
        fireEvent.changeText(notesInput, 'Patient reports mild headache, no other symptoms');

        fireEvent.press(screen.getByText('Save Vitals'));
      });

      await waitFor(() => {
        expect(CoreLibrary.vitals.saveVitals).toHaveBeenCalledWith(
          expect.objectContaining({
            chiefComplaint: 'Headache',
            notes: 'Patient reports mild headache, no other symptoms',
          })
        );
      });
    });
  });

  describe('Vitals History and Trends', () => {
    it('displays vitals history', async () => {
      const vitalsHistory = [
        {
          ...mockExistingVitals,
          recordedAt: '2024-01-01T10:00:00Z',
          bloodPressure: { systolic: 135, diastolic: 85 },
          heartRate: 75,
        },
        {
          ...mockExistingVitals,
          recordedAt: '2023-12-01T10:00:00Z',
          bloodPressure: { systolic: 140, diastolic: 90 },
          heartRate: 78,
        },
      ];

      CoreLibrary.vitals.getVitalsHistory.mockResolvedValue(vitalsHistory);

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('View History'));
      });

      expect(screen.getByText('Jan 1, 2024: 135/85, HR 75')).toBeTruthy();
      expect(screen.getByText('Dec 1, 2023: 140/90, HR 78')).toBeTruthy();
    });

    it('shows trend indicators', async () => {
      const vitalsHistory = [
        { ...mockExistingVitals, bloodPressure: { systolic: 140, diastolic: 90 }, recordedAt: '2023-12-01T10:00:00Z' },
        { ...mockExistingVitals, bloodPressure: { systolic: 128, diastolic: 82 }, recordedAt: '2024-01-15T10:15:00Z' },
      ];

      CoreLibrary.vitals.getVitalsHistory.mockResolvedValue(vitalsHistory);

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('View Trends'));
      });

      expect(screen.getByText('Blood Pressure: Improving ↓')).toBeTruthy();
    });

    it('allows comparing with previous visit', async () => {
      const previousVitals = {
        ...mockExistingVitals,
        recordedAt: '2023-12-15T10:00:00Z',
        bloodPressure: { systolic: 142, diastolic: 88 },
        weight: 185.0,
      };

      CoreLibrary.vitals.getVitalsHistory.mockResolvedValue([previousVitals]);

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Compare with Last Visit'));
      });

      expect(screen.getByText('BP: 128/82 (prev: 142/88) ↓')).toBeTruthy();
      expect(screen.getByText('Weight: 180.5 lbs (prev: 185.0 lbs) ↓')).toBeTruthy();
    });
  });

  describe('Device Integration', () => {
    it('allows importing from connected devices', async () => {
      // Mock device data
      const deviceData = {
        bloodPressure: { systolic: 130, diastolic: 80 },
        heartRate: 68,
        oxygenSaturation: 97,
        timestamp: '2024-01-15T10:20:00Z',
      };

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Import from Device'));
        // Simulate device data received
        fireEvent(screen.getByTestId('device-connector'), 'onDataReceived', deviceData);
      });

      expect(screen.getByDisplayValue('130')).toBeTruthy(); // Systolic
      expect(screen.getByDisplayValue('68')).toBeTruthy();  // Heart rate
      expect(screen.getByDisplayValue('97')).toBeTruthy();  // O2 sat
    });

    it('validates imported device data', async () => {
      const invalidDeviceData = {
        bloodPressure: { systolic: 50, diastolic: 40 }, // Invalid
        heartRate: 200, // Invalid
      };

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Import from Device'));
        fireEvent(screen.getByTestId('device-connector'), 'onDataReceived', invalidDeviceData);
      });

      expect(screen.getByText('Imported data contains invalid values')).toBeTruthy();
      expect(screen.getByText('Review and correct before saving')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles vitals loading failures', async () => {
      CoreLibrary.vitals.getPatientVitals.mockRejectedValue(
        new Error('Failed to load vitals')
      );

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load vitals')).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
      });
    });

    it('handles save failures', async () => {
      CoreLibrary.vitals.saveVitals.mockRejectedValue(
        new Error('Failed to save vitals')
      );

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Save Vitals'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to save vitals')).toBeTruthy();
      });
    });

    it('handles validation failures', async () => {
      CoreLibrary.vitals.validateVitals.mockRejectedValue(
        new Error('Validation service unavailable')
      );

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Validate Vitals'));
      });

      expect(screen.getByText('Unable to validate vitals at this time')).toBeTruthy();
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs vitals access activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Save Vitals'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'vitals_recorded',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        patientId: 'pat-1',
        appointmentId: 'appt-1',
      });
    });

    it('requires authentication for sensitive operations', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('View History'));
      });

      expect(CoreLibrary.auth.requireReauth).toHaveBeenCalled();
    });

    it('encrypts vitals data', async () => {
      CoreLibrary.encryption = {
        encrypt: jest.fn().mockReturnValue('encrypted-vitals'),
      };

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Save Vitals'));
      });

      expect(CoreLibrary.encryption.encrypt).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible input fields', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const systolicInput = screen.getByPlaceholderText('Systolic');
        expect(systolicInput.props.accessible).toBe(true);
        expect(systolicInput.props.accessibilityLabel).toBe('Systolic blood pressure in mmHg');
      });
    });

    it('announces validation warnings', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const hrInput = screen.getByPlaceholderText('Heart Rate (bpm)');
        fireEvent.changeText(hrInput, '45'); // Abnormal value
      });

      expect(screen.getByText('Warning: Heart rate is below normal range')).toBeTruthy();
    });

    it('supports keyboard navigation', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const firstInput = screen.getByPlaceholderText('Systolic');
        firstInput.focus();

        expect(firstInput).toHaveFocus();
      });
    });

    it('provides haptic feedback for abnormal values', async () => {
      const { notificationAsync } = require('expo-haptics');

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const hrInput = screen.getByPlaceholderText('Heart Rate (bpm)');
        fireEvent.changeText(hrInput, '150'); // Tachycardia
      });

      expect(notificationAsync).toHaveBeenCalled();
    });
  });

  describe('Performance', () => {
    it('debounces validation checks', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        const hrInput = screen.getByPlaceholderText('Heart Rate (bpm)');

        // Rapid typing
        fireEvent.changeText(hrInput, '7');
        fireEvent.changeText(hrInput, '75');
        fireEvent.changeText(hrInput, '750'); // Invalid
      });

      // Should only validate once after debounce
      await waitFor(() => {
        expect(CoreLibrary.vitals.validateVitals).toHaveBeenCalledTimes(1);
      });
    });

    it('caches normal ranges', async () => {
      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        expect(CoreLibrary.vitals.getNormalRanges).toHaveBeenCalledTimes(1);
      });

      // Switch to different patient context
      fireEvent.press(screen.getByText('Load Different Patient'));

      // Should use cached ranges
      expect(CoreLibrary.vitals.getNormalRanges).toHaveBeenCalledTimes(1);
    });

    it('lazy loads vitals history', async () => {
      const largeHistory = Array(50).fill().map((_, i) => ({
        ...mockExistingVitals,
        id: `vitals-${i}`,
        recordedAt: `2024-01-${String(i + 1).padStart(2, '0')}T10:00:00Z`,
      }));

      CoreLibrary.vitals.getVitalsHistory.mockResolvedValue(largeHistory);

      render(<VitalsRecording appointment={mockAppointment} />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('View History'));
      });

      // Initially shows recent 10
      expect(screen.getAllByText(/Jan \d+, 2024/).length).toBe(10);

      // Load more on scroll
      fireEvent.scroll(screen.getByTestId('history-list'), {
        nativeEvent: { contentOffset: { y: 500 } },
      });

      await waitFor(() => {
        expect(screen.getAllByText(/Jan \d+, 2024/).length).toBe(20);
      });
    });
  });
});