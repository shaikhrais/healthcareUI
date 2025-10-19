/**
 * GoLiveChecklist.test.js
 * Comprehensive test suite for Go-Live Checklist functionality
 */

import React from 'react';
import { render, fireEvent, waitFor, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import GoLiveChecklist from '../testing/GoLiveChecklist';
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
jest.mock('expo-sharing', () => ({
  shareAsync: jest.fn(),
}));

// Mock Alert
const mockAlert = jest.spyOn(Alert, 'alert');

describe('GoLiveChecklist', () => {
  const mockGoLiveChecklists = [
    {
      id: 'checklist-1',
      name: 'Healthcare App Go-Live Checklist',
      description: 'Complete go-live readiness checklist for healthcare application',
      version: '1.0',
      status: 'in_progress',
      createdAt: '2024-03-10T08:00:00Z',
      updatedAt: '2024-03-15T10:30:00Z',
      goLiveDate: '2024-03-20T06:00:00Z',
      categories: [
        {
          id: 'infrastructure',
          name: 'Infrastructure Readiness',
          status: 'completed',
          items: [
            {
              id: 'prod-env',
              name: 'Production environment provisioned',
              status: 'completed',
              completedAt: '2024-03-12T14:00:00Z',
              completedBy: 'DevOps Team',
              evidence: 'Environment provisioning logs',
              notes: 'All servers and databases deployed successfully',
            },
            {
              id: 'backup-system',
              name: 'Backup and recovery systems tested',
              status: 'completed',
              completedAt: '2024-03-13T16:00:00Z',
              completedBy: 'DevOps Team',
              evidence: 'Backup test results',
              notes: 'Full backup and restore tested successfully',
            },
            {
              id: 'monitoring-setup',
              name: 'Monitoring and alerting configured',
              status: 'in_progress',
              completedAt: null,
              completedBy: null,
              evidence: null,
              notes: 'Application monitoring configured, infrastructure monitoring pending',
            },
          ],
        },
        {
          id: 'security',
          name: 'Security & Compliance',
          status: 'completed',
          items: [
            {
              id: 'hipaa-compliance',
              name: 'HIPAA compliance verified',
              status: 'completed',
              completedAt: '2024-03-14T10:00:00Z',
              completedBy: 'Security Team',
              evidence: 'HIPAA compliance audit report',
              notes: 'All PHI handling controls verified',
            },
            {
              id: 'access-controls',
              name: 'Access controls and permissions configured',
              status: 'completed',
              completedAt: '2024-03-14T11:30:00Z',
              completedBy: 'Security Team',
              evidence: 'Access control configuration',
              notes: 'Role-based access controls implemented',
            },
          ],
        },
        {
          id: 'data',
          name: 'Data Readiness',
          status: 'warning',
          items: [
            {
              id: 'data-migration',
              name: 'Data migration completed',
              status: 'completed',
              completedAt: '2024-03-15T09:00:00Z',
              completedBy: 'Data Team',
              evidence: 'Migration completion report',
              notes: 'Patient and appointment data migrated successfully',
            },
            {
              id: 'data-validation',
              name: 'Data integrity validation completed',
              status: 'warning',
              completedAt: null,
              completedBy: null,
              evidence: null,
              notes: 'Validation in progress, some minor issues found',
            },
          ],
        },
      ],
      overallProgress: 78,
      criticalItemsRemaining: 2,
      goLiveReadiness: 'conditional',
    },
    {
      id: 'checklist-2',
      name: 'Mobile App Go-Live Checklist',
      description: 'Go-live checklist for mobile application deployment',
      version: '1.1',
      status: 'completed',
      createdAt: '2024-03-08T09:00:00Z',
      updatedAt: '2024-03-14T17:00:00Z',
      goLiveDate: '2024-03-15T06:00:00Z',
      categories: [
        {
          id: 'app-store',
          name: 'App Store Readiness',
          status: 'completed',
          items: [
            {
              id: 'app-approved',
              name: 'App approved by app stores',
              status: 'completed',
              completedAt: '2024-03-14T15:00:00Z',
              completedBy: 'Mobile Team',
              evidence: 'App store approval emails',
              notes: 'App approved in both Apple App Store and Google Play Store',
            },
          ],
        },
      ],
      overallProgress: 100,
      criticalItemsRemaining: 0,
      goLiveReadiness: 'ready',
    },
  ];

  const mockChecklistTemplate = {
    id: 'template-1',
    name: 'Healthcare Application Go-Live Template',
    version: '2.0',
    categories: [
      {
        id: 'infrastructure',
        name: 'Infrastructure Readiness',
        required: true,
        items: [
          {
            id: 'prod-env',
            name: 'Production environment provisioned',
            description: 'All production servers, databases, and networking configured',
            required: true,
            category: 'infrastructure',
            dependencies: [],
            estimatedTime: 14400000, // 4 hours
            responsibleTeam: 'DevOps',
            verificationMethod: 'Environment access and configuration review',
          },
          {
            id: 'load-balancing',
            name: 'Load balancing and scaling configured',
            description: 'Load balancers and auto-scaling policies configured',
            required: true,
            category: 'infrastructure',
            dependencies: ['prod-env'],
            estimatedTime: 7200000, // 2 hours
            responsibleTeam: 'DevOps',
            verificationMethod: 'Load testing and scaling verification',
          },
          {
            id: 'backup-system',
            name: 'Backup and recovery systems tested',
            description: 'Automated backup and disaster recovery procedures tested',
            required: true,
            category: 'infrastructure',
            dependencies: ['prod-env'],
            estimatedTime: 10800000, // 3 hours
            responsibleTeam: 'DevOps',
            verificationMethod: 'Backup and restore testing',
          },
          {
            id: 'monitoring-setup',
            name: 'Monitoring and alerting configured',
            description: 'Application and infrastructure monitoring with alerts',
            required: true,
            category: 'infrastructure',
            dependencies: ['prod-env'],
            estimatedTime: 7200000, // 2 hours
            responsibleTeam: 'DevOps',
            verificationMethod: 'Monitoring dashboard and alert testing',
          },
        ],
      },
      {
        id: 'security',
        name: 'Security & Compliance',
        required: true,
        items: [
          {
            id: 'security-audit',
            name: 'Security audit completed',
            description: 'Comprehensive security assessment and penetration testing',
            required: true,
            category: 'security',
            dependencies: [],
            estimatedTime: 21600000, // 6 hours
            responsibleTeam: 'Security',
            verificationMethod: 'Security audit report review',
          },
          {
            id: 'hipaa-compliance',
            name: 'HIPAA compliance verified',
            description: 'All HIPAA requirements verified and documented',
            required: true,
            category: 'security',
            dependencies: ['security-audit'],
            estimatedTime: 14400000, // 4 hours
            responsibleTeam: 'Compliance',
            verificationMethod: 'HIPAA compliance checklist and audit',
          },
          {
            id: 'access-controls',
            name: 'Access controls and permissions configured',
            description: 'Role-based access controls and user permissions configured',
            required: true,
            category: 'security',
            dependencies: [],
            estimatedTime: 10800000, // 3 hours
            responsibleTeam: 'Security',
            verificationMethod: 'Access control testing and review',
          },
          {
            id: 'encryption-setup',
            name: 'Data encryption configured',
            description: 'Data at rest and in transit encryption configured',
            required: true,
            category: 'security',
            dependencies: [],
            estimatedTime: 7200000, // 2 hours
            responsibleTeam: 'Security',
            verificationMethod: 'Encryption configuration verification',
          },
        ],
      },
      {
        id: 'data',
        name: 'Data Readiness',
        required: true,
        items: [
          {
            id: 'data-migration',
            name: 'Data migration completed',
            description: 'All legacy data migrated to new system',
            required: true,
            category: 'data',
            dependencies: [],
            estimatedTime: 43200000, // 12 hours
            responsibleTeam: 'Data',
            verificationMethod: 'Migration completion report and data validation',
          },
          {
            id: 'data-validation',
            name: 'Data integrity validation completed',
            description: 'Data integrity and consistency verified',
            required: true,
            category: 'data',
            dependencies: ['data-migration'],
            estimatedTime: 14400000, // 4 hours
            responsibleTeam: 'Data',
            verificationMethod: 'Data validation reports and integrity checks',
          },
          {
            id: 'data-backup',
            name: 'Production data backup completed',
            description: 'Full backup of production data before go-live',
            required: true,
            category: 'data',
            dependencies: ['data-migration'],
            estimatedTime: 7200000, // 2 hours
            responsibleTeam: 'Data',
            verificationMethod: 'Backup completion verification',
          },
        ],
      },
      {
        id: 'testing',
        name: 'Testing & Quality Assurance',
        required: true,
        items: [
          {
            id: 'uat-completed',
            name: 'User acceptance testing completed',
            description: 'UAT completed with satisfactory results',
            required: true,
            category: 'testing',
            dependencies: [],
            estimatedTime: 28800000, // 8 hours
            responsibleTeam: 'QA',
            verificationMethod: 'UAT completion report and sign-off',
          },
          {
            id: 'performance-testing',
            name: 'Performance testing completed',
            description: 'Load and performance testing completed',
            required: true,
            category: 'testing',
            dependencies: [],
            estimatedTime: 21600000, // 6 hours
            responsibleTeam: 'Performance',
            verificationMethod: 'Performance test results and analysis',
          },
          {
            id: 'security-testing',
            name: 'Security testing completed',
            description: 'Security and vulnerability testing completed',
            required: true,
            category: 'testing',
            dependencies: [],
            estimatedTime: 21600000, // 6 hours
            responsibleTeam: 'Security',
            verificationMethod: 'Security test reports and remediation',
          },
          {
            id: 'accessibility-testing',
            name: 'Accessibility testing completed',
            description: 'WCAG compliance and accessibility testing completed',
            required: true,
            category: 'testing',
            dependencies: [],
            estimatedTime: 14400000, // 4 hours
            responsibleTeam: 'QA',
            verificationMethod: 'Accessibility audit and compliance report',
          },
        ],
      },
      {
        id: 'deployment',
        name: 'Deployment Readiness',
        required: true,
        items: [
          {
            id: 'deployment-plan',
            name: 'Deployment plan finalized',
            description: 'Detailed deployment plan with rollback procedures',
            required: true,
            category: 'deployment',
            dependencies: [],
            estimatedTime: 10800000, // 3 hours
            responsibleTeam: 'DevOps',
            verificationMethod: 'Deployment plan review and approval',
          },
          {
            id: 'rollback-plan',
            name: 'Rollback plan tested',
            description: 'Rollback procedures tested and documented',
            required: true,
            category: 'deployment',
            dependencies: ['deployment-plan'],
            estimatedTime: 7200000, // 2 hours
            responsibleTeam: 'DevOps',
            verificationMethod: 'Rollback testing and documentation',
          },
          {
            id: 'deployment-testing',
            name: 'Deployment testing completed',
            description: 'Staging deployment and testing completed',
            required: true,
            category: 'deployment',
            dependencies: ['deployment-plan'],
            estimatedTime: 14400000, // 4 hours
            responsibleTeam: 'DevOps',
            verificationMethod: 'Staging deployment results and testing',
          },
        ],
      },
      {
        id: 'training',
        name: 'Training & Documentation',
        required: true,
        items: [
          {
            id: 'user-training',
            name: 'End-user training completed',
            description: 'All end-users trained on new system',
            required: true,
            category: 'training',
            dependencies: [],
            estimatedTime: 43200000, // 12 hours
            responsibleTeam: 'Training',
            verificationMethod: 'Training completion records and assessments',
          },
          {
            id: 'support-training',
            name: 'Support team training completed',
            description: 'Support and help desk teams trained',
            required: true,
            category: 'training',
            dependencies: [],
            estimatedTime: 21600000, // 6 hours
            responsibleTeam: 'Support',
            verificationMethod: 'Training completion and competency assessment',
          },
          {
            id: 'documentation',
            name: 'Documentation completed',
            description: 'User manuals, procedures, and documentation finalized',
            required: true,
            category: 'training',
            dependencies: [],
            estimatedTime: 14400000, // 4 hours
            responsibleTeam: 'Documentation',
            verificationMethod: 'Documentation review and approval',
          },
        ],
      },
      {
        id: 'communication',
        name: 'Communication & Change Management',
        required: true,
        items: [
          {
            id: 'stakeholder-communication',
            name: 'Stakeholder communication plan executed',
            description: 'All stakeholders informed and engaged',
            required: true,
            category: 'communication',
            dependencies: [],
            estimatedTime: 7200000, // 2 hours
            responsibleTeam: 'Change Management',
            verificationMethod: 'Communication records and stakeholder feedback',
          },
          {
            id: 'change-management',
            name: 'Change management plan implemented',
            description: 'Change management activities completed',
            required: true,
            category: 'communication',
            dependencies: ['stakeholder-communication'],
            estimatedTime: 14400000, // 4 hours
            responsibleTeam: 'Change Management',
            verificationMethod: 'Change management metrics and feedback',
          },
          {
            id: 'go-live-announcement',
            name: 'Go-live announcement prepared',
            description: 'Go-live communication and announcement ready',
            required: true,
            category: 'communication',
            dependencies: [],
            estimatedTime: 3600000, // 1 hour
            responsibleTeam: 'Communications',
            verificationMethod: 'Announcement materials review and approval',
          },
        ],
      },
    ],
  };

  const mockGoLiveReport = {
    checklistId: 'checklist-1',
    generatedAt: '2024-03-15T11:00:00Z',
    goLiveDate: '2024-03-20T06:00:00Z',
    summary: {
      overallProgress: 78,
      categoriesCompleted: 2,
      categoriesTotal: 7,
      itemsCompleted: 8,
      itemsTotal: 10,
      criticalItemsRemaining: 2,
      goLiveReadiness: 'conditional',
      estimatedCompletionTime: 86400000, // 24 hours
    },
    categoryStatus: [
      {
        category: 'Infrastructure Readiness',
        status: 'completed',
        progress: 100,
        itemsCompleted: 2,
        itemsTotal: 2,
        criticalItems: 0,
      },
      {
        category: 'Security & Compliance',
        status: 'completed',
        progress: 100,
        itemsCompleted: 2,
        itemsTotal: 2,
        criticalItems: 0,
      },
      {
        category: 'Data Readiness',
        status: 'warning',
        progress: 50,
        itemsCompleted: 1,
        itemsTotal: 2,
        criticalItems: 1,
      },
      {
        category: 'Testing & Quality Assurance',
        status: 'not_started',
        progress: 0,
        itemsCompleted: 0,
        itemsTotal: 4,
        criticalItems: 4,
      },
      {
        category: 'Deployment Readiness',
        status: 'not_started',
        progress: 0,
        itemsCompleted: 0,
        itemsTotal: 3,
        criticalItems: 3,
      },
      {
        category: 'Training & Documentation',
        status: 'not_started',
        progress: 0,
        itemsCompleted: 0,
        itemsTotal: 3,
        criticalItems: 3,
      },
      {
        category: 'Communication & Change Management',
        status: 'not_started',
        progress: 0,
        itemsCompleted: 0,
        itemsTotal: 3,
        criticalItems: 3,
      },
    ],
    criticalItems: [
      {
        id: 'data-validation',
        name: 'Data integrity validation completed',
        category: 'Data Readiness',
        priority: 'high',
        status: 'warning',
        responsibleTeam: 'Data Team',
        estimatedTime: 14400000,
        dependencies: ['data-migration'],
      },
      {
        id: 'uat-completed',
        name: 'User acceptance testing completed',
        category: 'Testing & Quality Assurance',
        priority: 'critical',
        status: 'not_started',
        responsibleTeam: 'QA Team',
        estimatedTime: 28800000,
        dependencies: [],
      },
    ],
    recommendations: [
      {
        priority: 'critical',
        category: 'testing',
        recommendation: 'Complete user acceptance testing immediately',
        impact: 'Required for go-live approval',
        actionItems: [
          'Schedule UAT sessions with key user groups',
          'Prepare test scenarios and scripts',
          'Train UAT participants',
          'Execute and document UAT results',
        ],
        responsibleTeam: 'QA Team',
        timeline: 'Complete by March 18, 2024',
      },
      {
        priority: 'high',
        category: 'data',
        recommendation: 'Complete data validation and integrity checks',
        impact: 'Ensures data accuracy in production',
        actionItems: [
          'Run comprehensive data validation scripts',
          'Review and resolve data integrity issues',
          'Document validation results',
          'Obtain data team sign-off',
        ],
        responsibleTeam: 'Data Team',
        timeline: 'Complete by March 17, 2024',
      },
      {
        priority: 'medium',
        category: 'deployment',
        recommendation: 'Finalize deployment and rollback procedures',
        impact: 'Ensures smooth deployment and recovery capability',
        actionItems: [
          'Complete deployment plan documentation',
          'Test rollback procedures',
          'Prepare deployment runbook',
          'Conduct deployment dry-run',
        ],
        responsibleTeam: 'DevOps Team',
        timeline: 'Complete by March 19, 2024',
      },
    ],
    riskAssessment: {
      overallRisk: 'medium',
      riskFactors: [
        {
          risk: 'UAT not completed',
          impact: 'high',
          probability: 'high',
          mitigation: 'Accelerate UAT schedule and reduce scope if necessary',
        },
        {
          risk: 'Data validation issues',
          impact: 'high',
          probability: 'medium',
          mitigation: 'Additional data validation resources assigned',
        },
        {
          risk: 'Deployment complexity',
          impact: 'medium',
          probability: 'low',
          mitigation: 'Deployment plan finalized and tested',
        },
      ],
    },
    compliance: {
      hipaa: 'compliant',
      gdpr: 'compliant',
      soc2: 'compliant',
      accessibility: 'wcag_aa_compliant',
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    CoreLibrary.golive = {
      getGoLiveChecklists: jest.fn().mockResolvedValue(mockGoLiveChecklists),
      createGoLiveChecklist: jest.fn().mockResolvedValue(mockGoLiveChecklists[0]),
      getChecklistTemplate: jest.fn().mockResolvedValue(mockChecklistTemplate),
      updateChecklistItem: jest.fn(),
      getGoLiveReport: jest.fn().mockResolvedValue(mockGoLiveReport),
      generateGoLiveReport: jest.fn().mockResolvedValue(mockGoLiveReport),
      exportGoLiveReport: jest.fn(),
      createChecklistFromTemplate: jest.fn(),
      updateChecklist: jest.fn(),
      deleteChecklist: jest.fn(),
      scheduleGoLiveReview: jest.fn(),
    };
  });

  describe('Initial Render and Checklist Overview', () => {
    it('renders go-live checklist interface', () => {
      render(<GoLiveChecklist />);

      expect(screen.getByText('Go-Live Checklist')).toBeTruthy();
      expect(screen.getByText('Checklists')).toBeTruthy();
      expect(screen.getByText('Templates')).toBeTruthy();
      expect(screen.getByText('Reports')).toBeTruthy();
      expect(screen.getByText('Risk Assessment')).toBeTruthy();
    });

    it('displays go-live checklists with status and progress', () => {
      render(<GoLiveChecklist />);

      expect(screen.getByText('Healthcare App Go-Live Checklist')).toBeTruthy();
      expect(screen.getByText('In Progress')).toBeTruthy();
      expect(screen.getByText('78% complete')).toBeTruthy();
      expect(screen.getByText('Go-live: March 20, 2024')).toBeTruthy();
      expect(screen.getByText('Mobile App Go-Live Checklist')).toBeTruthy();
      expect(screen.getByText('Completed')).toBeTruthy();
      expect(screen.getByText('100% complete')).toBeTruthy();
    });

    it('shows checklist summary metrics', () => {
      render(<GoLiveChecklist />);

      expect(screen.getByText('Active checklists: 1')).toBeTruthy();
      expect(screen.getByText('Completed checklists: 1')).toBeTruthy();
      expect(screen.getByText('Average completion: 89%')).toBeTruthy();
      expect(screen.getByText('Critical items remaining: 2')).toBeTruthy();
    });
  });

  describe('Checklist Creation and Management', () => {
    it('creates new go-live checklist from template', async () => {
      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Checklists'));
        fireEvent.press(screen.getByText('New Checklist'));
      });

      const checklistNameInput = screen.getByPlaceholderText('Checklist name');
      fireEvent.changeText(checklistNameInput, 'Emergency Department Go-Live');

      fireEvent.press(screen.getByText('Template'));
      fireEvent.press(screen.getByText('Healthcare Application Go-Live Template'));

      const goLiveDateInput = screen.getByPlaceholderText('Go-live date');
      fireEvent.changeText(goLiveDateInput, '2024-04-01');

      fireEvent.press(screen.getByText('Responsible Teams'));
      fireEvent.press(screen.getByText('DevOps Team'));
      fireEvent.press(screen.getByText('Security Team'));
      fireEvent.press(screen.getByText('QA Team'));
      fireEvent.press(screen.getByText('Data Team'));

      fireEvent.press(screen.getByText('Create Checklist'));

      await waitFor(() => {
        expect(CoreLibrary.golive.createChecklistFromTemplate).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Emergency Department Go-Live',
            templateId: 'template-1',
            goLiveDate: '2024-04-01T00:00:00Z',
            responsibleTeams: ['devops', 'security', 'qa', 'data'],
          })
        );
        expect(screen.getByText('Go-live checklist created')).toBeTruthy();
      });
    });

    it('displays detailed checklist with categories and items', async () => {
      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Checklists'));
        fireEvent.press(screen.getByText('View Details'));
        fireEvent.press(screen.getByText('Healthcare App Go-Live Checklist'));
      });

      expect(screen.getByText('Checklist Details')).toBeTruthy();
      expect(screen.getByText('Infrastructure Readiness')).toBeTruthy();
      expect(screen.getByText('Completed')).toBeTruthy();
      expect(screen.getByText('Security & Compliance')).toBeTruthy();
      expect(screen.getByText('Completed')).toBeTruthy();
      expect(screen.getByText('Data Readiness')).toBeTruthy();
      expect(screen.getByText('Warning')).toBeTruthy();
    });

    it('allows updating checklist item status', async () => {
      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Checklists'));
        fireEvent.press(screen.getByText('View Details'));
        fireEvent.press(screen.getByText('Healthcare App Go-Live Checklist'));
        fireEvent.press(screen.getByText('Infrastructure Readiness'));
        fireEvent.press(screen.getByText('Monitoring and alerting configured'));
      });

      fireEvent.press(screen.getByText('Mark as Completed'));

      const notesInput = screen.getByPlaceholderText('Completion notes');
      fireEvent.changeText(notesInput, 'All monitoring dashboards configured and alerts tested');

      const evidenceInput = screen.getByPlaceholderText('Evidence');
      fireEvent.changeText(evidenceInput, 'Monitoring configuration screenshots and alert test logs');

      fireEvent.press(screen.getByText('Save'));

      await waitFor(() => {
        expect(CoreLibrary.golive.updateChecklistItem).toHaveBeenCalledWith(
          'checklist-1',
          'monitoring-setup',
          expect.objectContaining({
            status: 'completed',
            notes: 'All monitoring dashboards configured and alerts tested',
            evidence: 'Monitoring configuration screenshots and alert test logs',
          })
        );
        expect(screen.getByText('Checklist item updated')).toBeTruthy();
      });
    });
  });

  describe('Checklist Templates', () => {
    it('displays available checklist templates', async () => {
      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Templates'));
        fireEvent.press(screen.getByText('Browse Templates'));
      });

      expect(screen.getByText('Go-Live Checklist Templates')).toBeTruthy();
      expect(screen.getByText('Healthcare Application Go-Live Template')).toBeTruthy();
      expect(screen.getByText('Version 2.0')).toBeTruthy();
      expect(screen.getByText('7 categories')).toBeTruthy();
      expect(screen.getByText('22 checklist items')).toBeTruthy();
    });

    it('shows template details and categories', async () => {
      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Templates'));
        fireEvent.press(screen.getByText('Browse Templates'));
        fireEvent.press(screen.getByText('Healthcare Application Go-Live Template'));
      });

      expect(screen.getByText('Template Details')).toBeTruthy();
      expect(screen.getByText('Infrastructure Readiness')).toBeTruthy();
      expect(screen.getByText('4 items')).toBeTruthy();
      expect(screen.getByText('Security & Compliance')).toBeTruthy();
      expect(screen.getByText('4 items')).toBeTruthy();
      expect(screen.getByText('Data Readiness')).toBeTruthy();
      expect(screen.getByText('3 items')).toBeTruthy();
    });

    it('customizes checklist template', async () => {
      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Templates'));
        fireEvent.press(screen.getByText('Customize Template'));
        fireEvent.press(screen.getByText('Healthcare Application Go-Live Template'));
      });

      fireEvent.press(screen.getByText('Categories'));
      fireEvent.press(screen.getByText('Training & Documentation'));

      fireEvent.press(screen.getByText('Add Custom Item'));

      const customItemInput = screen.getByPlaceholderText('Custom item name');
      fireEvent.changeText(customItemInput, 'Emergency Department Workflow Testing');

      fireEvent.press(screen.getByText('Category'));
      fireEvent.press(screen.getByText('Testing & Quality Assurance'));

      const descriptionInput = screen.getByPlaceholderText('Description');
      fireEvent.changeText(descriptionInput, 'Test emergency department specific workflows');

      fireEvent.press(screen.getByText('Required'));
      fireEvent.press(screen.getByText('Responsible Team'));
      fireEvent.press(screen.getByText('Clinical Team'));

      fireEvent.press(screen.getByText('Save Customizations'));

      await waitFor(() => {
        expect(screen.getByText('Template customized')).toBeTruthy();
      });
    });
  });

  describe('Go-Live Reports and Analytics', () => {
    it('generates comprehensive go-live readiness report', async () => {
      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Reports'));
        fireEvent.press(screen.getByText('Generate Report'));
      });

      fireEvent.press(screen.getByText('Checklist'));
      fireEvent.press(screen.getByText('Healthcare App Go-Live Checklist'));

      fireEvent.press(screen.getByText('Report Type'));
      fireEvent.press(screen.getByText('Comprehensive'));

      fireEvent.press(screen.getByText('Include Details'));
      fireEvent.press(screen.getByText('Category Status'));
      fireEvent.press(screen.getByText('Critical Items'));
      fireEvent.press(screen.getByText('Risk Assessment'));
      fireEvent.press(screen.getByText('Recommendations'));

      fireEvent.press(screen.getByText('Format'));
      fireEvent.press(screen.getByText('PDF'));

      fireEvent.press(screen.getByText('Generate'));

      await waitFor(() => {
        expect(CoreLibrary.golive.generateGoLiveReport).toHaveBeenCalledWith(
          expect.objectContaining({
            checklistId: 'checklist-1',
            reportType: 'comprehensive',
            includeDetails: ['category_status', 'critical_items', 'risk_assessment', 'recommendations'],
            format: 'pdf',
          })
        );
        expect(screen.getByText('Go-live report generated')).toBeTruthy();
        expect(screen.getByText('File saved to downloads')).toBeTruthy();
      });
    });

    it('displays go-live readiness dashboard', async () => {
      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Reports'));
        fireEvent.press(screen.getByText('Readiness Dashboard'));
      });

      expect(screen.getByText('Go-Live Readiness Dashboard')).toBeTruthy();
      expect(screen.getByText('Overall Progress: 78%')).toBeTruthy();
      expect(screen.getByText('Go-Live Readiness: Conditional')).toBeTruthy();
      expect(screen.getByText('Estimated Completion: 24 hours')).toBeTruthy();
      expect(screen.getByText('Critical Items: 2 remaining')).toBeTruthy();
    });

    it('shows category-wise progress and status', async () => {
      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Reports'));
        fireEvent.press(screen.getByText('Readiness Dashboard'));
        fireEvent.press(screen.getByText('Category Details'));
      });

      expect(screen.getByText('Infrastructure Readiness')).toBeTruthy();
      expect(screen.getByText('100%')).toBeTruthy();
      expect(screen.getByText('Completed')).toBeTruthy();
      expect(screen.getByText('Security & Compliance')).toBeTruthy();
      expect(screen.getByText('100%')).toBeTruthy();
      expect(screen.getByText('Data Readiness')).toBeTruthy();
      expect(screen.getByText('50%')).toBeTruthy();
      expect(screen.getByText('Warning')).toBeTruthy();
    });
  });

  describe('Risk Assessment and Critical Items', () => {
    it('displays risk assessment and mitigation plans', async () => {
      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Risk Assessment'));
        fireEvent.press(screen.getByText('View Assessment'));
      });

      expect(screen.getByText('Risk Assessment')).toBeTruthy();
      expect(screen.getByText('Overall Risk: Medium')).toBeTruthy();
      expect(screen.getByText('UAT not completed')).toBeTruthy();
      expect(screen.getByText('High impact')).toBeTruthy();
      expect(screen.getByText('High probability')).toBeTruthy();
    });

    it('shows critical items requiring immediate attention', async () => {
      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Risk Assessment'));
        fireEvent.press(screen.getByText('Critical Items'));
      });

      expect(screen.getByText('Critical Items')).toBeTruthy();
      expect(screen.getByText('Data integrity validation completed')).toBeTruthy();
      expect(screen.getByText('High priority')).toBeTruthy();
      expect(screen.getByText('Warning')).toBeTruthy();
      expect(screen.getByText('User acceptance testing completed')).toBeTruthy();
      expect(screen.getByText('Critical priority')).toBeTruthy();
      expect(screen.getByText('Not Started')).toBeTruthy();
    });

    it('provides recommendations for go-live readiness', async () => {
      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Risk Assessment'));
        fireEvent.press(screen.getByText('Recommendations'));
      });

      expect(screen.getByText('Go-Live Recommendations')).toBeTruthy();
      expect(screen.getByText('Complete user acceptance testing immediately')).toBeTruthy();
      expect(screen.getByText('Critical priority')).toBeTruthy();
      expect(screen.getByText('Required for go-live approval')).toBeTruthy();
      expect(screen.getByText('Complete by March 18, 2024')).toBeTruthy();
    });
  });

  describe('Checklist Scheduling and Automation', () => {
    it('schedules automated checklist reviews', async () => {
      CoreLibrary.golive.scheduleGoLiveReview.mockResolvedValue({
        scheduleId: 'schedule-1',
        frequency: 'daily',
        nextReview: '2024-03-16T09:00:00Z',
        checklists: ['checklist-1'],
        notificationTeams: ['project_managers', 'executives'],
      });

      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Schedule'));
        fireEvent.press(screen.getByText('New Review Schedule'));
      });

      const scheduleNameInput = screen.getByPlaceholderText('Schedule name');
      fireEvent.changeText(scheduleNameInput, 'Daily Go-Live Readiness Review');

      fireEvent.press(screen.getByText('Frequency'));
      fireEvent.press(screen.getByText('Daily'));

      fireEvent.press(screen.getByText('Checklists'));
      fireEvent.press(screen.getByText('Healthcare App Go-Live Checklist'));

      fireEvent.press(screen.getByText('Notification Teams'));
      fireEvent.press(screen.getByText('Project Managers'));
      fireEvent.press(screen.getByText('Executives'));

      fireEvent.press(screen.getByText('Include Reports'));
      fireEvent.press(screen.getByText('Progress Reports'));
      fireEvent.press(screen.getByText('Risk Assessments'));

      fireEvent.press(screen.getByText('Create Schedule'));

      await waitFor(() => {
        expect(CoreLibrary.golive.scheduleGoLiveReview).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Daily Go-Live Readiness Review',
            frequency: 'daily',
            checklists: ['checklist-1'],
            notificationTeams: ['project_managers', 'executives'],
            includeReports: ['progress_reports', 'risk_assessments'],
          })
        );
        expect(screen.getByText('Review schedule created')).toBeTruthy();
        expect(screen.getByText('Next review: March 16, 2024')).toBeTruthy();
      });
    });

    it('monitors scheduled review execution', async () => {
      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Schedule'));
        fireEvent.press(screen.getByText('Monitor Reviews'));
      });

      expect(screen.getByText('Scheduled Reviews')).toBeTruthy();
      expect(screen.getByText('Daily Go-Live Readiness Review')).toBeTruthy();
      expect(screen.getByText('Next: March 16, 2024')).toBeTruthy();
      expect(screen.getByText('Last: March 15, 2024')).toBeTruthy();
      expect(screen.getByText('Status: Completed')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('handles checklist creation failures', async () => {
      CoreLibrary.golive.createChecklistFromTemplate.mockRejectedValue(
        new Error('Template not found')
      );

      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Checklists'));
        fireEvent.press(screen.getByText('New Checklist'));
        fireEvent.press(screen.getByText('Create Checklist'));
      });

      await waitFor(() => {
        expect(screen.getByText('Template not found')).toBeTruthy();
      });
    });

    it('handles checklist item update failures', async () => {
      CoreLibrary.golive.updateChecklistItem.mockRejectedValue(
        new Error('Checklist item not found')
      );

      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Checklists'));
        fireEvent.press(screen.getByText('View Details'));
        fireEvent.press(screen.getByText('Healthcare App Go-Live Checklist'));
        fireEvent.press(screen.getByText('Infrastructure Readiness'));
        fireEvent.press(screen.getByText('Monitoring and alerting configured'));
        fireEvent.press(screen.getByText('Mark as Completed'));
        fireEvent.press(screen.getByText('Save'));
      });

      await waitFor(() => {
        expect(screen.getByText('Checklist item not found')).toBeTruthy();
      });
    });

    it('handles report generation failures', async () => {
      CoreLibrary.golive.generateGoLiveReport.mockRejectedValue(
        new Error('Report generation failed')
      );

      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Reports'));
        fireEvent.press(screen.getByText('Generate Report'));
        fireEvent.press(screen.getByText('Generate'));
      });

      await waitFor(() => {
        expect(screen.getByText('Report generation failed')).toBeTruthy();
      });
    });
  });

  describe('HIPAA Compliance', () => {
    it('logs go-live checklist activities', async () => {
      CoreLibrary.audit = jest.fn();

      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Checklists'));
        fireEvent.press(screen.getByText('New Checklist'));
        fireEvent.press(screen.getByText('Create Checklist'));
      });

      expect(CoreLibrary.audit).toHaveBeenCalledWith({
        action: 'golive_checklist_create',
        userId: expect.any(String),
        timestamp: expect.any(Date),
        details: expect.objectContaining({
          checklistType: 'golive_checklist',
          goLiveDate: expect.any(String),
        }),
      });
    });

    it('ensures checklist data privacy and compliance', async () => {
      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Compliance Settings'));
      });

      expect(screen.getByText('Checklist Compliance')).toBeTruthy();
      expect(screen.getByText('Checklist data encrypted')).toBeTruthy();
      expect(screen.getByText('Access controls enforced')).toBeTruthy();
      expect(screen.getByText('Audit trail maintained')).toBeTruthy();
      expect(screen.getByText('HIPAA compliance verified')).toBeTruthy();
    });

    it('validates go-live compliance requirements', async () => {
      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Compliance'));
        fireEvent.press(screen.getByText('Go-Live Compliance'));
      });

      expect(screen.getByText('Go-Live Compliance Validation')).toBeTruthy();
      expect(screen.getByText('HIPAA Compliance: Compliant')).toBeTruthy();
      expect(screen.getByText('GDPR Compliance: Compliant')).toBeTruthy();
      expect(screen.getByText('SOC 2 Compliance: Compliant')).toBeTruthy();
      expect(screen.getByText('Accessibility: WCAG AA Compliant')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('provides accessible checklist controls', async () => {
      render(<GoLiveChecklist />);

      const checklistButton = screen.getByText('Create Go-Live Checklist');
      expect(checklistButton.props.accessible).toBe(true);
      expect(checklistButton.props.accessibilityLabel).toBe(
        'Create new go-live readiness checklist and configure categories'
      );
    });

    it('announces checklist status changes', async () => {
      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Checklists'));
        fireEvent.press(screen.getByText('View Details'));
        fireEvent.press(screen.getByText('Healthcare App Go-Live Checklist'));
        fireEvent.press(screen.getByText('Infrastructure Readiness'));
        fireEvent.press(screen.getByText('Monitoring and alerting configured'));
        fireEvent.press(screen.getByText('Mark as Completed'));
        fireEvent.press(screen.getByText('Save'));
      });

      expect(screen.getByText('Checklist item completed')).toBeTruthy();
      expect(screen.getByText('Progress updated to 80%')).toBeTruthy();
      expect(screen.getByText('Critical items remaining: 1')).toBeTruthy();
    });

    it('supports keyboard navigation for checklist items', async () => {
      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Settings'));
      });

      const templateButton = screen.getByText('Templates');
      templateButton.focus();

      expect(templateButton).toHaveFocus();
    });
  });

  describe('Performance', () => {
    it('optimizes checklist performance for large deployments', async () => {
      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Performance Settings'));
      });

      expect(screen.getByText('Checklist Performance Optimization')).toBeTruthy();
      expect(screen.getByText('Lazy loading enabled')).toBeTruthy();
      expect(screen.getByText('Progress calculation optimized')).toBeTruthy();
      expect(screen.getByText('Report generation time reduced by 50%')).toBeTruthy();
    });

    it('handles large-scale go-live checklists', async () => {
      const largeScaleChecklist = {
        id: 'large-checklist-1',
        name: 'Enterprise Healthcare Go-Live Checklist',
        categories: 15,
        items: 150,
        teams: 25,
        progress: 65,
        performance: {
          loadTime: 1200, // 1.2 seconds
          memoryUsage: '45MB',
          renderTime: 800,
          updateTime: 200,
        },
        optimization: {
          lazyLoading: true,
          virtualization: true,
          caching: true,
          batchUpdates: true,
        },
      };

      CoreLibrary.golive.createGoLiveChecklist.mockResolvedValue(largeScaleChecklist);

      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Checklists'));
        fireEvent.press(screen.getByText('Large Scale Checklist'));
      });

      expect(screen.getByText('Large Scale Checklist')).toBeTruthy();
      expect(screen.getByText('15 categories')).toBeTruthy();
      expect(screen.getByText('150 checklist items')).toBeTruthy();
      expect(screen.getByText('25 teams involved')).toBeTruthy();
      expect(screen.getByText('Load time: 1.2 seconds')).toBeTruthy();
      expect(screen.getByText('Memory usage: 45 MB')).toBeTruthy();
    });

    it('manages checklist resource usage', async () => {
      render(<GoLiveChecklist />);

      await waitFor(() => {
        fireEvent.press(screen.getByText('Resource Management'));
      });

      expect(screen.getByText('Checklist Resources')).toBeTruthy();
      expect(screen.getByText('Concurrent Checklists: 10 max')).toBeTruthy();
      expect(screen.getByText('Report Generation Queue: 5 max')).toBeTruthy();
      expect(screen.getByText('Storage Limit: 1 GB')).toBeTruthy();
      expect(screen.getByText('API Rate Limit: 100 requests/minute')).toBeTruthy();
    });
  });
});