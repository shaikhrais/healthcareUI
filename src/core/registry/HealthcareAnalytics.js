/**
 * Healthcare-Specific Component Analytics
 * Specialized analytics for healthcare application components
 */

import componentRegistry from './ComponentRegistry';
import { ABTestingFramework, ComponentHealthMonitor, PredictiveAnalytics } from './AdvancedAnalytics';

/**
 * Patient Data Privacy Analytics
 * Monitor component usage with sensitive patient data
 */
class PatientDataAnalytics {
  static sensitiveComponents = new Set([
    'PatientRecordViewer',
    'MedicalHistory',
    'PrescriptionViewer',
    'LabResults',
    'BillingDetails'
  ]);

  static trackPatientDataAccess(componentName, patientId, dataType, userRole) {
    if (this.sensitiveComponents.has(componentName)) {
      componentRegistry.trackSensitiveDataAccess(componentName, {
        patientId: this.hashPatientId(patientId), // Privacy-preserving
        dataType,
        userRole,
        accessType: 'view',
        timestamp: Date.now(),
        compliance: this.checkCompliance(userRole, dataType)
      });
    }
  }

  static hashPatientId(patientId) {
    // Simple hash for privacy - in production use proper encryption
    let hash = 0;
    const str = String(patientId);
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
    }
    return Math.abs(hash).toString(36);
  }

  static checkCompliance(userRole, dataType) {
    const complianceRules = {
      'physician': ['medical', 'prescription', 'lab', 'billing'],
      'nurse': ['medical', 'lab'],
      'admin': ['billing', 'admin'],
      'patient': ['own_records']
    };

    return complianceRules[userRole]?.includes(dataType) || false;
  }

  static getPrivacyReport() {
    const allStats = componentRegistry.getAllComponentStats();
    const privacyReport = {
      sensitiveDataAccess: [],
      complianceIssues: [],
      accessPatterns: {}
    };

    for (const [componentName, stats] of allStats) {
      if (this.sensitiveComponents.has(componentName)) {
        const sensitiveAccess = stats.metrics?.filter(m =>
          m.type === 'sensitive_data_access'
        ) || [];

        privacyReport.sensitiveDataAccess.push({
          component: componentName,
          accessCount: sensitiveAccess.length,
          uniquePatients: new Set(sensitiveAccess.map(a => a.data.patientId)).size,
          complianceRate: this.calculateComplianceRate(sensitiveAccess)
        });
      }
    }

    return privacyReport;
  }

  static calculateComplianceRate(accessLogs) {
    if (accessLogs.length === 0) return 1;

    const compliant = accessLogs.filter(log => log.data.compliance).length;
    return compliant / accessLogs.length;
  }
}

/**
 * Telehealth Session Analytics
 * Specialized tracking for telehealth components
 */
class TelehealthAnalytics {
  static trackSessionQuality(componentName, sessionId, metrics) {
    componentRegistry.trackTelehealthMetrics(componentName, {
      sessionId,
      videoQuality: metrics.videoQuality,
      audioQuality: metrics.audioQuality,
      latency: metrics.latency,
      connectionStability: metrics.connectionStability,
      duration: metrics.duration,
      timestamp: Date.now()
    });
  }

  static analyzeSessionPerformance() {
    const allStats = componentRegistry.getAllComponentStats();
    const telehealthStats = {};

    for (const [componentName, stats] of allStats) {
      const telehealthMetrics = stats.metrics?.filter(m =>
        m.type === 'telehealth_metrics'
      ) || [];

      if (telehealthMetrics.length > 0) {
        telehealthStats[componentName] = {
          totalSessions: telehealthMetrics.length,
          averageQuality: this.calculateAverageQuality(telehealthMetrics),
          connectionIssues: this.countConnectionIssues(telehealthMetrics),
          averageLatency: this.calculateAverageLatency(telehealthMetrics)
        };
      }
    }

    return telehealthStats;
  }

  static calculateAverageQuality(metrics) {
    const qualities = metrics.map(m => (m.data.videoQuality + m.data.audioQuality) / 2);
    return qualities.reduce((a, b) => a + b, 0) / qualities.length;
  }

  static countConnectionIssues(metrics) {
    return metrics.filter(m => m.data.connectionStability < 0.8).length;
  }

  static calculateAverageLatency(metrics) {
    const latencies = metrics.map(m => m.data.latency).filter(l => l != null);
    return latencies.length > 0 ? latencies.reduce((a, b) => a + b, 0) / latencies.length : 0;
  }
}

/**
 * Clinical Workflow Analytics
 * Track component usage in clinical workflows
 */
class ClinicalWorkflowAnalytics {
  static workflows = {
    patient_intake: ['PatientForm', 'InsuranceVerification', 'AppointmentBooking'],
    consultation: ['PatientRecordViewer', 'TelehealthSession', 'PrescriptionWriter'],
    discharge: ['DischargeSummary', 'FollowUpScheduler', 'BillingFinalization']
  };

  static trackWorkflowProgress(workflowName, step, componentName, patientId) {
    const workflow = this.workflows[workflowName];
    if (!workflow) return;

    const stepIndex = workflow.indexOf(componentName);
    if (stepIndex === -1) return;

    componentRegistry.trackWorkflowProgress(workflowName, {
      step,
      component: componentName,
      stepIndex,
      totalSteps: workflow.length,
      patientId: PatientDataAnalytics.hashPatientId(patientId),
      completionRate: (stepIndex + 1) / workflow.length,
      timestamp: Date.now()
    });
  }

  static analyzeWorkflowEfficiency() {
    const allStats = componentRegistry.getAllComponentStats();
    const workflowStats = {};

    for (const [workflowName, components] of Object.entries(this.workflows)) {
      const workflowMetrics = [];

      for (const component of components) {
        const stats = allStats.get(component);
        if (stats) {
          const workflowData = stats.metrics?.filter(m =>
            m.type === 'workflow_progress' && m.data.workflow === workflowName
          ) || [];

          workflowMetrics.push({
            component,
            usageCount: stats.usage?.totalUsage || 0,
            averageLoadTime: stats.usage?.averageLoadTime || 0,
            workflowSteps: workflowData.length
          });
        }
      }

      workflowStats[workflowName] = {
        components: workflowMetrics,
        totalCompletions: Math.min(...workflowMetrics.map(m => m.workflowSteps)),
        averageCompletionTime: this.calculateWorkflowTime(workflowMetrics),
        bottleneckComponent: this.findBottleneck(workflowMetrics)
      };
    }

    return workflowStats;
  }

  static calculateWorkflowTime(workflowMetrics) {
    // Estimate based on component load times
    const totalTime = workflowMetrics.reduce((sum, metric) =>
      sum + metric.averageLoadTime, 0
    );
    return totalTime;
  }

  static findBottleneck(workflowMetrics) {
    if (workflowMetrics.length === 0) return null;

    return workflowMetrics.reduce((bottleneck, current) =>
      current.averageLoadTime > bottleneck.averageLoadTime ? current : bottleneck
    );
  }
}

/**
 * Regulatory Compliance Analytics
 * HIPAA and healthcare regulation compliance tracking
 */
class ComplianceAnalytics {
  static complianceRules = {
    hipaa: {
      maxRetentionDays: 2555, // 7 years
      auditRequired: true,
      encryptionRequired: true
    },
    gdpr: {
      consentRequired: true,
      dataPortability: true,
      rightToErasure: true
    }
  };

  static trackComplianceEvent(componentName, regulation, eventType, details) {
    componentRegistry.trackComplianceEvent(componentName, {
      regulation,
      eventType,
      details,
      timestamp: Date.now(),
      compliant: this.checkCompliance(regulation, eventType, details)
    });
  }

  static checkCompliance(regulation, eventType, details) {
    const rules = this.complianceRules[regulation];
    if (!rules) return false;

    switch (eventType) {
      case 'data_access':
        return this.checkDataAccessCompliance(rules, details);
      case 'data_retention':
        return this.checkRetentionCompliance(rules, details);
      case 'data_encryption':
        return this.checkEncryptionCompliance(rules, details);
      default:
        return false;
    }
  }

  static checkDataAccessCompliance(rules, details) {
    if (rules.consentRequired && !details.consentGiven) return false;
    if (rules.auditRequired && !details.auditLogged) return false;
    return true;
  }

  static checkRetentionCompliance(rules, details) {
    if (rules.maxRetentionDays) {
      const daysSinceCreation = (Date.now() - details.createdAt) / (1000 * 60 * 60 * 24);
      return daysSinceCreation <= rules.maxRetentionDays;
    }
    return true;
  }

  static checkEncryptionCompliance(rules, details) {
    return rules.encryptionRequired ? details.encrypted : true;
  }

  static generateComplianceReport() {
    const allStats = componentRegistry.getAllComponentStats();
    const complianceReport = {
      regulations: {},
      violations: [],
      recommendations: []
    };

    for (const regulation of Object.keys(this.complianceRules)) {
      const complianceEvents = [];

      for (const [componentName, stats] of allStats) {
        const events = stats.metrics?.filter(m =>
          m.type === 'compliance_event' && m.data.regulation === regulation
        ) || [];

        complianceEvents.push(...events.map(e => ({ component: componentName, ...e.data })));
      }

      const compliant = complianceEvents.filter(e => e.compliant).length;
      const total = complianceEvents.length;

      complianceReport.regulations[regulation] = {
        totalEvents: total,
        compliantEvents: compliant,
        complianceRate: total > 0 ? compliant / total : 1,
        violations: complianceEvents.filter(e => !e.compliant)
      };
    }

    // Generate recommendations
    complianceReport.recommendations = this.generateComplianceRecommendations(complianceReport);

    return complianceReport;
  }

  static generateComplianceRecommendations(report) {
    const recommendations = [];

    for (const [regulation, data] of Object.entries(report.regulations)) {
      if (data.complianceRate < 0.95) {
        recommendations.push({
          regulation,
          priority: 'high',
          title: `${regulation.toUpperCase()} Compliance Issues`,
          description: `Compliance rate is ${(data.complianceRate * 100).toFixed(1)}%. ${data.violations.length} violations detected.`,
          action: 'Review and fix compliance violations immediately.'
        });
      }
    }

    return recommendations;
  }
}

/**
 * Emergency Response Analytics
 * Track component performance during emergency situations
 */
class EmergencyAnalytics {
  static emergencyComponents = new Set([
    'EmergencyAlert',
    'CriticalVitals',
    'EmergencyContact',
    'RapidAssessment'
  ]);

  static trackEmergencyUsage(componentName, emergencyType, responseTime) {
    if (this.emergencyComponents.has(componentName)) {
      componentRegistry.trackEmergencyEvent(componentName, {
        emergencyType,
        responseTime,
        timestamp: Date.now(),
        critical: this.isCriticalEmergency(emergencyType)
      });
    }
  }

  static isCriticalEmergency(type) {
    const criticalTypes = ['cardiac_arrest', 'respiratory_failure', 'severe_trauma'];
    return criticalTypes.includes(type);
  }

  static analyzeEmergencyPerformance() {
    const allStats = componentRegistry.getAllComponentStats();
    const emergencyStats = {
      responseTimes: {},
      criticalEvents: [],
      componentReliability: {}
    };

    for (const [componentName, stats] of allStats) {
      if (this.emergencyComponents.has(componentName)) {
        const emergencyEvents = stats.metrics?.filter(m =>
          m.type === 'emergency_event'
        ) || [];

        if (emergencyEvents.length > 0) {
          const responseTimes = emergencyEvents.map(e => e.data.responseTime);
          const avgResponseTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;

          emergencyStats.responseTimes[componentName] = avgResponseTime;
          emergencyStats.componentReliability[componentName] = {
            totalEvents: emergencyEvents.length,
            averageResponseTime: avgResponseTime,
            criticalEvents: emergencyEvents.filter(e => e.data.critical).length,
            reliability: this.calculateReliability(avgResponseTime)
          };
        }
      }
    }

    return emergencyStats;
  }

  static calculateReliability(avgResponseTime) {
    // Under 5 seconds = excellent, 5-15 = good, 15-30 = fair, over 30 = poor
    if (avgResponseTime < 5000) return 'excellent';
    if (avgResponseTime < 15000) return 'good';
    if (avgResponseTime < 30000) return 'fair';
    return 'poor';
  }
}

export {
  PatientDataAnalytics,
  TelehealthAnalytics,
  ClinicalWorkflowAnalytics,
  ComplianceAnalytics,
  EmergencyAnalytics
};