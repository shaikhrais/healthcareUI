/**
 * SecurityTesting.test.js
 * Comprehensive test suite for Security Testing functionality
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import SecurityTesting from '../testing/SecurityTesting';
import CoreLibrary from '../../../core/registry';

// Mock dependencies
jest.mock('../../../core/registry');
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
}));
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));
jest.mock('expo-network', () => ({
  NetworkStateType: {
    CELLULAR: 'cellular',
    WIFI: 'wifi',
    NONE: 'none',
  },
  getNetworkStateAsync: jest.fn(),
}));
jest.mock('expo-file-system', () => ({
  documentDirectory: '/documents/',
  writeAsStringAsync: jest.fn(),
  readAsStringAsync: jest.fn(),
  deleteAsync: jest.fn(),
}));
jest.mock('expo-crypto', () => ({
  digestStringAsync: jest.fn(),
  randomBytesAsync: jest.fn(),
}));

// Mock Alert
const mockAlert = jest.spyOn(Alert, 'alert');

describe('SecurityTesting', () => {
  const mockSecurityTests = [
    {
      id: 'sec-1',
      name: 'API Vulnerability Scan',
      description: 'Comprehensive scan for API security vulnerabilities',
      type: 'vulnerability_scan',
      status: 'completed',
      lastRun: '2024-03-15T08:00:00Z',
      duration: 1800000,
      findings: {
        critical: 2,
        high: 5,
        medium: 12,
        low: 8,
        info: 15,
      },
      compliance: {
        hipaa: 'passed',
        pci: 'passed',
        gdpr: 'passed',
      },
      passed: false,
    },
    {
      id: 'sec-2',
      name: 'Penetration Testing',
      description: 'Automated penetration testing of application endpoints',
      type: 'penetration_test',
      status: 'running',
      lastRun: '2024-03-15T09:30:00Z',
      duration: null,
      findings: null,
      compliance: null,
      passed: null,
    },
    {
      id: 'sec-3',
      name: 'Data Encryption Validation',
      description: 'Validate encryption of sensitive health data',
      type: 'encryption_validation',
      status: 'completed',
      lastRun: '2024-03-15T07:45:00Z',
      duration: 900000,
      findings: {
        critical: 0,
        high: 0,
        medium: 1,
        low: 2,
        info: 3,
      },
      compliance: {
        hipaa: 'passed',
        pci: 'passed',
        gdpr: 'passed',
      },
      passed: true,
    },
  ];

  const mockVulnerabilityFindings = [
    {
      id: 'vuln-1',
      title: 'SQL Injection Vulnerability',
      severity: 'critical',
      cve: 'CVE-2024-12345',
      description: 'Patient data query vulnerable to SQL injection',
      affectedEndpoint: '/api/patients/search',
      impact: 'Complete database compromise possible',
      remediation: 'Implement parameterized queries and input validation',
      status: 'open',
      discovered: '2024-03-15T08:15:00Z',
      cvss: 9.8,
      references: [
        'https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2024-12345',
        'OWASP Top 10 - A03:2021-Injection',
      ],
    },
    {
      id: 'vuln-2',
      title: 'Weak Authentication',
      severity: 'high',
      cve: 'CVE-2024-23456',
      description: 'Biometric authentication bypass possible',
      affectedEndpoint: '/api/auth/biometric',
      impact: 'Unauthorized access to patient records',
      remediation: 'Implement multi-factor authentication and rate limiting',
      status: 'in_progress',
      discovered: '2024-03-15T08:30:00Z',
      cvss: 8.2,
      references: [
        'https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2024-23456',
        'NIST SP 800-63B',
      ],
    },
    {
      id: 'vuln-3',
      title: 'PHI Data Exposure',
      severity: 'high',
      cve: 'CVE-2024-34567',
      description: 'Unencrypted patient health information in logs',
      affectedEndpoint: '/api/logs',
      impact: 'HIPAA violation and patient privacy breach',
      remediation: 'Implement PHI data masking and encryption in logs',
      status: 'resolved',
      discovered: '2024-03-15T08:45:00Z',
      cvss: 7.5,
      references: [
        'HIPAA Security Rule 45 CFR 164.312',
        'OWASP Logging Cheat Sheet',
      ],
    },
  ];

  const mockPenetrationTestResults = {
    testId: 'sec-2',
    scope: {
      targets: [
        'https://api.healthcareapp.com',
        'https://mobile.healthcareapp.com',
      ],
      excluded: [
        'https://admin.healthcareapp.com',
      ],
    },
    methodology: [
      'Information Gathering',
      'Vulnerability Scanning',
      'Exploitation',
      'Post-Exploitation',
      'Reporting',
    ],
    findings: mockVulnerabilityFindings,
    summary: {
      startTime: '2024-03-15T09:30:00Z',
      endTime: '2024-03-15T11:45:00Z',
      totalTests: 156,
      successfulExploits: 3,
      blockedAttempts: 47,
      riskScore: 7.8,
    },
  };

  const mockComplianceAudit = {
    auditId: 'audit-1',
    framework: 'HIPAA',
    version: '2023',
    scope: 'Complete application security assessment',
    auditor: 'Internal Security Team',
    startDate: '2024-03-01',
    endDate: '2024-03-15',
    status: 'completed',
    results: {
      overallCompliance: 94.2,
      criticalFindings: 0,
      majorFindings: 2,
      minorFindings: 8,
      controls: {
        accessControl: {
          score: 98,
          status: 'passed',
          findings: [],
        },
        auditControls: {
          score: 96,
          status: 'passed',
          findings: [
            {
              control: 'AU-2',
              description: 'Audit Events',
              severity: 'minor',
              finding: 'Some audit events not captured',
            },
          ],
        },
        integrity: {
          score: 92,
          status: 'passed',
          findings: [
            {
              control: 'SI-7',
              description: 'Software, Firmware, and Information Integrity',
              severity: 'major',
              finding: 'Code signing not implemented for mobile app updates',
            },
          ],
        },
        transmissionSecurity: {
          score: 95,
          status: 'passed',
          findings: [],
        },
      },
    },
  };

  const mockAccessControlTests = [
    {
      testId: 'ac-1',
      name: 'Role-Based Access Control',
      description: 'Test RBAC implementation for patient data access',
      status: 'passed',
      results: {
        totalUsers: 150,
        successfulAccess: 148,
        deniedAccess: 2,
        violations: 0,
      },
    },
    {
      testId: 'ac-2',
      name: 'Multi-Factor Authentication',
      description: 'Validate MFA implementation and bypass prevention',
      status: 'passed',
      results: {
        totalAttempts: 1000,
        successfulAuth: 985,
        failedAuth: 15,
        bypassAttempts: 0,
      },
    },
    {
      testId: 'ac-3',
      name: 'Session Management',
      description: 'Test session timeout and concurrent session limits',
      status: 'warning',
      results: {
        totalSessions: 200,
        expiredSessions: 45,
        concurrentSessions: 12,
        violations: 3,
      },
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.security = {
      getSecurityTests: jest.fn().mockResolvedValue(mockSecurityTests),
      runVulnerabilityScan: jest.fn().mockResolvedValue(mockVulnerabilityFindings),
      runPenetrationTest: jest.fn().mockResolvedValue(mockPenetrationTestResults),
      runComplianceAudit: jest.fn().mockResolvedValue(mockComplianceAudit),
      testAccessControl: jest.fn().mockResolvedValue(mockAccessControlTests),
      validateEncryption: jest.fn(),
      testAuthentication: jest.fn(),
      testAuthorization: jest.fn(),
      scanForMalware: jest.fn(),
      testDataIntegrity: jest.fn(),
      generateSecurityReport: jest.fn(),
      exportFindings: jest.fn(),
      createSecurityTest: jest.fn(),
      updateSecurityTest: jest.fn(),
      deleteSecurityTest: jest.fn(),
      scheduleSecurityScan: jest.fn(),
    };
  });

  describe('Initial Render and Security Test Overview', () => {
    it('renders security testing interface', () => {
      render(<SecurityTesting />);

      expect(screen.getByText('Security Testing')).toBeTruthy();
      expect(screen.getByText('Vulnerability Scanning')).toBeTruthy();
      expect(screen.getByText('Penetration Testing')).toBeTruthy();
      expect(screen.getByText('Compliance Auditing')).toBeTruthy();
      expect(screen.getByText('Access Control')).toBeTruthy();
    });

    it('displays security tests with status and findings', () => {
      render(<SecurityTesting />);

      expect(screen.getByText('API Vulnerability Scan')).toBeTruthy();
      expect(screen.getByText('Completed')).toBeTruthy();
      expect(screen.getByText('Failed')).toBeTruthy();
      expect(screen.getByText('2 Critical')).toBeTruthy();
      expect(screen.getByText('5 High')).toBeTruthy();
      expect(screen.getByText('Penetration Testing')).toBeTruthy();
      expect(screen.getByText('Running')).toBeTruthy();
      expect(screen.getByText('Data Encryption Validation')).toBeTruthy();
      expect(screen.getByText('Passed')).toBeTruthy();
    });

    it('shows compliance status summary', () => {
      render(<SecurityTesting />);

      expect(screen.getByText('HIPAA: Passed')).toBeTruthy();
      expect(screen.getByText('PCI: Passed')).toBeTruthy();
      expect(screen.getByText('GDPR: Passed')).toBeTruthy();
    });
  });

  describe('Vulnerability Scanning', () => {
    it('runs comprehensive vulnerability scan', async () => {
      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Vulnerability Scanning'));
        fireEvent.press(screen.getByText('New Scan'));
      });

      const scanNameInput = screen.getByPlaceholderText('Scan name');
      fireEvent.changeText(scanNameInput, 'Full Application Security Scan');

      fireEvent.press(screen.getByText('Scan Type'));
      fireEvent.press(screen.getByText('Full Application'));

      fireEvent.press(screen.getByText('Include APIs'));
      fireEvent.press(screen.getByText('Include Mobile App'));
      fireEvent.press(screen.getByText('Include Database'));

      const depthInput = screen.getByPlaceholderText('Scan depth');
      fireEvent.changeText(depthInput, 'deep');

      fireEvent.press(screen.getByText('Start Scan'));

      await waitFor(() => {
        expect(CoreLibrary.security.runVulnerabilityScan).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Full Application Security Scan',
            type: 'full_application',
            targets: ['apis', 'mobile', 'database'],
            depth: 'deep',
          })
        );
        expect(screen.getByText('Vulnerability scan started')).toBeTruthy();
      });
    });

    it('displays vulnerability findings with details', async () => {
      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Vulnerability Scanning'));
        fireEvent.press(screen.getByText('View Findings'));
        fireEvent.press(screen.getByText('API Vulnerability Scan'));
      });

      expect(screen.getByText('Vulnerability Findings')).toBeTruthy();
      expect(screen.getByText('SQL Injection Vulnerability')).toBeTruthy();
      expect(screen.getByText('Critical')).toBeTruthy();
      expect(screen.getByText('CVE-2024-12345')).toBeTruthy();
      expect(screen.getByText('Complete database compromise possible')).toBeTruthy();
      expect(screen.getByText('Weak Authentication')).toBeTruthy();
      expect(screen.getByText('High')).toBeTruthy();
      expect(screen.getByText('PHI Data Exposure')).toBeTruthy();
      expect(screen.getByText('Resolved')).toBeTruthy();
    });

    it('provides remediation guidance for vulnerabilities', async () => {
      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Vulnerability Scanning'));
        fireEvent.press(screen.getByText('View Findings'));
        fireEvent.press(screen.getByText('SQL Injection Vulnerability'));
      });

      expect(screen.getByText('Remediation Steps')).toBeTruthy();
      expect(screen.getByText('Implement parameterized queries and input validation')).toBeTruthy();
      expect(screen.getByText('OWASP Top 10 - A03:2021-Injection')).toBeTruthy();
      expect(screen.getByText('CVSS Score: 9.8')).toBeTruthy();
    });

    it('filters vulnerabilities by severity and status', async () => {
      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Vulnerability Scanning'));
        fireEvent.press(screen.getByText('View Findings'));
        fireEvent.press(screen.getByText('Filter'));
      });

      fireEvent.press(screen.getByText('Severity'));
      fireEvent.press(screen.getByText('Critical'));
      fireEvent.press(screen.getByText('High'));

      fireEvent.press(screen.getByText('Status'));
      fireEvent.press(screen.getByText('Open'));
      fireEvent.press(screen.getByText('In Progress'));

      fireEvent.press(screen.getByText('Apply Filters'));

      await waitFor(() => {
        expect(screen.getByText('SQL Injection Vulnerability')).toBeTruthy();
        expect(screen.getByText('Weak Authentication')).toBeTruthy();
        expect(screen.queryByText('PHI Data Exposure')).toBeNull();
      });
    });
  });

  describe('Penetration Testing', () => {
    it('configures and runs penetration test', async () => {
      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Penetration Testing'));
        fireEvent.press(screen.getByText('New Penetration Test'));
      });

      const testNameInput = screen.getByPlaceholderText('Test name');
      fireEvent.changeText(testNameInput, 'Healthcare App Pentest');

      fireEvent.press(screen.getByText('Target Environment'));
      fireEvent.press(screen.getByText('Production'));

      // Configure scope
      fireEvent.press(screen.getByText('Add Target'));
      const targetInput = screen.getByPlaceholderText('Target URL/IP');
      fireEvent.changeText(targetInput, 'https://api.healthcareapp.com');

      fireEvent.press(screen.getByText('Add Exclusion'));
      const exclusionInput = screen.getByPlaceholderText('Excluded URL/IP');
      fireEvent.changeText(exclusionInput, 'https://admin.healthcareapp.com');

      // Select test modules
      fireEvent.press(screen.getByText('Test Modules'));
      fireEvent.press(screen.getByText('SQL Injection'));
      fireEvent.press(screen.getByText('XSS'));
      fireEvent.press(screen.getByText('Authentication Bypass'));

      fireEvent.press(screen.getByText('Start Penetration Test'));

      await waitFor(() => {
        expect(CoreLibrary.security.runPenetrationTest).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Healthcare App Pentest',
            environment: 'production',
            scope: {
              targets: ['https://api.healthcareapp.com'],
              exclusions: ['https://admin.healthcareapp.com'],
            },
            modules: ['sql_injection', 'xss', 'auth_bypass'],
          })
        );
        expect(screen.getByText('Penetration test started')).toBeTruthy();
      });
    });

    it('displays penetration test results and methodology', async () => {
      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Penetration Testing'));
        fireEvent.press(screen.getByText('View Results'));
        fireEvent.press(screen.getByText('Penetration Testing'));
      });

      expect(screen.getByText('Penetration Test Results')).toBeTruthy();
      expect(screen.getByText('Information Gathering')).toBeTruthy();
      expect(screen.getByText('Vulnerability Scanning')).toBeTruthy();
      expect(screen.getByText('Exploitation')).toBeTruthy();
      expect(screen.getByText('Total Tests: 156')).toBeTruthy();
      expect(screen.getByText('Successful Exploits: 3')).toBeTruthy();
      expect(screen.getByText('Risk Score: 7.8')).toBeTruthy();
    });

    it('shows detailed exploitation attempts', async () => {
      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Penetration Testing'));
        fireEvent.press(screen.getByText('View Results'));
        fireEvent.press(screen.getByText('Penetration Testing'));
        fireEvent.press(screen.getByText('Exploitation Details'));
      });

      expect(screen.getByText('Exploitation Attempts')).toBeTruthy();
      expect(screen.getByText('Blocked Attempts: 47')).toBeTruthy();
      expect(screen.getByText('SQL Injection attempts blocked')).toBeTruthy();
      expect(screen.getByText('Authentication bypass attempts prevented')).toBeTruthy();
    });
  });

  describe('Compliance Auditing', () => {
    it('runs HIPAA compliance audit', async () => {
      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Compliance Auditing'));
        fireEvent.press(screen.getByText('New Audit'));
      });

      fireEvent.press(screen.getByText('Compliance Framework'));
      fireEvent.press(screen.getByText('HIPAA'));

      const auditNameInput = screen.getByPlaceholderText('Audit name');
      fireEvent.changeText(auditNameInput, 'Q1 2024 HIPAA Compliance Audit');

      const auditorInput = screen.getByPlaceholderText('Auditor');
      fireEvent.changeText(auditorInput, 'Internal Security Team');

      fireEvent.press(screen.getByText('Audit Scope'));
      fireEvent.press(screen.getByText('Complete Application'));
      fireEvent.press(screen.getByText('Data Handling'));
      fireEvent.press(screen.getByText('Access Controls'));

      fireEvent.press(screen.getByText('Start Audit'));

      await waitFor(() => {
        expect(CoreLibrary.security.runComplianceAudit).toHaveBeenCalledWith(
          expect.objectContaining({
            framework: 'hipaa',
            name: 'Q1 2024 HIPAA Compliance Audit',
            auditor: 'Internal Security Team',
            scope: ['complete_application', 'data_handling', 'access_controls'],
          })
        );
        expect(screen.getByText('Compliance audit started')).toBeTruthy();
      });
    });

    it('displays compliance audit results and controls', async () => {
      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Compliance Auditing'));
        fireEvent.press(screen.getByText('View Audits'));
        fireEvent.press(screen.getByText('HIPAA Audit - Q1 2024'));
      });

      expect(screen.getByText('Compliance Audit Results')).toBeTruthy();
      expect(screen.getByText('Overall Compliance: 94.2%')).toBeTruthy();
      expect(screen.getByText('Critical Findings: 0')).toBeTruthy();
      expect(screen.getByText('Major Findings: 2')).toBeTruthy();
      expect(screen.getByText('Access Control: 98%')).toBeTruthy();
      expect(screen.getByText('Audit Controls: 96%')).toBeTruthy();
      expect(screen.getByText('Integrity: 92%')).toBeTruthy();
    });

    it('shows detailed control findings and remediation', async () => {
      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Compliance Auditing'));
        fireEvent.press(screen.getByText('View Audits'));
        fireEvent.press(screen.getByText('HIPAA Audit - Q1 2024'));
        fireEvent.press(screen.getByText('Integrity'));
      });

      expect(screen.getByText('Control Findings')).toBeTruthy();
      expect(screen.getByText('SI-7: Software, Firmware, and Information Integrity')).toBeTruthy();
      expect(screen.getByText('Major')).toBeTruthy();
      expect(screen.getByText('Code signing not implemented for mobile app updates')).toBeTruthy();
    });
  });

  describe('Access Control Testing', () => {
    it('tests role-based access control implementation', async () => {
      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Access Control'));
        fireEvent.press(screen.getByText('Test RBAC'));
      });

      fireEvent.press(screen.getByText('Test Scenario'));
      fireEvent.press(screen.getByText('Patient Data Access'));

      fireEvent.press(screen.getByText('User Roles'));
      fireEvent.press(screen.getByText('Physician'));
      fireEvent.press(screen.getByText('Nurse'));
      fireEvent.press(screen.getByText('Patient'));

      fireEvent.press(screen.getByText('Run Access Test'));

      await waitFor(() => {
        expect(CoreLibrary.security.testAccessControl).toHaveBeenCalledWith(
          expect.objectContaining({
            scenario: 'patient_data_access',
            roles: ['physician', 'nurse', 'patient'],
          })
        );
        expect(screen.getByText('Access control test completed')).toBeTruthy();
      });
    });

    it('validates authentication mechanisms', async () => {
      const authTestResults = {
        testId: 'auth-1',
        mechanisms: {
          biometric: {
            status: 'passed',
            attempts: 1000,
            successRate: 98.5,
            bypassAttempts: 0,
          },
          mfa: {
            status: 'passed',
            attempts: 500,
            successRate: 99.2,
            bypassAttempts: 0,
          },
          password: {
            status: 'warning',
            attempts: 2000,
            successRate: 95.8,
            weakPasswords: 15,
          },
        },
        recommendations: [
          'Implement password complexity requirements',
          'Enable account lockout after failed attempts',
          'Regular security awareness training',
        ],
      };

      CoreLibrary.security.testAuthentication.mockResolvedValue(authTestResults);

      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Access Control'));
        fireEvent.press(screen.getByText('Test Authentication'));
      });

      fireEvent.press(screen.getByText('Authentication Methods'));
      fireEvent.press(screen.getByText('Biometric'));
      fireEvent.press(screen.getByText('MFA'));
      fireEvent.press(screen.getByText('Password'));

      fireEvent.press(screen.getByText('Run Auth Test'));

      await waitFor(() => {
        expect(CoreLibrary.security.testAuthentication).toHaveBeenCalledWith(
          expect.objectContaining({
            methods: ['biometric', 'mfa', 'password'],
          })
        );
        expect(screen.getByText('Biometric: 98.5% success rate')).toBeTruthy();
        expect(screen.getByText('MFA: 99.2% success rate')).toBeTruthy();
        expect(screen.getByText('Password: 95.8% success rate')).toBeTruthy();
      });
    });

    it('tests session management security', async () => {
      const sessionTestResults = {
        testId: 'session-1',
        sessions: {
          total: 500,
          active: 45,
          expired: 125,
          concurrent: {
            max: 12,
            average: 8,
          },
        },
        security: {
          secureCookies: true,
          httpOnly: true,
          sameSite: 'strict',
          timeout: 30,
        },
        violations: [
          {
            type: 'concurrent_session_limit',
            count: 3,
            description: 'Users exceeded concurrent session limits',
          },
          {
            type: 'session_fixation',
            count: 1,
            description: 'Potential session fixation vulnerability',
          },
        ],
      };

      CoreLibrary.security.testAuthorization.mockResolvedValue(sessionTestResults);

      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Access Control'));
        fireEvent.press(screen.getByText('Test Sessions'));
      });

      expect(screen.getByText('Session Management Test')).toBeTruthy();
      expect(screen.getByText('Active Sessions: 45')).toBeTruthy();
      expect(screen.getByText('Max Concurrent: 12')).toBeTruthy();
      expect(screen.getByText('Session Timeout: 30 minutes')).toBeTruthy();
      expect(screen.getByText('Secure Cookies: Enabled')).toBeTruthy();
    });
  });

  describe('Data Security Testing', () => {
    it('validates data encryption implementation', async () => {
      const encryptionResults = {
        testId: 'encrypt-1',
        dataTypes: {
          phi: {
            status: 'passed',
            encryption: 'AES-256-GCM',
            keyRotation: '90 days',
            compliance: 'HIPAA',
          },
          pii: {
            status: 'passed',
            encryption: 'AES-256-GCM',
            keyRotation: '60 days',
            compliance: 'GDPR',
          },
          payment: {
            status: 'passed',
            encryption: 'AES-256-GCM',
            keyRotation: '30 days',
            compliance: 'PCI-DSS',
          },
        },
        storage: {
          atRest: 'encrypted',
          inTransit: 'TLS 1.3',
          backups: 'encrypted',
        },
        findings: [
          {
            severity: 'low',
            issue: 'Some log files contain unencrypted PHI',
            remediation: 'Implement PHI masking in logging',
          },
        ],
      };

      CoreLibrary.security.validateEncryption.mockResolvedValue(encryptionResults);

      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Data Security'));
        fireEvent.press(screen.getByText('Test Encryption'));
      });

      expect(screen.getByText('Encryption Validation')).toBeTruthy();
      expect(screen.getByText('PHI: AES-256-GCM')).toBeTruthy();
      expect(screen.getByText('PII: AES-256-GCM')).toBeTruthy();
      expect(screen.getByText('Payment Data: AES-256-GCM')).toBeTruthy();
      expect(screen.getByText('At Rest: Encrypted')).toBeTruthy();
      expect(screen.getByText('In Transit: TLS 1.3')).toBeTruthy();
    });

    it('tests data integrity and tampering prevention', async () => {
      const integrityResults = {
        testId: 'integrity-1',
        checks: {
          checksums: {
            status: 'passed',
            algorithm: 'SHA-256',
            coverage: '100%',
          },
          digitalSignatures: {
            status: 'passed',
            algorithm: 'RSA-4096',
            coverage: '95%',
          },
          blockchain: {
            status: 'warning',
            coverage: 'Audit logs only',
          },
        },
        tampering: {
          attempts: 1000,
          detected: 1000,
          prevented: 998,
          falsePositives: 2,
        },
        recommendations: [
          'Implement digital signatures for all clinical data',
          'Extend blockchain integrity to patient records',
          'Regular integrity verification schedules',
        ],
      };

      CoreLibrary.security.testDataIntegrity.mockResolvedValue(integrityResults);

      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Data Security'));
        fireEvent.press(screen.getByText('Test Integrity'));
      });

      expect(screen.getByText('Data Integrity Test')).toBeTruthy();
      expect(screen.getByText('Checksums: SHA-256')).toBeTruthy();
      expect(screen.getByText('Digital Signatures: RSA-4096')).toBeTruthy();
      expect(screen.getByText('Tampering Attempts: 1,000')).toBeTruthy();
      expect(screen.getByText('Detected: 1,000')).toBeTruthy();
      expect(screen.getByText('Prevented: 998')).toBeTruthy();
    });
  });

  describe('Security Test Management', () => {
    it('creates scheduled security scans', async () => {
      CoreLibrary.security.scheduleSecurityScan.mockResolvedValue({
        scheduleId: 'sched-1',
        frequency: 'weekly',
        nextRun: '2024-03-22T08:00:00Z',
        tests: ['vulnerability_scan', 'compliance_audit'],
      });

      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Schedule'));
        fireEvent.press(screen.getByText('New Schedule'));
      });

      const scheduleNameInput = screen.getByPlaceholderText('Schedule name');
      fireEvent.changeText(scheduleNameInput, 'Weekly Security Assessment');

      fireEvent.press(screen.getByText('Frequency'));
      fireEvent.press(screen.getByText('Weekly'));

      fireEvent.press(screen.getByText('Tests to Run'));
      fireEvent.press(screen.getByText('Vulnerability Scan'));
      fireEvent.press(screen.getByText('Compliance Audit'));

      fireEvent.press(screen.getByText('Create Schedule'));

      await waitFor(() => {
        expect(CoreLibrary.security.scheduleSecurityScan).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Weekly Security Assessment',
            frequency: 'weekly',
            tests: ['vulnerability_scan', 'compliance_audit'],
          })
        );
        expect(screen.getByText('Security scan scheduled')).toBeTruthy();
        expect(screen.getByText('Next run: March 22, 2024')).toBeTruthy();
      });
    });

    it('generates security reports and exports findings', async () => {
      CoreLibrary.security.generateSecurityReport.mockResolvedValue({
        reportId: 'report-1',
        format: 'pdf',
        filePath: '/documents/security-report-2024-03-15.pdf',
        summary: {
          testsRun: 5,
          criticalFindings: 2,
          highFindings: 5,
          complianceScore: 94.2,
        },
      });

      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Reports'));
        fireEvent.press(screen.getByText('Generate Report'));
      });

      fireEvent.press(screen.getByText('Date Range'));
      fireEvent.press(screen.getByText('Last 30 days'));

      fireEvent.press(screen.getByText('Format'));
      fireEvent.press(screen.getByText('PDF'));

      fireEvent.press(screen.getByText('Include Executive Summary'));
      fireEvent.press(screen.getByText('Include Technical Details'));
      fireEvent.press(screen.getByText('Include Remediation Plans'));

      fireEvent.press(screen.getByText('Generate'));

      await waitFor(() => {
        expect(CoreLibrary.security.generateSecurityReport).toHaveBeenCalledWith(
          expect.objectContaining({
            dateRange: 'last30days',
            format: 'pdf',
            includeExecutiveSummary: true,
            includeTechnicalDetails: true,
            includeRemediationPlans: true,
          })
        );
        expect(screen.getByText('Security report generated')).toBeTruthy();
        expect(screen.getByText('File saved to downloads')).toBeTruthy();
      });
    });
  });

  describe('Error Handling', () => {
    it('handles vulnerability scan failures', async () => {
      CoreLibrary.security.runVulnerabilityScan.mockRejectedValue(
        new Error('Scan target unreachable')
      );

      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Vulnerability Scanning'));
        fireEvent.press(screen.getByText('New Scan'));
        fireEvent.press(screen.getByText('Start Scan'));
      });

      await waitFor(() => {
        expect(screen.getByText('Scan target unreachable')).toBeTruthy();
      });
    });

    it('handles penetration test execution errors', async () => {
      CoreLibrary.security.runPenetrationTest.mockRejectedValue(
        new Error('Penetration testing tools not configured')
      );

      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Penetration Testing'));
        fireEvent.press(screen.getByText('New Penetration Test'));
        fireEvent.press(screen.getByText('Start Penetration Test'));
      });

      await waitFor(() => {
        expect(screen.getByText('Penetration testing tools not configured')).toBeTruthy();
      });
    });

    it('handles compliance audit data retrieval failures', async () => {
      CoreLibrary.security.runComplianceAudit.mockRejectedValue(
        new Error('Compliance framework data not available')
      );

      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Compliance Auditing'));
        fireEvent.press(screen.getByText('New Audit'));
        fireEvent.press(screen.getByText('Start Audit'));
      });

      await waitFor(() => {
        expect(screen.getByText('Compliance framework data not available')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs security testing activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Vulnerability Scanning'));
        fireEvent.press(screen.getByText('New Scan'));
        fireEvent.press(screen.getByText('Start Scan'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'security_test_start',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        details: expect.objectContaining({
          testType: 'vulnerability_scan',
          parameters: expect.any(Object),
        }),
      });
    });

    it('ensures PHI data protection during testing', async () => {
      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Privacy Settings'));
      });

      expect(screen.getByText('PHI Data Protection')).toBeTruthy();
      expect(screen.getByText('Test data anonymized')).toBeTruthy();
      expect(screen.getByText('PHI masking enabled')).toBeTruthy();
      expect(screen.getByText('Secure test environment')).toBeTruthy();
    });

    it('requires security clearance for sensitive tests', async () => {
      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Penetration Testing'));
        fireEvent.press(screen.getByText('New Penetration Test'));
      });

      expect(screen.getByText('Security Clearance Required')).toBeTruthy();
      expect(screen.getByText('Authorized personnel only')).toBeTruthy();
      expect(screen.getByText('Audit logging enabled')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible security testing controls', async () => {
      render(<SecurityTesting />);

      const scanButton = screen.getByText('Start Scan');
      expect(scanButton.props.accessible).toBe(true);
      expect(scanButton.props.accessibilityLabel).toBe(
        'Start vulnerability scan and display security findings'
      );
    });

    it('announces security test status changes', async () => {
      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Vulnerability Scanning'));
        fireEvent.press(screen.getByText('New Scan'));
        fireEvent.press(screen.getByText('Start Scan'));
      });

      expect(screen.getByText('Vulnerability scan started')).toBeTruthy();
      expect(screen.getByText('Scan in progress')).toBeTruthy();
      expect(screen.getByText('Scan completed')).toBeTruthy();
    });

    it('supports keyboard navigation for security settings', async () => {
      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Settings'));
      });

      const complianceButton = screen.getByText('Compliance');
      complianceButton.focus();

      expect(complianceButton).toHaveFocus();
    });
  });

  describe('Performance', () => {
    it('optimizes security scan performance', async () => {
      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Performance Settings'));
      });

      expect(screen.getByText('Scan Performance Optimization')).toBeTruthy();
      expect(screen.getByText('Parallel scanning enabled')).toBeTruthy();
      expect(screen.getByText('Resource allocation optimized')).toBeTruthy();
      expect(screen.getByText('Scan time reduced by 40%')).toBeTruthy();
    });

    it('handles large-scale security assessments', async () => {
      const largeScaleResults = {
        testId: 'large-1',
        scope: {
          endpoints: 5000,
          databases: 25,
          servers: 150,
        },
        performance: {
          scanTime: 7200000, // 2 hours
          resourcesUsed: {
            cpu: '45%',
            memory: '8GB',
            network: '100Mbps',
          },
          efficiency: '95%',
        },
        findings: {
          total: 1250,
          critical: 15,
          high: 45,
          processed: 1250,
        },
      };

      CoreLibrary.security.runVulnerabilityScan.mockResolvedValue(largeScaleResults);

      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Vulnerability Scanning'));
        fireEvent.press(screen.getByText('Large Scale Scan'));
      });

      expect(screen.getByText('Large Scale Assessment')).toBeTruthy();
      expect(screen.getByText('5,000 endpoints scanned')).toBeTruthy();
      expect(screen.getByText('25 databases assessed')).toBeTruthy();
      expect(screen.getByText('150 servers tested')).toBeTruthy();
      expect(screen.getByText('Scan completed in 2 hours')).toBeTruthy();
      expect(screen.getByText('95% efficiency')).toBeTruthy();
    });

    it('manages security test resource usage', async () => {
      render(<SecurityTesting />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Resource Management'));
      });

      expect(screen.getByText('Security Test Resources')).toBeTruthy();
      expect(screen.getByText('CPU Limit: 50%')).toBeTruthy();
      expect(screen.getByText('Memory Limit: 4 GB')).toBeTruthy();
      expect(screen.getByText('Network Bandwidth: 50 Mbps')).toBeTruthy();
      expect(screen.getByText('Concurrent Tests: 2 max')).toBeTruthy();
    });
  });
});