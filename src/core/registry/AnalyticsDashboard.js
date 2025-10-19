/**
 * Component Analytics Dashboard
 * Visual dashboard for component usage, performance, and structural load analysis
 */

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import componentRegistry from './ComponentRegistry';
import { StructuralLoadAnalyzer, LoadTimeAnalyzer, BundleSizeCalculator } from './PerformanceMonitor';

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

const AnalyticsDashboard = () => {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [selectedView, setSelectedView] = useState('overview');
  const [selectedComponent, setSelectedComponent] = useState(null);

  useEffect(() => {
    loadAnalyticsData();
  }, []);

  const loadAnalyticsData = () => {
    try {
      const structuralLoad = StructuralLoadAnalyzer.analyzeAppStructure();
      const performanceReport = componentRegistry.getPerformanceReport();
      const allStats = componentRegistry.getAllComponentStats();

      setAnalyticsData({
        structuralLoad,
        performanceReport,
        allStats,
        timestamp: Date.now()
      });
    } catch (error) {
      console.error('Failed to load analytics data:', error);
    }
  };

  const refreshData = () => {
    loadAnalyticsData();
  };

  if (!analyticsData) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading Analytics...</Text>
      </View>
    );
  }

  const renderOverview = () => {
    const { structuralLoad, performanceReport } = analyticsData;

    return (
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Component Analytics Overview</Text>

        {/* Key Metrics */}
        <View style={styles.metricsGrid}>
          <MetricCard
            title="Total Components"
            value={structuralLoad.totalComponents}
            icon="🧩"
          />
          <MetricCard
            title="Total Screens"
            value={structuralLoad.totalScreens}
            icon="📱"
          />
          <MetricCard
            title="Avg Load Time"
            value={`${performanceReport.averageLoadTime?.toFixed(0) || 0}ms`}
            icon="⚡"
          />
          <MetricCard
            title="Total Errors"
            value={performanceReport.totalErrors || 0}
            icon="⚠️"
          />
        </View>

        {/* Performance Summary */}
        <Section title="Performance Summary">
          <PerformanceSummary data={performanceReport} />
        </Section>

        {/* Top Heavy Components */}
        <Section title="Components Needing Attention">
          <HeavyComponentsList
            components={structuralLoad.componentLoad}
            onComponentSelect={setSelectedComponent}
          />
        </Section>

        {/* Recommendations */}
        <Section title="Recommendations">
          <RecommendationsList recommendations={structuralLoad.recommendations} />
        </Section>
      </ScrollView>
    );
  };

  const renderComponentsView = () => {
    const { allStats } = analyticsData;

    return (
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Component Details</Text>

        {Array.from(allStats.entries()).map(([name, stats]) => (
          <ComponentCard
            key={name}
            name={name}
            stats={stats}
            onPress={() => setSelectedComponent(name)}
            isSelected={selectedComponent === name}
          />
        ))}
      </ScrollView>
    );
  };

  const renderScreensView = () => {
    const { structuralLoad } = analyticsData;

    return (
      <ScrollView style={styles.container}>
        <Text style={styles.title}>Screen Analysis</Text>

        {Object.entries(structuralLoad.screenLoad).map(([screen, data]) => (
          <ScreenCard
            key={screen}
            screen={screen}
            data={data}
            onPress={() => setSelectedComponent(screen)}
          />
        ))}
      </ScrollView>
    );
  };

  const renderComponentDetail = () => {
    if (!selectedComponent) return null;

    const stats = analyticsData.allStats.get(selectedComponent);
    if (!stats) return null;

    return (
      <ScrollView style={styles.container}>
        <Text style={styles.title}>{selectedComponent} Details</Text>

        <ComponentDetailView
          name={selectedComponent}
          stats={stats}
          onBack={() => setSelectedComponent(null)}
        />
      </ScrollView>
    );
  };

  const renderContent = () => {
    if (selectedComponent) {
      return renderComponentDetail();
    }

    switch (selectedView) {
      case 'components':
        return renderComponentsView();
      case 'screens':
        return renderScreensView();
      default:
        return renderOverview();
    }
  };

  return (
    <View style={styles.mainContainer}>
      {/* Navigation Tabs */}
      <View style={styles.tabBar}>
        <TabButton
          title="Overview"
          active={selectedView === 'overview' && !selectedComponent}
          onPress={() => {
            setSelectedView('overview');
            setSelectedComponent(null);
          }}
        />
        <TabButton
          title="Components"
          active={selectedView === 'components'}
          onPress={() => setSelectedView('components')}
        />
        <TabButton
          title="Screens"
          active={selectedView === 'screens'}
          onPress={() => setSelectedView('screens')}
        />
        <TouchableOpacity style={styles.refreshButton} onPress={refreshData}>
          <Text style={styles.refreshText}>🔄</Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {renderContent()}
    </View>
  );
};

// Helper Components
const MetricCard = ({ title, value, icon }) => (
  <View style={styles.metricCard}>
    <Text style={styles.metricIcon}>{icon}</Text>
    <Text style={styles.metricValue}>{value}</Text>
    <Text style={styles.metricTitle}>{title}</Text>
  </View>
);

const Section = ({ title, children }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

const TabButton = ({ title, active, onPress }) => (
  <TouchableOpacity
    style={[styles.tabButton, active && styles.activeTabButton]}
    onPress={onPress}
  >
    <Text style={[styles.tabText, active && styles.activeTabText]}>{title}</Text>
  </TouchableOpacity>
);

const PerformanceSummary = ({ data }) => (
  <View style={styles.performanceSummary}>
    <Text style={styles.summaryText}>
      Average Load Time: {data.averageLoadTime?.toFixed(2) || 0}ms
    </Text>
    <Text style={styles.summaryText}>
      Total Network Calls: {data.totalNetworkCalls || 0}
    </Text>
    <Text style={styles.summaryText}>
      Memory Usage: {(data.averageMemoryUsage / 1024 / 1024)?.toFixed(2) || 0} MB
    </Text>
  </View>
);

const HeavyComponentsList = ({ components, onComponentSelect }) => {
  const heavyComponents = Object.entries(components)
    .filter(([, data]) => data.loadScore >= 50)
    .sort(([, a], [, b]) => b.loadScore - a.loadScore)
    .slice(0, 5);

  return (
    <View style={styles.list}>
      {heavyComponents.map(([name, data]) => (
        <TouchableOpacity
          key={name}
          style={styles.listItem}
          onPress={() => onComponentSelect(name)}
        >
          <Text style={styles.listItemTitle}>{name}</Text>
          <Text style={styles.listItemSubtitle}>
            Load Score: {data.loadScore} ({data.performance})
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const RecommendationsList = ({ recommendations }) => (
  <View style={styles.list}>
    {recommendations.map((rec, index) => (
      <View key={index} style={styles.recommendationItem}>
        <Text style={[styles.recommendationPriority, getPriorityStyle(rec.priority)]}>
          {rec.priority.toUpperCase()}
        </Text>
        <Text style={styles.recommendationTitle}>{rec.title}</Text>
        <Text style={styles.recommendationDescription}>{rec.description}</Text>
      </View>
    ))}
  </View>
);

const ComponentCard = ({ name, stats, onPress, isSelected }) => (
  <TouchableOpacity
    style={[styles.card, isSelected && styles.selectedCard]}
    onPress={onPress}
  >
    <Text style={styles.cardTitle}>{name}</Text>
    <View style={styles.cardStats}>
      <Text style={styles.cardStat}>Usage: {stats.usageCount || 0}</Text>
      <Text style={styles.cardStat}>
        Size: {stats.size ? `${(stats.size / 1024).toFixed(1)}KB` : 'Unknown'}
      </Text>
      <Text style={styles.cardStat}>
        Avg Load: {stats.loadTimes?.length ?
          `${(stats.loadTimes.reduce((a, b) => a + b, 0) / stats.loadTimes.length).toFixed(0)}ms` :
          'N/A'}
      </Text>
    </View>
  </TouchableOpacity>
);

const ScreenCard = ({ screen, data, onPress }) => (
  <TouchableOpacity style={styles.card} onPress={onPress}>
    <Text style={styles.cardTitle}>{screen}</Text>
    <View style={styles.cardStats}>
      <Text style={styles.cardStat}>Components: {data.componentCount}</Text>
      <Text style={styles.cardStat}>Load Score: {data.loadScore.toFixed(1)}</Text>
      <Text style={[styles.cardStat, getPerformanceStyle(data.performance)]}>
        Performance: {data.performance}
      </Text>
    </View>
  </TouchableOpacity>
);

const ComponentDetailView = ({ name, stats, onBack }) => (
  <View>
    <TouchableOpacity style={styles.backButton} onPress={onBack}>
      <Text style={styles.backText}>← Back</Text>
    </TouchableOpacity>

    <View style={styles.detailSection}>
      <Text style={styles.detailTitle}>Usage Statistics</Text>
      <Text style={styles.detailText}>Total Usage: {stats.usageCount || 0}</Text>
      <Text style={styles.detailText}>Unique Screens: {stats.screens?.size || 0}</Text>
    </View>

    <View style={styles.detailSection}>
      <Text style={styles.detailTitle}>Performance Metrics</Text>
      <Text style={styles.detailText}>
        Size: {stats.size ? `${(stats.size / 1024).toFixed(1)}KB` : 'Unknown'}
      </Text>
      <Text style={styles.detailText}>
        Avg Load Time: {stats.loadTimes?.length ?
          `${(stats.loadTimes.reduce((a, b) => a + b, 0) / stats.loadTimes.length).toFixed(2)}ms` :
          'N/A'}
      </Text>
      <Text style={styles.detailText}>
        Render Count: {stats.renderCount || 0}
      </Text>
    </View>

    {stats.errors && stats.errors.length > 0 && (
      <View style={styles.detailSection}>
        <Text style={styles.detailTitle}>Error Summary</Text>
        <Text style={styles.detailText}>Total Errors: {stats.errors.length}</Text>
        <Text style={styles.detailText}>
          Error Rate: {((stats.errors.length / (stats.usageCount || 1)) * 100).toFixed(2)}%
        </Text>
      </View>
    )}
  </View>
);

// Helper functions
const getPriorityStyle = (priority) => {
  switch (priority) {
    case 'high': return styles.highPriority;
    case 'medium': return styles.mediumPriority;
    case 'low': return styles.lowPriority;
    default: return styles.lowPriority;
  }
};

const getPerformanceStyle = (performance) => {
  switch (performance) {
    case 'critical': return styles.criticalPerformance;
    case 'high': return styles.highPerformance;
    case 'medium': return styles.mediumPerformance;
    case 'low': return styles.lowPerformance;
    default: return styles.lowPerformance;
  }
};

// Styles
const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
    marginHorizontal: 4,
  },
  activeTabButton: {
    backgroundColor: '#007AFF',
  },
  tabText: {
    fontSize: 14,
    color: '#666',
  },
  activeTabText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  refreshButton: {
    padding: 8,
    marginLeft: 8,
  },
  refreshText: {
    fontSize: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  metricCard: {
    width: (screenWidth - 32) / 2 - 8,
    backgroundColor: '#fff',
    padding: 16,
    margin: 4,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  metricIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  metricTitle: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  performanceSummary: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
  },
  summaryText: {
    fontSize: 14,
    marginBottom: 8,
    color: '#333',
  },
  list: {
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  listItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  listItemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  listItemSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  recommendationItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  recommendationPriority: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  highPriority: {
    backgroundColor: '#ffebee',
    color: '#c62828',
  },
  mediumPriority: {
    backgroundColor: '#fff3e0',
    color: '#ef6c00',
  },
  lowPriority: {
    backgroundColor: '#e8f5e8',
    color: '#2e7d32',
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  recommendationDescription: {
    fontSize: 14,
    color: '#666',
  },
  card: {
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
  selectedCard: {
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  cardStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardStat: {
    fontSize: 12,
    color: '#666',
    flex: 1,
  },
  criticalPerformance: {
    color: '#c62828',
    fontWeight: 'bold',
  },
  highPerformance: {
    color: '#ef6c00',
    fontWeight: 'bold',
  },
  mediumPerformance: {
    color: '#f57c00',
  },
  lowPerformance: {
    color: '#2e7d32',
  },
  backButton: {
    padding: 16,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    marginBottom: 16,
  },
  backText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  detailSection: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 16,
    borderRadius: 12,
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
});

export default AnalyticsDashboard;