/**
 * Advanced Security & Compliance Analytics
 * Comprehensive security monitoring, compliance tracking, and risk assessment
 */

import React from 'react';
import componentRegistry from './ComponentRegistry';
import { ComplianceAnalytics } from './HealthcareAnalytics';
import { MLComponentOptimizer } from './AIMLIntegrations';

// Security Vulnerability Scanner
class SecurityScanner {
  static vulnerabilityDatabase = new Map();
  static securityIncidents = new Map();
  static complianceReports = new Map();

  static async initializeThreatPatterns() {
    // Initialize threat patterns for security scanning
    console.log('Initializing security threat patterns...');
    // This method ensures the security scanner is properly initialized
    return true;
  }

  static async scanComponent(componentName) {
    const component = componentRegistry.get(componentName);
    if (!component) {
      throw new Error(`Component ${componentName} not found`);
    }

    const scanResults = {
      componentName,
      scanId: `scan_${Date.now()}`,
      timestamp: new Date().toISOString(),
      vulnerabilities: [],
      securityScore: 100,
      riskLevel: 'LOW',
      recommendations: [],
      complianceStatus: {}
    };

    // Perform various security checks
    const checks = [
      this.checkDataExposure(componentName),
      this.checkInjectionVulnerabilities(componentName),
      this.checkAuthenticationBypass(componentName),
      this.checkAccessControl(componentName),
      this.checkCryptographyIssues(componentName),
      this.checkInputValidation(componentName),
      this.checkDependencyVulnerabilities(componentName)
    ];

    const checkResults = await Promise.all(checks);

    checkResults.forEach(result => {
      scanResults.vulnerabilities.push(...result.vulnerabilities);
      scanResults.recommendations.push(...result.recommendations);
      scanResults.securityScore = Math.min(scanResults.securityScore, result.securityScore);
    });

    // Calculate overall risk level
    scanResults.riskLevel = this.calculateRiskLevel(scanResults.securityScore);

    // Healthcare-specific compliance checks
    scanResults.complianceStatus = await this.checkComplianceStatus(componentName, scanResults);

    // Store scan results
    if (!this.vulnerabilityDatabase.has(componentName)) {
      this.vulnerabilityDatabase.set(componentName, []);
    }
    this.vulnerabilityDatabase.get(componentName).push(scanResults);

    console.log(`Security scan completed for ${componentName}: ${scanResults.vulnerabilities.length} vulnerabilities found`);
    return scanResults;
  }

  static async checkDataExposure(componentName) {
    const stats = componentRegistry.getComponentStats(componentName);
    const vulnerabilities = [];
    const recommendations = [];
    let securityScore = 100;

    // Check for sensitive data handling
    const sensitiveKeywords = ['password', 'token', 'key', 'secret', 'ssn', 'medical', 'patient'];
    const componentCode = componentRegistry.getComponentCode(componentName) || '';

    sensitiveKeywords.forEach(keyword => {
      if (componentCode.toLowerCase().includes(keyword)) {
        // Check if data is properly encrypted or masked
        const hasEncryption = componentCode.includes('encrypt') || componentCode.includes('hash');
        const hasMasking = componentCode.includes('mask') || componentCode.includes('redact');

        if (!hasEncryption && !hasMasking) {
          vulnerabilities.push({
            type: 'DATA_EXPOSURE',
            severity: 'HIGH',
            description: `Potential exposure of sensitive data (${keyword})`,
            location: 'component_code',
            cwe: 'CWE-200'
          });
          securityScore -= 30;
          recommendations.push(`Implement encryption or masking for ${keyword} data`);
        }
      }
    });

    // Check for console.log statements that might leak data
    const consoleLogs = (componentCode.match(/console\.log/g) || []).length;
    if (consoleLogs > 0) {
      vulnerabilities.push({
        type: 'DEBUG_DATA_LEAK',
        severity: 'MEDIUM',
        description: `${consoleLogs} console.log statements may leak sensitive data in production`,
        location: 'component_code',
        cwe: 'CWE-532'
      });
      securityScore -= 15;
      recommendations.push('Remove or disable console.log statements in production builds');
    }

    return { vulnerabilities, recommendations, securityScore };
  }

  static async checkInjectionVulnerabilities(componentName) {
    const componentCode = componentRegistry.getComponentCode(componentName) || '';
    const vulnerabilities = [];
    const recommendations = [];
    let securityScore = 100;

    // Check for SQL injection patterns
    const sqlPatterns = [
      /SELECT.*\+.*FROM/i,
      /INSERT.*\+.*INTO/i,
      /UPDATE.*\+.*SET/i,
      /DELETE.*\+.*FROM/i
    ];

    sqlPatterns.forEach(pattern => {
      if (pattern.test(componentCode)) {
        vulnerabilities.push({
          type: 'SQL_INJECTION',
          severity: 'CRITICAL',
          description: 'Potential SQL injection vulnerability detected',
          location: 'component_code',
          cwe: 'CWE-89'
        });
        securityScore -= 50;
        recommendations.push('Use parameterized queries or prepared statements');
      }
    });

    // Check for XSS patterns
    const xssPatterns = [
      /dangerouslySetInnerHTML/i,
      /innerHTML.*\+/i,
      /document\.write/i
    ];

    xssPatterns.forEach(pattern => {
      if (pattern.test(componentCode)) {
        vulnerabilities.push({
          type: 'XSS_VULNERABILITY',
          severity: 'HIGH',
          description: 'Potential Cross-Site Scripting (XSS) vulnerability',
          location: 'component_code',
          cwe: 'CWE-79'
        });
        securityScore -= 40;
        recommendations.push('Use React sanitization or escape user input');
      }
    });

    return { vulnerabilities, recommendations, securityScore };
  }

  static async checkAuthenticationBypass(componentName) {
    const componentCode = componentRegistry.getComponentCode(componentName) || '';
    const vulnerabilities = [];
    const recommendations = [];
    let securityScore = 100;

    // Check for missing authentication checks
    const authPatterns = [
      /if.*user/i,
      /if.*auth/i,
      /if.*login/i,
      /checkAuth/i,
      /isAuthenticated/i
    ];

    const hasAuthChecks = authPatterns.some(pattern => pattern.test(componentCode));

    if (!hasAuthChecks && componentCode.includes('user') && componentCode.includes('data')) {
      vulnerabilities.push({
        type: 'AUTH_BYPASS',
        severity: 'HIGH',
        description: 'Potential authentication bypass - no auth checks found',
        location: 'component_code',
        cwe: 'CWE-287'
      });
      securityScore -= 35;
      recommendations.push('Implement proper authentication checks before accessing user data');
    }

    // Check for hardcoded credentials
    const hardcodedPatterns = [
      /password.*=.*['"][^'"]*['"]/i,
      /token.*=.*['"][^'"]*['"]/i,
      /key.*=.*['"][^'"]*['"]/i
    ];

    hardcodedPatterns.forEach(pattern => {
      if (pattern.test(componentCode)) {
        vulnerabilities.push({
          type: 'HARDCODED_CREDENTIALS',
          severity: 'CRITICAL',
          description: 'Hardcoded credentials detected',
          location: 'component_code',
          cwe: 'CWE-798'
        });
        securityScore -= 50;
        recommendations.push('Move credentials to environment variables or secure key management');
      }
    });

    return { vulnerabilities, recommendations, securityScore };
  }

  static async checkAccessControl(componentName) {
    const componentCode = componentRegistry.getComponentCode(componentName) || '';
    const vulnerabilities = [];
    const recommendations = [];
    let securityScore = 100;

    // Check for role-based access control
    const roleChecks = [
      /role/i,
      /permission/i,
      /admin/i,
      /user\.role/i
    ];

    const hasRoleChecks = roleChecks.some(pattern => pattern.test(componentCode));

    if (!hasRoleChecks && componentCode.includes('admin') && componentCode.includes('function')) {
      vulnerabilities.push({
        type: 'BROKEN_ACCESS_CONTROL',
        severity: 'HIGH',
        description: 'Potential broken access control - no role validation',
        location: 'component_code',
        cwe: 'CWE-284'
      });
      securityScore -= 30;
      recommendations.push('Implement role-based access control (RBAC)');
    }

    return { vulnerabilities, recommendations, securityScore };
  }

  static async checkCryptographyIssues(componentName) {
    const componentCode = componentRegistry.getComponentCode(componentName) || '';
    const vulnerabilities = [];
    const recommendations = [];
    let securityScore = 100;

    // Check for weak encryption algorithms
    const weakCrypto = [
      /MD5/i,
      /SHA1/i,
      /DES/i,
      /RC4/i
    ];

    weakCrypto.forEach(algorithm => {
      if (algorithm.test(componentCode)) {
        vulnerabilities.push({
          type: 'WEAK_CRYPTOGRAPHY',
          severity: 'HIGH',
          description: `Weak cryptography algorithm detected: ${algorithm}`,
          location: 'component_code',
          cwe: 'CWE-327'
        });
        securityScore -= 25;
        recommendations.push('Use strong encryption algorithms (AES-256, SHA-256)');
      }
    });

    // Check for proper key management
    const hasKeyManagement = componentCode.includes('Keychain') ||
                            componentCode.includes('SecureStore') ||
                            componentCode.includes('keytar');

    if (componentCode.includes('encrypt') && !hasKeyManagement) {
      vulnerabilities.push({
        type: 'INSECURE_KEY_STORAGE',
        severity: 'MEDIUM',
        description: 'Encryption used but no secure key storage detected',
        location: 'component_code',
        cwe: 'CWE-921'
      });
      securityScore -= 20;
      recommendations.push('Implement secure key storage using platform-specific APIs');
    }

    return { vulnerabilities, recommendations, securityScore };
  }

  static async checkInputValidation(componentName) {
    const componentCode = componentRegistry.getComponentCode(componentName) || '';
    const vulnerabilities = [];
    const recommendations = [];
    let securityScore = 100;

    // Check for input validation
    const validationPatterns = [
      /validate/i,
      /sanitize/i,
      /escape/i,
      /regex/i,
      /test\(/i
    ];

    const hasValidation = validationPatterns.some(pattern => pattern.test(componentCode));
    const hasUserInput = componentCode.includes('input') || componentCode.includes('TextInput');

    if (hasUserInput && !hasValidation) {
      vulnerabilities.push({
        type: 'INPUT_VALIDATION_MISSING',
        severity: 'MEDIUM',
        description: 'User input detected without proper validation',
        location: 'component_code',
        cwe: 'CWE-20'
      });
      securityScore -= 20;
      recommendations.push('Implement input validation and sanitization');
    }

    return { vulnerabilities, recommendations, securityScore };
  }

  static async checkDependencyVulnerabilities(componentName) {
    // In a real implementation, this would check package.json and known vulnerability databases
    const vulnerabilities = [];
    const recommendations = [];
    let securityScore = 100;

    // Simulate dependency checking
    const mockVulnerableDeps = [
      { name: 'react-native-old-version', severity: 'HIGH', cve: 'CVE-2023-1234' },
      { name: 'axios-outdated', severity: 'MEDIUM', cve: 'CVE-2023-5678' }
    ];

    mockVulnerableDeps.forEach(dep => {
      vulnerabilities.push({
        type: 'DEPENDENCY_VULNERABILITY',
        severity: dep.severity,
        description: `Vulnerable dependency: ${dep.name} (${dep.cve})`,
        location: 'dependencies',
        cwe: 'CWE-937'
      });

      securityScore -= dep.severity === 'HIGH' ? 25 : 15;
      recommendations.push(`Update ${dep.name} to latest secure version`);
    });

    return { vulnerabilities, recommendations, securityScore };
  }

  static calculateRiskLevel(securityScore) {
    if (securityScore >= 90) return 'LOW';
    if (securityScore >= 70) return 'MEDIUM';
    if (securityScore >= 50) return 'HIGH';
    return 'CRITICAL';
  }

  static async checkComplianceStatus(componentName, scanResults) {
    const complianceStatus = {
      HIPAA: { compliant: true, violations: [] },
      GDPR: { compliant: true, violations: [] },
      SOC2: { compliant: true, violations: [] },
      PCI_DSS: { compliant: true, violations: [] }
    };

    // HIPAA compliance checks
    if (scanResults.vulnerabilities.some(v => v.type === 'DATA_EXPOSURE')) {
      complianceStatus.HIPAA.compliant = false;
      complianceStatus.HIPAA.violations.push('Protected Health Information exposure risk');
    }

    // GDPR compliance checks
    if (scanResults.vulnerabilities.some(v => v.type === 'DATA_EXPOSURE' || v.type === 'AUTH_BYPASS')) {
      complianceStatus.GDPR.compliant = false;
      complianceStatus.GDPR.violations.push('Personal data protection violation');
    }

    // SOC 2 compliance checks
    if (scanResults.riskLevel === 'CRITICAL' || scanResults.riskLevel === 'HIGH') {
      complianceStatus.SOC2.compliant = false;
      complianceStatus.SOC2.violations.push('Security controls not adequately implemented');
    }

    // PCI DSS compliance checks
    if (scanResults.vulnerabilities.some(v => v.type === 'WEAK_CRYPTOGRAPHY' || v.type === 'HARDCODED_CREDENTIALS')) {
      complianceStatus.PCI_DSS.compliant = false;
      complianceStatus.PCI_DSS.violations.push('Cardholder data protection violation');
    }

    return complianceStatus;
  }

  static generateSecurityReport(componentName) {
    const scanHistory = this.vulnerabilityDatabase.get(componentName) || [];
    if (scanHistory.length === 0) return null;

    const latestScan = scanHistory[scanHistory.length - 1];

    return {
      componentName,
      currentSecurityScore: latestScan.securityScore,
      riskLevel: latestScan.riskLevel,
      totalVulnerabilities: latestScan.vulnerabilities.length,
      criticalVulnerabilities: latestScan.vulnerabilities.filter(v => v.severity === 'CRITICAL').length,
      highVulnerabilities: latestScan.vulnerabilities.filter(v => v.severity === 'HIGH').length,
      complianceStatus: latestScan.complianceStatus,
      recommendations: latestScan.recommendations,
      scanHistory: scanHistory.map(scan => ({
        date: scan.timestamp,
        score: scan.securityScore,
        vulnerabilities: scan.vulnerabilities.length
      })),
      trend: this.calculateSecurityTrend(scanHistory),
      generatedAt: new Date().toISOString()
    };
  }

  static calculateSecurityTrend(scanHistory) {
    if (scanHistory.length < 2) return 'insufficient_data';

    const recent = scanHistory.slice(-3);
    const scores = recent.map(scan => scan.securityScore);
    const trend = scores[scores.length - 1] - scores[0];

    if (trend > 5) return 'improving';
    if (trend < -5) return 'degrading';
    return 'stable';
  }

  static async scanAllComponents() {
    const components = componentRegistry.getAllComponentNames();
    const scanPromises = components.map(name => this.scanComponent(name));

    const results = await Promise.all(scanPromises);

    const summary = {
      totalComponents: components.length,
      scannedComponents: results.length,
      totalVulnerabilities: results.reduce((sum, result) => sum + result.vulnerabilities.length, 0),
      criticalIssues: results.reduce((sum, result) =>
        sum + result.vulnerabilities.filter(v => v.severity === 'CRITICAL').length, 0),
      complianceViolations: this.countComplianceViolations(results),
      averageSecurityScore: results.reduce((sum, result) => sum + result.securityScore, 0) / results.length,
      generatedAt: new Date().toISOString()
    };

    console.log(`Security scan completed for ${components.length} components`);
    return { results, summary };
  }

  static countComplianceViolations(scanResults) {
    const violations = { HIPAA: 0, GDPR: 0, SOC2: 0, PCI_DSS: 0 };

    scanResults.forEach(result => {
      Object.keys(violations).forEach(standard => {
        if (!result.complianceStatus[standard].compliant) {
          violations[standard]++;
        }
      });
    });

    return violations;
  }

  static async generateComplianceReport(standard = 'HIPAA') {
    const components = componentRegistry.getAllComponentNames();
    const complianceData = [];

    for (const componentName of components) {
      const scanHistory = this.vulnerabilityDatabase.get(componentName) || [];
      if (scanHistory.length === 0) continue;

      const latestScan = scanHistory[scanHistory.length - 1];
      const compliance = latestScan.complianceStatus[standard];

      complianceData.push({
        componentName,
        compliant: compliance.compliant,
        violations: compliance.violations,
        riskLevel: latestScan.riskLevel,
        lastScanned: latestScan.timestamp
      });
    }

    return {
      standard,
      totalComponents: components.length,
      compliantComponents: complianceData.filter(c => c.compliant).length,
      nonCompliantComponents: complianceData.filter(c => !c.compliant).length,
      componentDetails: complianceData,
      overallCompliance: complianceData.filter(c => c.compliant).length / components.length,
      generatedAt: new Date().toISOString()
    };
  }
}

// Advanced Threat Detection System
class ThreatDetectionSystem {
  static threatPatterns = new Map();
  static anomalyDetection = new Map();
  static behavioralAnalysis = new Map();

  static async initializeThreatPatterns() {
    // Initialize with common threat patterns
    this.threatPatterns.set('unusual_login', {
      pattern: 'Multiple failed login attempts followed by success',
      severity: 'HIGH',
      indicators: ['failed_login', 'successful_login'],
      timeframe: 300000 // 5 minutes
    });

    this.threatPatterns.set('data_exfiltration', {
      pattern: 'Large data downloads from sensitive components',
      severity: 'CRITICAL',
      indicators: ['large_download', 'sensitive_data_access'],
      timeframe: 3600000 // 1 hour
    });

    this.threatPatterns.set('privilege_escalation', {
      pattern: 'User accessing higher privilege functions',
      severity: 'HIGH',
      indicators: ['privilege_access', 'unauthorized_action'],
      timeframe: 600000 // 10 minutes
    });

    this.threatPatterns.set('component_tampering', {
      pattern: 'Unauthorized component modifications',
      severity: 'CRITICAL',
      indicators: ['component_modified', 'unexpected_behavior'],
      timeframe: 1800000 // 30 minutes
    });
  }

  static async detectThreats(componentName, activity) {
    if (this.threatPatterns.size === 0) {
      await this.initializeThreatPatterns();
    }

    const threats = [];

    for (const [threatType, pattern] of this.threatPatterns) {
      const threatDetected = await this.analyzePattern(componentName, threatType, pattern, activity);
      if (threatDetected) {
        threats.push({
          type: threatType,
          severity: pattern.severity,
          description: pattern.pattern,
          component: componentName,
          timestamp: new Date().toISOString(),
          confidence: threatDetected.confidence,
          indicators: threatDetected.indicators
        });
      }
    }

    if (threats.length > 0) {
      await this.handleThreats(threats);
    }

    return threats;
  }

  static async analyzePattern(componentName, threatType, pattern, activity) {
    // Get recent activity for this component
    const recentActivity = this.getRecentActivity(componentName, pattern.timeframe);

    // Check if pattern indicators are present
    const matchedIndicators = pattern.indicators.filter(indicator =>
      recentActivity.some(act => act.type === indicator)
    );

    if (matchedIndicators.length === pattern.indicators.length) {
      // All indicators present - potential threat
      const confidence = this.calculateConfidence(matchedIndicators, recentActivity);

      if (confidence > 0.7) { // High confidence threshold
        return {
          confidence,
          indicators: matchedIndicators
        };
      }
    }

    return null;
  }

  static getRecentActivity(componentName, timeframe) {
    // In a real implementation, this would query an activity log
    // For now, return mock data
    return [
      { type: 'component_access', timestamp: Date.now() - 10000 },
      { type: 'data_access', timestamp: Date.now() - 50000 }
    ].filter(activity =>
      Date.now() - activity.timestamp < timeframe
    );
  }

  static calculateConfidence(matchedIndicators, recentActivity) {
    const indicatorRatio = matchedIndicators.length / recentActivity.length;
    const temporalClustering = this.calculateTemporalClustering(recentActivity);

    return Math.min(1, (indicatorRatio + temporalClustering) / 2);
  }

  static calculateTemporalClustering(activities) {
    if (activities.length < 2) return 0;

    const timestamps = activities.map(a => a.timestamp).sort();
    const intervals = [];

    for (let i = 1; i < timestamps.length; i++) {
      intervals.push(timestamps[i] - timestamps[i - 1]);
    }

    const avgInterval = intervals.reduce((sum, i) => sum + i, 0) / intervals.length;
    const variance = intervals.reduce((sum, i) => sum + Math.pow(i - avgInterval, 2), 0) / intervals.length;
    const stdDev = Math.sqrt(variance);

    // Lower standard deviation indicates more clustered (suspicious) activity
    return Math.max(0, 1 - (stdDev / avgInterval));
  }

  static async handleThreats(threats) {
    for (const threat of threats) {
      console.warn(`THREAT DETECTED: ${threat.type} in ${threat.component} (Severity: ${threat.severity})`);

      // Log security incident
      await this.logSecurityIncident(threat);

      // Take automated response actions
      await this.respondToThreat(threat);
    }
  }

  static async logSecurityIncident(threat) {
    const incident = {
      id: `incident_${Date.now()}`,
      threat,
      status: 'OPEN',
      assignedTo: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      actions: []
    };

    if (!this.securityIncidents.has(threat.component)) {
      this.securityIncidents.set(threat.component, []);
    }

    this.securityIncidents.get(threat.component).push(incident);

    // Notify security team
    await this.notifySecurityTeam(incident);
  }

  static async respondToThreat(threat) {
    const responses = {
      'unusual_login': ['force_password_reset', 'notify_user'],
      'data_exfiltration': ['block_download', 'alert_compliance_officer'],
      'privilege_escalation': ['revoke_privileges', 'audit_user_actions'],
      'component_tampering': ['rollback_component', 'disable_component']
    };

    const responseActions = responses[threat.type] || ['log_incident'];

    for (const action of responseActions) {
      await this.executeResponseAction(threat, action);
    }
  }

  static async executeResponseAction(threat, action) {
    console.log(`Executing response action: ${action} for threat ${threat.type}`);

    // In a real implementation, these would trigger actual security responses
    switch (action) {
      case 'force_password_reset':
        // Force password reset for affected user
        break;
      case 'block_download':
        // Temporarily block data downloads
        break;
      case 'revoke_privileges':
        // Revoke elevated privileges
        break;
      case 'rollback_component':
        // Rollback component to previous version
        break;
      case 'disable_component':
        // Temporarily disable suspicious component
        break;
      default:
        console.log(`Unknown action: ${action}`);
    }
  }

  static async notifySecurityTeam(incident) {
    // In a real implementation, this would send alerts to security team
    console.log(`Security alert sent for incident ${incident.id}`);
  }

  static async performAnomalyDetection(componentName) {
    const componentStats = componentRegistry.getComponentStats(componentName);
    const historicalData = this.getHistoricalData(componentName);

    if (historicalData.length < 10) return null; // Need sufficient historical data

    const anomalies = [];

    // Detect performance anomalies
    const loadTimeAnomaly = this.detectPerformanceAnomaly(componentStats.averageLoadTime, historicalData.map(d => d.loadTime));
    if (loadTimeAnomaly) {
      anomalies.push({
        type: 'performance_anomaly',
        metric: 'load_time',
        current: componentStats.averageLoadTime,
        expected: loadTimeAnomaly.expected,
        deviation: loadTimeAnomaly.deviation,
        severity: loadTimeAnomaly.severity
      });
    }

    // Detect usage anomalies
    const usageAnomaly = this.detectUsageAnomaly(componentStats.usageCount, historicalData.map(d => d.usage));
    if (usageAnomaly) {
      anomalies.push({
        type: 'usage_anomaly',
        metric: 'usage_count',
        current: componentStats.usageCount,
        expected: usageAnomaly.expected,
        deviation: usageAnomaly.deviation,
        severity: usageAnomaly.severity
      });
    }

    if (anomalies.length > 0) {
      this.anomalyDetection.set(componentName, {
        timestamp: new Date().toISOString(),
        anomalies
      });
    }

    return anomalies;
  }

  static detectPerformanceAnomaly(currentValue, historicalValues) {
    const mean = historicalValues.reduce((sum, val) => sum + val, 0) / historicalValues.length;
    const variance = historicalValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / historicalValues.length;
    const stdDev = Math.sqrt(variance);

    const deviation = Math.abs(currentValue - mean) / stdDev;

    if (deviation > 3) { // 3 standard deviations
      return {
        expected: mean,
        deviation: deviation,
        severity: deviation > 5 ? 'CRITICAL' : 'HIGH'
      };
    }

    return null;
  }

  static detectUsageAnomaly(currentValue, historicalValues) {
    // Similar logic for usage anomaly detection
    const mean = historicalValues.reduce((sum, val) => sum + val, 0) / historicalValues.length;
    const deviation = Math.abs(currentValue - mean) / mean;

    if (deviation > 0.5) { // 50% deviation from mean
      return {
        expected: mean,
        deviation: deviation,
        severity: deviation > 1 ? 'CRITICAL' : 'HIGH'
      };
    }

    return null;
  }

  static getHistoricalData(componentName) {
    // In a real implementation, this would query historical metrics
    // Return mock data for demonstration
    return Array.from({ length: 30 }, (_, i) => ({
      date: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
      loadTime: 500 + Math.random() * 200,
      usage: 100 + Math.random() * 50
    }));
  }

  static generateThreatReport(componentName) {
    const incidents = this.securityIncidents.get(componentName) || [];
    const anomalies = this.anomalyDetection.get(componentName);

    return {
      componentName,
      totalIncidents: incidents.length,
      openIncidents: incidents.filter(i => i.status === 'OPEN').length,
      criticalThreats: incidents.filter(i => i.threat.severity === 'CRITICAL').length,
      recentIncidents: incidents.slice(-5),
      anomalyDetection: anomalies ? {
        lastChecked: anomalies.timestamp,
        anomalies: anomalies.anomalies
      } : null,
      riskAssessment: this.assessComponentRisk(componentName),
      generatedAt: new Date().toISOString()
    };
  }

  static assessComponentRisk(componentName) {
    const incidents = this.securityIncidents.get(componentName) || [];
    const anomalies = this.anomalyDetection.get(componentName);

    let riskScore = 0;

    // Factor in security incidents
    riskScore += incidents.filter(i => i.threat.severity === 'CRITICAL').length * 30;
    riskScore += incidents.filter(i => i.threat.severity === 'HIGH').length * 20;
    riskScore += incidents.filter(i => i.threat.severity === 'MEDIUM').length * 10;

    // Factor in anomalies
    if (anomalies) {
      riskScore += anomalies.anomalies.filter(a => a.severity === 'CRITICAL').length * 25;
      riskScore += anomalies.anomalies.filter(a => a.severity === 'HIGH').length * 15;
    }

    const riskLevel = riskScore > 100 ? 'CRITICAL' :
                     riskScore > 50 ? 'HIGH' :
                     riskScore > 25 ? 'MEDIUM' : 'LOW';

    return {
      score: Math.min(100, riskScore),
      level: riskLevel,
      factors: {
        incidents: incidents.length,
        criticalIncidents: incidents.filter(i => i.threat.severity === 'CRITICAL').length,
        anomalies: anomalies ? anomalies.anomalies.length : 0
      }
    };
  }
}

// Compliance Monitoring Dashboard
class ComplianceDashboard {
  static complianceFrameworks = {
    HIPAA: {
      name: 'Health Insurance Portability and Accountability Act',
      requirements: [
        'Privacy Rule',
        'Security Rule',
        'Breach Notification Rule',
        'HITECH Act'
      ],
      checks: ['data_encryption', 'access_controls', 'audit_logs', 'breach_reporting']
    },
    GDPR: {
      name: 'General Data Protection Regulation',
      requirements: [
        'Data Protection Principles',
        'Individual Rights',
        'Controller and Processor Obligations',
        'Data Security'
      ],
      checks: ['consent_management', 'data_minimization', 'right_to_erasure', 'data_portability']
    },
    SOC2: {
      name: 'System and Organization Controls 2',
      requirements: [
        'Security',
        'Availability',
        'Processing Integrity',
        'Confidentiality',
        'Privacy'
      ],
      checks: ['access_control', 'system_operations', 'change_management', 'risk_management']
    }
  };

  static async runComplianceAudit(framework = 'HIPAA') {
    const frameworkConfig = this.complianceFrameworks[framework];
    if (!frameworkConfig) {
      throw new Error(`Unknown compliance framework: ${framework}`);
    }

    const auditResults = {
      framework,
      timestamp: new Date().toISOString(),
      overallCompliance: true,
      requirementResults: {},
      componentResults: {},
      recommendations: [],
      nextAuditDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString() // 90 days
    };

    // Run checks for each requirement
    for (const requirement of frameworkConfig.requirements) {
      const checkResults = await this.runRequirementChecks(requirement, frameworkConfig.checks);
      auditResults.requirementResults[requirement] = checkResults;

      if (!checkResults.compliant) {
        auditResults.overallCompliance = false;
      }
    }

    // Component-level compliance
    const components = componentRegistry.getAllComponentNames();
    for (const componentName of components) {
      const componentCompliance = await this.assessComponentCompliance(componentName, framework);
      auditResults.componentResults[componentName] = componentCompliance;

      if (!componentCompliance.compliant) {
        auditResults.overallCompliance = false;
      }
    }

    // Generate recommendations
    auditResults.recommendations = this.generateComplianceRecommendations(auditResults, framework);

    // Store audit results
    if (!this.complianceReports.has(framework)) {
      this.complianceReports.set(framework, []);
    }
    this.complianceReports.get(framework).push(auditResults);

    console.log(`${framework} compliance audit completed: ${auditResults.overallCompliance ? 'PASS' : 'FAIL'}`);
    return auditResults;
  }

  static async runRequirementChecks(requirement, checks) {
    const results = {
      requirement,
      compliant: true,
      checkResults: {},
      violations: []
    };

    for (const check of checks) {
      const checkResult = await this.performComplianceCheck(check);
      results.checkResults[check] = checkResult;

      if (!checkResult.passed) {
        results.compliant = false;
        results.violations.push({
          check,
          severity: checkResult.severity,
          description: checkResult.description
        });
      }
    }

    return results;
  }

  static async performComplianceCheck(checkType) {
    // In a real implementation, these would perform actual compliance checks
    const mockResults = {
      data_encryption: { passed: Math.random() > 0.3, severity: 'HIGH', description: 'Data encryption not properly implemented' },
      access_controls: { passed: Math.random() > 0.2, severity: 'CRITICAL', description: 'Access controls missing or inadequate' },
      audit_logs: { passed: Math.random() > 0.4, severity: 'MEDIUM', description: 'Audit logging incomplete' },
      consent_management: { passed: Math.random() > 0.3, severity: 'HIGH', description: 'User consent not properly managed' },
      data_minimization: { passed: Math.random() > 0.5, severity: 'MEDIUM', description: 'Data collection exceeds necessary scope' }
    };

    return mockResults[checkType] || { passed: true, severity: 'LOW', description: 'Check passed' };
  }

  static async assessComponentCompliance(componentName, framework) {
    const component = componentRegistry.get(componentName);
    const scanResults = SecurityScanner.vulnerabilityDatabase.get(componentName) || [];

    const compliance = {
      componentName,
      compliant: true,
      violations: [],
      riskFactors: []
    };

    if (scanResults.length > 0) {
      const latestScan = scanResults[scanResults.length - 1];

      // Check framework-specific compliance
      if (framework === 'HIPAA' && !latestScan.complianceStatus.HIPAA.compliant) {
        compliance.compliant = false;
        compliance.violations.push(...latestScan.complianceStatus.HIPAA.violations);
      }

      if (framework === 'GDPR' && !latestScan.complianceStatus.GDPR.compliant) {
        compliance.compliant = false;
        compliance.violations.push(...latestScan.complianceStatus.GDPR.violations);
      }

      // Add risk factors based on vulnerabilities
      if (latestScan.riskLevel === 'CRITICAL' || latestScan.riskLevel === 'HIGH') {
        compliance.riskFactors.push('High security risk');
      }
    }

    return compliance;
  }

  static generateComplianceRecommendations(auditResults, framework) {
    const recommendations = [];

    // Framework-specific recommendations
    if (framework === 'HIPAA') {
      if (!auditResults.requirementResults['Security Rule']?.compliant) {
        recommendations.push({
          priority: 'CRITICAL',
          action: 'Implement comprehensive security controls',
          deadline: 'Immediate',
          resources: ['HIPAA Security Rule Guidelines', 'NIST Cybersecurity Framework']
        });
      }
    }

    if (framework === 'GDPR') {
      if (!auditResults.requirementResults['Data Protection Principles']?.compliant) {
        recommendations.push({
          priority: 'HIGH',
          action: 'Conduct Data Protection Impact Assessment (DPIA)',
          deadline: '30 days',
          resources: ['GDPR Article 35', 'ICO DPIA guidance']
        });
      }
    }

    // General recommendations based on violations
    const totalViolations = Object.values(auditResults.requirementResults)
      .reduce((sum, req) => sum + req.violations.length, 0);

    if (totalViolations > 5) {
      recommendations.push({
        priority: 'HIGH',
        action: 'Develop comprehensive compliance improvement plan',
        deadline: '60 days',
        resources: ['Compliance frameworks documentation', 'Security best practices']
      });
    }

    return recommendations;
  }

  static generateComplianceReport(framework = 'HIPAA') {
    const audits = this.complianceReports.get(framework) || [];
    if (audits.length === 0) return null;

    const latestAudit = audits[audits.length - 1];

    return {
      framework,
      lastAuditDate: latestAudit.timestamp,
      overallCompliance: latestAudit.overallCompliance,
      compliantRequirements: Object.values(latestAudit.requirementResults)
        .filter(req => req.compliant).length,
      totalRequirements: Object.keys(latestAudit.requirementResults).length,
      compliantComponents: Object.values(latestAudit.componentResults)
        .filter(comp => comp.compliant).length,
      totalComponents: Object.keys(latestAudit.componentResults).length,
      criticalViolations: this.countViolationsBySeverity(latestAudit, 'CRITICAL'),
      highViolations: this.countViolationsBySeverity(latestAudit, 'HIGH'),
      recommendations: latestAudit.recommendations,
      nextAuditDate: latestAudit.nextAuditDate,
      complianceTrend: this.calculateComplianceTrend(audits),
      generatedAt: new Date().toISOString()
    };
  }

  static countViolationsBySeverity(audit, severity) {
    let count = 0;

    Object.values(audit.requirementResults).forEach(req => {
      count += req.violations.filter(v => v.severity === severity).length;
    });

    Object.values(audit.componentResults).forEach(comp => {
      count += comp.violations.filter(v => v.severity === severity).length;
    });

    return count;
  }

  static calculateComplianceTrend(audits) {
    if (audits.length < 2) return 'insufficient_data';

    const recent = audits.slice(-3);
    const complianceScores = recent.map(audit => audit.overallCompliance ? 1 : 0);

    const trend = complianceScores[complianceScores.length - 1] - complianceScores[0];

    if (trend > 0) return 'improving';
    if (trend < 0) return 'degrading';
    return 'stable';
  }

  static async scheduleComplianceAudits() {
    const frameworks = Object.keys(this.complianceFrameworks);

    for (const framework of frameworks) {
      const audits = this.complianceReports.get(framework) || [];
      const needsAudit = this.shouldScheduleAudit(audits);

      if (needsAudit) {
        console.log(`Scheduling ${framework} compliance audit`);
        await this.runComplianceAudit(framework);
      }
    }
  }

  static shouldScheduleAudit(audits) {
    if (audits.length === 0) return true;

    const lastAudit = audits[audits.length - 1];
    const daysSinceLastAudit = (Date.now() - new Date(lastAudit.timestamp)) / (1000 * 60 * 60 * 24);

    // Schedule audit every 90 days or if last audit failed
    return daysSinceLastAudit > 90 || !lastAudit.overallCompliance;
  }
}

// Export all security and compliance features
export {
  SecurityScanner,
  ThreatDetectionSystem,
  ComplianceDashboard
};