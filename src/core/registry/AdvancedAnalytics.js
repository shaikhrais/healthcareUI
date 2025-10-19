/**
 * Advanced Component Analytics Extensions
 * Additional features built on top of the core component library
 */

import componentRegistry from './ComponentRegistry';
import { PerformanceProfiler, MemoryTracker } from './PerformanceMonitor';

/**
 * A/B Testing Framework for Components
 * Test different component implementations and measure performance impact
 */
class ABTestingFramework {
  static experiments = new Map();

  static createExperiment(experimentName, variants) {
    this.experiments.set(experimentName, {
      name: experimentName,
      variants,
      results: new Map(),
      startTime: Date.now(),
      active: true
    });
  }

  static getVariant(experimentName, userId) {
    const experiment = this.experiments.get(experimentName);
    if (!experiment || !experiment.active) return null;

    // Simple hash-based variant selection for consistency
    const hash = this.hashString(userId + experimentName);
    const variantIndex = hash % experiment.variants.length;
    const variant = experiment.variants[variantIndex];

    // Track variant usage
    componentRegistry.trackABTestUsage(experimentName, variant, userId);

    return variant;
  }

  static trackConversion(experimentName, userId, conversionType) {
    const experiment = this.experiments.get(experimentName);
    if (!experiment) return;

    const variant = this.getVariant(experimentName, userId);
    if (!variant) return;

    const key = `${experimentName}-${variant}`;
    if (!experiment.results.has(key)) {
      experiment.results.set(key, { conversions: 0, users: new Set() });
    }

    const result = experiment.results.get(key);
    result.conversions++;
    result.users.add(userId);

    componentRegistry.trackABTestConversion(experimentName, variant, conversionType);
  }

  static getExperimentResults(experimentName) {
    const experiment = this.experiments.get(experimentName);
    if (!experiment) return null;

    const results = {};
    for (const [key, data] of experiment.results) {
      const [expName, variant] = key.split('-');
      results[variant] = {
        conversions: data.conversions,
        uniqueUsers: data.users.size,
        conversionRate: data.users.size > 0 ? data.conversions / data.users.size : 0
      };
    }

    return {
      experimentName,
      duration: Date.now() - experiment.startTime,
      results,
      totalVariants: experiment.variants.length
    };
  }

  static hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }
}

/**
 * Component Health Monitoring
 * Monitor component stability and performance over time
 */
class ComponentHealthMonitor {
  static healthMetrics = new Map();

  static monitorComponentHealth(componentName) {
    const stats = componentRegistry.getComponentStats(componentName);
    if (!stats) return null;

    const health = this.calculateHealthScore(stats);
    const trends = this.analyzeTrends(componentName);

    const healthData = {
      componentName,
      healthScore: health.score,
      status: health.status,
      issues: health.issues,
      trends,
      lastChecked: Date.now()
    };

    this.healthMetrics.set(componentName, healthData);
    return healthData;
  }

  static calculateHealthScore(stats) {
    let score = 100;
    const issues = [];

    // Error rate impact (0-30 points)
    const errorRate = stats.performance.errorCount / (stats.usage.totalUsage || 1);
    if (errorRate > 0.1) {
      score -= 30;
      issues.push('High error rate');
    } else if (errorRate > 0.05) {
      score -= 15;
      issues.push('Moderate error rate');
    }

    // Load time impact (0-25 points)
    const avgLoadTime = stats.usage.averageLoadTime || 0;
    if (avgLoadTime > 3000) {
      score -= 25;
      issues.push('Very slow loading');
    } else if (avgLoadTime > 1500) {
      score -= 15;
      issues.push('Slow loading');
    } else if (avgLoadTime > 500) {
      score -= 5;
      issues.push('Moderate loading time');
    }

    // Memory usage impact (0-20 points)
    // This would be enhanced with actual memory tracking

    // Usage frequency bonus (0-10 points)
    const usageCount = stats.usage.totalUsage || 0;
    if (usageCount > 1000) score += 10;
    else if (usageCount > 500) score += 5;

    // Size impact (0-15 points)
    const sizeKB = (stats.performance.size || 0) / 1024;
    if (sizeKB > 500) {
      score -= 15;
      issues.push('Very large bundle size');
    } else if (sizeKB > 200) {
      score -= 8;
      issues.push('Large bundle size');
    }

    let status = 'healthy';
    if (score < 50) status = 'critical';
    else if (score < 70) status = 'warning';
    else if (score < 85) status = 'moderate';

    return { score: Math.max(0, Math.min(100, score)), status, issues };
  }

  static analyzeTrends(componentName) {
    const stats = componentRegistry.getComponentStats(componentName);
    if (!stats || !stats.metrics) return null;

    const recentMetrics = stats.metrics.slice(-10); // Last 10 data points
    if (recentMetrics.length < 2) return null;

    const loadTimes = recentMetrics
      .filter(m => m.type === 'render')
      .map(m => m.data.renderTime)
      .filter(t => t != null);

    if (loadTimes.length < 2) return null;

    const avgRecent = loadTimes.slice(-5).reduce((a, b) => a + b, 0) / 5;
    const avgEarlier = loadTimes.slice(0, -5).reduce((a, b) => a + b, 0) / Math.max(1, loadTimes.length - 5);

    const trend = avgRecent > avgEarlier ? 'increasing' : 'decreasing';
    const changePercent = ((avgRecent - avgEarlier) / avgEarlier) * 100;

    return {
      loadTimeTrend: trend,
      loadTimeChangePercent: changePercent,
      dataPoints: loadTimes.length
    };
  }

  static getHealthReport() {
    const report = {
      timestamp: Date.now(),
      components: {},
      summary: {
        total: 0,
        healthy: 0,
        warning: 0,
        critical: 0
      }
    };

    for (const [componentName] of this.healthMetrics) {
      const health = this.monitorComponentHealth(componentName);
      report.components[componentName] = health;

      report.summary.total++;
      report.summary[health.status]++;
    }

    return report;
  }
}

/**
 * Predictive Component Analytics
 * Predict component performance and usage patterns
 */
class PredictiveAnalytics {
  static predictComponentLoad(componentName, timeWindow = 24 * 60 * 60 * 1000) { // 24 hours
    const stats = componentRegistry.getComponentStats(componentName);
    if (!stats || !stats.metrics) return null;

    const recentUsage = stats.metrics
      .filter(m => m.timestamp > Date.now() - timeWindow)
      .filter(m => m.type === 'usage');

    if (recentUsage.length < 3) return null;

    // Simple linear regression for usage prediction
    const usagePoints = recentUsage.map((m, i) => [i, 1]); // Simple count
    const prediction = this.linearRegression(usagePoints);

    return {
      componentName,
      predictedUsage: Math.max(0, prediction.slope * recentUsage.length + prediction.intercept),
      confidence: Math.min(1, recentUsage.length / 10), // Simple confidence based on data points
      timeWindow
    };
  }

  static predictPerformanceDegradation(componentName) {
    const trends = ComponentHealthMonitor.analyzeTrends(componentName);
    if (!trends) return null;

    const degradationRisk = trends.loadTimeChangePercent > 10 ? 'high' :
                           trends.loadTimeChangePercent > 5 ? 'medium' : 'low';

    return {
      componentName,
      degradationRisk,
      trend: trends.loadTimeTrend,
      changePercent: trends.loadTimeChangePercent,
      recommendation: this.getOptimizationRecommendation(degradationRisk)
    };
  }

  static linearRegression(points) {
    const n = points.length;
    if (n < 2) return { slope: 0, intercept: 0 };

    const sumX = points.reduce((sum, [x]) => sum + x, 0);
    const sumY = points.reduce((sum, [, y]) => sum + y, 0);
    const sumXY = points.reduce((sum, [x, y]) => sum + x * y, 0);
    const sumXX = points.reduce((sum, [x]) => sum + x * x, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    return { slope, intercept };
  }

  static getOptimizationRecommendation(risk) {
    switch (risk) {
      case 'high':
        return 'Immediate optimization required. Consider code splitting, lazy loading, or component refactoring.';
      case 'medium':
        return 'Monitor closely. Consider performance optimizations in next sprint.';
      case 'low':
        return 'Performance is stable. Continue regular monitoring.';
      default:
        return 'Insufficient data for recommendation.';
    }
  }
}

/**
 * Component Dependency Analyzer
 * Analyze component relationships and dependencies
 */
class DependencyAnalyzer {
  static analyzeComponentDependencies() {
    const allStats = componentRegistry.getAllComponentStats();
    const dependencies = new Map();

    // Build dependency graph from usage data
    for (const [componentName, stats] of allStats) {
      const componentDeps = new Set();

      // Analyze props to find component relationships
      stats.metrics?.forEach(metric => {
        if (metric.type === 'usage' && metric.data?.props) {
          // Look for component prop patterns
          Object.keys(metric.data.props).forEach(propName => {
            if (propName.toLowerCase().includes('component') ||
                propName.toLowerCase().includes('render')) {
              componentDeps.add(propName);
            }
          });
        }
      });

      dependencies.set(componentName, {
        name: componentName,
        dependencies: Array.from(componentDeps),
        dependents: this.findDependents(componentName, allStats)
      });
    }

    return {
      dependencies: Object.fromEntries(dependencies),
      analysis: this.analyzeDependencyGraph(dependencies)
    };
  }

  static findDependents(componentName, allStats) {
    const dependents = [];

    for (const [otherName, stats] of allStats) {
      if (otherName === componentName) continue;

      // Check if this component is used by others
      const usageScreens = stats.usage?.screens || [];
      if (usageScreens.some(screen => screen.includes(componentName))) {
        dependents.push(otherName);
      }
    }

    return dependents;
  }

  static analyzeDependencyGraph(dependencies) {
    const analysis = {
      tightlyCoupled: [],
      looselyCoupled: [],
      isolated: [],
      circularDeps: []
    };

    for (const [name, data] of dependencies) {
      const depCount = data.dependencies.length;
      const dependentCount = data.dependents.length;

      if (depCount > 3 || dependentCount > 3) {
        analysis.tightlyCoupled.push(name);
      } else if (depCount === 0 && dependentCount === 0) {
        analysis.isolated.push(name);
      } else {
        analysis.looselyCoupled.push(name);
      }
    }

    return analysis;
  }
}

/**
 * Real-time Performance Monitoring
 * Live performance tracking and alerting
 */
class RealTimeMonitor {
  static alerts = [];
  static thresholds = {
    loadTime: 2000, // ms
    errorRate: 0.05, // 5%
    memoryUsage: 50 * 1024 * 1024, // 50MB
    bundleSize: 500 * 1024 // 500KB
  };

  static startMonitoring(interval = 30000) { // 30 seconds
    this.monitoringInterval = setInterval(() => {
      this.checkPerformanceThresholds();
      this.checkErrorRates();
      this.checkMemoryUsage();
    }, interval);
  }

  static stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }
  }

  static checkPerformanceThresholds() {
    const allStats = componentRegistry.getAllComponentStats();

    for (const [componentName, stats] of allStats) {
      const avgLoadTime = stats.usage?.averageLoadTime || 0;
      if (avgLoadTime > this.thresholds.loadTime) {
        this.createAlert('performance', 'high_load_time', {
          component: componentName,
          loadTime: avgLoadTime,
          threshold: this.thresholds.loadTime
        });
      }

      const sizeKB = (stats.performance?.size || 0) / 1024;
      if (sizeKB > this.thresholds.bundleSize / 1024) {
        this.createAlert('performance', 'large_bundle', {
          component: componentName,
          size: sizeKB,
          threshold: this.thresholds.bundleSize / 1024
        });
      }
    }
  }

  static checkErrorRates() {
    const allStats = componentRegistry.getAllComponentStats();

    for (const [componentName, stats] of allStats) {
      const errorRate = stats.performance?.errorCount / (stats.usage?.totalUsage || 1);
      if (errorRate > this.thresholds.errorRate) {
        this.createAlert('error', 'high_error_rate', {
          component: componentName,
          errorRate,
          threshold: this.thresholds.errorRate
        });
      }
    }
  }

  static checkMemoryUsage() {
    const memoryUsage = MemoryTracker.getMemoryUsage();
    if (memoryUsage.used > this.thresholds.memoryUsage) {
      this.createAlert('memory', 'high_memory_usage', {
        used: memoryUsage.used,
        limit: memoryUsage.limit,
        threshold: this.thresholds.memoryUsage
      });
    }
  }

  static createAlert(type, code, data) {
    const alert = {
      id: Date.now() + Math.random(),
      type,
      code,
      data,
      timestamp: Date.now(),
      acknowledged: false
    };

    this.alerts.unshift(alert);

    // Keep only last 100 alerts
    if (this.alerts.length > 100) {
      this.alerts = this.alerts.slice(0, 100);
    }

    // Trigger alert callback if set
    if (this.onAlert) {
      this.onAlert(alert);
    }
  }

  static getActiveAlerts() {
    return this.alerts.filter(alert => !alert.acknowledged);
  }

  static acknowledgeAlert(alertId) {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.acknowledged = true;
    }
  }

  static setAlertCallback(callback) {
    this.onAlert = callback;
  }
}

export {
  ABTestingFramework,
  ComponentHealthMonitor,
  PredictiveAnalytics,
  DependencyAnalyzer,
  RealTimeMonitor
};