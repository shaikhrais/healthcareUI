/**
 * TestAutomation.test.js
 * Comprehensive test suite for Test Automation functionality
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import TestAutomation from '../testing/TestAutomation';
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
jest.mock('expo-file-system', () => ({
  documentDirectory: '/documents/',
  writeAsStringAsync: jest.fn(),
  readAsStringAsync: jest.fn(),
  deleteAsync: jest.fn(),
}));

// Mock Alert
const mockAlert = jest.spyOn(Alert, 'alert');

describe('TestAutomation', () => {
  const mockTestSuites = [
    {
      id: 'suite-1',
      name: 'Authentication Tests',
      description: 'Test user authentication and authorization flows',
      testCount: 15,
      status: 'passed',
      lastRun: '2024-03-15T08:30:00Z',
      duration: 45000,
      passRate: 100,
      tags: ['authentication', 'security', 'critical'],
    },
    {
      id: 'suite-2',
      name: 'Patient Management Tests',
      description: 'Test patient data management and workflows',
      testCount: 28,
      status: 'failed',
      lastRun: '2024-03-15T09:15:00Z',
      duration: 78000,
      passRate: 89.3,
      tags: ['patient', 'data', 'workflow'],
      failedTests: ['patient-search.test.js', 'patient-update.test.js'],
    },
    {
      id: 'suite-3',
      name: 'Billing Integration Tests',
      description: 'Test billing and payment processing integration',
      testCount: 22,
      status: 'running',
      lastRun: null,
      duration: null,
      passRate: null,
      tags: ['billing', 'payment', 'integration'],
    },
  ];

  const mockTestResults = {
    suiteId: 'suite-1',
    totalTests: 15,
    passed: 15,
    failed: 0,
    skipped: 0,
    duration: 45000,
    testCases: [
      {
        id: 'auth-1',
        name: 'User login with valid credentials',
        status: 'passed',
        duration: 1200,
        error: null,
      },
      {
        id: 'auth-2',
        name: 'User login with invalid credentials',
        status: 'passed',
        duration: 800,
        error: null,
      },
      {
        id: 'auth-3',
        name: 'Password reset functionality',
        status: 'passed',
        duration: 1500,
        error: null,
      },
    ],
  };

  const mockTestExecution = {
    executionId: 'exec-123',
    status: 'running',
    startTime: '2024-03-15T10:00:00Z',
    suites: ['suite-1', 'suite-2', 'suite-3'],
    progress: {
      completed: 2,
      total: 3,
      percentage: 66.7,
    },
    currentSuite: 'suite-3',
    estimatedCompletion: '2024-03-15T10:45:00Z',
  };

  const mockCIStatus = {
    connected: true,
    provider: 'GitHub Actions',
    lastSync: '2024-03-15T09:30:00Z',
    pipelines: [
      {
        id: 'pipeline-1',
        name: 'Healthcare App CI',
        status: 'success',
        lastRun: '2024-03-15T09:00:00Z',
        duration: 180000,
        trigger: 'push',
      },
      {
        id: 'pipeline-2',
        name: 'Healthcare App CD',
        status: 'running',
        lastRun: '2024-03-15T09:30:00Z',
        duration: null,
        trigger: 'manual',
      },
    ],
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.testing = {
      getTestSuites: jest.fn().mockResolvedValue(mockTestSuites),
      runTestSuite: jest.fn().mockResolvedValue(mockTestResults),
      runAllTests: jest.fn().mockResolvedValue(mockTestExecution),
      getTestResults: jest.fn().mockResolvedValue(mockTestResults),
      getExecutionStatus: jest.fn().mockResolvedValue(mockTestExecution),
      stopExecution: jest.fn(),
      createTestSuite: jest.fn(),
      updateTestSuite: jest.fn(),
      deleteTestSuite: jest.fn(),
      getCIStatus: jest.fn().mockResolvedValue(mockCIStatus),
      triggerCI: jest.fn(),
      configureCI: jest.fn(),
      getTestReports: jest.fn(),
      exportTestResults: jest.fn(),
      scheduleTestRun: jest.fn(),
    };
  });

  describe('Initial Render and Test Suite Overview', () => {
    it('renders test automation interface', () => {
      render(<TestAutomation />);

      expect(screen.getByText('Test Automation')).toBeTruthy();
      expect(screen.getByText('Test Suites')).toBeTruthy();
      expect(screen.getByText('Test Execution')).toBeTruthy();
      expect(screen.getByText('CI/CD Integration')).toBeTruthy();
      expect(screen.getByText('Test Reports')).toBeTruthy();
    });

    it('displays test suites with status indicators', () => {
      render(<TestAutomation />);

      expect(screen.getByText('Authentication Tests')).toBeTruthy();
      expect(screen.getByText('Passed')).toBeTruthy();
      expect(screen.getByText('100%')).toBeTruthy();
      expect(screen.getByText('Patient Management Tests')).toBeTruthy();
      expect(screen.getByText('Failed')).toBeTruthy();
      expect(screen.getByText('89.3%')).toBeTruthy();
      expect(screen.getByText('Billing Integration Tests')).toBeTruthy();
      expect(screen.getByText('Running')).toBeTruthy();
    });

    it('shows test suite details and metrics', () => {
      render(<TestAutomation />);

      expect(screen.getByText('15 tests')).toBeTruthy();
      expect(screen.getByText('45.0s duration')).toBeTruthy();
      expect(screen.getByText('28 tests')).toBeTruthy();
      expect(screen.getByText('78.0s duration')).toBeTruthy();
      expect(screen.getByText('22 tests')).toBeTruthy();
    });
  });

  describe('Test Suite Management', () => {
    it('creates new test suite', async () => {
      CoreLibrary.testing.createTestSuite.mockResolvedValue({
        id: 'suite-4',
        name: 'New Test Suite',
        description: 'Created for testing',
        testCount: 0,
        status: 'created',
      });

      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Create Test Suite'));
      });

      const nameInput = screen.getByPlaceholderText('Test suite name');
      fireEvent.changeText(nameInput, 'Integration Tests');

      const descriptionInput = screen.getByPlaceholderText('Description');
      fireEvent.changeText(descriptionInput, 'Test system integrations');

      fireEvent.press(screen.getByText('Tags'));
      fireEvent.press(screen.getByText('integration'));
      fireEvent.press(screen.getByText('api'));

      fireEvent.press(screen.getByText('Create Suite'));

      await waitFor(() => {
        expect(CoreLibrary.testing.createTestSuite).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Integration Tests',
            description: 'Test system integrations',
            tags: ['integration', 'api'],
          })
        );
        expect(screen.getByText('Test suite created')).toBeTruthy();
      });
    });

    it('updates existing test suite', async () => {
      CoreLibrary.testing.updateTestSuite.mockResolvedValue({
        id: 'suite-1',
        name: 'Updated Authentication Tests',
        description: 'Updated test suite',
        tags: ['authentication', 'security', 'updated'],
      });

      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authentication Tests'));
        fireEvent.press(screen.getByText('Edit Suite'));
      });

      const descriptionInput = screen.getByDisplayValue('Test user authentication and authorization flows');
      fireEvent.changeText(descriptionInput, 'Updated authentication test suite');

      fireEvent.press(screen.getByText('Tags'));
      fireEvent.press(screen.getByText('updated'));

      fireEvent.press(screen.getByText('Update Suite'));

      await waitFor(() => {
        expect(CoreLibrary.testing.updateTestSuite).toHaveBeenCalledWith(
          'suite-1',
          expect.objectContaining({
            description: 'Updated authentication test suite',
            tags: expect.arrayContaining(['authentication', 'security', 'updated']),
          })
        );
        expect(screen.getByText('Test suite updated')).toBeTruthy();
      });
    });

    it('deletes test suite', async () => {
      CoreLibrary.testing.deleteTestSuite.mockResolvedValue(true);

      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Patient Management Tests'));
        fireEvent.press(screen.getByText('Delete Suite'));
      });

      fireEvent.press(screen.getByText('Confirm Delete'));

      await waitFor(() => {
        expect(CoreLibrary.testing.deleteTestSuite).toHaveBeenCalledWith('suite-2');
        expect(screen.getByText('Test suite deleted')).toBeTruthy();
      });
    });
  });

  describe('Test Execution', () => {
    it('runs individual test suite', async () => {
      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authentication Tests'));
        fireEvent.press(screen.getByText('Run Suite'));
      });

      expect(screen.getByText('Running Authentication Tests...')).toBeTruthy();

      await waitFor(() => {
        expect(CoreLibrary.testing.runTestSuite).toHaveBeenCalledWith('suite-1', expect.any(Object));
        expect(screen.getByText('Test suite completed')).toBeTruthy();
        expect(screen.getByText('15/15 tests passed')).toBeTruthy();
      });
    });

    it('runs all test suites', async () => {
      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Run All Tests'));
      });

      expect(screen.getByText('Running all test suites...')).toBeTruthy();

      await waitFor(() => {
        expect(CoreLibrary.testing.runAllTests).toHaveBeenCalledWith(expect.any(Object));
        expect(screen.getByText('Test execution started')).toBeTruthy();
        expect(screen.getByText('3 suites running')).toBeTruthy();
      });
    });

    it('displays test execution progress', async () => {
      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Execution'));
        fireEvent.press(screen.getByText('View Progress'));
      });

      expect(screen.getByText('Execution ID: exec-123')).toBeTruthy();
      expect(screen.getByText('Running')).toBeTruthy();
      expect(screen.getByText('2 of 3 completed')).toBeTruthy();
      expect(screen.getByText('66.7% complete')).toBeTruthy();
      expect(screen.getByText('Current: Billing Integration Tests')).toBeTruthy();
    });

    it('stops test execution', async () => {
      CoreLibrary.testing.stopExecution.mockResolvedValue({
        success: true,
        stoppedAt: '2024-03-15T10:15:00Z',
      });

      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Execution'));
        fireEvent.press(screen.getByText('Stop Execution'));
      });

      fireEvent.press(screen.getByText('Confirm Stop'));

      await waitFor(() => {
        expect(CoreLibrary.testing.stopExecution).toHaveBeenCalledWith('exec-123');
        expect(screen.getByText('Test execution stopped')).toBeTruthy();
      });
    });

    it('schedules automated test runs', async () => {
      CoreLibrary.testing.scheduleTestRun.mockResolvedValue({
        scheduleId: 'schedule-1',
        nextRun: '2024-03-16T02:00:00Z',
        frequency: 'daily',
      });

      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Execution'));
        fireEvent.press(screen.getByText('Schedule Runs'));
      });

      fireEvent.press(screen.getByText('Authentication Tests'));
      fireEvent.press(screen.getByText('Frequency'));
      fireEvent.press(screen.getByText('Daily'));

      fireEvent.press(screen.getByText('Time'));
      fireEvent.press(screen.getByText('2:00 AM'));

      fireEvent.press(screen.getByText('Schedule Run'));

      await waitFor(() => {
        expect(CoreLibrary.testing.scheduleTestRun).toHaveBeenCalledWith(
          expect.objectContaining({
            suiteId: 'suite-1',
            frequency: 'daily',
            time: '02:00',
          })
        );
        expect(screen.getByText('Test run scheduled')).toBeTruthy();
        expect(screen.getByText('Next run: March 16, 2024 at 2:00 AM')).toBeTruthy();
      });
    });
  });

  describe('Test Results and Reporting', () => {
    it('displays detailed test results', async () => {
      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Reports'));
        fireEvent.press(screen.getByText('View Results'));
      });

      fireEvent.press(screen.getByText('Authentication Tests'));

      expect(screen.getByText('Test Results: Authentication Tests')).toBeTruthy();
      expect(screen.getByText('15 total tests')).toBeTruthy();
      expect(screen.getByText('15 passed')).toBeTruthy();
      expect(screen.getByText('0 failed')).toBeTruthy();
      expect(screen.getByText('0 skipped')).toBeTruthy();
      expect(screen.getByText('45.0s total duration')).toBeTruthy();
    });

    it('shows individual test case results', async () => {
      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Reports'));
        fireEvent.press(screen.getByText('View Results'));
        fireEvent.press(screen.getByText('Authentication Tests'));
        fireEvent.press(screen.getByText('View Details'));
      });

      expect(screen.getByText('User login with valid credentials')).toBeTruthy();
      expect(screen.getByText('Passed')).toBeTruthy();
      expect(screen.getByText('1.2s')).toBeTruthy();
      expect(screen.getByText('User login with invalid credentials')).toBeTruthy();
      expect(screen.getByText('0.8s')).toBeTruthy();
    });

    it('displays failed test details', async () => {
      const failedResults = {
        ...mockTestResults,
        passed: 13,
        failed: 2,
        testCases: [
          ...mockTestResults.testCases,
          {
            id: 'auth-4',
            name: 'Biometric authentication',
            status: 'failed',
            duration: 2000,
            error: 'Biometric sensor not available on test device',
          },
          {
            id: 'auth-5',
            name: 'Multi-factor authentication',
            status: 'failed',
            duration: 1500,
            error: 'SMS service timeout',
          },
        ],
      };

      CoreLibrary.testing.getTestResults.mockResolvedValue(failedResults);

      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Reports'));
        fireEvent.press(screen.getByText('View Results'));
        fireEvent.press(screen.getByText('Patient Management Tests'));
      });

      expect(screen.getByText('Biometric authentication')).toBeTruthy();
      expect(screen.getByText('Failed')).toBeTruthy();
      expect(screen.getByText('Biometric sensor not available on test device')).toBeTruthy();
      expect(screen.getByText('Multi-factor authentication')).toBeTruthy();
      expect(screen.getByText('SMS service timeout')).toBeTruthy();
    });

    it('exports test results', async () => {
      CoreLibrary.testing.exportTestResults.mockResolvedValue({
        success: true,
        filePath: '/documents/test-results-2024-03-15.json',
        format: 'json',
      });

      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Reports'));
        fireEvent.press(screen.getByText('Export Results'));
      });

      fireEvent.press(screen.getByText('Authentication Tests'));
      fireEvent.press(screen.getByText('Format'));
      fireEvent.press(screen.getByText('JSON'));

      fireEvent.press(screen.getByText('Export'));

      await waitFor(() => {
        expect(CoreLibrary.testing.exportTestResults).toHaveBeenCalledWith(
          'suite-1',
          'json'
        );
        expect(screen.getByText('Test results exported')).toBeTruthy();
        expect(screen.getByText('File saved to downloads')).toBeTruthy();
      });
    });

    it('generates test summary reports', async () => {
      const summaryReport = {
        totalSuites: 3,
        totalTests: 65,
        overallPassRate: 94.6,
        totalDuration: 121000,
        coverage: 87.3,
        trends: {
          passRate: 'increasing',
          duration: 'stable',
          coverage: 'increasing',
        },
      };

      CoreLibrary.testing.getTestReports.mockResolvedValue(summaryReport);

      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Reports'));
        fireEvent.press(screen.getByText('Summary Report'));
      });

      expect(screen.getByText('Test Summary Report')).toBeTruthy();
      expect(screen.getByText('3 test suites')).toBeTruthy();
      expect(screen.getByText('65 total tests')).toBeTruthy();
      expect(screen.getByText('94.6% pass rate')).toBeTruthy();
      expect(screen.getByText('87.3% coverage')).toBeTruthy();
      expect(screen.getByText('2m 1s total duration')).toBeTruthy();
    });
  });

  describe('CI/CD Integration', () => {
    it('displays CI/CD pipeline status', async () => {
      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('CI/CD Integration'));
      });

      expect(screen.getByText('GitHub Actions')).toBeTruthy();
      expect(screen.getByText('Connected')).toBeTruthy();
      expect(screen.getByText('Healthcare App CI')).toBeTruthy();
      expect(screen.getByText('Success')).toBeTruthy();
      expect(screen.getByText('Healthcare App CD')).toBeTruthy();
      expect(screen.getByText('Running')).toBeTruthy();
    });

    it('triggers CI pipeline manually', async () => {
      CoreLibrary.testing.triggerCI.mockResolvedValue({
        success: true,
        pipelineId: 'pipeline-1',
        runId: 'run-456',
        status: 'triggered',
      });

      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('CI/CD Integration'));
        fireEvent.press(screen.getByText('Healthcare App CI'));
        fireEvent.press(screen.getByText('Trigger Pipeline'));
      });

      await waitFor(() => {
        expect(CoreLibrary.testing.triggerCI).toHaveBeenCalledWith('pipeline-1');
        expect(screen.getByText('CI pipeline triggered')).toBeTruthy();
        expect(screen.getByText('Run ID: run-456')).toBeTruthy();
      });
    });

    it('configures CI/CD settings', async () => {
      CoreLibrary.testing.configureCI.mockResolvedValue({
        success: true,
        settings: {
          autoTrigger: true,
          branchProtection: true,
          requiredChecks: ['lint', 'test', 'build'],
        },
      });

      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('CI/CD Integration'));
        fireEvent.press(screen.getByText('Configure CI'));
      });

      fireEvent.press(screen.getByText('Auto-trigger on push'));
      fireEvent.press(screen.getByText('Branch protection'));
      fireEvent.press(screen.getByText('Required checks'));
      fireEvent.press(screen.getByText('lint'));
      fireEvent.press(screen.getByText('test'));
      fireEvent.press(screen.getByText('build'));

      fireEvent.press(screen.getByText('Save Configuration'));

      await waitFor(() => {
        expect(CoreLibrary.testing.configureCI).toHaveBeenCalledWith(
          expect.objectContaining({
            autoTrigger: true,
            branchProtection: true,
            requiredChecks: ['lint', 'test', 'build'],
          })
        );
        expect(screen.getByText('CI configuration saved')).toBeTruthy();
      });
    });
  });

  describe('Error Handling', () => {
    it('handles test execution failures', async () => {
      CoreLibrary.testing.runTestSuite.mockRejectedValue(
        new Error('Test environment not available')
      );

      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authentication Tests'));
        fireEvent.press(screen.getByText('Run Suite'));
      });

      await waitFor(() => {
        expect(screen.getByText('Test environment not available')).toBeTruthy();
      });
    });

    it('handles CI/CD connection failures', async () => {
      CoreLibrary.testing.getCIStatus.mockRejectedValue(
        new Error('CI/CD service unreachable')
      );

      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('CI/CD Integration'));
      });

      await waitFor(() => {
        expect(screen.getByText('CI/CD service unreachable')).toBeTruthy();
      });
    });

    it('handles test suite creation failures', async () => {
      CoreLibrary.testing.createTestSuite.mockRejectedValue(
        new Error('Test suite name already exists')
      );

      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Create Test Suite'));
        fireEvent.press(screen.getByText('Create Suite'));
      });

      await waitFor(() => {
        expect(screen.getByText('Test suite name already exists')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs test automation activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authentication Tests'));
        fireEvent.press(screen.getByText('Run Suite'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'test_execution_start',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        details: expect.objectContaining({
          suiteId: 'suite-1',
          suiteName: 'Authentication Tests',
        }),
      });
    });

    it('encrypts test data and results', async () => {
      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Security Settings'));
      });

      expect(screen.getByText('Test data encrypted')).toBeTruthy();
      expect(screen.getByText('Test results encrypted at rest')).toBeTruthy();
      expect(screen.getByText('Secure test environment')).toBeTruthy();
    });

    it('requires consent for automated testing', async () => {
      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Privacy Settings'));
      });

      expect(screen.getByText('Automated Testing Consent Required')).toBeTruthy();
      expect(screen.getByText('I consent to automated testing of health data')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible test automation controls', async () => {
      render(<TestAutomation />);

      const runButton = screen.getByText('Run Suite');
      expect(runButton.props.accessible).toBe(true);
      expect(runButton.props.accessibilityLabel).toBe(
        'Run test suite and display results'
      );
    });

    it('announces test execution status changes', async () => {
      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Authentication Tests'));
        fireEvent.press(screen.getByText('Run Suite'));
      });

      expect(screen.getByText('Test suite execution started')).toBeTruthy();
      expect(screen.getByText('Test suite execution completed')).toBeTruthy();
    });

    it('supports keyboard navigation for test settings', async () => {
      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Settings'));
      });

      const reportsButton = screen.getByText('Test Reports');
      reportsButton.focus();

      expect(reportsButton).toHaveFocus();
    });
  });

  describe('Performance', () => {
    it('optimizes test execution performance', async () => {
      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Execution'));
        fireEvent.press(screen.getByText('Performance Settings'));
      });

      expect(screen.getByText('Parallel test execution enabled')).toBeTruthy();
      expect(screen.getByText('Test result caching')).toBeTruthy();
      expect(screen.getByText('Resource pooling')).toBeTruthy();
    });

    it('handles large test suite execution', async () => {
      const largeExecution = {
        ...mockTestExecution,
        suites: Array.from({ length: 50 }, (_, i) => `suite-${i + 1}`),
        progress: {
          completed: 25,
          total: 50,
          percentage: 50,
        },
      };

      CoreLibrary.testing.getExecutionStatus.mockResolvedValue(largeExecution);

      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Execution'));
        fireEvent.press(screen.getByText('View Progress'));
      });

      expect(screen.getByText('50 test suites')).toBeTruthy();
      expect(screen.getByText('25 of 50 completed')).toBeTruthy();
      expect(screen.getByText('Virtualized list enabled')).toBeTruthy();
    });

    it('monitors test execution resources', async () => {
      render(<TestAutomation />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Test Execution'));
        fireEvent.press(screen.getByText('Resource Monitor'));
      });

      expect(screen.getByText('CPU Usage: 45%')).toBeTruthy();
      expect(screen.getByText('Memory Usage: 2.1 GB')).toBeTruthy();
      expect(screen.getByText('Network I/O: 15 MB/s')).toBeTruthy();
      expect(screen.getByText('Active Threads: 8')).toBeTruthy();
    });
  });
});