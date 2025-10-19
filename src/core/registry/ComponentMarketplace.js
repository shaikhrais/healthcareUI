/**
 * Component Marketplace & Collaboration Platform
 * Advanced component sharing, discovery, and collaboration features
 */

import React from 'react';
import componentRegistry from './ComponentRegistry';
import { MLComponentOptimizer, IntelligentComponentGenerator } from './AIMLIntegrations';
import { ComplianceAnalytics } from './HealthcareAnalytics';

// Component Marketplace
class ComponentMarketplace {
  static marketplace = new Map();
  static componentRatings = new Map();
  static downloadStats = new Map();

  static async publishComponent(componentName, metadata = {}) {
    const component = componentRegistry.get(componentName);
    if (!component) {
      throw new Error(`Component ${componentName} not found in registry`);
    }

    const componentStats = componentRegistry.getComponentStats(componentName);
    const marketplaceEntry = {
      name: componentName,
      component,
      metadata: {
        ...metadata,
        publishedAt: new Date().toISOString(),
        version: metadata.version || '1.0.0',
        author: metadata.author || 'Anonymous',
        license: metadata.license || 'MIT',
        tags: metadata.tags || [],
        category: metadata.category || 'General',
        description: metadata.description || '',
        dependencies: metadata.dependencies || [],
        compatibility: metadata.compatibility || ['react-native']
      },
      stats: componentStats,
      aiAnalysis: await this.generateAIAnalysis(componentName),
      ratings: {
        average: 0,
        count: 0,
        reviews: []
      },
      downloads: 0,
      lastUpdated: new Date().toISOString()
    };

    this.marketplace.set(componentName, marketplaceEntry);

    // Generate AI-powered recommendations
    await this.updateRecommendations(componentName);

    console.log(`Component ${componentName} published to marketplace`);
    return marketplaceEntry;
  }

  static async generateAIAnalysis(componentName) {
    const stats = componentRegistry.getComponentStats(componentName);

    return {
      performanceScore: await this.calculatePerformanceScore(stats),
      maintainabilityIndex: this.calculateMaintainabilityIndex(stats),
      reusabilityScore: this.calculateReusabilityScore(stats),
      healthcareSuitability: this.assessHealthcareSuitability(componentName),
      recommendedUseCases: await this.generateUseCaseRecommendations(componentName),
      similarComponents: await this.findSimilarComponents(componentName)
    };
  }

  static async calculatePerformanceScore(stats) {
    const weights = {
      loadTime: 0.3,
      memoryUsage: 0.2,
      errorRate: 0.3,
      bundleSize: 0.2
    };

    const normalized = {
      loadTime: Math.max(0, 1 - (stats.averageLoadTime / 2000)), // Penalize > 2s
      memoryUsage: Math.max(0, 1 - (stats.memoryUsage / (50 * 1024 * 1024))), // Penalize > 50MB
      errorRate: Math.max(0, 1 - stats.errorRate * 5), // Penalize > 20% error rate
      bundleSize: Math.max(0, 1 - (stats.bundleSize / (1024 * 1024))) // Penalize > 1MB
    };

    return Object.keys(weights).reduce((score, metric) =>
      score + (normalized[metric] * weights[metric]), 0
    );
  }

  static calculateMaintainabilityIndex(stats) {
    // Based on complexity, error patterns, and update frequency
    const complexity = stats.complexity || 1;
    const errorStability = 1 - stats.errorRate;
    const updateFrequency = stats.updateFrequency || 0.5;

    return (complexity * 0.4 + errorStability * 0.4 + updateFrequency * 0.2);
  }

  static calculateReusabilityScore(stats) {
    // Based on coupling, cohesion, and usage patterns
    const coupling = stats.coupling || 0.5; // Lower coupling = higher reusability
    const cohesion = stats.cohesion || 0.8;
    const usageDiversity = Math.min(1, stats.screenUsage?.size / 5 || 0.2); // Used in multiple screens

    return (coupling * 0.3 + cohesion * 0.4 + usageDiversity * 0.3);
  }

  static assessHealthcareSuitability(componentName) {
    const healthcareKeywords = [
      'patient', 'medical', 'clinical', 'health', 'care', 'treatment',
      'diagnosis', 'prescription', 'telehealth', 'ehr', 'emr'
    ];

    const nameLower = componentName.toLowerCase();
    const matches = healthcareKeywords.filter(keyword => nameLower.includes(keyword));

    return {
      suitable: matches.length > 0,
      confidence: matches.length / healthcareKeywords.length,
      specializations: matches
    };
  }

  static async generateUseCaseRecommendations(componentName) {
    const stats = componentRegistry.getComponentStats(componentName);
    const recommendations = [];

    // Performance-based recommendations
    if (stats.averageLoadTime < 500) {
      recommendations.push('Real-time dashboards', 'Interactive forms');
    }

    if (stats.bundleSize < 100 * 1024) {
      recommendations.push('Mobile applications', 'Progressive Web Apps');
    }

    // Usage-based recommendations
    if (stats.usageCount > 1000) {
      recommendations.push('High-traffic pages', 'Core application features');
    }

    // Healthcare-specific recommendations
    const healthcareSuitability = this.assessHealthcareSuitability(componentName);
    if (healthcareSuitability.suitable) {
      recommendations.push(
        'Patient portals', 'Clinical workflows', 'Telehealth applications',
        'Medical device interfaces', 'Healthcare administration'
      );
    }

    return [...new Set(recommendations)]; // Remove duplicates
  }

  static async findSimilarComponents(componentName) {
    const currentStats = componentRegistry.getComponentStats(componentName);
    const similar = [];

    for (const [name, component] of componentRegistry.getAllComponents()) {
      if (name === componentName) continue;

      const stats = componentRegistry.getComponentStats(name);
      const similarity = this.calculateSimilarity(currentStats, stats);

      if (similarity > 0.7) {
        similar.push({
          name,
          similarity: Math.round(similarity * 100) / 100,
          reasons: this.getSimilarityReasons(currentStats, stats)
        });
      }
    }

    return similar.sort((a, b) => b.similarity - a.similarity).slice(0, 5);
  }

  static calculateSimilarity(stats1, stats2) {
    const metrics = ['averageLoadTime', 'bundleSize', 'errorRate', 'usageCount'];
    let totalSimilarity = 0;
    let metricCount = 0;

    metrics.forEach(metric => {
      if (stats1[metric] && stats2[metric]) {
        const diff = Math.abs(stats1[metric] - stats2[metric]);
        const avg = (stats1[metric] + stats2[metric]) / 2;
        const similarity = avg > 0 ? 1 - (diff / avg) : 1;
        totalSimilarity += Math.max(0, similarity);
        metricCount++;
      }
    });

    return metricCount > 0 ? totalSimilarity / metricCount : 0;
  }

  static getSimilarityReasons(stats1, stats2) {
    const reasons = [];

    if (Math.abs(stats1.averageLoadTime - stats2.averageLoadTime) < 200) {
      reasons.push('Similar performance characteristics');
    }

    if (Math.abs(stats1.bundleSize - stats2.bundleSize) < 50 * 1024) {
      reasons.push('Comparable bundle size');
    }

    if (stats1.category === stats2.category) {
      reasons.push('Same component category');
    }

    return reasons;
  }

  static async updateRecommendations(componentName) {
    // Update collaborative filtering recommendations
    const component = this.marketplace.get(componentName);
    if (!component) return;

    const similarComponents = await this.findSimilarComponents(componentName);
    const recommendedFor = new Set();

    // Find users who downloaded similar components
    similarComponents.forEach(similar => {
      const similarComponent = this.marketplace.get(similar.name);
      if (similarComponent) {
        // In a real system, this would query user download history
        // For now, we'll simulate recommendations
        recommendedFor.add(similar.name);
      }
    });

    component.recommendations = {
      similarComponents: similarComponents.slice(0, 3),
      recommendedFor: Array.from(recommendedFor),
      trending: this.isTrending(componentName),
      aiGenerated: await this.generatePersonalizedRecommendations(componentName)
    };
  }

  static isTrending(componentName) {
    const downloads = this.downloadStats.get(componentName) || [];
    const recentDownloads = downloads.filter(d =>
      Date.now() - d.timestamp < 7 * 24 * 60 * 60 * 1000 // Last 7 days
    ).length;

    const olderDownloads = downloads.filter(d =>
      Date.now() - d.timestamp < 14 * 24 * 60 * 60 * 1000 && // 8-14 days ago
      Date.now() - d.timestamp >= 7 * 24 * 60 * 60 * 1000
    ).length;

    return recentDownloads > olderDownloads * 1.5; // 50% increase
  }

  static async generatePersonalizedRecommendations(componentName) {
    // AI-powered personalized recommendations
    const component = this.marketplace.get(componentName);
    const recommendations = [];

    // Based on component characteristics
    if (component.stats.averageLoadTime < 300) {
      recommendations.push({
        type: 'performance_optimization',
        message: 'Consider using this component for performance-critical features'
      });
    }

    if (component.metadata.category === 'Healthcare') {
      recommendations.push({
        type: 'compliance',
        message: 'Ensure HIPAA compliance when using in patient-facing applications'
      });
    }

    // ML-based recommendations
    const mlInsights = await MLComponentOptimizer.generateOptimizationRecommendations();
    if (mlInsights.length > 0) {
      recommendations.push({
        type: 'ml_optimization',
        message: 'ML analysis suggests performance optimizations available'
      });
    }

    return recommendations;
  }

  static async downloadComponent(componentName, userId = 'anonymous') {
    const component = this.marketplace.get(componentName);
    if (!component) {
      throw new Error(`Component ${componentName} not found in marketplace`);
    }

    // Track download
    if (!this.downloadStats.has(componentName)) {
      this.downloadStats.set(componentName, []);
    }

    this.downloadStats.get(componentName).push({
      userId,
      timestamp: Date.now(),
      version: component.metadata.version
    });

    component.downloads++;

    // Update trending status
    await this.updateRecommendations(componentName);

    console.log(`Component ${componentName} downloaded by ${userId}`);
    return component;
  }

  static rateComponent(componentName, userId, rating, review = '') {
    const component = this.marketplace.get(componentName);
    if (!component) {
      throw new Error(`Component ${componentName} not found in marketplace`);
    }

    // Remove existing rating by this user
    component.ratings.reviews = component.ratings.reviews.filter(r => r.userId !== userId);

    // Add new rating
    component.ratings.reviews.push({
      userId,
      rating,
      review,
      timestamp: new Date().toISOString()
    });

    // Recalculate average
    const totalRating = component.ratings.reviews.reduce((sum, r) => sum + r.rating, 0);
    component.ratings.average = totalRating / component.ratings.reviews.length;
    component.ratings.count = component.ratings.reviews.length;

    console.log(`Component ${componentName} rated ${rating}/5 by ${userId}`);
    return component.ratings;
  }

  static searchComponents(query, filters = {}) {
    const results = [];

    for (const [name, component] of this.marketplace) {
      let matches = true;

      // Text search
      if (query) {
        const searchText = `${name} ${component.metadata.description} ${component.metadata.tags.join(' ')}`.toLowerCase();
        if (!searchText.includes(query.toLowerCase())) {
          matches = false;
        }
      }

      // Category filter
      if (filters.category && component.metadata.category !== filters.category) {
        matches = false;
      }

      // Performance filters
      if (filters.minRating && component.ratings.average < filters.minRating) {
        matches = false;
      }

      if (filters.maxLoadTime && component.stats.averageLoadTime > filters.maxLoadTime) {
        matches = false;
      }

      if (filters.healthcareOnly && !this.assessHealthcareSuitability(name).suitable) {
        matches = false;
      }

      if (matches) {
        results.push({
          name,
          component: component.component,
          metadata: component.metadata,
          stats: component.stats,
          aiAnalysis: component.aiAnalysis,
          ratings: component.ratings,
          downloads: component.downloads,
          recommendations: component.recommendations
        });
      }
    }

    // Sort by relevance (downloads, rating, recency)
    return results.sort((a, b) => {
      const scoreA = (a.downloads * 0.4) + (a.ratings.average * 0.4) + (a.aiAnalysis.performanceScore * 0.2);
      const scoreB = (b.downloads * 0.4) + (b.ratings.average * 0.4) + (b.aiAnalysis.performanceScore * 0.2);
      return scoreB - scoreA;
    });
  }

  static getTrendingComponents(limit = 10) {
    const components = Array.from(this.marketplace.values());

    return components
      .filter(comp => this.isTrending(comp.name))
      .sort((a, b) => b.downloads - a.downloads)
      .slice(0, limit);
  }

  static getTopRatedComponents(limit = 10) {
    const components = Array.from(this.marketplace.values());

    return components
      .filter(comp => comp.ratings.count >= 5) // Minimum 5 ratings
      .sort((a, b) => b.ratings.average - a.ratings.average)
      .slice(0, limit);
  }

  static getRecommendedComponents(userId, limit = 10) {
    // In a real system, this would use collaborative filtering
    // For now, return trending healthcare components
    const healthcareComponents = Array.from(this.marketplace.values())
      .filter(comp => this.assessHealthcareSuitability(comp.name).suitable)
      .sort((a, b) => b.downloads - a.downloads)
      .slice(0, limit);

    return healthcareComponents;
  }

  static generateMarketplaceReport() {
    const totalComponents = this.marketplace.size;
    const totalDownloads = Array.from(this.marketplace.values())
      .reduce((sum, comp) => sum + comp.downloads, 0);

    const categoryStats = {};
    const healthcareComponents = [];

    for (const [name, component] of this.marketplace) {
      const category = component.metadata.category;
      if (!categoryStats[category]) {
        categoryStats[category] = 0;
      }
      categoryStats[category]++;

      if (this.assessHealthcareSuitability(name).suitable) {
        healthcareComponents.push(name);
      }
    }

    return {
      summary: {
        totalComponents,
        totalDownloads,
        categories: Object.keys(categoryStats).length,
        healthcareComponents: healthcareComponents.length,
        averageRating: this.calculateAverageRating()
      },
      categoryBreakdown: categoryStats,
      topComponents: this.getTopRatedComponents(5),
      trendingComponents: this.getTrendingComponents(5),
      generatedAt: new Date().toISOString()
    };
  }

  static calculateAverageRating() {
    const components = Array.from(this.marketplace.values());
    const totalRatings = components.reduce((sum, comp) => sum + comp.ratings.average, 0);
    return components.length > 0 ? totalRatings / components.length : 0;
  }
}

// Component Collaboration Platform
class CollaborationPlatform {
  static teams = new Map();
  static sharedComponents = new Map();
  static collaborationSessions = new Map();

  static createTeam(teamName, members = []) {
    const team = {
      name: teamName,
      members,
      components: new Set(),
      createdAt: new Date().toISOString(),
      settings: {
        allowPublicSharing: false,
        requireApproval: true,
        autoSync: true
      }
    };

    this.teams.set(teamName, team);
    console.log(`Team ${teamName} created with ${members.length} members`);
    return team;
  }

  static shareComponentWithTeam(componentName, teamName, permissions = ['read']) {
    const component = componentRegistry.get(componentName);
    if (!component) {
      throw new Error(`Component ${componentName} not found`);
    }

    const team = this.teams.get(teamName);
    if (!team) {
      throw new Error(`Team ${teamName} not found`);
    }

    if (!this.sharedComponents.has(componentName)) {
      this.sharedComponents.set(componentName, new Map());
    }

    this.sharedComponents.get(componentName).set(teamName, {
      permissions,
      sharedAt: new Date().toISOString(),
      sharedBy: 'current_user' // In real app, get from auth
    });

    team.components.add(componentName);

    console.log(`Component ${componentName} shared with team ${teamName}`);
    return { componentName, teamName, permissions };
  }

  static startCollaborationSession(componentName, participants = []) {
    const sessionId = `session_${Date.now()}`;

    const session = {
      id: sessionId,
      componentName,
      participants,
      startedAt: new Date().toISOString(),
      activeUsers: new Set(),
      changes: [],
      messages: []
    };

    this.collaborationSessions.set(sessionId, session);

    // Notify participants
    participants.forEach(userId => {
      this.notifyUser(userId, 'collaboration_invite', {
        sessionId,
        componentName,
        inviter: 'current_user'
      });
    });

    console.log(`Collaboration session ${sessionId} started for ${componentName}`);
    return session;
  }

  static joinCollaborationSession(sessionId, userId) {
    const session = this.collaborationSessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    session.activeUsers.add(userId);
    session.changes.push({
      type: 'user_joined',
      userId,
      timestamp: new Date().toISOString()
    });

    // Broadcast to other participants
    session.participants.forEach(participantId => {
      if (participantId !== userId) {
        this.notifyUser(participantId, 'user_joined_session', {
          sessionId,
          userId,
          componentName: session.componentName
        });
      }
    });

    console.log(`User ${userId} joined collaboration session ${sessionId}`);
    return session;
  }

  static submitChange(sessionId, userId, change) {
    const session = this.collaborationSessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    if (!session.activeUsers.has(userId)) {
      throw new Error(`User ${userId} not in session`);
    }

    const changeRecord = {
      id: `change_${Date.now()}`,
      userId,
      change,
      timestamp: new Date().toISOString(),
      approved: false,
      votes: new Map()
    };

    session.changes.push(changeRecord);

    // Notify all participants
    session.participants.forEach(participantId => {
      this.notifyUser(participantId, 'new_change_submitted', {
        sessionId,
        changeId: changeRecord.id,
        userId,
        change: change.description || 'Component modification'
      });
    });

    console.log(`Change submitted to session ${sessionId} by ${userId}`);
    return changeRecord;
  }

  static voteOnChange(sessionId, changeId, userId, approve) {
    const session = this.collaborationSessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    const change = session.changes.find(c => c.id === changeId);
    if (!change) {
      throw new Error(`Change ${changeId} not found`);
    }

    change.votes.set(userId, approve);

    // Check if change is approved
    const totalVotes = change.votes.size;
    const approveVotes = Array.from(change.votes.values()).filter(v => v).length;

    if (approveVotes > totalVotes / 2) {
      change.approved = true;

      // Notify all participants
      session.participants.forEach(participantId => {
        this.notifyUser(participantId, 'change_approved', {
          sessionId,
          changeId,
          approvedBy: Array.from(change.votes.entries())
            .filter(([_, vote]) => vote)
            .map(([userId, _]) => userId)
        });
      });
    }

    console.log(`Vote recorded for change ${changeId} in session ${sessionId}`);
    return change;
  }

  static endCollaborationSession(sessionId) {
    const session = this.collaborationSessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    session.endedAt = new Date().toISOString();

    // Apply approved changes
    const approvedChanges = session.changes.filter(c => c.approved);
    console.log(`Applying ${approvedChanges.length} approved changes to ${session.componentName}`);

    // Notify all participants
    session.participants.forEach(participantId => {
      this.notifyUser(participantId, 'session_ended', {
        sessionId,
        componentName: session.componentName,
        approvedChanges: approvedChanges.length,
        totalChanges: session.changes.length
      });
    });

    // Clean up session
    this.collaborationSessions.delete(sessionId);

    console.log(`Collaboration session ${sessionId} ended`);
    return session;
  }

  static notifyUser(userId, notificationType, data) {
    // In a real implementation, this would send push notifications, emails, etc.
    console.log(`Notification sent to ${userId}: ${notificationType}`, data);

    // Store notification for retrieval
    if (!this.notifications) {
      this.notifications = new Map();
    }

    if (!this.notifications.has(userId)) {
      this.notifications.set(userId, []);
    }

    this.notifications.get(userId).push({
      type: notificationType,
      data,
      timestamp: new Date().toISOString(),
      read: false
    });
  }

  static getUserNotifications(userId) {
    return this.notifications?.get(userId) || [];
  }

  static markNotificationRead(userId, notificationIndex) {
    const notifications = this.notifications?.get(userId);
    if (notifications && notifications[notificationIndex]) {
      notifications[notificationIndex].read = true;
    }
  }

  static getTeamActivity(teamName) {
    const team = this.teams.get(teamName);
    if (!team) {
      throw new Error(`Team ${teamName} not found`);
    }

    const activity = {
      teamName,
      members: team.members.length,
      sharedComponents: Array.from(team.components),
      recentSessions: [],
      notifications: []
    };

    // Get recent collaboration sessions for this team
    for (const [sessionId, session] of this.collaborationSessions) {
      if (session.participants.some(p => team.members.includes(p))) {
        activity.recentSessions.push({
          sessionId,
          componentName: session.componentName,
          participants: session.participants.length,
          startedAt: session.startedAt,
          status: session.endedAt ? 'ended' : 'active'
        });
      }
    }

    // Get team notifications
    team.members.forEach(memberId => {
      const memberNotifications = this.getUserNotifications(memberId);
      activity.notifications.push(...memberNotifications.slice(-5)); // Last 5 per member
    });

    return activity;
  }
}

// Component Version Control & Evolution Tracking
class ComponentVersionControl {
  static versionHistory = new Map();
  static evolutionMetrics = new Map();

  static createVersion(componentName, changes = {}) {
    const component = componentRegistry.get(componentName);
    if (!component) {
      throw new Error(`Component ${componentName} not found`);
    }

    if (!this.versionHistory.has(componentName)) {
      this.versionHistory.set(componentName, []);
    }

    const history = this.versionHistory.get(componentName);
    const currentVersion = history.length > 0 ? history[history.length - 1].version : '0.0.0';

    const newVersion = this.incrementVersion(currentVersion, changes.type || 'patch');

    const versionEntry = {
      version: newVersion,
      timestamp: new Date().toISOString(),
      author: changes.author || 'Anonymous',
      changes: changes.description || 'Component update',
      type: changes.type || 'patch',
      stats: componentRegistry.getComponentStats(componentName),
      component: component, // Snapshot of component at this version
      compatibility: changes.compatibility || {},
      breaking: changes.breaking || false
    };

    history.push(versionEntry);

    // Update evolution metrics
    this.updateEvolutionMetrics(componentName);

    console.log(`Version ${newVersion} created for ${componentName}`);
    return versionEntry;
  }

  static incrementVersion(currentVersion, changeType) {
    const [major, minor, patch] = currentVersion.split('.').map(Number);

    switch (changeType) {
      case 'major':
        return `${major + 1}.0.0`;
      case 'minor':
        return `${major}.${minor + 1}.0`;
      case 'patch':
      default:
        return `${major}.${minor}.${patch + 1}`;
    }
  }

  static getVersionHistory(componentName) {
    return this.versionHistory.get(componentName) || [];
  }

  static getVersion(componentName, version) {
    const history = this.getVersionHistory(componentName);
    return history.find(v => v.version === version);
  }

  static compareVersions(componentName, version1, version2) {
    const v1 = this.getVersion(componentName, version1);
    const v2 = this.getVersion(componentName, version2);

    if (!v1 || !v2) {
      throw new Error('One or both versions not found');
    }

    return {
      version1: v1.version,
      version2: v2.version,
      performanceDiff: this.comparePerformance(v1.stats, v2.stats),
      compatibility: this.checkCompatibility(v1, v2),
      breakingChanges: v1.breaking || v2.breaking
    };
  }

  static comparePerformance(stats1, stats2) {
    return {
      loadTimeChange: stats2.averageLoadTime - stats1.averageLoadTime,
      bundleSizeChange: stats2.bundleSize - stats1.bundleSize,
      errorRateChange: stats2.errorRate - stats1.errorRate,
      memoryUsageChange: stats2.memoryUsage - stats1.memoryUsage
    };
  }

  static checkCompatibility(version1, version2) {
    // Check if versions are compatible
    const [major1] = version1.version.split('.').map(Number);
    const [major2] = version2.version.split('.').map(Number);

    return {
      compatible: major1 === major2,
      requiresMigration: major1 !== major2,
      migrationPath: major1 < major2 ? 'upgrade' : 'downgrade'
    };
  }

  static updateEvolutionMetrics(componentName) {
    const history = this.getVersionHistory(componentName);
    if (history.length < 2) return;

    const metrics = {
      totalVersions: history.length,
      averageReleaseFrequency: this.calculateReleaseFrequency(history),
      performanceTrend: this.analyzePerformanceTrend(history),
      stabilityScore: this.calculateStabilityScore(history),
      adoptionRate: this.calculateAdoptionRate(componentName),
      maintenanceEffort: this.calculateMaintenanceEffort(history)
    };

    this.evolutionMetrics.set(componentName, metrics);
  }

  static calculateReleaseFrequency(history) {
    if (history.length < 2) return 0;

    const firstRelease = new Date(history[0].timestamp);
    const lastRelease = new Date(history[history.length - 1].timestamp);
    const daysDiff = (lastRelease - firstRelease) / (1000 * 60 * 60 * 24);

    return history.length / Math.max(daysDiff, 1); // Releases per day
  }

  static analyzePerformanceTrend(history) {
    const recentVersions = history.slice(-5); // Last 5 versions
    const loadTimes = recentVersions.map(v => v.stats.averageLoadTime);

    if (loadTimes.length < 2) return 'insufficient_data';

    const trend = loadTimes[loadTimes.length - 1] - loadTimes[0];
    const average = loadTimes.reduce((sum, time) => sum + time, 0) / loadTimes.length;

    if (Math.abs(trend) < average * 0.1) return 'stable';
    return trend > 0 ? 'degrading' : 'improving';
  }

  static calculateStabilityScore(history) {
    const errorRates = history.map(v => v.stats.errorRate);
    const averageErrorRate = errorRates.reduce((sum, rate) => sum + rate, 0) / errorRates.length;

    // Lower error rates = higher stability
    return Math.max(0, 1 - averageErrorRate * 2);
  }

  static calculateAdoptionRate(componentName) {
    const downloads = ComponentMarketplace.downloadStats.get(componentName) || [];
    const recentDownloads = downloads.filter(d =>
      Date.now() - d.timestamp < 30 * 24 * 60 * 60 * 1000 // Last 30 days
    ).length;

    return recentDownloads / 30; // Downloads per day
  }

  static calculateMaintenanceEffort(history) {
    const patchReleases = history.filter(v => v.type === 'patch').length;
    const totalReleases = history.length;

    // Higher patch-to-total ratio indicates more maintenance effort
    return patchReleases / Math.max(totalReleases, 1);
  }

  static getEvolutionMetrics(componentName) {
    return this.evolutionMetrics.get(componentName) || {};
  }

  static predictNextVersion(componentName) {
    const history = this.getVersionHistory(componentName);
    const metrics = this.getEvolutionMetrics(componentName);

    if (history.length < 3) return { confidence: 0, prediction: 'insufficient_data' };

    const recentVersions = history.slice(-3);
    const types = recentVersions.map(v => v.type);

    // Predict next version type based on pattern
    const patchCount = types.filter(t => t === 'patch').length;
    const minorCount = types.filter(t => t === 'minor').length;
    const majorCount = types.filter(t => t === 'major').length;

    let predictedType = 'patch';
    if (majorCount >= 2) predictedType = 'major';
    else if (minorCount >= 2) predictedType = 'minor';

    // Predict timeline based on release frequency
    const daysToNextRelease = Math.round(1 / Math.max(metrics.averageReleaseFrequency || 0.1, 0.1));

    return {
      predictedType,
      estimatedDays: daysToNextRelease,
      confidence: Math.min(0.9, history.length / 10), // More history = higher confidence
      reasoning: this.generatePredictionReasoning(types, metrics)
    };
  }

  static generatePredictionReasoning(types, metrics) {
    const reasons = [];

    if (types.includes('major')) {
      reasons.push('Recent major version indicates potential for another major release');
    }

    if (metrics.performanceTrend === 'degrading') {
      reasons.push('Performance degradation may trigger optimization release');
    }

    if (metrics.stabilityScore < 0.7) {
      reasons.push('Low stability score suggests maintenance release needed');
    }

    return reasons.length > 0 ? reasons : ['Following normal release cadence'];
  }

  static generateEvolutionReport(componentName) {
    const history = this.getVersionHistory(componentName);
    const metrics = this.getEvolutionMetrics(componentName);
    const prediction = this.predictNextVersion(componentName);

    return {
      componentName,
      currentVersion: history.length > 0 ? history[history.length - 1].version : '0.0.0',
      totalVersions: history.length,
      evolutionMetrics: metrics,
      nextVersionPrediction: prediction,
      versionTimeline: history.map(v => ({
        version: v.version,
        date: v.timestamp,
        type: v.type,
        changes: v.changes
      })),
      recommendations: this.generateEvolutionRecommendations(metrics),
      generatedAt: new Date().toISOString()
    };
  }

  static generateEvolutionRecommendations(metrics) {
    const recommendations = [];

    if (metrics.performanceTrend === 'degrading') {
      recommendations.push({
        type: 'performance',
        priority: 'high',
        action: 'Schedule performance optimization release',
        impact: 'Improve user experience and reduce bounce rates'
      });
    }

    if (metrics.stabilityScore < 0.8) {
      recommendations.push({
        type: 'stability',
        priority: 'high',
        action: 'Focus on error reduction and testing',
        impact: 'Increase user trust and reduce support tickets'
      });
    }

    if (metrics.maintenanceEffort > 0.7) {
      recommendations.push({
        type: 'maintenance',
        priority: 'medium',
        action: 'Consider architectural improvements to reduce maintenance burden',
        impact: 'Lower development costs and faster feature delivery'
      });
    }

    if (metrics.adoptionRate < 1) {
      recommendations.push({
        type: 'adoption',
        priority: 'low',
        action: 'Improve component discoverability and documentation',
        impact: 'Increase component usage and team productivity'
      });
    }

    return recommendations;
  }
}

// Export all marketplace and collaboration features
export {
  ComponentMarketplace,
  CollaborationPlatform,
  ComponentVersionControl
};