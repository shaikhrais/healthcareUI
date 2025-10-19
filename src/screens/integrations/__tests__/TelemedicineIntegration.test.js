/**
 * TelemedicineIntegration.test.js
 * Comprehensive test suite for Telemedicine integration functionality
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import TelemedicineIntegration from '../integrations/TelemedicineIntegration';
import CoreLibrary from '../../../core/registry';

// Mock dependencies
jest.mock('../../../core/registry');
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
}));
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));
jest.mock('expo-network', () => ({
  NetworkStateType: {
    CELLULAR: 'cellular',
    WIFI: 'wifi',
    NONE: 'none',
  },
  getNetworkStateAsync: jest.fn(),
}));
jest.mock('expo-av', () => ({
  Video: {
    View: 'VideoView',
  },
  Audio: {
    Recording: jest.fn(),
  },
}));

// Mock Alert
const mockAlert = jest.spyOn(Alert, 'alert');

describe('TelemedicineIntegration', () => {
  const mockTelemedicineProviders = [
    {
      id: 'tele-1',
      name: 'Teladoc',
      type: 'teladoc',
      version: '2.3.1',
      endpoint: 'https://api.teladoc.com/telemedicine/v2',
      isConnected: true,
      lastSync: '2024-03-15T10:30:00Z',
      supportedServices: ['video_consultation', 'remote_monitoring', 'e_visits'],
      authenticationType: 'oauth2',
    },
    {
      id: 'tele-2',
      name: 'Amwell',
      type: 'amwell',
      version: '3.1.2',
      endpoint: 'https://api.amwell.com/v3',
      isConnected: false,
      lastSync: null,
      supportedServices: ['urgent_care', 'specialty_consults'],
      authenticationType: 'api_key',
    },
    {
      id: 'tele-3',
      name: 'Doctor on Demand',
      type: 'doctorondemand',
      version: '1.9.4',
      endpoint: 'https://api.doctorondemand.com/v1',
      isConnected: true,
      lastSync: '2024-03-14T16:45:00Z',
      supportedServices: ['mental_health', 'dermatology', 'primary_care'],
      authenticationType: 'bearer',
    },
  ];

  const mockAppointment = {
    id: 'appt-789',
    status: 'booked',
    serviceType: 'video-consultation',
    start: '2024-03-16T14:00:00Z',
    end: '2024-03-16T14:30:00Z',
    participant: [
      {
        actor: {
          reference: 'Patient/pat-123',
          display: 'John Doe',
        },
        status: 'accepted',
      },
      {
        actor: {
          reference: 'Practitioner/pract-456',
          display: 'Dr. Smith',
        },
        status: 'accepted',
      },
    ],
    description: 'Follow-up consultation for hypertension management',
    created: '2024-03-15T10:00:00Z',
    comment: 'Patient reports improved blood pressure control',
  };

  const mockVideoSession = {
    sessionId: 'session-123',
    status: 'active',
    participants: [
      {
        id: 'pat-123',
        name: 'John Doe',
        role: 'patient',
        joinedAt: '2024-03-16T14:00:00Z',
        videoEnabled: true,
        audioEnabled: true,
      },
      {
        id: 'pract-456',
        name: 'Dr. Smith',
        role: 'provider',
        joinedAt: '2024-03-16T14:02:00Z',
        videoEnabled: true,
        audioEnabled: true,
      },
    ],
    recordingEnabled: true,
    recordingId: 'rec-456',
    chatEnabled: true,
    screenShareEnabled: false,
    waitingRoomEnabled: true,
  };

  const mockRemoteMonitoringData = [
    {
      id: 'monitor-1',
      type: 'blood_pressure',
      timestamp: '2024-03-15T08:00:00Z',
      value: {
        systolic: 128,
        diastolic: 82,
        unit: 'mmHg',
      },
      device: 'Omron BP Monitor',
      transmittedVia: 'bluetooth',
    },
    {
      id: 'monitor-2',
      type: 'weight',
      timestamp: '2024-03-15T08:05:00Z',
      value: {
        weight: 180.5,
        unit: 'lbs',
      },
      device: 'Withings Scale',
      transmittedVia: 'wifi',
    },
    {
      id: 'monitor-3',
      type: 'glucose',
      timestamp: '2024-03-15T12:00:00Z',
      value: {
        glucose: 145,
        unit: 'mg/dL',
      },
      device: 'Contour Glucose Meter',
      transmittedVia: 'cellular',
    },
  ];

  const mockConsultationResult = {
    success: true,
    appointmentId: 'appt-789',
    sessionId: 'session-123',
    duration: 1800, // seconds
    recordingUrl: 'https://storage.example.com/recordings/rec-456.mp4',
    summary: 'Patient doing well on current medication regimen',
    followUpRequired: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.telemedicine = {
      getConnectedProviders: jest.fn().mockResolvedValue(mockTelemedicineProviders),
      connectProvider: jest.fn(),
      disconnectProvider: jest.fn(),
      scheduleAppointment: jest.fn().mockResolvedValue(mockAppointment),
      startVideoSession: jest.fn().mockResolvedValue(mockVideoSession),
      endVideoSession: jest.fn().mockResolvedValue(mockConsultationResult),
      getAppointmentStatus: jest.fn(),
      cancelAppointment: jest.fn(),
      rescheduleAppointment: jest.fn(),
      getRemoteMonitoringData: jest.fn().mockResolvedValue(mockRemoteMonitoringData),
      configureMonitoringDevice: jest.fn(),
      getConsultationHistory: jest.fn(),
      sendMessage: jest.fn(),
      shareScreen: jest.fn(),
      recordSession: jest.fn(),
    };
    CoreLibrary.patient = {
      getTelemedicineHistory: jest.fn().mockResolvedValue([mockAppointment]),
    };
  });

  describe('Initial Render and Telemedicine Provider Status', () => {
    it('renders telemedicine integration interface', () => {
      render(<TelemedicineIntegration />);

      expect(screen.getByText('Telemedicine Integration')).toBeTruthy();
      expect(screen.getByText('Connected Providers')).toBeTruthy();
      expect(screen.getByText('Video Consultations')).toBeTruthy();
      expect(screen.getByText('Remote Monitoring')).toBeTruthy();
      expect(screen.getByText('Appointment Scheduling')).toBeTruthy();
    });

    it('displays connected telemedicine providers', () => {
      render(<TelemedicineIntegration />);

      expect(screen.getByText('Teladoc')).toBeTruthy();
      expect(screen.getByText('Connected')).toBeTruthy();
      expect(screen.getByText('Version: 2.3.1')).toBeTruthy();
      expect(screen.getByText('Amwell')).toBeTruthy();
      expect(screen.getByText('Doctor on Demand')).toBeTruthy();
      expect(screen.getByText('Disconnected')).toBeTruthy();
    });

    it('shows telemedicine service capabilities', () => {
      render(<TelemedicineIntegration />);

      expect(screen.getByText('Video Consultation')).toBeTruthy();
      expect(screen.getByText('Remote Monitoring')).toBeTruthy();
      expect(screen.getByText('E-Visits')).toBeTruthy();
      expect(screen.getByText('Mental Health')).toBeTruthy();
    });
  });

  describe('Telemedicine Provider Connection Management', () => {
    it('connects to telemedicine provider with OAuth2', async () => {
      CoreLibrary.telemedicine.connectProvider.mockResolvedValue({
        success: true,
        providerId: 'tele-2',
        accessToken: 'token-101',
        expiresAt: '2024-03-15T12:30:00Z',
      });

      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Amwell'));
        fireEvent.press(screen.getByText('Connect'));
      });

      await waitFor(() => {
        expect(CoreLibrary.telemedicine.connectProvider).toHaveBeenCalledWith('tele-2', {
          authType: 'oauth2',
          scope: expect.arrayContaining(['telemedicine:read', 'telemedicine:write']),
        });
        expect(screen.getByText('Successfully connected to Amwell')).toBeTruthy();
      });
    });

    it('handles connection authentication failures', async () => {
      CoreLibrary.telemedicine.connectProvider.mockRejectedValue(
        new Error('Authentication failed - invalid API key')
      );

      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Amwell'));
        fireEvent.press(screen.getByText('Connect'));
      });

      await waitFor(() => {
        expect(screen.getByText('Authentication failed - invalid API key')).toBeTruthy();
      });
    });

    it('disconnects from telemedicine provider', async () => {
      CoreLibrary.telemedicine.disconnectProvider.mockResolvedValue(true);

      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Teladoc'));
        fireEvent.press(screen.getByText('Disconnect'));
      });

      await waitFor(() => {
        expect(CoreLibrary.telemedicine.disconnectProvider).toHaveBeenCalledWith('tele-1');
        expect(screen.getByText('Disconnected from Teladoc')).toBeTruthy();
      });
    });
  });

  describe('Appointment Scheduling', () => {
    it('schedules telemedicine appointment', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Appointment Scheduling'));
        fireEvent.press(screen.getByText('Schedule Appointment'));
      });

      // Select provider
      fireEvent.press(screen.getByText('Teladoc'));

      // Select service type
      fireEvent.press(screen.getByText('Service Type'));
      fireEvent.press(screen.getByText('Video Consultation'));

      // Select date and time
      fireEvent.press(screen.getByText('Select Date & Time'));
      fireEvent.press(screen.getByText('March 16, 2024'));
      fireEvent.press(screen.getByText('2:00 PM'));

      // Enter appointment details
      const reasonInput = screen.getByPlaceholderText('Reason for visit');
      fireEvent.changeText(reasonInput, 'Follow-up for hypertension');

      fireEvent.press(screen.getByText('Schedule Appointment'));

      await waitFor(() => {
        expect(CoreLibrary.telemedicine.scheduleAppointment).toHaveBeenCalledWith(
          'tele-1',
          expect.objectContaining({
            serviceType: 'video-consultation',
            startTime: '2024-03-16T14:00:00Z',
            duration: 30,
            reason: 'Follow-up for hypertension',
            patientId: expect.any(String),
          })
        );
        expect(screen.getByText('Appointment scheduled')).toBeTruthy();
        expect(screen.getByText('Appointment ID: appt-789')).toBeTruthy();
        expect(screen.getByText('March 16, 2024 at 2:00 PM')).toBeTruthy();
      });
    });

    it('shows available time slots', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Appointment Scheduling'));
        fireEvent.press(screen.getByText('Check Availability'));
      });

      fireEvent.press(screen.getByText('Teladoc'));
      fireEvent.press(screen.getByText('March 16, 2024'));

      expect(screen.getByText('Available slots')).toBeTruthy();
      expect(screen.getByText('2:00 PM - 2:30 PM')).toBeTruthy();
      expect(screen.getByText('3:00 PM - 3:30 PM')).toBeTruthy();
      expect(screen.getByText('4:00 PM - 4:30 PM')).toBeTruthy();
    });

    it('reschedules existing appointment', async () => {
      CoreLibrary.telemedicine.rescheduleAppointment.mockResolvedValue({
        success: true,
        appointmentId: 'appt-789',
        newStartTime: '2024-03-16T15:00:00Z',
        newEndTime: '2024-03-16T15:30:00Z',
      });

      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Appointment Scheduling'));
        fireEvent.press(screen.getByText('Manage Appointments'));
      });

      fireEvent.press(screen.getByText('appt-789'));
      fireEvent.press(screen.getByText('Reschedule'));

      fireEvent.press(screen.getByText('3:00 PM'));

      fireEvent.press(screen.getByText('Confirm Reschedule'));

      await waitFor(() => {
        expect(CoreLibrary.telemedicine.rescheduleAppointment).toHaveBeenCalledWith(
          'appt-789',
          '2024-03-16T15:00:00Z'
        );
        expect(screen.getByText('Appointment rescheduled')).toBeTruthy();
        expect(screen.getByText('New time: 3:00 PM')).toBeTruthy();
      });
    });

    it('cancels telemedicine appointment', async () => {
      CoreLibrary.telemedicine.cancelAppointment.mockResolvedValue({
        success: true,
        message: 'Appointment cancelled successfully',
      });

      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Appointment Scheduling'));
        fireEvent.press(screen.getByText('Manage Appointments'));
      });

      fireEvent.press(screen.getByText('appt-789'));
      fireEvent.press(screen.getByText('Cancel'));

      fireEvent.press(screen.getByText('Confirm Cancellation'));

      await waitFor(() => {
        expect(CoreLibrary.telemedicine.cancelAppointment).toHaveBeenCalledWith('appt-789');
        expect(screen.getByText('Appointment cancelled successfully')).toBeTruthy();
      });
    });
  });

  describe('Video Consultation Management', () => {
    it('starts video consultation session', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Video Consultations'));
        fireEvent.press(screen.getByText('Start Session'));
      });

      fireEvent.press(screen.getByText('appt-789'));

      await waitFor(() => {
        expect(CoreLibrary.telemedicine.startVideoSession).toHaveBeenCalledWith('appt-789');
        expect(screen.getByText('Video session started')).toBeTruthy();
        expect(screen.getByText('Session ID: session-123')).toBeTruthy();
        expect(screen.getByText('Participants: 2')).toBeTruthy();
      });
    });

    it('displays video session interface', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Video Consultations'));
        fireEvent.press(screen.getByText('Join Session'));
      });

      fireEvent.press(screen.getByText('session-123'));

      expect(screen.getByText('Video Consultation')).toBeTruthy();
      expect(screen.getByText('Dr. Smith')).toBeTruthy();
      expect(screen.getByText('John Doe')).toBeTruthy();
      expect(screen.getByText('Recording: On')).toBeTruthy();
      expect(screen.getByText('Chat: Enabled')).toBeTruthy();
    });

    it('controls video and audio during session', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Video Consultations'));
        fireEvent.press(screen.getByText('Join Session'));
        fireEvent.press(screen.getByText('session-123'));
      });

      // Test video controls
      fireEvent.press(screen.getByText('Video Off'));
      expect(screen.getByText('Video On')).toBeTruthy();

      fireEvent.press(screen.getByText('Video On'));
      expect(screen.getByText('Video Off')).toBeTruthy();

      // Test audio controls
      fireEvent.press(screen.getByText('Mute'));
      expect(screen.getByText('Unmute')).toBeTruthy();

      fireEvent.press(screen.getByText('Unmute'));
      expect(screen.getByText('Mute')).toBeTruthy();
    });

    it('enables screen sharing', async () => {
      CoreLibrary.telemedicine.shareScreen.mockResolvedValue({
        success: true,
        streamId: 'screen-123',
      });

      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Video Consultations'));
        fireEvent.press(screen.getByText('Join Session'));
        fireEvent.press(screen.getByText('session-123'));
      });

      fireEvent.press(screen.getByText('Share Screen'));

      await waitFor(() => {
        expect(CoreLibrary.telemedicine.shareScreen).toHaveBeenCalledWith('session-123');
        expect(screen.getByText('Screen sharing started')).toBeTruthy();
      });
    });

    it('sends messages during consultation', async () => {
      CoreLibrary.telemedicine.sendMessage.mockResolvedValue({
        success: true,
        messageId: 'msg-123',
      });

      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Video Consultations'));
        fireEvent.press(screen.getByText('Join Session'));
        fireEvent.press(screen.getByText('session-123'));
      });

      const messageInput = screen.getByPlaceholderText('Type a message');
      fireEvent.changeText(messageInput, 'How are you feeling today?');

      fireEvent.press(screen.getByText('Send'));

      await waitFor(() => {
        expect(CoreLibrary.telemedicine.sendMessage).toHaveBeenCalledWith(
          'session-123',
          'How are you feeling today?'
        );
        expect(screen.getByText('Message sent')).toBeTruthy();
      });
    });

    it('ends video consultation session', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Video Consultations'));
        fireEvent.press(screen.getByText('Join Session'));
        fireEvent.press(screen.getByText('session-123'));
      });

      fireEvent.press(screen.getByText('End Session'));

      await waitFor(() => {
        expect(CoreLibrary.telemedicine.endVideoSession).toHaveBeenCalledWith('session-123');
        expect(screen.getByText('Session ended')).toBeTruthy();
        expect(screen.getByText('Duration: 30 minutes')).toBeTruthy();
        expect(screen.getByText('Recording saved')).toBeTruthy();
      });
    });
  });

  describe('Remote Monitoring', () => {
    it('retrieves and displays remote monitoring data', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Remote Monitoring'));
      });

      expect(screen.getByText('Blood Pressure')).toBeTruthy();
      expect(screen.getByText('128/82 mmHg')).toBeTruthy();
      expect(screen.getByText('Omron BP Monitor')).toBeTruthy();
      expect(screen.getByText('Weight')).toBeTruthy();
      expect(screen.getByText('180.5 lbs')).toBeTruthy();
      expect(screen.getByText('Withings Scale')).toBeTruthy();
      expect(screen.getByText('Glucose')).toBeTruthy();
      expect(screen.getByText('145 mg/dL')).toBeTruthy();
      expect(screen.getByText('Contour Glucose Meter')).toBeTruthy();
    });

    it('configures monitoring devices', async () => {
      CoreLibrary.telemedicine.configureMonitoringDevice.mockResolvedValue({
        success: true,
        deviceId: 'device-123',
        configuration: {
          frequency: 'daily',
          alerts: true,
          autoSync: true,
        },
      });

      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Remote Monitoring'));
        fireEvent.press(screen.getByText('Configure Device'));
      });

      fireEvent.press(screen.getByText('Add Device'));
      fireEvent.press(screen.getByText('Blood Pressure Monitor'));

      fireEvent.press(screen.getByText('Frequency'));
      fireEvent.press(screen.getByText('Daily'));

      fireEvent.press(screen.getByText('Enable Alerts'));
      fireEvent.press(screen.getByText('Auto Sync'));

      fireEvent.press(screen.getByText('Save Configuration'));

      await waitFor(() => {
        expect(CoreLibrary.telemedicine.configureMonitoringDevice).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'blood_pressure',
            frequency: 'daily',
            alerts: true,
            autoSync: true,
          })
        );
        expect(screen.getByText('Device configured successfully')).toBeTruthy();
      });
    });

    it('sets up monitoring alerts', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Remote Monitoring'));
        fireEvent.press(screen.getByText('Alert Settings'));
      });

      // Blood pressure alerts
      fireEvent.press(screen.getByText('Blood Pressure Alerts'));
      const systolicHighInput = screen.getByPlaceholderText('Systolic high threshold');
      fireEvent.changeText(systolicHighInput, '160');

      const systolicLowInput = screen.getByPlaceholderText('Systolic low threshold');
      fireEvent.changeText(systolicLowInput, '90');

      // Glucose alerts
      fireEvent.press(screen.getByText('Glucose Alerts'));
      const glucoseHighInput = screen.getByPlaceholderText('Glucose high threshold');
      fireEvent.changeText(glucoseHighInput, '200');

      fireEvent.press(screen.getByText('Save Alert Settings'));

      expect(screen.getByText('Alert settings saved')).toBeTruthy();
    });

    it('displays monitoring trends and charts', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Remote Monitoring'));
        fireEvent.press(screen.getByText('View Trends'));
      });

      expect(screen.getByText('Blood Pressure Trend')).toBeTruthy();
      expect(screen.getByText('Glucose Trend')).toBeTruthy();
      expect(screen.getByText('Weight Trend')).toBeTruthy();
      expect(screen.getByText('7-day view')).toBeTruthy();
      expect(screen.getByText('30-day view')).toBeTruthy();
    });

    it('exports monitoring data', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Remote Monitoring'));
        fireEvent.press(screen.getByText('Export Data'));
      });

      fireEvent.press(screen.getByText('Last 30 days'));
      fireEvent.press(screen.getByText('CSV format'));

      fireEvent.press(screen.getByText('Export'));

      expect(screen.getByText('Monitoring data exported')).toBeTruthy();
      expect(screen.getByText('File saved to downloads')).toBeTruthy();
    });
  });

  describe('Consultation History and Follow-up', () => {
    it('displays consultation history', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Consultation History'));
      });

      expect(screen.getByText('Follow-up consultation for hypertension management')).toBeTruthy();
      expect(screen.getByText('Dr. Smith')).toBeTruthy();
      expect(screen.getByText('March 16, 2024')).toBeTruthy();
      expect(screen.getByText('30 minutes')).toBeTruthy();
      expect(screen.getByText('Recording available')).toBeTruthy();
    });

    it('plays consultation recordings', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Consultation History'));
        fireEvent.press(screen.getByText('appt-789'));
        fireEvent.press(screen.getByText('Play Recording'));
      });

      expect(screen.getByText('Playing consultation recording')).toBeTruthy();
      expect(screen.getByText('00:00 / 30:00')).toBeTruthy();
    });

    it('schedules follow-up appointments', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Consultation History'));
        fireEvent.press(screen.getByText('appt-789'));
        fireEvent.press(screen.getByText('Schedule Follow-up'));
      });

      fireEvent.press(screen.getByText('1 week'));
      fireEvent.press(screen.getByText('Same provider'));

      fireEvent.press(screen.getByText('Schedule Follow-up'));

      expect(screen.getByText('Follow-up appointment scheduled')).toBeTruthy();
      expect(screen.getByText('March 23, 2024')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles appointment scheduling failures', async () => {
      CoreLibrary.telemedicine.scheduleAppointment.mockRejectedValue(
        new Error('No available providers at selected time')
      );

      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Appointment Scheduling'));
        fireEvent.press(screen.getByText('Schedule Appointment'));
        fireEvent.press(screen.getByText('Schedule Appointment'));
      });

      await waitFor(() => {
        expect(screen.getByText('No available providers at selected time')).toBeTruthy();
      });
    });

    it('handles video session connection failures', async () => {
      CoreLibrary.telemedicine.startVideoSession.mockRejectedValue(
        new Error('Video session failed - network connection unstable')
      );

      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Video Consultations'));
        fireEvent.press(screen.getByText('Start Session'));
        fireEvent.press(screen.getByText('appt-789'));
      });

      await waitFor(() => {
        expect(screen.getByText('Video session failed - network connection unstable')).toBeTruthy();
      });
    });

    it('handles device configuration failures', async () => {
      CoreLibrary.telemedicine.configureMonitoringDevice.mockRejectedValue(
        new Error('Device not compatible with telemedicine platform')
      );

      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Remote Monitoring'));
        fireEvent.press(screen.getByText('Configure Device'));
        fireEvent.press(screen.getByText('Save Configuration'));
      });

      await waitFor(() => {
        expect(screen.getByText('Device not compatible with telemedicine platform')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs telemedicine activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Video Consultations'));
        fireEvent.press(screen.getByText('Start Session'));
        fireEvent.press(screen.getByText('appt-789'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'telemedicine_session_start',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        details: expect.objectContaining({
          appointmentId: 'appt-789',
          sessionId: 'session-123',
          participants: expect.any(Array),
        }),
      });
    });

    it('encrypts telemedicine data', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Security Settings'));
      });

      expect(screen.getByText('Video/audio encrypted')).toBeTruthy();
      expect(screen.getByText('PHI data protected')).toBeTruthy();
      expect(screen.getByText('Secure transmission enabled')).toBeTruthy();
      expect(screen.getByText('Recordings encrypted at rest')).toBeTruthy();
    });

    it('requires consent for telemedicine services', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Privacy Settings'));
      });

      expect(screen.getByText('Telemedicine Consent Required')).toBeTruthy();
      expect(screen.getByText('I consent to telemedicine consultations')).toBeTruthy();
      expect(screen.getByText('I consent to session recordings')).toBeTruthy();
      expect(screen.getByText('I consent to remote monitoring')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible telemedicine controls', async () => {
      render(<TelemedicineIntegration />);

      const startButton = screen.getByText('Start Session');
      expect(startButton.props.accessible).toBe(true);
      expect(startButton.props.accessibilityLabel).toBe(
        'Start telemedicine video consultation session'
      );
    });

    it('announces session status changes', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Video Consultations'));
        fireEvent.press(screen.getByText('Start Session'));
      });

      expect(screen.getByText('Video session started')).toBeTruthy();
      expect(screen.getByText('Participants connected')).toBeTruthy();
    });

    it('supports keyboard navigation for telemedicine settings', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Settings'));
      });

      const monitoringButton = screen.getByText('Remote Monitoring');
      monitoringButton.focus();

      expect(monitoringButton).toHaveFocus();
    });
  });

  describe('Performance', () => {
    it('optimizes video streaming quality', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Video Consultations'));
        fireEvent.press(screen.getByText('Quality Settings'));
      });

      expect(screen.getByText('Adaptive bitrate enabled')).toBeTruthy();
      expect(screen.getByText('Low latency mode')).toBeTruthy();
      expect(screen.getByText('Bandwidth optimization')).toBeTruthy();
    });

    it('caches consultation history', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Consultation History'));
      });

      // First access loads history
      expect(CoreLibrary.patient.getTelemedicineHistory).toHaveBeenCalledTimes(1);

      // Second access uses cache
      fireEvent.press(screen.getByText('Refresh History'));
      expect(CoreLibrary.patient.getTelemedicineHistory).toHaveBeenCalledTimes(1);
    });

    it('handles multiple concurrent sessions', async () => {
      const multipleSessions = [
        { ...mockVideoSession, sessionId: 'session-1' },
        { ...mockVideoSession, sessionId: 'session-2' },
        { ...mockVideoSession, sessionId: 'session-3' },
      ];

      CoreLibrary.telemedicine.getActiveSessions = jest.fn().mockResolvedValue(multipleSessions);

      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Video Consultations'));
        fireEvent.press(screen.getByText('Active Sessions'));
      });

      expect(screen.getByText('3 active sessions')).toBeTruthy();
      expect(screen.getByText('Session management enabled')).toBeTruthy();
    });

    it('optimizes remote monitoring data transmission', async () => {
      render(<TelemedicineIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Remote Monitoring'));
        fireEvent.press(screen.getByText('Transmission Settings'));
      });

      expect(screen.getByText('Compressed data transmission')).toBeTruthy();
      expect(screen.getByText('Batch data uploads')).toBeTruthy();
      expect(screen.getByText('Offline data queuing')).toBeTruthy();
    });
  });
});