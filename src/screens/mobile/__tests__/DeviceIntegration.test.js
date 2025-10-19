/**
 * DeviceIntegration.test.js
 * Comprehensive test suite for medical device integration functionality
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import DeviceIntegration from '../mobile/DeviceIntegration';
import CoreLibrary from '../../../core/registry';

// Mock dependencies
jest.mock('../../../core/registry');
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
}));
jest.mock('expo-bluetooth', () => ({
  requestPermissionsAsync: jest.fn(),
  startScanningAsync: jest.fn(),
  stopScanningAsync: jest.fn(),
  connectAsync: jest.fn(),
  disconnectAsync: jest.fn(),
  isConnectedAsync: jest.fn(),
}));
jest.mock('expo-network', () => ({
  NetworkStateType: {
    CELLULAR: 'cellular',
    WIFI: 'wifi',
    NONE: 'none',
  },
  getNetworkStateAsync: jest.fn(),
}));
jest.mock('expo-file-system', () => ({
  documentDirectory: 'file:///test/',
  readAsStringAsync: jest.fn(),
  writeAsStringAsync: jest.fn(),
  deleteAsync: jest.fn(),
}));

// Mock Alert
const mockAlert = jest.spyOn(Alert, 'alert');

describe('DeviceIntegration', () => {
  const mockDevices = [
    {
      id: 'device-1',
      name: 'Omron Blood Pressure Monitor',
      type: 'blood_pressure',
      model: 'BP786N',
      manufacturer: 'Omron',
      connectionType: 'bluetooth',
      isConnected: true,
      lastSync: '2024-03-15T08:30:00Z',
      batteryLevel: 85,
      firmwareVersion: '1.2.3',
      supportedMeasurements: ['systolic', 'diastolic', 'heart_rate'],
    },
    {
      id: 'device-2',
      name: 'Accu-Chek Glucose Meter',
      type: 'glucose_meter',
      model: 'Aviva Plus',
      manufacturer: 'Roche',
      connectionType: 'bluetooth',
      isConnected: false,
      lastSync: null,
      batteryLevel: 92,
      firmwareVersion: '2.1.0',
      supportedMeasurements: ['blood_glucose'],
    },
    {
      id: 'device-3',
      name: 'Fitbit Charge 5',
      type: 'fitness_tracker',
      model: 'Charge 5',
      manufacturer: 'Fitbit',
      connectionType: 'bluetooth',
      isConnected: true,
      lastSync: '2024-03-15T07:45:00Z',
      batteryLevel: 78,
      firmwareVersion: '1.8.2',
      supportedMeasurements: ['heart_rate', 'steps', 'sleep', 'oxygen_saturation'],
    },
  ];

  const mockDeviceData = {
    blood_pressure: {
      timestamp: '2024-03-15T08:30:00Z',
      systolic: 128,
      diastolic: 82,
      heartRate: 72,
      unit: 'mmHg',
      quality: 'good',
    },
    glucose: {
      timestamp: '2024-03-15T08:00:00Z',
      value: 95,
      unit: 'mg/dL',
      mealContext: 'fasting',
      quality: 'good',
    },
    fitness: {
      timestamp: '2024-03-15T08:30:00Z',
      heartRate: 68,
      steps: 8247,
      sleepHours: 7.5,
      oxygenSaturation: 98,
      unit: 'bpm',
    },
  };

  const mockDeviceHistory = [
    {
      deviceId: 'device-1',
      timestamp: '2024-03-15T08:30:00Z',
      type: 'blood_pressure',
      data: mockDeviceData.blood_pressure,
      synced: true,
    },
    {
      deviceId: 'device-1',
      timestamp: '2024-03-14T08:30:00Z',
      type: 'blood_pressure',
      data: {
        systolic: 132,
        diastolic: 85,
        heartRate: 75,
      },
      synced: true,
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.devices = {
      getConnectedDevices: jest.fn().mockResolvedValue(mockDevices),
      scanForDevices: jest.fn(),
      connectDevice: jest.fn(),
      disconnectDevice: jest.fn(),
      syncDeviceData: jest.fn(),
      getDeviceData: jest.fn().mockResolvedValue(mockDeviceData),
      getDeviceHistory: jest.fn().mockResolvedValue(mockDeviceHistory),
      configureDevice: jest.fn(),
      updateFirmware: jest.fn(),
      calibrateDevice: jest.fn(),
      exportDeviceData: jest.fn(),
    };
    CoreLibrary.bluetooth = {
      isEnabled: jest.fn().mockReturnValue(true),
      requestPermissions: jest.fn(),
      startScan: jest.fn(),
      stopScan: jest.fn(),
      connect: jest.fn(),
      disconnect: jest.fn(),
    };
  });

  describe('Initial Render and Device Status', () => {
    it('renders device integration interface', () => {
      render(<DeviceIntegration />);

      expect(screen.getByText('Device Integration')).toBeTruthy();
      expect(screen.getByText('Connected Devices')).toBeTruthy();
      expect(screen.getByText('Available Devices')).toBeTruthy();
      expect(screen.getByText('Device Data')).toBeTruthy();
      expect(screen.getByText('Device Settings')).toBeTruthy();
    });

    it('displays connected devices', () => {
      render(<DeviceIntegration />);

      expect(screen.getByText('Omron Blood Pressure Monitor')).toBeTruthy();
      expect(screen.getByText('Connected')).toBeTruthy();
      expect(screen.getByText('Battery: 85%')).toBeTruthy();
      expect(screen.getByText('Fitbit Charge 5')).toBeTruthy();
      expect(screen.getByText('Accu-Chek Glucose Meter')).toBeTruthy();
      expect(screen.getByText('Disconnected')).toBeTruthy();
    });

    it('shows device connection status indicators', () => {
      render(<DeviceIntegration />);

      // Connected devices should show green indicators
      expect(screen.getByText('Connected')).toBeTruthy();
      // Disconnected devices should show red indicators
      expect(screen.getByText('Disconnected')).toBeTruthy();
    });
  });

  describe('Device Discovery and Connection', () => {
    it('scans for available devices', async () => {
      const availableDevices = [
        {
          id: 'new-device-1',
          name: 'New Blood Pressure Monitor',
          type: 'blood_pressure',
          rssi: -45,
        },
        {
          id: 'new-device-2',
          name: 'New Scale',
          type: 'weight_scale',
          rssi: -52,
        },
      ];

      CoreLibrary.devices.scanForDevices.mockResolvedValue(availableDevices);

      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Scan for Devices'));
      });

      await waitFor(() => {
        expect(CoreLibrary.devices.scanForDevices).toHaveBeenCalled();
        expect(screen.getByText('New Blood Pressure Monitor')).toBeTruthy();
        expect(screen.getByText('New Scale')).toBeTruthy();
        expect(screen.getByText('Signal: -45 dBm')).toBeTruthy();
      });
    });

    it('connects to discovered device', async () => {
      CoreLibrary.devices.connectDevice.mockResolvedValue({
        success: true,
        deviceId: 'new-device-1',
      });

      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Scan for Devices'));
      });

      await waitFor(() => {
        fireEvent.press(screen.getByText('Connect'));
      });

      await waitFor(() => {
        expect(CoreLibrary.devices.connectDevice).toHaveBeenCalledWith('new-device-1');
        expect(screen.getByText('Device connected successfully')).toBeTruthy();
      });
    });

    it('handles connection failures', async () => {
      CoreLibrary.devices.connectDevice.mockRejectedValue(
        new Error('Failed to connect to device')
      );

      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Scan for Devices'));
        fireEvent.press(screen.getByText('Connect'));
      });

      await waitFor(() => {
        expect(screen.getByText('Failed to connect to device')).toBeTruthy();
      });
    });

    it('requires Bluetooth permissions for device scanning', async () => {
      CoreLibrary.bluetooth.requestPermissions.mockResolvedValue({
        granted: false,
      });

      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Scan for Devices'));
      });

      await waitFor(() => {
        expect(screen.getByText('Bluetooth permission required')).toBeTruthy();
        expect(screen.getByText('Grant Bluetooth permission to scan for devices')).toBeTruthy();
      });
    });
  });

  describe('Device Data Synchronization', () => {
    it('syncs data from connected devices', async () => {
      CoreLibrary.devices.syncDeviceData.mockResolvedValue({
        success: true,
        devicesSynced: 2,
        recordsSynced: 15,
        lastSync: '2024-03-15T08:30:00Z',
      });

      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync All Devices'));
      });

      await waitFor(() => {
        expect(CoreLibrary.devices.syncDeviceData).toHaveBeenCalled();
        expect(screen.getByText('Synced 2 devices')).toBeTruthy();
        expect(screen.getByText('15 records synchronized')).toBeTruthy();
      });
    });

    it('syncs individual device data', async () => {
      CoreLibrary.devices.syncDeviceData.mockResolvedValue({
        success: true,
        devicesSynced: 1,
        recordsSynced: 5,
        lastSync: '2024-03-15T08:30:00Z',
      });

      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Omron Blood Pressure Monitor'));
        fireEvent.press(screen.getByText('Sync Device'));
      });

      await waitFor(() => {
        expect(CoreLibrary.devices.syncDeviceData).toHaveBeenCalledWith(['device-1']);
        expect(screen.getByText('Device synced successfully')).toBeTruthy();
      });
    });

    it('displays sync progress and status', async () => {
      let resolveSync;
      const syncPromise = new Promise(resolve => {
        resolveSync = resolve;
      });
      CoreLibrary.devices.syncDeviceData.mockReturnValue(syncPromise);

      render(<DeviceIntegration />);

      fireEvent.press(screen.getByText('Sync All Devices'));

      expect(screen.getByText('Syncing devices...')).toBeTruthy();

      // Resolve sync
      resolveSync({
        success: true,
        devicesSynced: 2,
        recordsSynced: 15,
      });

      await waitFor(() => {
        expect(screen.getByText('Sync completed')).toBeTruthy();
      });
    });

    it('handles sync conflicts and data validation', async () => {
      CoreLibrary.devices.syncDeviceData.mockResolvedValue({
        success: true,
        devicesSynced: 1,
        recordsSynced: 3,
        conflicts: [
          {
            type: 'duplicate_reading',
            deviceId: 'device-1',
            localData: { systolic: 125 },
            deviceData: { systolic: 128 },
            resolution: 'manual_review',
          },
        ],
      });

      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync All Devices'));
      });

      await waitFor(() => {
        expect(screen.getByText('Sync completed with conflicts')).toBeTruthy();
        expect(screen.getByText('1 conflict requires review')).toBeTruthy();
      });
    });
  });

  describe('Device Data Display and Analysis', () => {
    it('displays current device readings', async () => {
      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Device Data'));
      });

      expect(screen.getByText('Blood Pressure: 128/82 mmHg')).toBeTruthy();
      expect(screen.getByText('Heart Rate: 72 bpm')).toBeTruthy();
      expect(screen.getByText('Blood Glucose: 95 mg/dL')).toBeTruthy();
      expect(screen.getByText('Steps: 8,247')).toBeTruthy();
      expect(screen.getByText('Sleep: 7.5 hours')).toBeTruthy();
    });

    it('shows device data history and trends', async () => {
      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Device Data'));
        fireEvent.press(screen.getByText('View History'));
      });

      expect(screen.getByText('Blood Pressure History')).toBeTruthy();
      expect(screen.getByText('128/82 mmHg')).toBeTruthy();
      expect(screen.getByText('132/85 mmHg')).toBeTruthy();
      expect(screen.getByText('Trend: Stable')).toBeTruthy();
    });

    it('analyzes device data quality and accuracy', async () => {
      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Device Data'));
        fireEvent.press(screen.getByText('Data Quality'));
      });

      expect(screen.getByText('Data Quality: Good')).toBeTruthy();
      expect(screen.getByText('Measurement Accuracy: High')).toBeTruthy();
      expect(screen.getByText('Calibration Status: Current')).toBeTruthy();
    });

    it('provides clinical insights from device data', async () => {
      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Device Data'));
        fireEvent.press(screen.getByText('Clinical Insights'));
      });

      expect(screen.getByText('Blood Pressure: Within normal range')).toBeTruthy();
      expect(screen.getByText('Glucose: Well controlled')).toBeTruthy();
      expect(screen.getByText('Activity Level: Good')).toBeTruthy();
    });
  });

  describe('Device Management and Configuration', () => {
    it('configures device settings', async () => {
      CoreLibrary.devices.configureDevice.mockResolvedValue(true);

      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Omron Blood Pressure Monitor'));
        fireEvent.press(screen.getByText('Configure'));
      });

      // Configure measurement intervals
      fireEvent.press(screen.getByText('Measurement Interval'));
      fireEvent.press(screen.getByText('Every 15 minutes'));

      // Configure data retention
      fireEvent.press(screen.getByText('Data Retention'));
      fireEvent.press(screen.getByText('90 days'));

      // Configure alerts
      fireEvent.press(screen.getByText('Enable Alerts'));
      fireEvent.press(screen.getByText('High BP Alert'));

      fireEvent.press(screen.getByText('Save Configuration'));

      await waitFor(() => {
        expect(CoreLibrary.devices.configureDevice).toHaveBeenCalledWith(
          'device-1',
          expect.objectContaining({
            measurementInterval: 15,
            dataRetention: 90,
            alerts: ['high_bp'],
          })
        );
        expect(screen.getByText('Device configuration saved')).toBeTruthy();
      });
    });

    it('updates device firmware', async () => {
      CoreLibrary.devices.updateFirmware.mockResolvedValue({
        success: true,
        newVersion: '1.3.0',
        updateTime: 120, // seconds
      });

      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Omron Blood Pressure Monitor'));
        fireEvent.press(screen.getByText('Update Firmware'));
      });

      await waitFor(() => {
        expect(CoreLibrary.devices.updateFirmware).toHaveBeenCalledWith('device-1');
        expect(screen.getByText('Firmware updated to 1.3.0')).toBeTruthy();
      });
    });

    it('calibrates device measurements', async () => {
      CoreLibrary.devices.calibrateDevice.mockResolvedValue({
        success: true,
        calibrationDate: '2024-03-15T09:00:00Z',
        accuracy: 0.98,
      });

      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Omron Blood Pressure Monitor'));
        fireEvent.press(screen.getByText('Calibrate'));
      });

      await waitFor(() => {
        expect(CoreLibrary.devices.calibrateDevice).toHaveBeenCalledWith('device-1');
        expect(screen.getByText('Device calibrated successfully')).toBeTruthy();
        expect(screen.getByText('Accuracy: 98%')).toBeTruthy();
      });
    });

    it('disconnects devices', async () => {
      CoreLibrary.devices.disconnectDevice.mockResolvedValue(true);

      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Omron Blood Pressure Monitor'));
        fireEvent.press(screen.getByText('Disconnect'));
      });

      await waitFor(() => {
        expect(CoreLibrary.devices.disconnectDevice).toHaveBeenCalledWith('device-1');
        expect(screen.getByText('Device disconnected')).toBeTruthy();
      });
    });
  });

  describe('Data Export and Sharing', () => {
    it('exports device data as PDF', async () => {
      CoreLibrary.devices.exportDeviceData.mockResolvedValue({
        success: true,
        format: 'pdf',
        filePath: 'file:///test/device-data.pdf',
        recordCount: 150,
      });

      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Device Data'));
        fireEvent.press(screen.getByText('Export as PDF'));
      });

      await waitFor(() => {
        expect(CoreLibrary.devices.exportDeviceData).toHaveBeenCalledWith(
          expect.any(Array),
          'pdf',
          expect.any(Object)
        );
        expect(screen.getByText('Data exported successfully')).toBeTruthy();
      });
    });

    it('exports device data as CSV', async () => {
      CoreLibrary.devices.exportDeviceData.mockResolvedValue({
        success: true,
        format: 'csv',
        filePath: 'file:///test/device-data.csv',
        recordCount: 150,
      });

      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Device Data'));
        fireEvent.press(screen.getByText('Export as CSV'));
      });

      await waitFor(() => {
        expect(CoreLibrary.devices.exportDeviceData).toHaveBeenCalledWith(
          expect.any(Array),
          'csv',
          expect.any(Object)
        );
        expect(screen.getByText('Data exported successfully')).toBeTruthy();
      });
    });

    it('shares device data with healthcare providers', async () => {
      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Device Data'));
        fireEvent.press(screen.getByText('Share with Provider'));
      });

      const emailInput = screen.getByPlaceholderText('Provider email');
      fireEvent.changeText(emailInput, 'dr.smith@clinic.com');

      fireEvent.press(screen.getByText('Send Data'));

      expect(screen.getByText('Device data sent to provider')).toBeTruthy();
    });
  });

  describe('Device Health and Maintenance', () => {
    it('monitors device battery levels', async () => {
      render(<DeviceIntegration />);

      expect(screen.getByText('Battery: 85%')).toBeTruthy();
      expect(screen.getByText('Battery: 92%')).toBeTruthy();
      expect(screen.getByText('Battery: 78%')).toBeTruthy();
    });

    it('alerts for low battery devices', async () => {
      const lowBatteryDevices = [
        {
          ...mockDevices[0],
          batteryLevel: 15,
        },
      ];

      CoreLibrary.devices.getConnectedDevices.mockResolvedValue(lowBatteryDevices);

      render(<DeviceIntegration />);

      expect(screen.getByText('Low Battery Warning')).toBeTruthy();
      expect(screen.getByText('Omron Blood Pressure Monitor battery is low (15%)')).toBeTruthy();
    });

    it('checks device connectivity status', async () => {
      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Device Health'));
      });

      expect(screen.getByText('Connection Status: Good')).toBeTruthy();
      expect(screen.getByText('Signal Strength: Strong')).toBeTruthy();
      expect(screen.getByText('Data Transfer: Normal')).toBeTruthy();
    });

    it('diagnoses device issues', async () => {
      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Device Health'));
        fireEvent.press(screen.getByText('Run Diagnostics'));
      });

      expect(screen.getByText('Device Diagnostics')).toBeTruthy();
      expect(screen.getByText('Hardware: OK')).toBeTruthy();
      expect(screen.getByText('Firmware: Up to date')).toBeTruthy();
      expect(screen.getByText('Calibration: Current')).toBeTruthy();
    });
  });

  describe('Clinical Validation and Safety', () => {
    it('validates device measurements', async () => {
      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Device Data'));
        fireEvent.press(screen.getByText('Validate Measurements'));
      });

      expect(screen.getByText('Measurements validated')).toBeTruthy();
      expect(screen.getByText('All readings within expected ranges')).toBeTruthy();
    });

    it('flags abnormal readings', async () => {
      const abnormalData = {
        ...mockDeviceData,
        blood_pressure: {
          ...mockDeviceData.blood_pressure,
          systolic: 180,
          diastolic: 110,
        },
      };

      CoreLibrary.devices.getDeviceData.mockResolvedValue(abnormalData);

      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Device Data'));
      });

      expect(screen.getByText('High Blood Pressure Alert')).toBeTruthy();
      expect(screen.getByText('Systolic: 180 mmHg (High)')).toBeTruthy();
      expect(screen.getByText('Contact healthcare provider')).toBeTruthy();
    });

    it('ensures device data accuracy', async () => {
      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Device Data'));
        fireEvent.press(screen.getByText('Accuracy Check'));
      });

      expect(screen.getByText('Device Accuracy Verified')).toBeTruthy();
      expect(screen.getByText('FDA Approved Device')).toBeTruthy();
      expect(screen.getByText('Calibration Current')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles device connection failures', async () => {
      CoreLibrary.devices.connectDevice.mockRejectedValue(
        new Error('Device connection failed')
      );

      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Scan for Devices'));
        fireEvent.press(screen.getByText('Connect'));
      });

      await waitFor(() => {
        expect(screen.getByText('Device connection failed')).toBeTruthy();
      });
    });

    it('handles data synchronization errors', async () => {
      CoreLibrary.devices.syncDeviceData.mockRejectedValue(
        new Error('Data synchronization failed')
      );

      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync All Devices'));
      });

      await waitFor(() => {
        expect(screen.getByText('Data synchronization failed')).toBeTruthy();
      });
    });

    it('handles Bluetooth connectivity issues', async () => {
      CoreLibrary.bluetooth.isEnabled.mockReturnValue(false);

      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Scan for Devices'));
      });

      expect(screen.getByText('Bluetooth is disabled')).toBeTruthy();
      expect(screen.getByText('Enable Bluetooth to connect devices')).toBeTruthy();
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs device integration activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync All Devices'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'device_data_sync',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        details: expect.objectContaining({
          devicesSynced: 2,
          dataTypes: expect.any(Array),
        }),
      });
    });

    it('encrypts device data storage', async () => {
      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Device Data'));
      });

      expect(screen.getByText('Device data encrypted')).toBeTruthy();
      expect(screen.getByText('Secure storage enabled')).toBeTruthy();
    });

    it('requires consent for device data collection', async () => {
      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Privacy Settings'));
      });

      expect(screen.getByText('Device Data Collection Consent')).toBeTruthy();
      expect(screen.getByText('I consent to collecting data from medical devices')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible device controls', async () => {
      render(<DeviceIntegration />);

      const syncButton = screen.getByText('Sync All Devices');
      expect(syncButton.props.accessible).toBe(true);
      expect(syncButton.props.accessibilityLabel).toBe(
        'Synchronize data from all connected medical devices'
      );
    });

    it('announces device connection status changes', async () => {
      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Omron Blood Pressure Monitor'));
        fireEvent.press(screen.getByText('Connect'));
      });

      expect(screen.getByText('Device connected')).toBeTruthy();
      expect(screen.getByText('Blood pressure monitor ready')).toBeTruthy();
    });

    it('supports voice control for device operations', async () => {
      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Voice Commands'));
      });

      expect(screen.getByText('Say "sync devices" to synchronize')).toBeTruthy();
      expect(screen.getByText('Say "connect blood pressure" to connect device')).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('optimizes device scanning performance', async () => {
      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Scan for Devices'));
      });

      expect(CoreLibrary.devices.scanForDevices).toHaveBeenCalledWith(
        expect.objectContaining({
          timeout: 10000,
          filterByType: expect.any(Array),
        })
      );
    });

    it('batches device data synchronization', async () => {
      const manyDevices = Array(10).fill().map((_, i) => ({
        ...mockDevices[0],
        id: `device-${i}`,
      }));

      CoreLibrary.devices.getConnectedDevices.mockResolvedValue(manyDevices);

      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync All Devices'));
      });

      expect(CoreLibrary.devices.syncDeviceData).toHaveBeenCalledWith(
        expect.any(Array),
        expect.objectContaining({
          batchSize: 5,
          parallelSync: true,
        })
      );
    });

    it('caches device data for offline access', async () => {
      render(<DeviceIntegration />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Device Data'));
      });

      // First access loads from device
      expect(CoreLibrary.devices.getDeviceData).toHaveBeenCalledTimes(1);

      // Subsequent access uses cache
      fireEvent.press(screen.getByText('Refresh Data'));
      expect(CoreLibrary.devices.getDeviceData).toHaveBeenCalledTimes(1);
    });
  });
});