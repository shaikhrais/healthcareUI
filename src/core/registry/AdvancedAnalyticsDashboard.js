/**
 * Advanced Analytics Dashboard
 * Comprehensive dashboard showcasing all analytics capabilities
 */

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import componentRegistry from './ComponentRegistry';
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

// Safely get screen dimensions with fallback for testing
const getScreenDimensions = () => {
  try {
    return Dimensions.get('window');
  } catch (error) {
    // Fallback for testing environments
    return { width: 375, height: 667 };
  }
};

const { width: screenWidth } = getScreenDimensions();

const AdvancedAnalyticsDashboard = () => {
  const [activeTab, setActiveTab] = useState('healthcare');
  const [analyticsData, setAnalyticsData] = useState({});
  const [realTimeAlerts, setRealTimeAlerts] = useState([]);

  useEffect(() => {
    loadAnalyticsData();

    // Set up real-time monitoring
    RealTimeMonitor.setAlertCallback((alert) => {
      setRealTimeAlerts(prev => [alert, ...prev.slice(0, 9)]); // Keep last 10
    });
    RealTimeMonitor.startMonitoring(10000); // Check every 10 seconds

    return () => {
      RealTimeMonitor.stopMonitoring();
    };
  }, []);

  const loadAnalyticsData = () => {
    try {
      const data = {
        // Core analytics
        structuralLoad: StructuralLoadAnalyzer.analyzeAppStructure(),
        performanceReport: componentRegistry.getPerformanceReport(),

        // Advanced analytics
        healthReport: ComponentHealthMonitor.getHealthReport(),
        predictiveInsights: getPredictiveInsights(),
        dependencies: DependencyAnalyzer.analyzeComponentDependencies(),

        // Healthcare-specific
        patientPrivacy: PatientDataAnalytics.getPrivacyReport(),
        telehealth: TelehealthAnalytics.analyzeSessionPerformance(),
        workflows: ClinicalWorkflowAnalytics.analyzeWorkflowEfficiency(),
        compliance: ComplianceAnalytics.generateComplianceReport(),
        emergency: EmergencyAnalytics.analyzeEmergencyPerformance(),

        // A/B Testing
        abTests: getABTestResults()
      };

      setAnalyticsData(data);
    } catch (error) {
      console.error('Failed to load analytics data:', error);
    }
  };

  const getPredictiveInsights = () => {
    const insights = [];
    const allStats = componentRegistry.getAllComponentStats();

    for (const [componentName] of allStats) {
      const prediction = PredictiveAnalytics.predictComponentLoad(componentName);
      const degradation = PredictiveAnalytics.predictPerformanceDegradation(componentName);

      if (prediction || degradation) {
        insights.push({
          component: componentName,
          prediction,
          degradation
        });
      }
    }

    return insights;
  };

  const getABTestResults = () => {
    // Example A/B test results
    return ABTestingFramework.experiments.size > 0 ?
      Array.from(ABTestingFramework.experiments.keys()).map(exp =>
        ABTestingFramework.getExperimentResults(exp)
      ) : [];
  };

  const tabs = [
    { key: 'healthcare', title: 'Healthcare', icon: '🏥' },
    { key: 'performance', title: 'Performance', icon: '⚡' },
    { key: 'predictive', title: 'Predictive', icon: '🔮' },
    { key: 'compliance', title: 'Compliance', icon: '📋' },
    { key: 'realtime', title: 'Real-time', icon: '📊' }
  ];

  const renderHealthcareTab = () => (
    <ScrollView style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Patient Data Privacy</Text>
      <PrivacyMetrics data={analyticsData.patientPrivacy} />

      <Text style={styles.sectionTitle}>Telehealth Performance</Text>
      <TelehealthMetrics data={analyticsData.telehealth} />

      <Text style={styles.sectionTitle}>Clinical Workflows</Text>
      <WorkflowMetrics data={analyticsData.workflows} />

      <Text style={styles.sectionTitle}>Emergency Response</Text>
      <EmergencyMetrics data={analyticsData.emergency} />
    </ScrollView>
  );

  const renderPerformanceTab = () => (
    <ScrollView style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Component Health</Text>
      <HealthMetrics data={analyticsData.healthReport} />

      <Text style={styles.sectionTitle}>Structural Load Analysis</Text>
      <StructuralMetrics data={analyticsData.structuralLoad} />

      <Text style={styles.sectionTitle}>Dependencies</Text>
      <DependencyMetrics data={analyticsData.dependencies} />
    </ScrollView>
  );

  const renderPredictiveTab = () => (
    <ScrollView style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Load Predictions</Text>
      <PredictiveMetrics data={analyticsData.predictiveInsights} />

      <Text style={styles.sectionTitle}>A/B Test Results</Text>
      <ABTestMetrics data={analyticsData.abTests} />
    </ScrollView>
  );

  const renderComplianceTab = () => (
    <ScrollView style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Regulatory Compliance</Text>
      <ComplianceMetrics data={analyticsData.compliance} />
    </ScrollView>
  );

  const renderRealtimeTab = () => (
    <ScrollView style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Active Alerts</Text>
      <AlertList alerts={realTimeAlerts} />

      <Text style={styles.sectionTitle}>Live Performance</Text>
      <LiveMetrics />
    </ScrollView>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'healthcare': return renderHealthcareTab();
      case 'performance': return renderPerformanceTab();
      case 'predictive': return renderPredictiveTab();
      case 'compliance': return renderComplianceTab();
      case 'realtime': return renderRealtimeTab();
      default: return renderHealthcareTab();
    }
  };

  return (
    <View style={styles.container}>
      {/* Tab Navigation */}
      <View style={styles.tabBar}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={styles.tabIcon}>{tab.icon}</Text>
            <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
              {tab.title}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tab Content */}
      {renderTabContent()}

      {/* Refresh Button */}
      <TouchableOpacity style={styles.refreshButton} onPress={loadAnalyticsData}>
        <Text style={styles.refreshText}>🔄 Refresh</Text>
      </TouchableOpacity>
    </View>
  );
};

// Metric Components
const PrivacyMetrics = ({ data }) => (
  <View style={styles.metricsContainer}>
    {data?.sensitiveDataAccess?.map((item, index) => (
      <View key={index} style={styles.metricCard}>
        <Text style={styles.metricTitle}>{item.component}</Text>
        <Text style={styles.metricValue}>{item.accessCount} accesses</Text>
        <Text style={styles.metricSubtext}>
          {item.uniquePatients} patients, {(item.complianceRate * 100).toFixed(1)}% compliant
        </Text>
      </View>
    )) || <Text style={styles.noData}>No privacy data available</Text>}
  </View>
);

const TelehealthMetrics = ({ data }) => (
  <View style={styles.metricsContainer}>
    {Object.entries(data || {}).map(([component, stats]) => (
      <View key={component} style={styles.metricCard}>
        <Text style={styles.metricTitle}>{component}</Text>
        <Text style={styles.metricValue}>{stats.totalSessions} sessions</Text>
        <Text style={styles.metricSubtext}>
          Quality: {(stats.averageQuality * 100).toFixed(1)}%, Issues: {stats.connectionIssues}
        </Text>
      </View>
    ))}
    {Object.keys(data || {}).length === 0 && <Text style={styles.noData}>No telehealth data</Text>}
  </View>
);

const WorkflowMetrics = ({ data }) => (
  <View style={styles.metricsContainer}>
    {Object.entries(data || {}).map(([workflow, stats]) => (
      <View key={workflow} style={styles.metricCard}>
        <Text style={styles.metricTitle}>{workflow.replace('_', ' ')}</Text>
        <Text style={styles.metricValue}>{stats.totalCompletions} completions</Text>
        <Text style={styles.metricSubtext}>
          Time: {stats.averageCompletionTime.toFixed(0)}ms, Bottleneck: {stats.bottleneckComponent?.component || 'None'}
        </Text>
      </View>
    ))}
  </View>
);

const EmergencyMetrics = ({ data }) => (
  <View style={styles.metricsContainer}>
    {Object.entries(data?.componentReliability || {}).map(([component, stats]) => (
      <View key={component} style={styles.metricCard}>
        <Text style={styles.metricTitle}>{component}</Text>
        <Text style={[styles.metricValue, getReliabilityStyle(stats.reliability)]}>
          {stats.reliability.toUpperCase()}
        </Text>
        <Text style={styles.metricSubtext}>
          {stats.averageResponseTime.toFixed(0)}ms avg, {stats.criticalEvents} critical
        </Text>
      </View>
    ))}
  </View>
);

const HealthMetrics = ({ data }) => (
  <View style={styles.metricsContainer}>
    <View style={styles.summaryCard}>
      <Text style={styles.summaryTitle}>Component Health Summary</Text>
      <Text style={styles.summaryValue}>
        {data?.summary?.healthy || 0} Healthy, {data?.summary?.warning || 0} Warning, {data?.summary?.critical || 0} Critical
      </Text>
    </View>
  </View>
);

const StructuralMetrics = ({ data }) => (
  <View style={styles.metricsContainer}>
    <View style={styles.summaryCard}>
      <Text style={styles.summaryTitle}>Structural Load</Text>
      <Text style={styles.summaryValue}>
        {data?.totalComponents || 0} Components, {data?.totalScreens || 0} Screens
      </Text>
    </View>
  </View>
);

const DependencyMetrics = ({ data }) => (
  <View style={styles.metricsContainer}>
    <View style={styles.summaryCard}>
      <Text style={styles.summaryTitle}>Dependency Analysis</Text>
      <Text style={styles.summaryValue}>
        Tightly Coupled: {data?.analysis?.tightlyCoupled?.length || 0}
      </Text>
    </View>
  </View>
);

const PredictiveMetrics = ({ data }) => (
  <View style={styles.metricsContainer}>
    {data?.map((insight, index) => (
      <View key={index} style={styles.metricCard}>
        <Text style={styles.metricTitle}>{insight.component}</Text>
        {insight.prediction && (
          <Text style={styles.metricValue}>
            Predicted Usage: {insight.prediction.predictedUsage.toFixed(1)}
          </Text>
        )}
        {insight.degradation && (
          <Text style={styles.metricSubtext}>
            Risk: {insight.degradation.degradationRisk}
          </Text>
        )}
      </View>
    )) || <Text style={styles.noData}>No predictive insights</Text>}
  </View>
);

const ABTestMetrics = ({ data }) => (
  <View style={styles.metricsContainer}>
    {data?.map((test, index) => (
      <View key={index} style={styles.metricCard}>
        <Text style={styles.metricTitle}>{test.experimentName}</Text>
        <Text style={styles.metricValue}>
          {test.totalVariants} variants, {(test.duration / (1000 * 60 * 60)).toFixed(1)}h running
        </Text>
      </View>
    )) || <Text style={styles.noData}>No A/B tests running</Text>}
  </View>
);

const ComplianceMetrics = ({ data }) => (
  <View style={styles.metricsContainer}>
    {Object.entries(data?.regulations || {}).map(([regulation, stats]) => (
      <View key={regulation} style={styles.metricCard}>
        <Text style={styles.metricTitle}>{regulation.toUpperCase()}</Text>
        <Text style={[styles.metricValue, stats.complianceRate < 0.95 && styles.warningValue]}>
          {(stats.complianceRate * 100).toFixed(1)}% Compliant
        </Text>
        <Text style={styles.metricSubtext}>
          {stats.violations.length} violations
        </Text>
      </View>
    ))}
  </View>
);

const AlertList = ({ alerts }) => (
  <View style={styles.metricsContainer}>
    {alerts.map((alert) => (
      <View key={alert.id} style={[styles.metricCard, styles.alertCard]}>
        <Text style={styles.metricTitle}>{alert.type.toUpperCase()}</Text>
        <Text style={styles.metricValue}>{alert.code.replace('_', ' ')}</Text>
        <Text style={styles.metricSubtext}>
          {new Date(alert.timestamp).toLocaleTimeString()}
        </Text>
      </View>
    ))}
    {alerts.length === 0 && <Text style={styles.noData}>No active alerts</Text>}
  </View>
);

const LiveMetrics = () => {
  const [liveData, setLiveData] = useState({});

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveData({
        memory: MemoryTracker.getMemoryUsage(),
        timestamp: Date.now()
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.metricsContainer}>
      <View style={styles.metricCard}>
        <Text style={styles.metricTitle}>Memory Usage</Text>
        <Text style={styles.metricValue}>
          {(liveData.memory?.used / (1024 * 1024) || 0).toFixed(1)} MB
        </Text>
        <Text style={styles.metricSubtext}>
          Updated: {new Date(liveData.timestamp || 0).toLocaleTimeString()}
        </Text>
      </View>
    </View>
  );
};

// Helper functions
const getReliabilityStyle = (reliability) => {
  switch (reliability) {
    case 'excellent': return styles.excellentValue;
    case 'good': return styles.goodValue;
    case 'fair': return styles.warningValue;
    case 'poor': return styles.criticalValue;
    default: return {};
  }
};

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    marginHorizontal: 2,
  },
  activeTab: {
    backgroundColor: '#007AFF',
  },
  tabIcon: {
    fontSize: 16,
    marginBottom: 4,
  },
  tabText: {
    fontSize: 12,
    color: '#666',
  },
  activeTabText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  tabContent: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    marginTop: 20,
  },
  metricsContainer: {
    marginBottom: 16,
  },
  metricCard: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  metricTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 2,
  },
  metricSubtext: {
    fontSize: 12,
    color: '#666',
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  summaryValue: {
    fontSize: 14,
    color: '#666',
  },
  noData: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
    padding: 20,
  },
  warningValue: {
    color: '#FF9800',
  },
  criticalValue: {
    color: '#F44336',
  },
  excellentValue: {
    color: '#4CAF50',
  },
  goodValue: {
    color: '#8BC34A',
  },
  alertCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
  },
  refreshButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  refreshText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default AdvancedAnalyticsDashboard;