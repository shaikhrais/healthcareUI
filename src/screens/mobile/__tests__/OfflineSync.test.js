/**
 * OfflineSync.test.js
 * Comprehensive test suite for offline data synchronization functionality
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import OfflineSync from '../mobile/OfflineSync';
import CoreLibrary from '../../../core/registry';

// Mock dependencies
jest.mock('../../../core/registry');
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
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
  getInfoAsync: jest.fn(),
}));

// Mock Alert
const mockAlert = jest.spyOn(Alert, 'alert');

describe('OfflineSync', () => {
  const mockOfflineData = {
    pendingUploads: [
      {
        id: 'upload-1',
        type: 'appointment',
        data: {
          patientId: 'pat-1',
          providerId: 'prov-1',
          dateTime: '2024-03-20T10:00:00Z',
          type: 'follow-up',
        },
        timestamp: '2024-03-15T08:30:00Z',
        retryCount: 0,
      },
      {
        id: 'upload-2',
        type: 'vital_signs',
        data: {
          patientId: 'pat-1',
          readings: {
            bloodPressure: '120/80',
            heartRate: 72,
            temperature: 98.6,
            weight: 165,
          },
        },
        timestamp: '2024-03-15T09:15:00Z',
        retryCount: 1,
      },
    ],
    cachedData: {
      patients: [
        {
          id: 'pat-1',
          name: 'John Doe',
          lastSync: '2024-03-14T10:00:00Z',
          localChanges: true,
        },
        {
          id: 'pat-2',
          name: 'Jane Smith',
          lastSync: '2024-03-14T10:00:00Z',
          localChanges: false,
        },
      ],
      appointments: [
        {
          id: 'appt-1',
          patientId: 'pat-1',
          providerId: 'prov-1',
          dateTime: '2024-03-20T10:00:00Z',
          status: 'confirmed',
          lastSync: '2024-03-14T10:00:00Z',
        },
      ],
      records: [
        {
          id: 'rec-1',
          patientId: 'pat-1',
          type: 'progress_note',
          content: 'Patient reports improved symptoms',
          lastSync: '2024-03-14T10:00:00Z',
          localChanges: true,
        },
      ],
    },
    syncStatus: {
      lastSync: '2024-03-14T10:00:00Z',
      pendingItems: 3,
      failedItems: 1,
      storageUsed: '45 MB',
      storageAvailable: '155 MB',
    },
    conflicts: [
      {
        id: 'conflict-1',
        type: 'appointment',
        localData: {
          id: 'appt-1',
          status: 'confirmed',
          notes: 'Patient confirmed via phone',
        },
        serverData: {
          id: 'appt-1',
          status: 'cancelled',
          notes: 'Patient cancelled - rescheduled',
        },
        timestamp: '2024-03-15T08:00:00Z',
        resolved: false,
      },
    ],
  };

  const mockSyncResult = {
    success: true,
    uploaded: 2,
    downloaded: 15,
    conflicts: 1,
    errors: 0,
    duration: 45000, // 45 seconds
    dataTransferred: '2.3 MB',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.sync = {
      getOfflineData: jest.fn().mockResolvedValue(mockOfflineData),
      startSync: jest.fn().mockResolvedValue(mockSyncResult),
      resolveConflict: jest.fn(),
      retryFailedUploads: jest.fn(),
      clearCache: jest.fn(),
      getSyncHistory: jest.fn(),
      pauseSync: jest.fn(),
      resumeSync: jest.fn(),
    };
    CoreLibrary.network = {
      isOnline: jest.fn().mockReturnValue(true),
      getConnectionType: jest.fn().mockReturnValue('wifi'),
      addNetworkListener: jest.fn(),
      removeNetworkListener: jest.fn(),
    };
  });

  describe('Initial Render and Offline Status', () => {
    it('renders offline sync interface', () => {
      render(<OfflineSync />);

      expect(screen.getByText('Offline Sync')).toBeTruthy();
      expect(screen.getByText('Sync Status')).toBeTruthy();
      expect(screen.getByText('Pending Items')).toBeTruthy();
      expect(screen.getByText('Cached Data')).toBeTruthy();
    });

    it('displays current sync status', () => {
      render(<OfflineSync />);

      expect(screen.getByText('Last Sync: 3/14/2024 10:00 AM')).toBeTruthy();
      expect(screen.getByText('Pending Items: 3')).toBeTruthy();
      expect(screen.getByText('Failed Items: 1')).toBeTruthy();
      expect(screen.getByText('Storage: 45 MB / 200 MB')).toBeTruthy();
    });

    it('shows online/offline status indicator', () => {
      render(<OfflineSync />);

      expect(screen.getByText('Online (WiFi)')).toBeTruthy();
    });
  });

  describe('Manual Synchronization', () => {
    it('starts manual sync when online', async () => {
      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync Now'));
      });

      await waitFor(() => {
        expect(CoreLibrary.sync.startSync).toHaveBeenCalled();
        expect(screen.getByText('Sync completed successfully')).toBeTruthy();
        expect(screen.getByText('Uploaded: 2 items')).toBeTruthy();
        expect(screen.getByText('Downloaded: 15 items')).toBeTruthy();
        expect(screen.getByText('Data transferred: 2.3 MB')).toBeTruthy();
      });
    });

    it('prevents sync when offline', async () => {
      CoreLibrary.network.isOnline.mockReturnValue(false);

      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync Now'));
      });

      expect(CoreLibrary.sync.startSync).not.toHaveBeenCalled();
      expect(screen.getByText('Cannot sync while offline')).toBeTruthy();
    });

    it('shows sync progress during synchronization', async () => {
      let resolveSync;
      const syncPromise = new Promise(resolve => {
        resolveSync = resolve;
      });
      CoreLibrary.sync.startSync.mockReturnValue(syncPromise);

      render(<OfflineSync />);

      fireEvent.press(screen.getByText('Sync Now'));

      expect(screen.getByText('Syncing...')).toBeTruthy();

      // Resolve the sync
      resolveSync(mockSyncResult);

      await waitFor(() => {
        expect(screen.getByText('Sync completed successfully')).toBeTruthy();
      });
    });

    it('handles sync failures gracefully', async () => {
      CoreLibrary.sync.startSync.mockRejectedValue(
        new Error('Network timeout during sync')
      );

      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync Now'));
      });

      await waitFor(() => {
        expect(screen.getByText('Sync failed: Network timeout during sync')).toBeTruthy();
      });
    });
  });

  describe('Pending Uploads Management', () => {
    it('displays pending uploads queue', async () => {
      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Pending Items'));
      });

      expect(screen.getByText('Appointment booking')).toBeTruthy();
      expect(screen.getByText('Vital signs recording')).toBeTruthy();
      expect(screen.getByText('Retry Count: 0')).toBeTruthy();
      expect(screen.getByText('Retry Count: 1')).toBeTruthy();
    });

    it('allows retrying failed uploads', async () => {
      CoreLibrary.sync.retryFailedUploads.mockResolvedValue({
        success: true,
        retried: 1,
        failed: 0,
      });

      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Pending Items'));
        fireEvent.press(screen.getByText('Retry Failed'));
      });

      await waitFor(() => {
        expect(CoreLibrary.sync.retryFailedUploads).toHaveBeenCalled();
        expect(screen.getByText('Retried 1 failed upload')).toBeTruthy();
      });
    });

    it('allows clearing pending uploads', async () => {
      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Pending Items'));
        fireEvent.press(screen.getByText('Clear All'));
      });

      await waitFor(() => {
        expect(mockAlert).toHaveBeenCalledWith(
          'Clear Pending Uploads',
          'This will permanently delete all pending uploads. Are you sure?',
          expect.any(Array)
        );
      });
    });
  });

  describe('Cached Data Management', () => {
    it('displays cached data overview', async () => {
      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Cached Data'));
      });

      expect(screen.getByText('Patients: 2')).toBeTruthy();
      expect(screen.getByText('Appointments: 1')).toBeTruthy();
      expect(screen.getByText('Medical Records: 1')).toBeTruthy();
    });

    it('shows data with local changes indicator', async () => {
      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Cached Data'));
        fireEvent.press(screen.getByText('Patients'));
      });

      expect(screen.getByText('John Doe')).toBeTruthy();
      expect(screen.getByText('Local changes')).toBeTruthy();
      expect(screen.getByText('Jane Smith')).toBeTruthy();
      expect(screen.queryByText('Local changes')).toBeNull();
    });

    it('allows clearing specific cached data', async () => {
      CoreLibrary.sync.clearCache.mockResolvedValue(true);

      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Cached Data'));
        fireEvent.press(screen.getByText('Clear Patient Cache'));
      });

      await waitFor(() => {
        expect(CoreLibrary.sync.clearCache).toHaveBeenCalledWith('patients');
        expect(screen.getByText('Patient cache cleared')).toBeTruthy();
      });
    });

    it('allows clearing all cached data', async () => {
      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Cached Data'));
        fireEvent.press(screen.getByText('Clear All Cache'));
      });

      await waitFor(() => {
        expect(mockAlert).toHaveBeenCalledWith(
          'Clear All Cache',
          'This will delete all cached data. You may need to re-download data when online. Continue?',
          expect.any(Array)
        );
      });
    });
  });

  describe('Conflict Resolution', () => {
    it('displays data conflicts', async () => {
      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Conflicts'));
      });

      expect(screen.getByText('1 unresolved conflict')).toBeTruthy();
      expect(screen.getByText('Appointment status conflict')).toBeTruthy();
      expect(screen.getByText('Local: confirmed')).toBeTruthy();
      expect(screen.getByText('Server: cancelled')).toBeTruthy();
    });

    it('allows resolving conflicts with local data', async () => {
      CoreLibrary.sync.resolveConflict.mockResolvedValue(true);

      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Conflicts'));
        fireEvent.press(screen.getByText('Use Local Data'));
      });

      await waitFor(() => {
        expect(CoreLibrary.sync.resolveConflict).toHaveBeenCalledWith(
          'conflict-1',
          'local'
        );
        expect(screen.getByText('Conflict resolved')).toBeTruthy();
      });
    });

    it('allows resolving conflicts with server data', async () => {
      CoreLibrary.sync.resolveConflict.mockResolvedValue(true);

      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Conflicts'));
        fireEvent.press(screen.getByText('Use Server Data'));
      });

      await waitFor(() => {
        expect(CoreLibrary.sync.resolveConflict).toHaveBeenCalledWith(
          'conflict-1',
          'server'
        );
        expect(screen.getByText('Conflict resolved')).toBeTruthy();
      });
    });

    it('allows manual conflict resolution', async () => {
      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Conflicts'));
        fireEvent.press(screen.getByText('Manual Resolution'));
      });

      const notesInput = screen.getByPlaceholderText('Resolution notes');
      fireEvent.changeText(notesInput, 'Patient confirmed via text message');

      fireEvent.press(screen.getByText('Resolve'));

      expect(CoreLibrary.sync.resolveConflict).toHaveBeenCalledWith(
        'conflict-1',
        'manual',
        { notes: 'Patient confirmed via text message' }
      );
    });
  });

  describe('Sync History and Analytics', () => {
    it('displays sync history', async () => {
      const mockHistory = [
        {
          id: 'sync-1',
          timestamp: '2024-03-15T10:00:00Z',
          duration: 45000,
          uploaded: 5,
          downloaded: 12,
          status: 'success',
        },
        {
          id: 'sync-2',
          timestamp: '2024-03-14T10:00:00Z',
          duration: 52000,
          uploaded: 3,
          downloaded: 8,
          status: 'success',
        },
      ];

      CoreLibrary.sync.getSyncHistory.mockResolvedValue(mockHistory);

      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync History'));
      });

      expect(screen.getByText('Sync completed in 45s')).toBeTruthy();
      expect(screen.getByText('Uploaded: 5, Downloaded: 12')).toBeTruthy();
    });

    it('shows sync performance metrics', async () => {
      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync History'));
        fireEvent.press(screen.getByText('Performance Metrics'));
      });

      expect(screen.getByText('Average Sync Time: 48.5s')).toBeTruthy();
      expect(screen.getByText('Success Rate: 100%')).toBeTruthy();
      expect(screen.getByText('Average Data Transfer: 2.3 MB')).toBeTruthy();
    });
  });

  describe('Auto-Sync Configuration', () => {
    it('configures auto-sync settings', async () => {
      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Auto-Sync Settings'));
      });

      // Enable auto-sync
      fireEvent.press(screen.getByText('Enable Auto-Sync'));

      // Configure sync interval
      fireEvent.press(screen.getByText('Sync Interval'));
      fireEvent.press(screen.getByText('Every 30 minutes'));

      // Configure sync conditions
      fireEvent.press(screen.getByText('WiFi Only'));

      fireEvent.press(screen.getByText('Save Settings'));

      expect(screen.getByText('Auto-sync settings saved')).toBeTruthy();
    });

    it('pauses and resumes auto-sync', async () => {
      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Pause Auto-Sync'));
      });

      expect(CoreLibrary.sync.pauseSync).toHaveBeenCalled();

      fireEvent.press(screen.getByText('Resume Auto-Sync'));

      expect(CoreLibrary.sync.resumeSync).toHaveBeenCalled();
    });

    it('shows auto-sync status', async () => {
      render(<OfflineSync />);

      expect(screen.getByText('Auto-sync: Enabled')).toBeTruthy();
      expect(screen.getByText('Next sync: 2:30 PM')).toBeTruthy();
    });
  });

  describe('Network Awareness', () => {
    it('adapts sync behavior based on connection type', async () => {
      CoreLibrary.network.getConnectionType.mockReturnValue('cellular');

      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync Now'));
      });

      expect(CoreLibrary.sync.startSync).toHaveBeenCalledWith(
        expect.objectContaining({
          connectionType: 'cellular',
          reduceDataUsage: true,
        })
      );
    });

    it('warns about large syncs on cellular', async () => {
      CoreLibrary.network.getConnectionType.mockReturnValue('cellular');

      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync Now'));
      });

      expect(screen.getByText('Large data transfer on cellular connection')).toBeTruthy();
    });

    it('handles network changes during sync', async () => {
      let networkCallback;
      CoreLibrary.network.addNetworkListener.mockImplementation(callback => {
        networkCallback = callback;
      });

      render(<OfflineSync />);

      // Simulate network going offline during sync
      networkCallback({ isConnected: false, type: 'none' });

      expect(screen.getByText('Network connection lost')).toBeTruthy();
      expect(screen.getByText('Sync paused - waiting for connection')).toBeTruthy();
    });
  });

  describe('Storage Management', () => {
    it('displays storage usage breakdown', async () => {
      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Storage Management'));
      });

      expect(screen.getByText('Total Used: 45 MB')).toBeTruthy();
      expect(screen.getByText('Available: 155 MB')).toBeTruthy();
      expect(screen.getByText('Cache: 35 MB')).toBeTruthy();
      expect(screen.getByText('Pending Uploads: 10 MB')).toBeTruthy();
    });

    it('warns about low storage space', async () => {
      const lowStorageData = {
        ...mockOfflineData,
        syncStatus: {
          ...mockOfflineData.syncStatus,
          storageUsed: '180 MB',
          storageAvailable: '20 MB',
        },
      };

      CoreLibrary.sync.getOfflineData.mockResolvedValue(lowStorageData);

      render(<OfflineSync />);

      expect(screen.getByText('Low storage space')).toBeTruthy();
      expect(screen.getByText('Only 20 MB available')).toBeTruthy();
    });

    it('suggests storage cleanup when full', async () => {
      const fullStorageData = {
        ...mockOfflineData,
        syncStatus: {
          ...mockOfflineData.syncStatus,
          storageUsed: '195 MB',
          storageAvailable: '5 MB',
        },
      };

      CoreLibrary.sync.getOfflineData.mockResolvedValue(fullStorageData);

      render(<OfflineSync />);

      expect(screen.getByText('Storage almost full')).toBeTruthy();
      expect(screen.getByText('Clear cache to free up space')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles offline data loading failures', async () => {
      CoreLibrary.sync.getOfflineData.mockRejectedValue(
        new Error('Failed to load offline data')
      );

      render(<OfflineSync />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load offline data')).toBeTruthy();
      });
    });

    it('handles sync interruption gracefully', async () => {
      const syncPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Sync interrupted')), 100);
      });
      CoreLibrary.sync.startSync.mockReturnValue(syncPromise);

      render(<OfflineSync />);

      fireEvent.press(screen.getByText('Sync Now'));

      await waitFor(() => {
        expect(screen.getByText('Sync interrupted')).toBeTruthy();
      });
    });

    it('handles storage access errors', async () => {
      CoreLibrary.sync.clearCache.mockRejectedValue(
        new Error('Storage access denied')
      );

      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Cached Data'));
        fireEvent.press(screen.getByText('Clear All Cache'));
        fireEvent.press(screen.getByText('Confirm'));
      });

      await waitFor(() => {
        expect(screen.getByText('Storage access denied')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs sync activities for audit trail', async () => {
      CoreLibrary.audit = jest.fn();

      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync Now'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'offline_sync_started',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        details: expect.objectContaining({
          connectionType: 'wifi',
          pendingItems: 3,
        }),
      });
    });

    it('encrypts cached data at rest', async () => {
      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Cached Data'));
      });

      // Verify encryption indicators
      expect(screen.getByText('Data encrypted')).toBeTruthy();
    });

    it('requires authentication for sync operations', async () => {
      CoreLibrary.auth.requireReauth = jest.fn().mockResolvedValue(true);

      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync Now'));
      });

      expect(CoreLibrary.auth.requireReauth).toHaveBeenCalledWith('sync_operation');
    });
  });

  describe('Accessibility', () => {
    it('provides accessible sync controls', async () => {
      render(<OfflineSync />);

      const syncButton = screen.getByText('Sync Now');
      expect(syncButton.props.accessible).toBe(true);
      expect(syncButton.props.accessibilityLabel).toBe(
        'Start manual synchronization with server'
      );
    });

    it('announces sync status changes', async () => {
      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync Now'));
      });

      expect(screen.getByText('Synchronization started')).toBeTruthy();
      expect(screen.getByText('Synchronization completed successfully')).toBeTruthy();
    });

    it('supports keyboard navigation for sync settings', async () => {
      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Auto-Sync Settings'));
      });

      const enableSwitch = screen.getByText('Enable Auto-Sync');
      enableSwitch.focus();

      expect(enableSwitch).toHaveFocus();
    });
  });

  describe('Performance', () => {
    it('optimizes sync for low-bandwidth connections', async () => {
      CoreLibrary.network.getConnectionType.mockReturnValue('cellular');

      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync Now'));
      });

      expect(CoreLibrary.sync.startSync).toHaveBeenCalledWith(
        expect.objectContaining({
          optimizeForLowBandwidth: true,
          compressData: true,
        })
      );
    });

    it('batches sync operations for efficiency', async () => {
      const largePendingData = {
        ...mockOfflineData,
        pendingUploads: Array(50).fill().map((_, i) => ({
          id: `upload-${i}`,
          type: 'vital_signs',
          data: { patientId: `pat-${i % 10}`, readings: {} },
          timestamp: '2024-03-15T08:30:00Z',
          retryCount: 0,
        })),
      };

      CoreLibrary.sync.getOfflineData.mockResolvedValue(largePendingData);

      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync Now'));
      });

      expect(CoreLibrary.sync.startSync).toHaveBeenCalledWith(
        expect.objectContaining({
          batchSize: 10,
          parallelUploads: 3,
        })
      );
    });

    it('prioritizes critical data during sync', async () => {
      render(<OfflineSync />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Sync Now'));
      });

      expect(CoreLibrary.sync.startSync).toHaveBeenCalledWith(
        expect.objectContaining({
          priorityOrder: ['emergency_data', 'clinical_records', 'appointments', 'admin_data'],
        })
      );
    });
  });
});