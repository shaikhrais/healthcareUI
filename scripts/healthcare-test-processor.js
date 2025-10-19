/**
 * Healthcare Test Results Processor
 * Custom Jest results processor for healthcare compliance reporting
 */

const fs = require('fs');
const path = require('path');

class HealthcareTestProcessor {
  constructor() {
    this.startTime = Date.now();
    this.complianceMetrics = {
      hipaaTests: 0,
      phiHandlingTests: 0,
      securityTests: 0,
      performanceTests: 0,
      auditTrailTests: 0
    };
  }

  processResults(results) {
    const endTime = Date.now();
    const duration = endTime - this.startTime;

    // Process test results for healthcare compliance
    const processedResults = this.enhanceResultsWithHealthcareMetrics(results);
    
    // Generate compliance report
    this.generateComplianceReport(processedResults, duration);
    
    // Generate security audit report
    this.generateSecurityAuditReport(processedResults);
    
    // Generate performance report
    this.generatePerformanceReport(processedResults, duration);
    
    // Generate regulatory compliance summary
    this.generateRegulatoryReport(processedResults);

    return processedResults;
  }

  enhanceResultsWithHealthcareMetrics(results) {
    const enhancedResults = { ...results };
    
    // Add healthcare-specific metrics
    enhancedResults.healthcareMetrics = {
      complianceScore: this.calculateComplianceScore(results),
      securityScore: this.calculateSecurityScore(results),
      phiProtectionScore: this.calculatePHIProtectionScore(results),
      auditCoverageScore: this.calculateAuditCoverageScore(results),
      performanceScore: this.calculatePerformanceScore(results)
    };

    // Enhance test suite results
    enhancedResults.testResults = results.testResults.map(suite => ({
      ...suite,
      healthcareCompliance: this.analyzeSuiteCompliance(suite),
      securityValidation: this.analyzeSuiteSecurity(suite),
      phiHandling: this.analyzeSuitePHI(suite),
      performanceMetrics: this.analyzeSuitePerformance(suite)
    }));

    return enhancedResults;
  }

  calculateComplianceScore(results) {
    const totalTests = results.numTotalTests;
    const passedTests = results.numPassedTests;
    const complianceTests = this.countComplianceTests(results);
    
    if (totalTests === 0) return 0;
    
    // Base score from test pass rate
    const baseScore = (passedTests / totalTests) * 70;
    
    // Bonus for compliance-specific tests
    const complianceBonus = (complianceTests / totalTests) * 30;
    
    return Math.min(100, baseScore + complianceBonus);
  }

  calculateSecurityScore(results) {
    const securityTests = this.countSecurityTests(results);
    const totalTests = results.numTotalTests;
    
    if (totalTests === 0) return 0;
    
    return Math.min(100, (securityTests / totalTests) * 100);
  }

  calculatePHIProtectionScore(results) {
    const phiTests = this.countPHITests(results);
    const totalTests = results.numTotalTests;
    
    if (totalTests === 0) return 0;
    
    return Math.min(100, (phiTests / totalTests) * 100);
  }

  calculateAuditCoverageScore(results) {
    const auditTests = this.countAuditTests(results);
    const totalTests = results.numTotalTests;
    
    if (totalTests === 0) return 0;
    
    return Math.min(100, (auditTests / totalTests) * 100);
  }

  calculatePerformanceScore(results) {
    const avgDuration = this.getAverageTestDuration(results);
    const maxAcceptableDuration = 5000; // 5 seconds
    
    if (avgDuration <= maxAcceptableDuration) {
      return 100;
    } else {
      return Math.max(0, 100 - ((avgDuration - maxAcceptableDuration) / 1000) * 10);
    }
  }

  countComplianceTests(results) {
    return this.countTestsByPattern(results, /(hipaa|compliance|regulatory|gdpr|hitech)/i);
  }

  countSecurityTests(results) {
    return this.countTestsByPattern(results, /(security|auth|encryption|access|permission)/i);
  }

  countPHITests(results) {
    return this.countTestsByPattern(results, /(phi|patient.*data|medical.*record|protected.*health)/i);
  }

  countAuditTests(results) {
    return this.countTestsByPattern(results, /(audit|log|trail|tracking)/i);
  }

  countTestsByPattern(results, pattern) {
    let count = 0;
    results.testResults.forEach(suite => {
      suite.testResults.forEach(test => {
        if (pattern.test(test.title) || pattern.test(test.fullName)) {
          count++;
        }
      });
    });
    return count;
  }

  getAverageTestDuration(results) {
    let totalDuration = 0;
    let testCount = 0;
    
    results.testResults.forEach(suite => {
      suite.testResults.forEach(test => {
        if (test.duration) {
          totalDuration += test.duration;
          testCount++;
        }
      });
    });
    
    return testCount > 0 ? totalDuration / testCount : 0;
  }

  analyzeSuiteCompliance(suite) {
    const complianceTests = suite.testResults.filter(test => 
      /(hipaa|compliance|regulatory)/i.test(test.title)
    );
    
    return {
      total: complianceTests.length,
      passed: complianceTests.filter(test => test.status === 'passed').length,
      failed: complianceTests.filter(test => test.status === 'failed').length,
      coverage: suite.testResults.length > 0 ? (complianceTests.length / suite.testResults.length) * 100 : 0
    };
  }

  analyzeSuiteSecurity(suite) {
    const securityTests = suite.testResults.filter(test => 
      /(security|auth|encryption)/i.test(test.title)
    );
    
    return {
      total: securityTests.length,
      passed: securityTests.filter(test => test.status === 'passed').length,
      failed: securityTests.filter(test => test.status === 'failed').length,
      coverage: suite.testResults.length > 0 ? (securityTests.length / suite.testResults.length) * 100 : 0
    };
  }

  analyzeSuitePHI(suite) {
    const phiTests = suite.testResults.filter(test => 
      /(phi|patient.*data|medical.*record)/i.test(test.title)
    );
    
    return {
      total: phiTests.length,
      passed: phiTests.filter(test => test.status === 'passed').length,
      failed: phiTests.filter(test => test.status === 'failed').length,
      coverage: suite.testResults.length > 0 ? (phiTests.length / suite.testResults.length) * 100 : 0
    };
  }

  analyzeSuitePerformance(suite) {
    const durations = suite.testResults
      .filter(test => test.duration)
      .map(test => test.duration);
    
    if (durations.length === 0) {
      return { average: 0, max: 0, min: 0, total: 0 };
    }
    
    return {
      average: durations.reduce((a, b) => a + b, 0) / durations.length,
      max: Math.max(...durations),
      min: Math.min(...durations),
      total: durations.reduce((a, b) => a + b, 0)
    };
  }

  generateComplianceReport(results, duration) {
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        totalTests: results.numTotalTests,
        passedTests: results.numPassedTests,
        failedTests: results.numFailedTests,
        testDuration: duration,
        complianceScore: results.healthcareMetrics.complianceScore,
        securityScore: results.healthcareMetrics.securityScore,
        phiProtectionScore: results.healthcareMetrics.phiProtectionScore
      },
      compliance: {
        hipaaCompliance: results.healthcareMetrics.complianceScore >= 95,
        securityCompliance: results.healthcareMetrics.securityScore >= 90,
        phiProtection: results.healthcareMetrics.phiProtectionScore >= 95,
        auditCoverage: results.healthcareMetrics.auditCoverageScore >= 85,
        performanceCompliance: results.healthcareMetrics.performanceScore >= 80
      },
      recommendations: this.generateRecommendations(results)
    };

    this.writeReport('healthcare-compliance-report.json', report);
  }

  generateSecurityAuditReport(results) {
    const securityReport = {
      timestamp: new Date().toISOString(),
      securityScore: results.healthcareMetrics.securityScore,
      vulnerabilities: [],
      recommendations: [],
      auditTrail: this.extractAuditTrail(results)
    };

    this.writeReport('security-audit-report.json', securityReport);
  }

  generatePerformanceReport(results, duration) {
    const performanceReport = {
      timestamp: new Date().toISOString(),
      overall: {
        totalDuration: duration,
        averageTestDuration: this.getAverageTestDuration(results),
        performanceScore: results.healthcareMetrics.performanceScore
      },
      suites: results.testResults.map(suite => ({
        name: suite.testFilePath,
        performance: suite.performanceMetrics
      }))
    };

    this.writeReport('performance-report.json', performanceReport);
  }

  generateRegulatoryReport(results) {
    const regulatoryReport = {
      timestamp: new Date().toISOString(),
      regulations: {
        hipaa: {
          compliant: results.healthcareMetrics.complianceScore >= 95,
          score: results.healthcareMetrics.complianceScore,
          requirements: ['PHI Protection', 'Audit Logging', 'Access Controls']
        },
        hitech: {
          compliant: results.healthcareMetrics.securityScore >= 90,
          score: results.healthcareMetrics.securityScore,
          requirements: ['Encryption', 'Breach Notification', 'Risk Assessment']
        },
        gdpr: {
          compliant: results.healthcareMetrics.phiProtectionScore >= 95,
          score: results.healthcareMetrics.phiProtectionScore,
          requirements: ['Data Protection', 'Right to Erasure', 'Consent Management']
        }
      },
      overallCompliance: this.calculateOverallCompliance(results)
    };

    this.writeReport('regulatory-compliance-report.json', regulatoryReport);
  }

  generateRecommendations(results) {
    const recommendations = [];
    
    if (results.healthcareMetrics.complianceScore < 95) {
      recommendations.push('Increase HIPAA compliance test coverage');
    }
    
    if (results.healthcareMetrics.securityScore < 90) {
      recommendations.push('Add more security validation tests');
    }
    
    if (results.healthcareMetrics.phiProtectionScore < 95) {
      recommendations.push('Implement comprehensive PHI protection tests');
    }
    
    if (results.healthcareMetrics.performanceScore < 80) {
      recommendations.push('Optimize test performance and reduce execution time');
    }

    return recommendations;
  }

  calculateOverallCompliance(results) {
    const scores = [
      results.healthcareMetrics.complianceScore,
      results.healthcareMetrics.securityScore,
      results.healthcareMetrics.phiProtectionScore,
      results.healthcareMetrics.auditCoverageScore,
      results.healthcareMetrics.performanceScore
    ];
    
    return scores.reduce((a, b) => a + b, 0) / scores.length;
  }

  extractAuditTrail(results) {
    // In a real implementation, this would extract audit logs
    // from the global audit logging system
    return {
      totalEvents: 0,
      phiAccesses: 0,
      securityEvents: 0,
      complianceChecks: 0
    };
  }

  writeReport(filename, data) {
    const reportsDir = path.join(process.cwd(), 'coverage', 'reports');
    
    // Ensure reports directory exists
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }
    
    const filepath = path.join(reportsDir, filename);
    
    try {
      fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
      console.log(`📊 Healthcare report generated: ${filepath}`);
    } catch (error) {
      console.error(`❌ Failed to write report ${filename}:`, error.message);
    }
  }
}

module.exports = function(results) {
  const processor = new HealthcareTestProcessor();
  return processor.processResults(results);
};