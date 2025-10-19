/**
 * Core Component Library Registry
 * Central registry for all components with metrics tracking
 */

class ComponentRegistry {
  constructor() {
    this.components = new Map();
    this.usageStats = new Map();
    this.performanceMetrics = new Map();
    this.screenUsage = new Map();
    this.errors = []; // Array to store error logs
  }

  /**
   * Register a component with metadata
   */
  register(name, component, metadata = {}) {
    const componentData = {
      name,
      component,
      metadata: {
        category: metadata.category || 'general',
        version: metadata.version || '1.0.0',
        author: metadata.author || 'system',
        description: metadata.description || '',
        tags: metadata.tags || [],
        dependencies: metadata.dependencies || [],
        ...metadata
      },
      registeredAt: new Date(),
      usageCount: 0,
      lastUsed: null,
      loadTime: 0,
      size: 0,
      renderCount: 0,
      errorCount: 0
    };

    this.components.set(name, componentData);
    this.usageStats.set(name, {
      totalUsage: 0,
      screens: new Set(),
      lastUsed: null,
      averageLoadTime: 0,
      totalLoadTime: 0,
      peakMemoryUsage: 0,
      errorRate: 0
    });

    return componentData;
  }

  /**
   * Get a registered component
   */
  get(name) {
    const componentData = this.components.get(name);
    if (!componentData) {
      throw new Error(`Component '${name}' not found in registry`);
    }

    // Track usage
    componentData.usageCount++;
    componentData.lastUsed = new Date();

    const stats = this.usageStats.get(name);
    stats.totalUsage++;
    stats.lastUsed = new Date();

    return componentData.component; // Return the actual component
  }

  /**
   * Track component usage in a screen
   */
  trackUsage(componentName, screenName, props = {}) {
    if (!this.screenUsage.has(screenName)) {
      this.screenUsage.set(screenName, new Set());
    }

    this.screenUsage.get(screenName).add(componentName);

    const stats = this.usageStats.get(componentName);
    if (stats) {
      stats.screens.add(screenName);
    }

    // Track performance metrics
    this.trackPerformance(componentName, 'usage', {
      screen: screenName,
      props: Object.keys(props),
      timestamp: Date.now()
    });
  }

  /**
   * Track performance metrics
   */
  trackPerformance(componentName, metricType, data) {
    if (!this.performanceMetrics.has(componentName)) {
      this.performanceMetrics.set(componentName, []);
    }

    const metrics = this.performanceMetrics.get(componentName);
    metrics.push({
      type: metricType,
      data,
      timestamp: Date.now()
    });

    // Keep only last 1000 metrics to prevent memory issues
    if (metrics.length > 1000) {
      metrics.shift();
    }
  }

  /**
   * Track component load time
   */
  trackLoadTime(componentName, loadTime) {
    const componentData = this.components.get(componentName);
    const stats = this.usageStats.get(componentName);

    if (componentData && stats) {
      componentData.loadTime = loadTime;
      stats.totalLoadTime += loadTime;
      stats.averageLoadTime = stats.totalLoadTime / stats.totalUsage;
    }
  }

  /**
   * Track component size
   */
  trackSize(componentName, sizeInBytes) {
    const componentData = this.components.get(componentName);
    if (componentData) {
      componentData.size = sizeInBytes;
    }
  }

  /**
   * Track render performance
   */
  trackRender(componentName, renderTime, propsCount = 0) {
    const componentData = this.components.get(componentName);
    if (componentData) {
      componentData.renderCount++;
    }

    this.trackPerformance(componentName, 'render', {
      renderTime,
      propsCount,
      timestamp: Date.now()
    });
  }

  /**
   * Track errors
   */
  trackError(componentName, error, context = {}) {
    const componentData = this.components.get(componentName);
    if (componentData) {
      componentData.errorCount++;
    }

    const stats = this.usageStats.get(componentName);
    if (stats) {
      stats.errorRate = componentData.errorCount / componentData.usageCount;
    }

    this.trackPerformance(componentName, 'error', {
      error: error.message,
      stack: error.stack,
      context,
      timestamp: Date.now()
    });
  }

  /**
   * Get component statistics
   */
  getComponentStats(componentName) {
    const componentData = this.components.get(componentName);
    const stats = this.usageStats.get(componentName);

    if (!componentData || !stats) {
      return null;
    }

    return {
      name: componentName,
      metadata: componentData.metadata,
      usage: {
        totalUsage: stats.totalUsage,
        screens: Array.from(stats.screens),
        lastUsed: stats.lastUsed,
        averageLoadTime: stats.averageLoadTime,
        errorRate: stats.errorRate
      },
      performance: {
        loadTime: componentData.loadTime,
        size: componentData.size,
        renderCount: componentData.renderCount,
        errorCount: componentData.errorCount
      },
      metrics: this.performanceMetrics.get(componentName) || []
    };
  }

  /**
   * Get screen component usage
   */
  getScreenUsage(screenName) {
    const components = this.screenUsage.get(screenName);
    if (!components) {
      return [];
    }

    return Array.from(components).map(componentName => {
      const stats = this.getComponentStats(componentName);
      return {
        name: componentName,
        stats
      };
    });
  }

  /**
   * Get all registered components
   */
  getAllComponents() {
    const result = [];
    for (const [name, data] of this.components) {
      result.push(this.getComponentStats(name));
    }
    return result;
  }

  /**
   * Get all component stats (alias for getAllComponents for compatibility)
   */
  getAllComponentStats() {
    return this.getAllComponents();
  }

  /**
   * Get performance report
   */
  getPerformanceReport() {
    const components = this.getAllComponents();

    return {
      summary: {
        totalComponents: components.length,
        totalUsage: components.reduce((sum, comp) => sum + comp.usage.totalUsage, 0),
        averageLoadTime: components.reduce((sum, comp) => sum + comp.usage.averageLoadTime, 0) / components.length,
        totalErrors: components.reduce((sum, comp) => sum + comp.performance.errorCount, 0)
      },
      components: components.sort((a, b) => b.usage.totalUsage - a.usage.totalUsage),
      screenUsage: Object.fromEntries(this.screenUsage)
    };
  }

  /**
   * Export data for analytics
   */
  exportData() {
    return {
      components: this.getAllComponents(),
      screenUsage: Object.fromEntries(this.screenUsage),
      performanceReport: this.getPerformanceReport(),
      exportTimestamp: new Date()
    };
  }

  /**
   * Log an error for analytics and tracking
   */
  logError(errorData) {
    const errorEntry = {
      ...errorData,
      loggedAt: new Date()
    };

    this.errors.push(errorEntry);

    // Update component error count if component exists
    if (errorData.component && this.components.has(errorData.component)) {
      const component = this.components.get(errorData.component);
      component.errorCount = (component.errorCount || 0) + 1;
    }

    // Keep only last 1000 errors to prevent memory issues
    if (this.errors.length > 1000) {
      this.errors = this.errors.slice(-1000);
    }

    return errorEntry;
  }

  /**
   * Update error status
   */
  updateErrorStatus(errorId, status) {
    const error = this.errors.find(e => e.id === errorId);
    if (error) {
      error.status = status;
      error.updatedAt = new Date();
    }
  }

  /**
   * Get error report for specified time range (in hours)
   */
  getErrorReport(timeRangeHours = 24) {
    const cutoffTime = new Date(Date.now() - (timeRangeHours * 60 * 60 * 1000));

    const recentErrors = this.errors.filter(error =>
      new Date(error.timestamp) > cutoffTime
    );

    return {
      totalErrors: recentErrors.length,
      errorsByComponent: this.groupErrorsByComponent(recentErrors),
      errorsBySeverity: this.groupErrorsBySeverity(recentErrors),
      recentErrors: recentErrors.slice(-20), // Last 20 errors
      timeRange: `${timeRangeHours} hours`
    };
  }

  /**
   * Get all errors
   */
  getAllErrors() {
    return [...this.errors];
  }

  /**
   * Clear old errors (older than specified days)
   */
  clearOldErrors(olderThanDays = 30) {
    const cutoffTime = new Date(Date.now() - (olderThanDays * 24 * 60 * 60 * 1000));
    const initialCount = this.errors.length;

    this.errors = this.errors.filter(error =>
      new Date(error.timestamp) > cutoffTime
    );

    return {
      cleared: initialCount - this.errors.length,
      remaining: this.errors.length
    };
  }

  /**
   * Helper method to group errors by component
   */
  groupErrorsByComponent(errors) {
    const grouped = {};
    errors.forEach(error => {
      const component = error.component || 'Unknown';
      grouped[component] = (grouped[component] || 0) + 1;
    });
    return grouped;
  }

  /**
   * Helper method to group errors by severity
   */
  groupErrorsBySeverity(errors) {
    const grouped = { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 };
    errors.forEach(error => {
      const severity = error.severity || 'LOW';
      grouped[severity]++;
    });
    return grouped;
  }
}

// Create singleton instance
const componentRegistry = new ComponentRegistry();

export default componentRegistry;