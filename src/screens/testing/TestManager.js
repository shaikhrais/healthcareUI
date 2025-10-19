/**
 * TestManager.js
 * Simplified test management screen for running and monitoring healthcare application tests
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import CoreLibrary from '../../core/registry';

// Safely get screen dimensions with fallback for testing
const getScreenDimensions = () => {
  try {
    return Dimensions.get('window');
  } catch (error) {
    // Fallback for testing environments
    return { width: 375, height: 667 };
  }
};

const { width, height } = getScreenDimensions();

// Test suites configuration
const TEST_SUITES = [
  {
    id: 'authentication',
    name: 'Authentication Tests',
    description: 'User registration, login, profile management, and MFA',
    testFiles: [
      'RegistrationScreen.test.js',
      'LoginScreen.test.js',
      'ProfileManagementScreen.test.js',
      'PatientProfileCreationScreen.test.js',
    ],
    category: 'core',
    estimatedTime: 45,
  },
  {
    id: 'patient-management',
    name: 'Patient Management Tests',
    description: 'Patient profiles, medical records, insurance, and search',
    testFiles: [
      'MedicalRecordsScreen.test.js',
      'MedicalHistoryScreen.test.js',
      'InsuranceManagementScreen.test.js',
      'PatientSearchScreen.test.js',
      'PatientDocumentUploadScreen.test.js',
    ],
    category: 'core',
    estimatedTime: 60,
  },
  {
    id: 'scheduling',
    name: 'Appointment Tests',
    description: 'Appointment booking, calendar, provider availability',
    testFiles: [
      'AppointmentBookingScreen.test.js',
      'CalendarViewScreen.test.js',
      'ProviderAvailabilityScreen.test.js',
    ],
    category: 'core',
    estimatedTime: 75,
  },
  {
    id: 'charting',
    name: 'Charting Tests',
    description: 'SOAP notes, vitals, templates, assessments',
    testFiles: [
      'SOAPNotesInterface.test.js',
      'VitalsRecording.test.js',
      'ClinicalNoteTemplates.test.js',
    ],
    category: 'clinical',
    estimatedTime: 90,
  },
  {
    id: 'billing',
    name: 'Payment Tests',
    description: 'Billing interface, payments, claims, insurance verification',
    testFiles: [
      'BillingInterface.test.js',
      'PaymentProcessing.test.js',
      'ClaimsManagement.test.js',
    ],
    category: 'financial',
    estimatedTime: 80,
  },
  {
    id: 'reporting',
    name: 'Reporting Tests',
    description: 'Analytics, dashboard, metrics, and business intelligence',
    testFiles: [
      'AnalyticsDashboard.test.js',
      'ReportGeneration.test.js',
      'MetricsTracking.test.js',
    ],
    category: 'analytics',
    estimatedTime: 70,
  },
  {
    id: 'security',
    name: 'Security Tests',
    description: 'Access control, audit logs, data protection, compliance',
    testFiles: [
      'AccessControl.test.js',
      'AuditLogging.test.js',
      'DataEncryption.test.js',
      'ComplianceValidation.test.js',
    ],
    category: 'security',
    estimatedTime: 85,
  },
  {
    id: 'integration',
    name: 'Integration Tests',
    description: 'API integrations, third-party services, data sync',
    testFiles: [
      'ExternalAPI.test.js',
      'DataSynchronization.test.js',
      'ThirdPartyServices.test.js',
    ],
    category: 'integration',
    estimatedTime: 95,
  },
  {
    id: 'performance',
    name: 'Performance Tests',
    description: 'Load testing, stress testing, memory optimization',
    testFiles: [
      'LoadTesting.test.js',
      'MemoryOptimization.test.js',
      'ResponseTime.test.js',
    ],
    category: 'performance',
    estimatedTime: 100,
  },
];

const TestManager = () => {
  const [testResults, setTestResults] = useState({});
  const [runningTests, setRunningTests] = useState(new Set());
  const [isRunningAll, setIsRunningAll] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [totalTestsRun, setTotalTestsRun] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [expandedSuites, setExpandedSuites] = useState(new Set());

  // Toggle suite expansion
  const toggleSuiteExpansion = (suiteId) => {
    setExpandedSuites(prev => {
      const updated = new Set(prev);
      if (updated.has(suiteId)) {
        updated.delete(suiteId);
      } else {
        updated.add(suiteId);
      }
      return updated;
    });
  };

  // Calculate total tests
  const getTotalTests = () => {
    return TEST_SUITES.reduce((total, suite) => total + suite.testFiles.length, 0);
  };

  // Calculate passed and failed tests
  const getTestCounts = () => {
    let passed = 0;
    let failed = 0;
    
    Object.values(testResults).forEach(result => {
      passed += result.passed || 0;
      failed += result.failed || 0;
    });
    
    return { passed, failed, total: totalTestsRun };
  };

  // Initialize test results
  useEffect(() => {
    const initializeResults = () => {
      const initialResults = {};
      TEST_SUITES.forEach(suite => {
        initialResults[suite.id] = {
          status: 'not_run',
          lastRun: null,
          duration: null,
          passed: 0,
          failed: 0,
          total: suite.testFiles.length,
          results: {},
        };
      });
      setTestResults(initialResults);
    };

    initializeResults();
  }, []);

  // Simulate test execution
  const simulateTestExecution = async (suite) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, suite.estimatedTime * 10));

    // Mock test results
    return suite.testFiles.map((file, index) => {
      const passed = Math.random() > 0.2; // 80% pass rate
      return {
        file,
        status: passed ? 'passed' : 'failed',
        duration: Math.floor(Math.random() * 1000) + 100,
        error: passed ? null : `Mock error in ${file}`,
      };
    });
  };

  // Run individual test suite
  const runTestSuite = useCallback(async (suiteId) => {
    const suite = TEST_SUITES.find(s => s.id === suiteId);
    if (!suite || runningTests.has(suiteId)) return;

    setRunningTests(prev => new Set([...prev, suiteId]));
    const startTime = Date.now();

    try {
      // Update state to running
      setTestResults(prev => ({
        ...prev,
        [suiteId]: {
          ...prev[suiteId],
          status: 'running',
          lastRun: new Date().toISOString(),
        }
      }));

      // Execute tests
      const results = await simulateTestExecution(suite);
      const duration = Date.now() - startTime;
      
      const passed = results.filter(r => r.status === 'passed').length;
      const failed = results.filter(r => r.status === 'failed').length;

      // Update results
      setTestResults(prev => ({
        ...prev,
        [suiteId]: {
          ...prev[suiteId],
          status: failed > 0 ? 'failed' : 'passed',
          duration,
          passed,
          failed,
          results: results.reduce((acc, result) => {
            acc[result.file] = result;
            return acc;
          }, {})
        }
      }));

      setTotalTestsRun(prev => prev + results.length);
      setShowResults(true);

    } catch (error) {
      setTestResults(prev => ({
        ...prev,
        [suiteId]: {
          ...prev[suiteId],
          status: 'error',
          error: error.message
        }
      }));
    } finally {
      setRunningTests(prev => {
        const updated = new Set(prev);
        updated.delete(suiteId);
        return updated;
      });
    }
  }, [runningTests]);

  // Run all tests
  const runAllTests = useCallback(async () => {
    if (isRunningAll) return;

    setIsRunningAll(true);
    setTotalTestsRun(0);
    setShowResults(false);

    try {
      // Run all test suites in parallel
      const promises = TEST_SUITES.map(suite => runTestSuite(suite.id));
      await Promise.all(promises);
    } catch (error) {
      console.error('Error running all tests:', error);
    } finally {
      setIsRunningAll(false);
    }
  }, [isRunningAll, runTestSuite]);

  // Refresh handler
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    // Reset all results
    setTestResults({});
    setTotalTestsRun(0);
    setShowResults(false);
    
    // Reinitialize
    const initialResults = {};
    TEST_SUITES.forEach(suite => {
      initialResults[suite.id] = {
        status: 'not_run',
        lastRun: null,
        duration: null,
        passed: 0,
        failed: 0,
        total: suite.testFiles.length,
        results: {},
      };
    });
    setTestResults(initialResults);
    setRefreshing(false);
  }, []);

  const { passed, failed, total } = getTestCounts();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" backgroundColor="#2c3e50" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Test Manager</Text>
        <Text style={styles.subtitle}>Healthcare Application Testing</Text>
      </View>

      {/* Stats Section */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{TEST_SUITES.length}</Text>
          <Text style={styles.statLabel}>Total Suites</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{total}</Text>
          <Text style={styles.statLabel}>Total Tests: {total}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: '#27ae60' }]}>{passed}</Text>
          <Text style={styles.statLabel}>Passed</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: '#e74c3c' }]}>{failed}</Text>
          <Text style={styles.statLabel}>Failed</Text>
        </View>
      </View>

      {/* Main Controls */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity
          style={[styles.runAllButton, isRunningAll && styles.disabledButton]}
          onPress={runAllTests}
          disabled={isRunningAll}
        >
          {isRunningAll ? (
            <View style={styles.runningContainer}>
              <ActivityIndicator color="#fff" size="small" style={styles.runningIndicator} />
              <Text style={styles.runAllButtonText}>Running All Tests...</Text>
            </View>
          ) : (
            <Text style={styles.runAllButtonText}>Run All Tests</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Test Categories Section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Test Suites</Text>
      </View>

      {/* Test Suites List */}
      <ScrollView 
        style={styles.suitesContainer}
        testID="test-results-scroll"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {TEST_SUITES.map((suite) => {
          const result = testResults[suite.id] || {};
          const isRunning = runningTests.has(suite.id);
          const isExpanded = expandedSuites.has(suite.id);
          
          return (
            <View key={suite.id} style={styles.suiteCard}>
              <View style={styles.suiteHeader}>
                <TouchableOpacity onPress={() => toggleSuiteExpansion(suite.id)}>
                  <Text style={styles.suiteName}>{suite.name}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.runButton,
                    isRunning && styles.disabledButton
                  ]}
                  onPress={() => runTestSuite(suite.id)}
                  disabled={isRunning || isRunningAll}
                >
                  {isRunning ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.runButtonText}>
                      Run
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
              
              <Text style={styles.suiteDescription}>{suite.description}</Text>
              
              {/* Expanded test files list */}
              {isExpanded && (
                <View style={styles.expandedContent}>
                  <Text style={styles.expandedTitle}>Test Files:</Text>
                  {suite.testFiles.map((file, index) => (
                    <Text key={index} style={styles.testFileName}>
                      {file}
                    </Text>
                  ))}
                </View>
              )}
              
              <View style={styles.suiteStats}>
                <Text style={styles.suiteStatText}>
                  Files: {suite.testFiles.length}
                </Text>
                <Text style={styles.suiteStatText}>
                  Category: {suite.category}
                </Text>
                <Text style={styles.suiteStatText}>
                  Est. Time: {suite.estimatedTime}s
                </Text>
              </View>

              {result.status && result.status !== 'not_run' && (
                <View style={styles.resultContainer}>
                  <Text style={[
                    styles.statusText,
                    result.status === 'passed' && styles.passedText,
                    result.status === 'failed' && styles.failedText,
                    result.status === 'running' && styles.runningText,
                  ]}>
                    Status: {result.status.toUpperCase()}
                  </Text>
                  
                  {result.duration && (
                    <Text style={styles.durationText}>
                      Duration: {Math.round(result.duration / 1000)}s
                    </Text>
                  )}
                  
                  {result.passed !== undefined && (
                    <Text style={styles.resultsText}>
                      Results: {result.passed} passed, {result.failed} failed
                    </Text>
                  )}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* Test Results Section */}
      {showResults && (
        <View style={styles.resultsSection}>
          <Text style={styles.resultsSectionTitle}>Test Results</Text>
          <Text style={styles.resultsSummary}>
            Completed {total} tests: {passed} passed, {failed} failed
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#2c3e50',
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#bdc3c7',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: 20,
    paddingHorizontal: 10,
    justifyContent: 'space-around',
    borderBottomWidth: 1,
    borderBottomColor: '#ecf0f1',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  statLabel: {
    fontSize: 12,
    color: '#7f8c8d',
    marginTop: 5,
  },
  controlsContainer: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ecf0f1',
  },
  runAllButton: {
    backgroundColor: '#3498db',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    alignItems: 'center',
  },
  runAllButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  runningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  runningIndicator: {
    marginRight: 8,
  },
  disabledButton: {
    backgroundColor: '#95a5a6',
  },
  sectionHeader: {
    backgroundColor: '#ecf0f1',
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  suitesContainer: {
    flex: 1,
  },
  suiteCard: {
    backgroundColor: '#fff',
    margin: 10,
    padding: 15,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  suiteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  suiteName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    flex: 1,
  },
  runButton: {
    backgroundColor: '#27ae60',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  runButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  suiteDescription: {
    fontSize: 14,
    color: '#7f8c8d',
    marginBottom: 10,
  },
  suiteStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  suiteStatText: {
    fontSize: 12,
    color: '#95a5a6',
  },
  resultContainer: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#f8f9fa',
    borderRadius: 6,
  },
  statusText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  passedText: {
    color: '#27ae60',
  },
  failedText: {
    color: '#e74c3c',
  },
  runningText: {
    color: '#f39c12',
  },
  durationText: {
    fontSize: 12,
    color: '#7f8c8d',
    marginTop: 5,
  },
  resultsText: {
    fontSize: 12,
    color: '#7f8c8d',
    marginTop: 5,
  },
  resultsSection: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#ecf0f1',
  },
  resultsSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
  },
  resultsSummary: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  expandedContent: {
    backgroundColor: '#f8f9fa',
    padding: 10,
    marginVertical: 10,
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#3498db',
  },
  expandedTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 8,
  },
  testFileName: {
    fontSize: 12,
    color: '#7f8c8d',
    marginBottom: 4,
    paddingLeft: 10,
  },
});

export default TestManager;