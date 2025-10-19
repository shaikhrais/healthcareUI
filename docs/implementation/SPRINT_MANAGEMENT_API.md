# 📋 Sprint Management API Documentation

## Overview

The Sprint Management System provides comprehensive tools for managing agile development sprints, tracking development tasks, monitoring team velocity, and generating sprint metrics. This system integrates with the complete CloneJane development plan containing 387 tasks across 18 sprints.

## Table of Contents

1. [Architecture](#architecture)
2. [Models](#models)
3. [API Endpoints](#api-endpoints)
4. [Sprint Workflow](#sprint-workflow)
5. [Task Management](#task-management)
6. [Metrics & Analytics](#metrics--analytics)
7. [Usage Examples](#usage-examples)

---

## Architecture

### Core Components

```
Sprint Management System
├── Models
│   ├── Sprint.js           - Sprint planning and tracking
│   ├── DevelopmentTask.js  - Individual task management
│   └── Task.js             - General task model (updated)
├── Routes
│   └── sprint-management.js - 40+ API endpoints
└── Seeds
    └── seedSprints.js      - 18 sprints + 387 tasks
```

### Key Features

- ✅ **18 Sprints** - 2-week sprints spanning 36 weeks (9 months)
- ✅ **387 Development Tasks** - Complete task breakdown with IDs
- ✅ **Velocity Tracking** - Story points and team velocity metrics
- ✅ **Burndown Charts** - Daily burndown data capture
- ✅ **Task Dependencies** - Block/depends-on relationships
- ✅ **Code Review Integration** - PR status and review tracking
- ✅ **QA Integration** - Test case execution and results
- ✅ **Time Tracking** - Estimated vs actual hours
- ✅ **Sprint Retrospectives** - What went well, improvements, action items

---

## Models

### 1. Sprint Model

```javascript
{
  sprintId: "SPRINT-001",           // Auto-generated
  sprintNumber: 1,
  name: "Sprint 1: Foundation & Authentication",
  status: "planning|active|completed|cancelled",
  startDate: Date,
  endDate: Date,
  duration: 14,                      // days

  // Goals
  goals: [{
    description: String,
    completed: Boolean,
    priority: "critical|high|medium|low"
  }],

  // Focus & Modules
  focus: "Authentication & Infrastructure",
  modules: ["Authentication", "Infrastructure"],

  // Capacity Planning
  capacity: {
    totalStoryPoints: 89,
    plannedVelocity: 89,
    actualVelocity: 0,
    teamCapacity: Number
  },

  // Task References
  tasks: [ObjectId],                 // DevelopmentTask references
  taskSummary: {
    total: 0,
    completed: 0,
    inProgress: 0,
    todo: 0,
    blocked: 0
  },

  // Team
  team: [{
    member: ObjectId,
    role: String,
    allocation: Number,              // percentage
    tasksAssigned: Number
  }],

  // Metrics
  metrics: {
    burndownData: [{
      date: Date,
      remainingPoints: Number,
      completedPoints: Number,
      idealRemaining: Number
    }],
    velocityTrend: Number,
    completionRate: Number
  },

  // Review & Retrospective
  review: {
    conducted: Boolean,
    accomplishments: [String],
    challenges: [String],
    stakeholderFeedback: [{
      stakeholder: String,
      feedback: String
    }]
  },

  retrospective: {
    conducted: Boolean,
    whatWentWell: [String],
    whatNeedsImprovement: [String],
    actionItems: [{
      item: String,
      assignedTo: ObjectId,
      status: "pending|in_progress|completed"
    }]
  },

  // Risk Management
  risks: [{
    description: String,
    probability: "low|medium|high",
    impact: "low|medium|high",
    mitigation: String,
    status: "identified|monitoring|mitigated|occurred"
  }],

  dependencies: {
    blockingIssues: [{
      description: String,
      severity: String,
      status: "open|in_progress|resolved"
    }],
    externalDependencies: [{
      dependency: String,
      expectedDate: Date,
      status: "pending|received|delayed"
    }]
  }
}
```

### 2. DevelopmentTask Model

```javascript
{
  taskId: "TASK-1.1",                // Format: TASK-{moduleId}.{taskNumber}
  moduleId: "1",
  moduleName: "Authentication & Authorization",
  taskNumber: "1.1",
  title: "User Registration System",
  description: String,

  // Sprint Assignment
  sprint: ObjectId,
  sprintNumber: 1,

  // Task Details
  priority: "critical|high|medium|low",
  status: "todo|in_progress|in_review|testing|completed|blocked|cancelled",
  storyPoints: 5,                    // Fibonacci: 1,2,3,5,8,13,21
  estimatedDuration: {
    days: 3,
    hours: 24
  },
  actualDuration: {
    days: Number,
    hours: Number
  },

  // Assignment
  assignedTo: ObjectId,
  assignedRole: "Senior Backend Engineer",

  // Technical Requirements
  technicalRequirements: [{
    requirement: String,
    completed: Boolean
  }],

  // Subtasks
  subtasks: [{
    title: String,
    description: String,
    estimatedHours: Number,
    actualHours: Number,
    completed: Boolean,
    completedAt: Date,
    assignedTo: ObjectId,
    order: Number
  }],

  // Test Cases
  testCases: [{
    testId: "TEST-1.1.1",
    testName: String,
    input: String,
    expectedOutput: String,
    acceptanceCriteria: [String],
    status: "pending|passed|failed|skipped",
    executedBy: ObjectId,
    executedAt: Date,
    notes: String
  }],

  // Dependencies
  dependencies: [{
    taskId: String,                  // Reference to another task
    type: "blocks|blocked_by|related_to",
    description: String
  }],
  isBlocked: Boolean,
  blockedReason: String,

  // Files
  filesToCreate: [{
    path: "models/User.js",
    type: "model|route|controller|service|middleware|component|test|config",
    status: "pending|created|reviewed|merged",
    createdAt: Date
  }],

  filesToModify: [{
    path: String,
    changes: String,
    status: "pending|modified|reviewed|merged"
  }],

  // Code Review
  codeReview: {
    required: Boolean,
    reviewer: ObjectId,
    status: "pending|in_review|changes_requested|approved|not_required",
    comments: [{
      author: ObjectId,
      comment: String,
      severity: "blocker|major|minor|suggestion",
      resolved: Boolean,
      createdAt: Date
    }],
    approvedAt: Date
  },

  // QA Testing
  qa: {
    required: Boolean,
    tester: ObjectId,
    status: "pending|in_testing|failed|passed|not_required",
    testResults: [{
      testCase: String,
      result: "passed|failed|skipped",
      notes: String,
      testedAt: Date
    }],
    passedAt: Date
  },

  // Git Integration
  gitBranch: String,
  pullRequest: {
    url: String,
    number: Number,
    status: "open|merged|closed|draft",
    createdAt: Date,
    mergedAt: Date
  },
  commits: [{
    hash: String,
    message: String,
    author: String,
    date: Date
  }],

  // Progress Tracking
  progress: {
    percentage: 0,                   // Auto-calculated from subtasks
    lastUpdated: Date
  },

  // Time Tracking
  timeTracking: {
    startedAt: Date,
    completedAt: Date,
    totalHoursSpent: 0,
    timeEntries: [{
      user: ObjectId,
      hours: Number,
      description: String,
      date: Date
    }]
  },

  // Documentation
  documentation: {
    required: Boolean,
    status: "pending|in_progress|completed|not_required",
    links: [{
      title: String,
      url: String,
      type: "api_docs|technical_spec|user_guide|readme|other"
    }]
  },

  // Comments & Notes
  comments: [{
    user: ObjectId,
    comment: String,
    createdAt: Date
  }],
  notes: String,

  // Metadata
  tags: [String],
  labels: [{
    name: String,
    color: String
  }]
}
```

---

## API Endpoints

### Sprint CRUD Operations

#### 1. Get All Sprints
```http
GET /api/sprint-management/sprints
Query Parameters:
  - status: planning|active|completed|cancelled
  - sprintNumber: number
  - fromDate: ISO date
  - toDate: ISO date

Response: {
  success: true,
  count: number,
  sprints: [Sprint]
}
```

#### 2. Get Single Sprint
```http
GET /api/sprint-management/sprints/:id

Response: {
  success: true,
  sprint: Sprint,
  tasks: [DevelopmentTask],
  healthStatus: "green|yellow|red"
}
```

#### 3. Get Sprint by Number
```http
GET /api/sprint-management/sprints/number/:number

Response: {
  success: true,
  sprint: Sprint
}
```

#### 4. Create Sprint
```http
POST /api/sprint-management/sprints
Body: {
  sprintNumber: 1,
  name: "Sprint 1: Foundation",
  startDate: "2025-01-06",
  endDate: "2025-01-19",
  duration: 14,
  goals: [{
    description: "Complete authentication",
    priority: "critical"
  }],
  capacity: {
    plannedVelocity: 89,
    totalStoryPoints: 89
  }
}

Response: {
  success: true,
  message: "Sprint created successfully",
  sprint: Sprint
}
```

#### 5. Update Sprint
```http
PUT /api/sprint-management/sprints/:id
Body: { /* Sprint fields to update */ }

Response: {
  success: true,
  message: "Sprint updated successfully",
  sprint: Sprint
}
```

#### 6. Delete Sprint
```http
DELETE /api/sprint-management/sprints/:id
Note: Cannot delete sprint with assigned tasks

Response: {
  success: true,
  message: "Sprint deleted successfully"
}
```

### Sprint Status Management

#### 7. Get Active Sprint
```http
GET /api/sprint-management/active

Response: {
  success: true,
  sprint: Sprint,
  healthStatus: "green|yellow|red",
  daysRemaining: number
}
```

#### 8. Get Upcoming Sprints
```http
GET /api/sprint-management/upcoming
Query: ?limit=5

Response: {
  success: true,
  count: number,
  sprints: [Sprint]
}
```

#### 9. Start Sprint
```http
POST /api/sprint-management/sprints/:id/start

Response: {
  success: true,
  message: "Sprint started successfully",
  sprint: Sprint
}
```

#### 10. Complete Sprint
```http
POST /api/sprint-management/sprints/:id/complete

Response: {
  success: true,
  message: "Sprint completed successfully",
  sprint: Sprint,
  summary: {
    totalTasks: number,
    completed: number,
    velocity: number,
    completionRate: number
  }
}
```

### Task Management

#### 11. Get All Tasks
```http
GET /api/sprint-management/tasks
Query Parameters:
  - status: todo|in_progress|in_review|testing|completed|blocked
  - priority: critical|high|medium|low
  - moduleId: string
  - sprintId: ObjectId
  - assignedTo: ObjectId

Response: {
  success: true,
  count: number,
  tasks: [DevelopmentTask]
}
```

#### 12. Get Single Task
```http
GET /api/sprint-management/tasks/:id

Response: {
  success: true,
  task: DevelopmentTask,
  canStart: boolean
}
```

#### 13. Get Task by TaskId
```http
GET /api/sprint-management/tasks/taskId/:taskId
Example: /api/sprint-management/tasks/taskId/TASK-1.1

Response: {
  success: true,
  task: DevelopmentTask
}
```

#### 14. Create Task
```http
POST /api/sprint-management/tasks
Body: {
  taskId: "TASK-1.1",
  moduleId: "1",
  moduleName: "Authentication & Authorization",
  taskNumber: "1.1",
  title: "User Registration System",
  description: "...",
  priority: "critical",
  storyPoints: 5,
  estimatedDuration: { days: 3, hours: 24 },
  assignedRole: "Senior Backend Engineer",
  sprint: ObjectId,
  subtasks: [...],
  testCases: [...]
}

Response: {
  success: true,
  message: "Task created successfully",
  task: DevelopmentTask
}
```

#### 15. Update Task
```http
PUT /api/sprint-management/tasks/:id
Body: { /* fields to update */ }

Response: {
  success: true,
  message: "Task updated successfully",
  task: DevelopmentTask
}
```

#### 16. Start Task
```http
POST /api/sprint-management/tasks/:id/start

Response: {
  success: true,
  message: "Task started successfully",
  task: DevelopmentTask
}
```

#### 17. Complete Task
```http
POST /api/sprint-management/tasks/:id/complete
Note: Validates all subtasks, code review, and QA are complete

Response: {
  success: true,
  message: "Task completed successfully",
  task: DevelopmentTask
}
```

#### 18. Block Task
```http
POST /api/sprint-management/tasks/:id/block
Body: {
  reason: "Waiting for API specification"
}

Response: {
  success: true,
  message: "Task blocked successfully",
  task: DevelopmentTask
}
```

#### 19. Unblock Task
```http
POST /api/sprint-management/tasks/:id/unblock

Response: {
  success: true,
  message: "Task unblocked successfully",
  task: DevelopmentTask
}
```

#### 20. Assign Task
```http
POST /api/sprint-management/tasks/:id/assign
Body: {
  userId: ObjectId,
  role: "Senior Backend Engineer"
}

Response: {
  success: true,
  message: "Task assigned successfully",
  task: DevelopmentTask
}
```

#### 21. Log Time
```http
POST /api/sprint-management/tasks/:id/time
Body: {
  hours: 4,
  description: "Implemented user registration endpoint"
}

Response: {
  success: true,
  message: "Time logged successfully",
  totalHours: number
}
```

#### 22. Add Comment
```http
POST /api/sprint-management/tasks/:id/comments
Body: {
  comment: "Need to update validation logic"
}

Response: {
  success: true,
  message: "Comment added successfully",
  comments: [Comment]
}
```

### Task Queries

#### 23. Get My Tasks
```http
GET /api/sprint-management/my-tasks
Query: ?status=in_progress

Response: {
  success: true,
  count: number,
  tasks: [DevelopmentTask]
}
```

#### 24. Get Blocked Tasks
```http
GET /api/sprint-management/blocked-tasks
Query: ?sprintId=ObjectId

Response: {
  success: true,
  count: number,
  tasks: [DevelopmentTask]
}
```

#### 25. Get Tasks for Review
```http
GET /api/sprint-management/tasks-for-review

Response: {
  success: true,
  count: number,
  tasks: [DevelopmentTask]
}
```

#### 26. Get Tasks for QA
```http
GET /api/sprint-management/tasks-for-qa

Response: {
  success: true,
  count: number,
  tasks: [DevelopmentTask]
}
```

#### 27. Get Critical Tasks
```http
GET /api/sprint-management/critical-tasks
Query: ?sprintId=ObjectId

Response: {
  success: true,
  count: number,
  tasks: [DevelopmentTask]
}
```

#### 28. Get Tasks by Module
```http
GET /api/sprint-management/tasks/module/:moduleId
Query: ?status=completed

Response: {
  success: true,
  count: number,
  tasks: [DevelopmentTask]
}
```

#### 29. Get Tasks by Sprint
```http
GET /api/sprint-management/tasks/sprint/:sprintId
Query: ?status=todo

Response: {
  success: true,
  count: number,
  tasks: [DevelopmentTask]
}
```

### Metrics & Analytics

#### 30. Get Velocity Trend
```http
GET /api/sprint-management/metrics/velocity
Query: ?count=6

Response: {
  success: true,
  velocityData: {
    sprints: [{ sprintNumber, actualVelocity }],
    average: number,
    trend: "improving|declining|stable"
  }
}
```

#### 31. Get Burndown Chart
```http
GET /api/sprint-management/metrics/burndown/:sprintId

Response: {
  success: true,
  burndownData: [{
    date: Date,
    remainingPoints: number,
    completedPoints: number,
    idealRemaining: number
  }],
  totalPoints: number,
  completedPoints: number
}
```

#### 32. Update Burndown Data
```http
POST /api/sprint-management/metrics/burndown/:sprintId/update

Response: {
  success: true,
  message: "Burndown data updated",
  latestPoint: BurndownDataPoint
}
```

#### 33. Get Sprint Metrics Summary
```http
GET /api/sprint-management/metrics/summary/:sprintId

Response: {
  success: true,
  metrics: {
    sprintInfo: {
      sprintId, name, status, daysRemaining, healthStatus
    },
    capacity: {
      totalStoryPoints, plannedVelocity, actualVelocity
    },
    taskSummary: {
      total, completed, inProgress, todo, blocked
    },
    progress: {
      percentage, completionRate
    },
    tasksByPriority: {
      critical, high, medium, low
    },
    blockedTasks: number,
    teamUtilization: number
  }
}
```

#### 34. Get Sprint History
```http
GET /api/sprint-management/history
Query: ?limit=10

Response: {
  success: true,
  count: number,
  history: [Sprint]
}
```

---

## Sprint Workflow

### 1. Sprint Planning Phase

```javascript
// Step 1: Create sprint
POST /api/sprint-management/sprints
{
  sprintNumber: 1,
  name: "Sprint 1: Foundation & Authentication",
  startDate: "2025-01-06",
  endDate: "2025-01-19",
  capacity: { plannedVelocity: 89 }
}

// Step 2: Create/assign tasks
POST /api/sprint-management/tasks
{
  taskId: "TASK-1.1",
  title: "User Registration System",
  sprint: sprintId,
  storyPoints: 5,
  assignedRole: "Senior Backend Engineer"
}

// Step 3: Assign team members to sprint
PUT /api/sprint-management/sprints/:id
{
  team: [{
    member: userId,
    role: "Senior Backend Engineer",
    allocation: 100
  }]
}
```

### 2. Sprint Execution

```javascript
// Start sprint
POST /api/sprint-management/sprints/:id/start

// Developers start tasks
POST /api/sprint-management/tasks/:taskId/start

// Log time
POST /api/sprint-management/tasks/:taskId/time
{ hours: 4, description: "..." }

// Update progress
PUT /api/sprint-management/tasks/:taskId
{ status: "in_progress", progress: { percentage: 40 } }

// Daily burndown update
POST /api/sprint-management/metrics/burndown/:sprintId/update
```

### 3. Code Review & QA

```javascript
// Submit for review
PUT /api/sprint-management/tasks/:taskId
{
  status: "in_review",
  codeReview: {
    status: "pending",
    reviewer: reviewerId
  },
  pullRequest: {
    url: "https://github.com/...",
    status: "open"
  }
}

// Approve review
PUT /api/sprint-management/tasks/:taskId
{
  codeReview: {
    status: "approved",
    approvedAt: new Date()
  }
}

// QA testing
PUT /api/sprint-management/tasks/:taskId
{
  status: "testing",
  qa: {
    status: "in_testing",
    tester: testerId
  }
}

// Pass QA
PUT /api/sprint-management/tasks/:taskId
{
  qa: {
    status: "passed",
    passedAt: new Date()
  }
}
```

### 4. Task Completion

```javascript
// Complete task
POST /api/sprint-management/tasks/:taskId/complete
// Auto-validates: subtasks done, code review approved, QA passed
```

### 5. Sprint Completion

```javascript
// Complete sprint
POST /api/sprint-management/sprints/:id/complete

// Add retrospective
PUT /api/sprint-management/sprints/:id
{
  retrospective: {
    conducted: true,
    date: new Date(),
    whatWentWell: [
      "Authentication system completed ahead of schedule",
      "Great team collaboration"
    ],
    whatNeedsImprovement: [
      "Better estimation needed for API tasks",
      "More frequent code reviews"
    ],
    actionItems: [{
      item: "Create estimation guide for API endpoints",
      assignedTo: techLeadId,
      status: "pending"
    }]
  }
}
```

---

## Task Management

### Task Lifecycle

```
TODO → IN_PROGRESS → IN_REVIEW → TESTING → COMPLETED
  ↓
BLOCKED (if issues arise, can unblock back to IN_PROGRESS)
```

### Task Dependencies

```javascript
// Task with dependencies
{
  taskId: "TASK-2.3",
  dependencies: [
    {
      taskId: "TASK-1.1",
      type: "blocked_by",
      description: "Needs User model from TASK-1.1"
    },
    {
      taskId: "TASK-1.2",
      type: "related_to",
      description: "Uses same JWT service"
    }
  ]
}

// Check if task can start
GET /api/sprint-management/tasks/:id
// Returns: { canStart: true/false }
```

### Subtask Management

```javascript
// Subtasks automatically update parent task progress
{
  subtasks: [
    { title: "Create model", completed: true },    // ✓
    { title: "Create endpoint", completed: true }, // ✓
    { title: "Add tests", completed: false }       // ✗
  ]
}
// Progress: 66% (2/3 completed)
```

### Test Case Execution

```javascript
// Update test case results
PUT /api/sprint-management/tasks/:taskId
{
  testCases: [{
    testId: "TEST-1.1.1",
    status: "passed",
    executedBy: userId,
    executedAt: new Date(),
    notes: "All validations working correctly"
  }]
}

// Task shows: testPassRate: 100% (if all pass)
```

---

## Metrics & Analytics

### 1. Velocity Tracking

```javascript
// Get team velocity trend over last 6 sprints
GET /api/sprint-management/metrics/velocity?count=6

Response: {
  sprints: [
    { sprintNumber: 1, actualVelocity: 85 },
    { sprintNumber: 2, actualVelocity: 92 },
    { sprintNumber: 3, actualVelocity: 88 },
    // ...
  ],
  average: 88,
  trend: "stable"
}
```

### 2. Burndown Chart

```javascript
// Daily burndown tracking
GET /api/sprint-management/metrics/burndown/:sprintId

Response: {
  burndownData: [
    { date: "2025-01-06", remainingPoints: 89, idealRemaining: 89 },
    { date: "2025-01-07", remainingPoints: 82, idealRemaining: 82 },
    { date: "2025-01-08", remainingPoints: 75, idealRemaining: 76 },
    // Shows we're slightly ahead of ideal pace
  ]
}
```

### 3. Sprint Health

```javascript
// Health calculation based on progress vs expected
const daysRemaining = sprint.daysRemaining;
const progress = sprint.progressPercentage;
const expectedProgress = ((sprint.duration - daysRemaining) / sprint.duration) * 100;

if (progress >= expectedProgress - 10) return 'green';    // On track
if (progress >= expectedProgress - 25) return 'yellow';   // At risk
return 'red';                                              // Behind schedule
```

### 4. Task Metrics

```javascript
GET /api/sprint-management/metrics/summary/:sprintId

Response shows:
- Tasks by status (todo, in progress, testing, completed, blocked)
- Tasks by priority (critical, high, medium, low)
- Completion rate
- Blocked tasks count
- Team utilization
```

---

## Usage Examples

### Example 1: Start Sprint 1

```bash
# 1. Get Sprint 1
curl -X GET http://localhost:3001/api/sprint-management/sprints/number/1 \
  -H "Authorization: Bearer YOUR_TOKEN"

# 2. Review tasks
curl -X GET http://localhost:3001/api/sprint-management/tasks/sprint/:sprintId \
  -H "Authorization: Bearer YOUR_TOKEN"

# 3. Start sprint
curl -X POST http://localhost:3001/api/sprint-management/sprints/:id/start \
  -H "Authorization: Bearer YOUR_TOKEN"

# 4. Get active sprint dashboard
curl -X GET http://localhost:3001/api/sprint-management/active \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Example 2: Developer Working on Task

```bash
# 1. Get my tasks
curl -X GET http://localhost:3001/api/sprint-management/my-tasks \
  -H "Authorization: Bearer YOUR_TOKEN"

# 2. Start task
curl -X POST http://localhost:3001/api/sprint-management/tasks/:id/start \
  -H "Authorization: Bearer YOUR_TOKEN"

# 3. Log time (end of day)
curl -X POST http://localhost:3001/api/sprint-management/tasks/:id/time \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"hours": 6, "description": "Implemented authentication endpoints"}'

# 4. Mark subtask complete
curl -X PUT http://localhost:3001/api/sprint-management/tasks/:id \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"subtasks": [{"completed": true}]}'

# 5. Submit for review
curl -X PUT http://localhost:3001/api/sprint-management/tasks/:id \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "in_review",
    "codeReview": {
      "status": "pending",
      "reviewer": "REVIEWER_ID"
    },
    "pullRequest": {
      "url": "https://github.com/org/repo/pull/123",
      "number": 123,
      "status": "open"
    }
  }'
```

### Example 3: Scrum Master Daily Standup

```bash
# 1. Get active sprint health
curl -X GET http://localhost:3001/api/sprint-management/active \
  -H "Authorization: Bearer YOUR_TOKEN"

# 2. Check blocked tasks
curl -X GET http://localhost:3001/api/sprint-management/blocked-tasks \
  -H "Authorization: Bearer YOUR_TOKEN"

# 3. Get critical tasks
curl -X GET http://localhost:3001/api/sprint-management/critical-tasks \
  -H "Authorization: Bearer YOUR_TOKEN"

# 4. Update burndown
curl -X POST http://localhost:3001/api/sprint-management/metrics/burndown/:sprintId/update \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Example 4: Sprint Review

```bash
# 1. Get sprint metrics
curl -X GET http://localhost:3001/api/sprint-management/metrics/summary/:sprintId \
  -H "Authorization: Bearer YOUR_TOKEN"

# 2. Complete sprint
curl -X POST http://localhost:3001/api/sprint-management/sprints/:id/complete \
  -H "Authorization: Bearer YOUR_TOKEN"

# 3. Add retrospective
curl -X PUT http://localhost:3001/api/sprint-management/sprints/:id \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "retrospective": {
      "conducted": true,
      "date": "2025-01-19T16:00:00Z",
      "whatWentWell": [
        "All critical tasks completed",
        "Good velocity of 85 points"
      ],
      "whatNeedsImprovement": [
        "Better task estimation needed",
        "More pair programming"
      ],
      "actionItems": [{
        "item": "Create estimation guide",
        "assignedTo": "TECH_LEAD_ID",
        "status": "pending"
      }]
    }
  }'

# 4. Get velocity trend
curl -X GET http://localhost:3001/api/sprint-management/metrics/velocity \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Seeding Data

### Run Seed Script

```bash
# Seed all 18 sprints and sample tasks
cd expo-jane/backend
node seeds/seedSprints.js
```

### Expected Output

```
🌱 Starting sprint and task seeding...

✅ Connected to MongoDB

🗑️  Cleared existing sprints and tasks

📅 Creating sprints...

✅ Created SPRINT-001: Sprint 1: Foundation & Authentication
   📊 Story Points: 89
   📅 2025-01-06 to 2025-01-19

✅ Created SPRINT-002: Sprint 2: User Management & Authorization
   📊 Story Points: 65
   📅 2025-01-20 to 2025-02-02

[... continues for all 18 sprints ...]

📝 Creating development tasks for Sprint 1...

✅ Created TASK-1.1: User Registration System
   👤 Assigned to: Senior Backend Engineer
   ⭐ Story Points: 5
   📋 Subtasks: 6
   🧪 Test Cases: 2

[... continues for all Sprint 1 tasks ...]

======================================================================
🎉 SEEDING COMPLETE!

✅ Created 18 sprints
✅ Created 5 tasks for Sprint 1
📊 Total Story Points Across All Sprints: 1549
⏱️  Total Duration: 36 weeks (9 months)

📋 Sprint Summary:
   SPRINT-001: Sprint 1: Foundation & Authentication (89 points)
   SPRINT-002: Sprint 2: User Management & Authorization (65 points)
   [... all sprints listed ...]

💡 Next Steps:
   1. Review sprint 1 tasks at /api/sprint-management/sprints/1
   2. Assign team members to tasks
   3. Start Sprint 1: POST /api/sprint-management/sprints/:id/start
   4. Add remaining tasks to subsequent sprints as needed
======================================================================
```

---

## Integration with Existing Systems

### 1. Task Model Integration

The existing `Task.js` model has been updated with sprint references:

```javascript
// Task.js now includes:
{
  sprint: { type: ObjectId, ref: 'Sprint' },
  sprintNumber: Number
}

// This allows general tasks to be linked to sprints
```

### 2. Test Management Integration

Link test executions to development tasks:

```javascript
// When running tests from TestExecution
PUT /api/sprint-management/tasks/:taskId
{
  testCases: [{
    testId: testExecution.testId,
    status: testExecution.status,
    executedBy: testExecution.executedBy,
    executedAt: new Date()
  }]
}
```

### 3. Project Management Integration

Link development tasks to project deliverables:

```javascript
// Project.deliverables can reference DevelopmentTasks
{
  deliverables: [{
    name: "User Authentication Module",
    tasks: ["TASK-1.1", "TASK-1.2", "TASK-1.3"],
    status: "in_progress"
  }]
}
```

---

## Best Practices

### 1. Task Estimation

- Use Fibonacci sequence: 1, 2, 3, 5, 8, 13, 21
- Tasks > 13 points should be broken down
- Include testing time in estimates
- Add buffer for code review cycles

### 2. Sprint Planning

- Don't overcommit - use 80% of capacity
- Include time for bug fixes and support
- Balance critical and nice-to-have tasks
- Consider team member vacations

### 3. Daily Updates

- Update task status daily
- Log time entries at end of day
- Unblock tasks promptly
- Keep burndown chart current

### 4. Code Review

- Set reviewers when task moves to in_review
- Require approval before QA
- Address blocker comments immediately
- Keep reviews under 24 hours

### 5. Sprint Retrospectives

- Conduct within 24 hours of sprint end
- Create actionable items
- Assign owners to action items
- Review action items in next sprint planning

---

## Troubleshooting

### Common Issues

#### 1. Cannot start task
```
Error: "Cannot start task: dependencies not met"

Solution: Check task dependencies
GET /api/sprint-management/tasks/:id
// Check canStart field and dependencies array
```

#### 2. Cannot complete task
```
Error: "Cannot complete task: not all subtasks are completed"

Solution: Complete all subtasks first
PUT /api/sprint-management/tasks/:id
// Mark all subtasks.completed = true
```

#### 3. Cannot delete sprint
```
Error: "Cannot delete sprint with assigned tasks"

Solution: Remove tasks first or reassign to another sprint
PUT /api/sprint-management/tasks/:taskId
{ sprint: null }
```

---

## Future Enhancements

- 📊 **Advanced Analytics** - Cycle time, lead time, flow metrics
- 🤖 **AI Predictions** - Velocity forecasting, risk prediction
- 📱 **Mobile App** - Sprint dashboard and task management
- 🔔 **Smart Notifications** - Task due reminders, blocker alerts
- 📈 **Capacity Planning** - Resource allocation optimization
- 🔄 **Epic Management** - Multi-sprint feature tracking
- 📝 **Release Notes** - Auto-generate from completed tasks
- 🎯 **OKR Integration** - Link tasks to objectives and key results

---

## Support

For questions or issues:
- API Documentation: http://localhost:3001/api-docs
- GitHub Issues: [Repository URL]
- Team Chat: [Slack/Discord Channel]

---

**Last Updated:** 2025-10-10
**Version:** 1.0.0
**Maintainer:** CloneJane Development Team
