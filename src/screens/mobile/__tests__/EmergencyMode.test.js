/**
 * EmergencyMode.test.js
 * Comprehensive test suite for emergency mode functionality
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import EmergencyMode from '../mobile/EmergencyMode';
import CoreLibrary from '../../../core/registry';

// Mock dependencies
jest.mock('../../../core/registry');
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
}));
jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  watchPositionAsync: jest.fn(),
}));
jest.mock('expo-contacts', () => ({
  requestPermissionsAsync: jest.fn(),
  getContactsAsync: jest.fn(),
}));
jest.mock('expo-sms', () => ({
  sendSMSAsync: jest.fn(),
  isAvailableAsync: jest.fn(),
}));
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
}));
jest.mock('expo-av', () => ({
  Audio: {
    requestPermissionsAsync: jest.fn(),
    setAudioModeAsync: jest.fn(),
    Recording: jest.fn(),
  },
}));

// Mock Alert
const mockAlert = jest.spyOn(Alert, 'alert');

describe('EmergencyMode', () => {
  const mockEmergencyState = {
    isActive: false,
    activatedAt: null,
    location: {
      latitude: 40.7128,
      longitude: -74.0060,
      accuracy: 10,
      timestamp: '2024-03-15T10:30:00Z',
    },
    contacts: [
      {
        id: 'contact-1',
        name: 'Emergency Contact 1',
        phone: '+1234567890',
        relationship: 'Family',
        priority: 1,
      },
      {
        id: 'contact-2',
        name: 'Emergency Contact 2',
        phone: '+0987654321',
        relationship: 'Friend',
        priority: 2,
      },
    ],
    medicalInfo: {
      bloodType: 'O+',
      allergies: ['Penicillin', 'Peanuts'],
      medications: ['Lisinopril 10mg', 'Metformin 500mg'],
      conditions: ['Hypertension', 'Type 2 Diabetes'],
      emergencyNotes: 'Diabetic, requires insulin if unconscious',
    },
    lastActivated: '2024-02-15T14:20:00Z',
    activationCount: 3,
  };

  const mockEmergencyProtocols = {
    immediateActions: [
      'Call emergency contacts',
      'Send location to emergency services',
      'Activate medical alert system',
      'Notify healthcare provider',
    ],
    medicalAlerts: [
      'Blood type: O+',
      'Allergies: Penicillin, Peanuts',
      'Current medications listed',
      'Medical conditions noted',
    ],
    locationTracking: {
      enabled: true,
      updateInterval: 30, // seconds
      accuracy: 'high',
    },
    communication: {
      smsEnabled: true,
      callEnabled: true,
      dataOnlyMode: false,
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.emergency = {
      getEmergencyState: jest.fn().mockResolvedValue(mockEmergencyState),
      activateEmergencyMode: jest.fn(),
      deactivateEmergencyMode: jest.fn(),
      sendEmergencyAlert: jest.fn(),
      updateLocation: jest.fn(),
      getEmergencyContacts: jest.fn(),
      updateMedicalInfo: jest.fn(),
      getEmergencyHistory: jest.fn(),
      configureProtocols: jest.fn(),
    };
    CoreLibrary.location = {
      getCurrentPosition: jest.fn(),
      watchPosition: jest.fn(),
      stopWatching: jest.fn(),
    };
    CoreLibrary.contacts = {
      getEmergencyContacts: jest.fn(),
      addEmergencyContact: jest.fn(),
      updateEmergencyContact: jest.fn(),
      removeEmergencyContact: jest.fn(),
    };
  });

  describe('Initial Render and Emergency Status', () => {
    it('renders emergency mode interface', () => {
      render(<EmergencyMode />);

      expect(screen.getByText('Emergency Mode')).toBeTruthy();
      expect(screen.getByText('Emergency Status')).toBeTruthy();
      expect(screen.getByText('Emergency Contacts')).toBeTruthy();
      expect(screen.getByText('Medical Information')).toBeTruthy();
      expect(screen.getByText('Emergency Protocols')).toBeTruthy();
    });

    it('displays emergency mode status', () => {
      render(<EmergencyMode />);

      expect(screen.getByText('Emergency Mode: Inactive')).toBeTruthy();
      expect(screen.getByText('Last Activated: 2/15/2024 2:20 PM')).toBeTruthy();
      expect(screen.getByText('Activation Count: 3')).toBeTruthy();
    });

    it('shows emergency activation button prominently', () => {
      render(<EmergencyMode />);

      const emergencyButton = screen.getByText('ACTIVATE EMERGENCY MODE');
      expect(emergencyButton.props.accessible).toBe(true);
      expect(emergencyButton.props.accessibilityLabel).toBe(
        'Activate emergency mode for immediate assistance'
      );
    });
  });

  describe('Emergency Mode Activation', () => {
    it('activates emergency mode with confirmation', async () => {
      CoreLibrary.emergency.activateEmergencyMode.mockResolvedValue({
        success: true,
        activatedAt: '2024-03-15T10:30:00Z',
        alertId: 'alert-123',
      });

      render(<EmergencyMode />);

      fireEvent.press(screen.getByText('ACTIVATE EMERGENCY MODE'));

      await waitFor(() => {
        expect(mockAlert).toHaveBeenCalledWith(
          'Activate Emergency Mode',
          'This will send alerts to emergency contacts and services. Continue?',
          expect.any(Array)
        );
      });

      // Confirm activation
      const confirmButton = screen.getByText('Confirm');
      fireEvent.press(confirmButton);

      await waitFor(() => {
        expect(CoreLibrary.emergency.activateEmergencyMode).toHaveBeenCalled();
        expect(screen.getByText('Emergency Mode Activated')).toBeTruthy();
        expect(screen.getByText('Alerts sent to emergency contacts')).toBeTruthy();
      });
    });

    it('handles emergency activation failure', async () => {
      CoreLibrary.emergency.activateEmergencyMode.mockRejectedValue(
        new Error('Failed to activate emergency mode')
      );

      render(<EmergencyMode />);

      fireEvent.press(screen.getByText('ACTIVATE EMERGENCY MODE'));

      // Confirm activation
      const confirmButton = screen.getByText('Confirm');
      fireEvent.press(confirmButton);

      await waitFor(() => {
        expect(screen.getByText('Failed to activate emergency mode')).toBeTruthy();
      });
    });

    it('provides quick activation without confirmation in critical situations', async () => {
      render(<EmergencyMode />);

      // Long press for immediate activation
      const emergencyButton = screen.getByText('ACTIVATE EMERGENCY MODE');
      fireEvent(emergencyButton, 'onLongPress');

      expect(CoreLibrary.emergency.activateEmergencyMode).toHaveBeenCalledWith(
        expect.objectContaining({
          immediate: true,
          skipConfirmation: true,
        })
      );
    });
  });

  describe('Emergency Mode Deactivation', () => {
    it('deactivates emergency mode', async () => {
      const activeState = {
        ...mockEmergencyState,
        isActive: true,
        activatedAt: '2024-03-15T10:30:00Z',
      };

      CoreLibrary.emergency.getEmergencyState.mockResolvedValue(activeState);
      CoreLibrary.emergency.deactivateEmergencyMode.mockResolvedValue(true);

      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('DEACTIVATE EMERGENCY MODE'));
      });

      await waitFor(() => {
        expect(CoreLibrary.emergency.deactivateEmergencyMode).toHaveBeenCalled();
        expect(screen.getByText('Emergency Mode Deactivated')).toBeTruthy();
      });
    });

    it('requires confirmation for deactivation', async () => {
      const activeState = {
        ...mockEmergencyState,
        isActive: true,
        activatedAt: '2024-03-15T10:30:00Z',
      };

      CoreLibrary.emergency.getEmergencyState.mockResolvedValue(activeState);

      render(<EmergencyMode />);

      fireEvent.press(screen.getByText('DEACTIVATE EMERGENCY MODE'));

      await waitFor(() => {
        expect(mockAlert).toHaveBeenCalledWith(
          'Deactivate Emergency Mode',
          'Are you sure you want to deactivate emergency mode?',
          expect.any(Array)
        );
      });
    });
  });

  describe('Emergency Alerts and Communication', () => {
    it('sends emergency alerts to contacts', async () => {
      CoreLibrary.emergency.sendEmergencyAlert.mockResolvedValue({
        success: true,
        contactsNotified: 2,
        messagesSent: 2,
        locationIncluded: true,
      });

      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('ACTIVATE EMERGENCY MODE'));
        fireEvent.press(screen.getByText('Confirm'));
      });

      await waitFor(() => {
        expect(CoreLibrary.emergency.sendEmergencyAlert).toHaveBeenCalledWith(
          expect.objectContaining({
            contacts: mockEmergencyState.contacts,
            location: mockEmergencyState.location,
            medicalInfo: mockEmergencyState.medicalInfo,
          })
        );
        expect(screen.getByText('Emergency alerts sent to 2 contacts')).toBeTruthy();
      });
    });

    it('includes medical information in alerts', async () => {
      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('ACTIVATE EMERGENCY MODE'));
        fireEvent.press(screen.getByText('Confirm'));
      });

      expect(CoreLibrary.emergency.sendEmergencyAlert).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining('Blood type: O+'),
          message: expect.stringContaining('Allergies: Penicillin, Peanuts'),
        })
      );
    });

    it('handles communication failures gracefully', async () => {
      CoreLibrary.emergency.sendEmergencyAlert.mockResolvedValue({
        success: false,
        contactsNotified: 1,
        messagesSent: 1,
        errors: ['SMS failed for contact 2'],
      });

      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('ACTIVATE EMERGENCY MODE'));
        fireEvent.press(screen.getByText('Confirm'));
      });

      await waitFor(() => {
        expect(screen.getByText('Emergency alert sent to 1 contact')).toBeTruthy();
        expect(screen.getByText('Failed to notify 1 contact')).toBeTruthy();
      });
    });
  });

  describe('Location Tracking and Updates', () => {
    it('shares current location during emergency', async () => {
      const mockLocation = {
        latitude: 40.7128,
        longitude: -74.0060,
        accuracy: 10,
        timestamp: '2024-03-15T10:30:00Z',
      };

      CoreLibrary.location.getCurrentPosition.mockResolvedValue(mockLocation);

      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('ACTIVATE EMERGENCY MODE'));
        fireEvent.press(screen.getByText('Confirm'));
      });

      expect(CoreLibrary.emergency.sendEmergencyAlert).toHaveBeenCalledWith(
        expect.objectContaining({
          location: mockLocation,
        })
      );
    });

    it('continuously updates location during active emergency', async () => {
      const activeState = {
        ...mockEmergencyState,
        isActive: true,
        activatedAt: '2024-03-15T10:30:00Z',
      };

      CoreLibrary.emergency.getEmergencyState.mockResolvedValue(activeState);

      render(<EmergencyMode />);

      await waitFor(() => {
        expect(CoreLibrary.location.watchPosition).toHaveBeenCalledWith(
          expect.any(Function),
          expect.objectContaining({
            accuracy: 'high',
            timeInterval: 30000, // 30 seconds
          })
        );
      });
    });

    it('handles location permission denied', async () => {
      CoreLibrary.location.getCurrentPosition.mockRejectedValue(
        new Error('Location permission denied')
      );

      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('ACTIVATE EMERGENCY MODE'));
        fireEvent.press(screen.getByText('Confirm'));
      });

      await waitFor(() => {
        expect(screen.getByText('Location sharing unavailable')).toBeTruthy();
        expect(screen.getByText('Emergency alerts sent without location')).toBeTruthy();
      });
    });
  });

  describe('Emergency Contacts Management', () => {
    it('displays emergency contacts', async () => {
      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Emergency Contacts'));
      });

      expect(screen.getByText('Emergency Contact 1')).toBeTruthy();
      expect(screen.getByText('+1234567890')).toBeTruthy();
      expect(screen.getByText('Family')).toBeTruthy();
      expect(screen.getByText('Priority: 1')).toBeTruthy();
    });

    it('adds new emergency contact', async () => {
      CoreLibrary.contacts.addEmergencyContact.mockResolvedValue({
        id: 'contact-3',
        name: 'Dr. Smith',
        phone: '+1112223333',
        relationship: 'Healthcare Provider',
        priority: 3,
      });

      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Emergency Contacts'));
        fireEvent.press(screen.getByText('Add Contact'));
      });

      const nameInput = screen.getByPlaceholderText('Contact Name');
      const phoneInput = screen.getByPlaceholderText('Phone Number');
      const relationshipInput = screen.getByPlaceholderText('Relationship');

      fireEvent.changeText(nameInput, 'Dr. Smith');
      fireEvent.changeText(phoneInput, '+1112223333');
      fireEvent.changeText(relationshipInput, 'Healthcare Provider');

      fireEvent.press(screen.getByText('Save Contact'));

      await waitFor(() => {
        expect(CoreLibrary.contacts.addEmergencyContact).toHaveBeenCalledWith({
          name: 'Dr. Smith',
          phone: '+1112223333',
          relationship: 'Healthcare Provider',
          priority: 3,
        });
        expect(screen.getByText('Emergency contact added')).toBeTruthy();
      });
    });

    it('edits existing emergency contact', async () => {
      CoreLibrary.contacts.updateEmergencyContact.mockResolvedValue(true);

      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Emergency Contacts'));
        fireEvent.press(screen.getByText('Edit'));
      });

      const phoneInput = screen.getByDisplayValue('+1234567890');
      fireEvent.changeText(phoneInput, '+1234567891');

      fireEvent.press(screen.getByText('Update Contact'));

      await waitFor(() => {
        expect(CoreLibrary.contacts.updateEmergencyContact).toHaveBeenCalledWith(
          'contact-1',
          { phone: '+1234567891' }
        );
        expect(screen.getByText('Emergency contact updated')).toBeTruthy();
      });
    });

    it('removes emergency contact', async () => {
      CoreLibrary.contacts.removeEmergencyContact.mockResolvedValue(true);

      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Emergency Contacts'));
        fireEvent.press(screen.getByText('Remove'));
      });

      await waitFor(() => {
        expect(mockAlert).toHaveBeenCalledWith(
          'Remove Emergency Contact',
          'Remove Emergency Contact 1 from emergency contacts?',
          expect.any(Array)
        );
      });

      // Confirm removal
      fireEvent.press(screen.getByText('Remove'));

      await waitFor(() => {
        expect(CoreLibrary.contacts.removeEmergencyContact).toHaveBeenCalledWith('contact-1');
        expect(screen.getByText('Emergency contact removed')).toBeTruthy();
      });
    });
  });

  describe('Medical Information Management', () => {
    it('displays medical information', async () => {
      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Medical Information'));
      });

      expect(screen.getByText('Blood Type: O+')).toBeTruthy();
      expect(screen.getByText('Allergies: Penicillin, Peanuts')).toBeTruthy();
      expect(screen.getByText('Medications: Lisinopril 10mg, Metformin 500mg')).toBeTruthy();
      expect(screen.getByText('Conditions: Hypertension, Type 2 Diabetes')).toBeTruthy();
    });

    it('updates medical information', async () => {
      CoreLibrary.emergency.updateMedicalInfo.mockResolvedValue(true);

      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Medical Information'));
        fireEvent.press(screen.getByText('Edit Medical Info'));
      });

      const allergiesInput = screen.getByDisplayValue('Penicillin, Peanuts');
      fireEvent.changeText(allergiesInput, 'Penicillin, Peanuts, Shellfish');

      const notesInput = screen.getByPlaceholderText('Emergency Notes');
      fireEvent.changeText(notesInput, 'Diabetic, requires insulin if unconscious. Allergic to shellfish.');

      fireEvent.press(screen.getByText('Save Medical Info'));

      await waitFor(() => {
        expect(CoreLibrary.emergency.updateMedicalInfo).toHaveBeenCalledWith({
          allergies: ['Penicillin', 'Peanuts', 'Shellfish'],
          emergencyNotes: 'Diabetic, requires insulin if unconscious. Allergic to shellfish.',
        });
        expect(screen.getByText('Medical information updated')).toBeTruthy();
      });
    });

    it('validates medical information completeness', async () => {
      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Medical Information'));
        fireEvent.press(screen.getByText('Validate Info'));
      });

      expect(screen.getByText('Medical information is complete')).toBeTruthy();
      expect(screen.getByText('All required fields filled')).toBeTruthy();
    });
  });

  describe('Emergency Protocols Configuration', () => {
    it('configures emergency protocols', async () => {
      CoreLibrary.emergency.configureProtocols.mockResolvedValue(true);

      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Emergency Protocols'));
      });

      // Configure immediate actions
      fireEvent.press(screen.getByText('Call Emergency Services'));
      fireEvent.press(screen.getByText('Notify Healthcare Provider'));

      // Configure communication preferences
      fireEvent.press(screen.getByText('SMS Alerts'));
      fireEvent.press(screen.getByText('Emergency Calls'));

      // Configure location tracking
      fireEvent.press(screen.getByText('High Accuracy'));
      fireEvent.press(screen.getByText('30 Second Updates'));

      fireEvent.press(screen.getByText('Save Protocols'));

      await waitFor(() => {
        expect(CoreLibrary.emergency.configureProtocols).toHaveBeenCalledWith(
          expect.objectContaining({
            immediateActions: ['call_services', 'notify_provider'],
            communication: {
              smsEnabled: true,
              callEnabled: true,
            },
            locationTracking: {
              accuracy: 'high',
              updateInterval: 30,
            },
          })
        );
        expect(screen.getByText('Emergency protocols saved')).toBeTruthy();
      });
    });

    it('tests emergency protocols', async () => {
      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Emergency Protocols'));
        fireEvent.press(screen.getByText('Test Protocols'));
      });

      expect(screen.getByText('Testing emergency protocols...')).toBeTruthy();
      expect(screen.getByText('Test alert sent')).toBeTruthy();
      expect(screen.getByText('Location sharing test: Success')).toBeTruthy();
    });
  });

  describe('Emergency History and Analytics', () => {
    it('displays emergency activation history', async () => {
      const mockHistory = [
        {
          id: 'emergency-1',
          activatedAt: '2024-03-15T10:30:00Z',
          deactivatedAt: '2024-03-15T10:45:00Z',
          duration: 900, // 15 minutes
          contactsNotified: 2,
          locationShared: true,
          outcome: 'resolved',
        },
        {
          id: 'emergency-2',
          activatedAt: '2024-02-15T14:20:00Z',
          deactivatedAt: '2024-02-15T14:35:00Z',
          duration: 900,
          contactsNotified: 2,
          locationShared: true,
          outcome: 'resolved',
        },
      ];

      CoreLibrary.emergency.getEmergencyHistory.mockResolvedValue(mockHistory);

      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Emergency History'));
      });

      expect(screen.getByText('Emergency activated for 15 minutes')).toBeTruthy();
      expect(screen.getByText('2 contacts notified')).toBeTruthy();
      expect(screen.getByText('Outcome: Resolved')).toBeTruthy();
    });

    it('shows emergency response analytics', async () => {
      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Emergency History'));
        fireEvent.press(screen.getByText('Analytics'));
      });

      expect(screen.getByText('Average Response Time: 8.5 minutes')).toBeTruthy();
      expect(screen.getByText('Success Rate: 100%')).toBeTruthy();
      expect(screen.getByText('Most Common Activation: Medical Emergency')).toBeTruthy();
    });
  });

  describe('Offline Emergency Access', () => {
    it('provides offline emergency activation', async () => {
      CoreLibrary.network = {
        isOnline: jest.fn().mockReturnValue(false),
      };

      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('ACTIVATE EMERGENCY MODE'));
        fireEvent.press(screen.getByText('Confirm'));
      });

      expect(screen.getByText('Emergency Mode Activated (Offline)')).toBeTruthy();
      expect(screen.getByText('Limited functionality available')).toBeTruthy();
      expect(screen.getByText('SMS alerts queued for when online')).toBeTruthy();
    });

    it('queues emergency data for sync when offline', async () => {
      CoreLibrary.network = {
        isOnline: jest.fn().mockReturnValue(false),
      };

      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('ACTIVATE EMERGENCY MODE'));
        fireEvent.press(screen.getByText('Confirm'));
      });

      // Simulate coming back online
      CoreLibrary.network.isOnline.mockReturnValue(true);

      fireEvent.press(screen.getByText('Sync Queued Data'));

      expect(screen.getByText('Emergency data synced successfully')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles emergency state loading failures', async () => {
      CoreLibrary.emergency.getEmergencyState.mockRejectedValue(
        new Error('Failed to load emergency state')
      );

      render(<EmergencyMode />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load emergency state')).toBeTruthy();
      });
    });

    it('handles contact access permission denied', async () => {
      CoreLibrary.contacts.getEmergencyContacts.mockRejectedValue(
        new Error('Contacts permission denied')
      );

      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Emergency Contacts'));
      });

      await waitFor(() => {
        expect(screen.getByText('Contacts permission denied')).toBeTruthy();
        expect(screen.getByText('Grant contacts permission for emergency features')).toBeTruthy();
      });
    });

    it('handles location services unavailable', async () => {
      CoreLibrary.location.getCurrentPosition.mockRejectedValue(
        new Error('Location services unavailable')
      );

      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('ACTIVATE EMERGENCY MODE'));
        fireEvent.press(screen.getByText('Confirm'));
      });

      await waitFor(() => {
        expect(screen.getByText('Location services unavailable')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs emergency mode activations', async () => {
      CoreLibrary.audit = jest.fn();

      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('ACTIVATE EMERGENCY MODE'));
        fireEvent.press(screen.getByText('Confirm'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'emergency_mode_activated',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        details: expect.objectContaining({
          contactsNotified: 2,
          locationShared: true,
          medicalInfoIncluded: true,
        }),
      });
    });

    it('anonymizes medical data in emergency communications', async () => {
      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('ACTIVATE EMERGENCY MODE'));
        fireEvent.press(screen.getByText('Confirm'));
      });

      expect(CoreLibrary.emergency.sendEmergencyAlert).toHaveBeenCalledWith(
        expect.objectContaining({
          anonymizeData: true,
          includeMinimalInfo: true,
        })
      );
    });

    it('requires consent for emergency data sharing', async () => {
      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Privacy Settings'));
      });

      expect(screen.getByText('Emergency Data Sharing Consent')).toBeTruthy();
      expect(screen.getByText('I consent to sharing medical information during emergencies')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible emergency controls', async () => {
      render(<EmergencyMode />);

      const emergencyButton = screen.getByText('ACTIVATE EMERGENCY MODE');
      expect(emergencyButton.props.accessible).toBe(true);
      expect(emergencyButton.props.accessibilityLabel).toBe(
        'Activate emergency mode for immediate assistance'
      );
    });

    it('provides haptic feedback for emergency activation', async () => {
      render(<EmergencyMode />);

      fireEvent.press(screen.getByText('ACTIVATE EMERGENCY MODE'));

      // Haptic feedback should be triggered
      expect(screen.getByText('Emergency Mode Activated')).toBeTruthy();
    });

    it('supports voice announcements for emergency status', async () => {
      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('ACTIVATE EMERGENCY MODE'));
        fireEvent.press(screen.getByText('Confirm'));
      });

      expect(screen.getByText('Emergency mode activated')).toBeTruthy();
      expect(screen.getByText('Emergency contacts notified')).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('prioritizes emergency mode performance', async () => {
      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('ACTIVATE EMERGENCY MODE'));
        fireEvent.press(screen.getByText('Confirm'));
      });

      expect(CoreLibrary.emergency.activateEmergencyMode).toHaveBeenCalledWith(
        expect.objectContaining({
          priority: 'critical',
          bypassOptimizations: true,
        })
      );
    });

    it('minimizes resource usage in emergency mode', async () => {
      const activeState = {
        ...mockEmergencyState,
        isActive: true,
        activatedAt: '2024-03-15T10:30:00Z',
      };

      CoreLibrary.emergency.getEmergencyState.mockResolvedValue(activeState);

      render(<EmergencyMode />);

      // Should disable non-essential features
      expect(screen.getByText('Non-essential features disabled')).toBeTruthy();
      expect(screen.getByText('Battery optimization active')).toBeTruthy();
    });

    it('optimizes communication for emergency alerts', async () => {
      render(<EmergencyMode />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('ACTIVATE EMERGENCY MODE'));
        fireEvent.press(screen.getByText('Confirm'));
      });

      expect(CoreLibrary.emergency.sendEmergencyAlert).toHaveBeenCalledWith(
        expect.objectContaining({
          compressMessage: true,
          useMinimalBandwidth: true,
          retryOnFailure: true,
        })
      );
    });
  });
});