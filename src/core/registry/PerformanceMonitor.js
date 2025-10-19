/**
 * Performance Monitoring Utilities
 * Comprehensive performance tracking for components and app
 */

import componentRegistry from './ComponentRegistry';

/**
 * Bundle size calculator
 */
export class BundleSizeCalculator {
  static async calculateComponentSize(componentName, component) {
    try {
      // Get component source code
      const sourceCode = component.toString();

      // Calculate approximate bundle size
      const sizeInBytes = new Blob([sourceCode]).size;

      // Estimate gzipped size (rough approximation)
      const gzipRatio = 0.3; // Typical gzip compression ratio
      const gzippedSize = Math.round(sizeInBytes * gzipRatio);

      const sizeData = {
        original: sizeInBytes,
        gzipped: gzippedSize,
        timestamp: Date.now()
      };

      componentRegistry.trackSize(componentName, sizeInBytes, sizeData);
      return sizeData;
    } catch (error) {
      console.warn(`Failed to calculate size for ${componentName}:`, error);
      return { original: 0, gzipped: 0, error: error.message };
    }
  }

  static async calculateBundleSize(components) {
    const totalSize = { original: 0, gzipped: 0 };

    for (const [name, component] of Object.entries(components)) {
      const size = await this.calculateComponentSize(name, component);
      totalSize.original += size.original || 0;
      totalSize.gzipped += size.gzipped || 0;
    }

    return totalSize;
  }
}

/**
 * Memory usage tracker
 */
export class MemoryTracker {
  static getMemoryUsage() {
    if (typeof performance !== 'undefined' && performance.memory) {
      return {
        used: performance.memory.usedJSHeapSize,
        total: performance.memory.totalJSHeapSize,
        limit: performance.memory.jsHeapSizeLimit,
        timestamp: Date.now()
      };
    }

    // Fallback for environments without performance.memory
    return {
      used: 0,
      total: 0,
      limit: 0,
      timestamp: Date.now(),
      note: 'Memory tracking not available in this environment'
    };
  }

  static trackComponentMemory(componentName, context = '') {
    const memoryUsage = this.getMemoryUsage();
    componentRegistry.trackMemoryUsage(componentName, memoryUsage.used, {
      ...memoryUsage,
      context
    });
    return memoryUsage;
  }

  static startMemoryTracking(componentName) {
    const startMemory = this.getMemoryUsage();
    return {
      startMemory,
      stop: (context = '') => {
        const endMemory = this.getMemoryUsage();
        const memoryDelta = endMemory.used - startMemory.used;

        componentRegistry.trackMemoryUsage(componentName, memoryDelta, {
          start: startMemory,
          end: endMemory,
          delta: memoryDelta,
          context
        });

        return { startMemory, endMemory, memoryDelta };
      }
    };
  }
}

/**
 * Performance profiler
 */
export class PerformanceProfiler {
  static startProfiling(label) {
    if (typeof performance !== 'undefined' && performance.mark) {
      performance.mark(`${label}-start`);
      return {
        label,
        stop: () => this.stopProfiling(label)
      };
    }

    // Fallback timing
    const startTime = Date.now();
    return {
      label,
      stop: () => {
        const endTime = Date.now();
        const duration = endTime - startTime;
        return { duration, startTime, endTime };
      }
    };
  }

  static stopProfiling(label) {
    if (typeof performance !== 'undefined' && performance.mark && performance.measure) {
      try {
        performance.mark(`${label}-end`);
        performance.measure(label, `${label}-start`, `${label}-end`);

        const measure = performance.getEntriesByName(label)[0];
        const duration = measure.duration;

        // Clean up marks
        performance.clearMarks(`${label}-start`);
        performance.clearMarks(`${label}-end`);
        performance.clearMeasures(label);

        return { duration, startTime: measure.startTime, endTime: measure.startTime + duration };
      } catch (error) {
        console.warn('Performance profiling failed:', error);
        return { duration: 0, error: error.message };
      }
    }

    return { duration: 0, note: 'Performance API not available' };
  }

  static profileComponent(componentName, operation, fn) {
    const profiler = this.startProfiling(`${componentName}-${operation}`);

    try {
      const result = fn();
      const metrics = profiler.stop();

      componentRegistry.trackPerformance(componentName, operation, metrics.duration, {
        ...metrics,
        operation
      });

      return result;
    } catch (error) {
      const metrics = profiler.stop();
      componentRegistry.trackError(componentName, error, {
        operation,
        performance: metrics
      });
      throw error;
    }
  }

  static async profileAsyncComponent(componentName, operation, asyncFn) {
    const profiler = this.startProfiling(`${componentName}-${operation}`);

    try {
      const result = await asyncFn();
      const metrics = profiler.stop();

      componentRegistry.trackPerformance(componentName, operation, metrics.duration, {
        ...metrics,
        operation,
        async: true
      });

      return result;
    } catch (error) {
      const metrics = profiler.stop();
      componentRegistry.trackError(componentName, error, {
        operation,
        performance: metrics,
        async: true
      });
      throw error;
    }
  }
}

/**
 * Network performance monitor
 */
export class NetworkMonitor {
  static trackApiCall(componentName, url, method, startTime, endTime, status, size = 0) {
    const duration = endTime - startTime;

    componentRegistry.trackNetworkCall(componentName, {
      url,
      method,
      duration,
      status,
      size,
      timestamp: Date.now()
    });

    return { duration, status, size };
  }

  static startNetworkTracking(componentName, url, method) {
    const startTime = performance.now();

    return {
      startTime,
      complete: (status, size = 0) => {
        const endTime = performance.now();
        return this.trackApiCall(componentName, url, method, startTime, endTime, status, size);
      }
    };
  }
}

/**
 * Component load time analyzer
 */
export class LoadTimeAnalyzer {
  static analyzeComponentLoadTime(componentName, loadTime, thresholds = {}) {
    const {
      excellent = 100,  // ms
      good = 300,
      poor = 1000
    } = thresholds;

    let performance = 'excellent';
    if (loadTime > poor) performance = 'poor';
    else if (loadTime > good) performance = 'good';

    const analysis = {
      loadTime,
      performance,
      thresholds: { excellent, good, poor },
      timestamp: Date.now()
    };

    componentRegistry.trackLoadTimeAnalysis(componentName, analysis);
    return analysis;
  }

  static getLoadTimeReport(componentName) {
    const stats = componentRegistry.getComponentStats(componentName);
    if (!stats || !stats.loadTimes) return null;

    const loadTimes = stats.loadTimes;
    const avgLoadTime = loadTimes.reduce((a, b) => a + b, 0) / loadTimes.length;
    const minLoadTime = Math.min(...loadTimes);
    const maxLoadTime = Math.max(...loadTimes);

    return {
      componentName,
      averageLoadTime: avgLoadTime,
      minLoadTime,
      maxLoadTime,
      sampleCount: loadTimes.length,
      analysis: this.analyzeComponentLoadTime(componentName, avgLoadTime)
    };
  }
}

/**
 * Structural load analyzer
 */
export class StructuralLoadAnalyzer {
  static analyzeAppStructure() {
    const allStats = componentRegistry.getAllComponentStats();
    const screenUsage = componentRegistry.getAllScreenUsage();

    const structuralLoad = {
      totalComponents: allStats.size,
      totalScreens: Object.keys(screenUsage).length,
      componentLoad: {},
      screenLoad: {},
      recommendations: []
    };

    // Analyze component load
    for (const [name, stats] of allStats) {
      const loadScore = this.calculateComponentLoadScore(stats);
      structuralLoad.componentLoad[name] = {
        ...stats,
        loadScore,
        performance: this.getPerformanceRating(loadScore)
      };
    }

    // Analyze screen load
    for (const [screen, components] of Object.entries(screenUsage)) {
      const screenLoadScore = this.calculateScreenLoadScore(components, allStats);
      structuralLoad.screenLoad[screen] = {
        components: Object.keys(components),
        componentCount: Object.keys(components).length,
        loadScore: screenLoadScore,
        performance: this.getPerformanceRating(screenLoadScore)
      };
    }

    // Generate recommendations
    structuralLoad.recommendations = this.generateRecommendations(structuralLoad);

    return structuralLoad;
  }

  static calculateComponentLoadScore(stats) {
    let score = 0;

    // Size factor (0-25 points)
    if (stats.size) {
      const sizeKB = stats.size / 1024;
      if (sizeKB > 100) score += 25;
      else if (sizeKB > 50) score += 15;
      else if (sizeKB > 20) score += 5;
    }

    // Load time factor (0-25 points)
    if (stats.loadTimes && stats.loadTimes.length > 0) {
      const avgLoadTime = stats.loadTimes.reduce((a, b) => a + b, 0) / stats.loadTimes.length;
      if (avgLoadTime > 2000) score += 25;
      else if (avgLoadTime > 1000) score += 15;
      else if (avgLoadTime > 500) score += 5;
    }

    // Error rate factor (0-25 points)
    if (stats.errors && stats.errors.length > 0) {
      const errorRate = stats.errors.length / (stats.usageCount || 1);
      if (errorRate > 0.1) score += 25;
      else if (errorRate > 0.05) score += 15;
      else if (errorRate > 0.01) score += 5;
    }

    // Usage frequency factor (0-25 points)
    if (stats.usageCount > 1000) score += 25;
    else if (stats.usageCount > 500) score += 15;
    else if (stats.usageCount > 100) score += 5;

    return score;
  }

  static calculateScreenLoadScore(screenComponents, allStats) {
    let totalScore = 0;
    let componentCount = 0;

    for (const componentName of Object.keys(screenComponents)) {
      const stats = allStats.get(componentName);
      if (stats) {
        totalScore += this.calculateComponentLoadScore(stats);
        componentCount++;
      }
    }

    return componentCount > 0 ? totalScore / componentCount : 0;
  }

  static getPerformanceRating(score) {
    if (score >= 75) return 'critical';
    if (score >= 50) return 'high';
    if (score >= 25) return 'medium';
    return 'low';
  }

  static generateRecommendations(structuralLoad) {
    const recommendations = [];

    // Find heavy components
    const heavyComponents = Object.entries(structuralLoad.componentLoad)
      .filter(([, data]) => data.loadScore >= 50)
      .sort(([, a], [, b]) => b.loadScore - a.loadScore);

    if (heavyComponents.length > 0) {
      recommendations.push({
        type: 'optimization',
        priority: 'high',
        title: 'Optimize Heavy Components',
        description: `Consider optimizing these components: ${heavyComponents.slice(0, 3).map(([name]) => name).join(', ')}`,
        components: heavyComponents.slice(0, 3).map(([name]) => name)
      });
    }

    // Find screens with high load
    const heavyScreens = Object.entries(structuralLoad.screenLoad)
      .filter(([, data]) => data.loadScore >= 50)
      .sort(([, a], [, b]) => b.loadScore - a.loadScore);

    if (heavyScreens.length > 0) {
      recommendations.push({
        type: 'architecture',
        priority: 'high',
        title: 'Review Screen Architecture',
        description: `These screens have high structural load: ${heavyScreens.slice(0, 3).map(([name]) => name).join(', ')}`,
        screens: heavyScreens.slice(0, 3).map(([name]) => name)
      });
    }

    // Check for unused components
    const unusedComponents = Array.from(structuralLoad.componentLoad.entries())
      .filter(([, data]) => (data.usageCount || 0) === 0)
      .map(([name]) => name);

    if (unusedComponents.length > 0) {
      recommendations.push({
        type: 'cleanup',
        priority: 'medium',
        title: 'Remove Unused Components',
        description: `These components appear unused: ${unusedComponents.join(', ')}`,
        components: unusedComponents
      });
    }

    return recommendations;
  }
}