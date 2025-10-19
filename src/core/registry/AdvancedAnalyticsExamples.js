/**
 * Advanced Analytics Usage Examples
 * Demonstrating all capabilities of the core component library
 */

import React, { useEffect } from 'react';
import { View, Text, Button, Alert } from 'react-native';
import componentRegistry from './ComponentRegistry';
import { withMetrics } from './ComponentMetrics';
import { StructuralLoadAnalyzer, PerformanceProfiler } from './PerformanceMonitor';
import {
  ABTestingFramework,
  ComponentHealthMonitor,
  PredictiveAnalytics,
  DependencyAnalyzer,
  RealTimeMonitor
} from './AdvancedAnalytics';
import {
  PatientDataAnalytics,
  TelehealthAnalytics,
  ClinicalWorkflowAnalytics,
  ComplianceAnalytics,
  EmergencyAnalytics
} from './HealthcareAnalytics';

// Example 1: Advanced Component with Healthcare Analytics
const PatientRecordComponent = withMetrics(({ patientId, patientData }) => {
  useEffect(() => {
    // Track patient data access for privacy compliance
    PatientDataAnalytics.trackPatientDataAccess('PatientRecordComponent', patientId, {
      dataTypes: ['personal', 'medical'],
      purpose: 'clinical_review'
    });

    // Monitor for emergency response patterns
    EmergencyAnalytics.trackEmergencyResponse('PatientRecordComponent', {
      patientId,
      responseType: 'record_access',
      urgency: 'normal'
    });
  }, [patientId]);

  return (
    <View>
      <Text>Patient Record: {patientData.name}</Text>
      <Text>ID: {patientId}</Text>
    </View>
  );
});

// Example 2: Telehealth Session Component
const TelehealthSessionComponent = withMetrics(({ sessionId, patientId, providerId }) => {
  useEffect(() => {
    // Start telehealth session tracking
    TelehealthAnalytics.startSession(sessionId, {
      patientId,
      providerId,
      sessionType: 'video_consultation'
    });

    return () => {
      // End session tracking
      TelehealthAnalytics.endSession(sessionId, {
        duration: Date.now() - sessionStartTime,
        quality: 0.95,
        connectionIssues: 0
      });
    };
  }, [sessionId]);

  const sessionStartTime = Date.now();

  const handleEndCall = () => {
    TelehealthAnalytics.endSession(sessionId, {
      duration: Date.now() - sessionStartTime,
      quality: 0.92,
      connectionIssues: 1
    });
  };

  return (
    <View>
      <Text>Telehealth Session Active</Text>
      <Text>Session ID: {sessionId}</Text>
      <Button title="End Call" onPress={handleEndCall} />
    </View>
  );
});

// Example 3: Clinical Workflow Component
const ClinicalWorkflowComponent = withMetrics(({ workflowId, steps }) => {
  useEffect(() => {
    // Start workflow tracking
    ClinicalWorkflowAnalytics.startWorkflow(workflowId, {
      workflowType: 'patient_admission',
      steps: steps.length
    });
  }, [workflowId]);

  const completeStep = (stepId) => {
    ClinicalWorkflowAnalytics.completeWorkflowStep(workflowId, stepId, {
      completionTime: Date.now(),
      success: true
    });
  };

  return (
    <View>
      <Text>Clinical Workflow: {workflowId}</Text>
      {steps.map(step => (
        <Button
          key={step.id}
          title={`Complete ${step.name}`}
          onPress={() => completeStep(step.id)}
        />
      ))}
    </View>
  );
});

// Example 4: A/B Testing Implementation
const MedicationListComponent = withMetrics(({ medications, variant }) => {
  // This component participates in A/B testing
  const displayVariant = ABTestingFramework.getVariant('medication_display', variant);

  return (
    <View>
      <Text>Medications ({displayVariant})</Text>
      {medications.map(med => (
        <Text key={med.id}>
          {displayVariant === 'detailed' ? `${med.name} - ${med.dosage}` : med.name}
        </Text>
      ))}
    </View>
  );
});

// Example 5: Compliance Monitoring Component
const PrescriptionComponent = withMetrics(({ prescription, patientId }) => {
  useEffect(() => {
    // Track controlled substance access
    ComplianceAnalytics.trackControlledSubstanceAccess('PrescriptionComponent', {
      patientId,
      substanceType: prescription.controlled ? 'controlled' : 'non_controlled',
      prescriberId: prescription.providerId
    });
  }, [prescription.id]);

  return (
    <View>
      <Text>Prescription: {prescription.medication}</Text>
      <Text>Patient: {patientId}</Text>
      {prescription.controlled && <Text style={{color: 'red'}}>CONTROLLED SUBSTANCE</Text>}
    </View>
  );
});

// Main Example Component demonstrating all features
const AdvancedAnalyticsExamples = () => {
  useEffect(() => {
    // Initialize A/B testing experiments
    initializeABTests();

    // Set up real-time monitoring
    setupRealTimeMonitoring();

    // Generate compliance reports
    generateComplianceReports();

    // Analyze component health
    analyzeComponentHealth();
  }, []);

  const initializeABTests = () => {
    // Create A/B test for medication display
    ABTestingFramework.createExperiment('medication_display', {
      variants: ['simple', 'detailed'],
      weights: [0.5, 0.5],
      duration: 7 * 24 * 60 * 60 * 1000, // 7 days
      metrics: ['user_engagement', 'completion_rate']
    });

    // Create A/B test for appointment booking flow
    ABTestingFramework.createExperiment('appointment_booking', {
      variants: ['calendar_view', 'list_view'],
      weights: [0.6, 0.4],
      duration: 14 * 24 * 60 * 60 * 1000, // 14 days
      metrics: ['booking_completion', 'time_to_book']
    });
  };

  const setupRealTimeMonitoring = () => {
    // Set up alerts for critical performance issues
    RealTimeMonitor.setAlertCallback((alert) => {
      Alert.alert(
        'Performance Alert',
        `${alert.type}: ${alert.code} in ${alert.component}`,
        [{ text: 'OK' }]
      );
    });

    // Start monitoring with 30-second intervals
    RealTimeMonitor.startMonitoring(30000);
  };

  const generateComplianceReports = () => {
    // Generate HIPAA compliance report
    const hipaaReport = ComplianceAnalytics.generateComplianceReport('hipaa');
    console.log('HIPAA Compliance:', hipaaReport);

    // Generate FDA compliance report
    const fdaReport = ComplianceAnalytics.generateComplianceReport('fda');
    console.log('FDA Compliance:', fdaReport);
  };

  const analyzeComponentHealth = () => {
    // Get overall health report
    const healthReport = ComponentHealthMonitor.getHealthReport();
    console.log('Component Health:', healthReport);

    // Analyze structural load
    const structuralAnalysis = StructuralLoadAnalyzer.analyzeAppStructure();
    console.log('Structural Analysis:', structuralAnalysis);

    // Check dependencies
    const dependencyAnalysis = DependencyAnalyzer.analyzeComponentDependencies();
    console.log('Dependency Analysis:', dependencyAnalysis);
  };

  const runPredictiveAnalysis = () => {
    // Get predictive insights for all components
    const allStats = componentRegistry.getAllComponentStats();
    const predictions = [];

    for (const [componentName] of allStats) {
      const prediction = PredictiveAnalytics.predictComponentLoad(componentName);
      const degradation = PredictiveAnalytics.predictPerformanceDegradation(componentName);

      if (prediction || degradation) {
        predictions.push({
          component: componentName,
          prediction,
          degradation
        });
      }
    }

    Alert.alert(
      'Predictive Analysis',
      `Generated predictions for ${predictions.length} components`,
      [{ text: 'OK' }]
    );
  };

  const simulateEmergencyScenario = () => {
    // Simulate emergency response tracking
    EmergencyAnalytics.trackEmergencyResponse('EmergencyDashboard', {
      patientId: 'EMERGENCY_001',
      responseType: 'critical_care_activation',
      urgency: 'critical',
      responseTime: 45 // seconds
    });

    Alert.alert('Emergency Simulation', 'Emergency response tracked', [{ text: 'OK' }]);
  };

  const runPerformanceProfiling = () => {
    // Run comprehensive performance profiling
    PerformanceProfiler.startProfiling();

    setTimeout(() => {
      const profile = PerformanceProfiler.stopProfiling();
      Alert.alert(
        'Performance Profile',
        `Profiled ${profile.componentCount} components, ${profile.totalMemory}MB memory usage`,
        [{ text: 'OK' }]
      );
    }, 5000);
  };

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>
        Advanced Analytics Examples
      </Text>

      {/* Example Components */}
      <PatientRecordComponent
        patientId="PAT_001"
        patientData={{ name: "John Doe" }}
      />

      <TelehealthSessionComponent
        sessionId="TEL_001"
        patientId="PAT_001"
        providerId="PROV_001"
      />

      <ClinicalWorkflowComponent
        workflowId="WORKFLOW_001"
        steps={[
          { id: 'step1', name: 'Patient Assessment' },
          { id: 'step2', name: 'Vital Signs' },
          { id: 'step3', name: 'Diagnosis' }
        ]}
      />

      <MedicationListComponent
        medications={[
          { id: 'med1', name: 'Aspirin', dosage: '81mg daily' },
          { id: 'med2', name: 'Lisinopril', dosage: '10mg daily' }
        ]}
        variant="detailed"
      />

      <PrescriptionComponent
        prescription={{
          id: 'RX_001',
          medication: 'Morphine',
          controlled: true,
          providerId: 'PROV_001'
        }}
        patientId="PAT_001"
      />

      {/* Action Buttons */}
      <View style={{ marginTop: 30 }}>
        <Button
          title="Run Predictive Analysis"
          onPress={runPredictiveAnalysis}
        />

        <View style={{ height: 10 }} />

        <Button
          title="Simulate Emergency"
          onPress={simulateEmergencyScenario}
        />

        <View style={{ height: 10 }} />

        <Button
          title="Run Performance Profiling"
          onPress={runPerformanceProfiling}
        />

        <View style={{ height: 10 }} />

        <Button
          title="View Component Health"
          onPress={() => {
            const health = ComponentHealthMonitor.getHealthReport();
            Alert.alert(
              'Component Health',
              `${health.summary.healthy} healthy, ${health.summary.warning} warning, ${health.summary.critical} critical`,
              [{ text: 'OK' }]
            );
          }}
        />
      </View>
    </View>
  );
};

export default AdvancedAnalyticsExamples;