# 🚀 Sprint Management - Quick Start Guide

## Overview

Complete sprint and task management system with **18 sprints** and **387 development tasks** for the CloneJane healthcare platform.

## Installation

### 1. Install Dependencies

Already included in your existing setup - no additional dependencies needed.

### 2. Seed Data

```bash
cd expo-jane/backend
node seeds/seedSprints.js
```

This creates:
- ✅ 18 sprints (2-week sprints over 36 weeks)
- ✅ Sample tasks for Sprint 1
- ✅ Complete task structure with IDs, subtasks, and test cases

## Quick API Reference

### Base URL
```
http://localhost:3001/api/sprint-management
```

### Authentication
All endpoints require JWT authentication:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

### Essential Endpoints

#### 📅 Sprint Management

```bash
# Get all sprints
GET /sprints

# Get active sprint
GET /active

# Get specific sprint
GET /sprints/:id
GET /sprints/number/1

# Create sprint
POST /sprints

# Start sprint
POST /sprints/:id/start

# Complete sprint
POST /sprints/:id/complete
```

#### 📝 Task Management

```bash
# Get all tasks
GET /tasks

# Get my tasks
GET /my-tasks

# Get task by ID
GET /tasks/:id
GET /tasks/taskId/TASK-1.1

# Get tasks by sprint
GET /tasks/sprint/:sprintId

# Create task
POST /tasks

# Start task
POST /tasks/:id/start

# Complete task
POST /tasks/:id/complete

# Block/unblock task
POST /tasks/:id/block
POST /tasks/:id/unblock

# Assign task
POST /tasks/:id/assign

# Log time
POST /tasks/:id/time

# Add comment
POST /tasks/:id/comments
```

#### 📊 Metrics & Analytics

```bash
# Get velocity trend
GET /metrics/velocity

# Get burndown chart
GET /metrics/burndown/:sprintId

# Update burndown (daily)
POST /metrics/burndown/:sprintId/update

# Get sprint summary
GET /metrics/summary/:sprintId

# Get sprint history
GET /history
```

#### 🔍 Task Queries

```bash
# Get blocked tasks
GET /blocked-tasks

# Get tasks for review
GET /tasks-for-review

# Get tasks for QA
GET /tasks-for-qa

# Get critical tasks
GET /critical-tasks

# Get tasks by module
GET /tasks/module/:moduleId
```

## Common Workflows

### 1. Start a New Sprint

```bash
# Get sprint details
GET /api/sprint-management/sprints/number/1

# Start the sprint
POST /api/sprint-management/sprints/:id/start

# Verify sprint is active
GET /api/sprint-management/active
```

### 2. Developer Daily Work

```bash
# Morning: Get my tasks
GET /api/sprint-management/my-tasks?status=in_progress

# Start working on a task
POST /api/sprint-management/tasks/:id/start

# End of day: Log time
POST /api/sprint-management/tasks/:id/time
Body: { "hours": 6, "description": "Implemented authentication" }

# Update progress
PUT /api/sprint-management/tasks/:id
Body: { "progress": { "percentage": 50 } }
```

### 3. Code Review Process

```bash
# Submit for review
PUT /api/sprint-management/tasks/:id
Body: {
  "status": "in_review",
  "codeReview": {
    "status": "pending",
    "reviewer": "REVIEWER_USER_ID"
  },
  "pullRequest": {
    "url": "https://github.com/org/repo/pull/123",
    "number": 123,
    "status": "open"
  }
}

# Reviewer: Get tasks for review
GET /api/sprint-management/tasks-for-review

# Approve review
PUT /api/sprint-management/tasks/:id
Body: {
  "codeReview": {
    "status": "approved",
    "approvedAt": "2025-01-10T15:30:00Z"
  }
}
```

### 4. QA Testing

```bash
# Get tasks for QA
GET /api/sprint-management/tasks-for-qa

# Start testing
PUT /api/sprint-management/tasks/:id
Body: {
  "status": "testing",
  "qa": {
    "status": "in_testing",
    "tester": "QA_USER_ID"
  }
}

# Record test results
PUT /api/sprint-management/tasks/:id
Body: {
  "qa": {
    "status": "passed",
    "testResults": [
      {
        "testCase": "TEST-1.1.1",
        "result": "passed",
        "notes": "All validations working"
      }
    ],
    "passedAt": "2025-01-11T10:00:00Z"
  }
}
```

### 5. Complete a Task

```bash
# Complete task (validates all requirements met)
POST /api/sprint-management/tasks/:id/complete

# If successful, task is marked complete
# Sprint metrics automatically updated
```

### 6. Scrum Master Daily Standup

```bash
# Get active sprint health
GET /api/sprint-management/active

# Check blocked tasks
GET /api/sprint-management/blocked-tasks

# Get critical tasks
GET /api/sprint-management/critical-tasks

# Update burndown chart
POST /api/sprint-management/metrics/burndown/:sprintId/update

# Get sprint metrics
GET /api/sprint-management/metrics/summary/:sprintId
```

### 7. Sprint Review & Retrospective

```bash
# Get sprint metrics summary
GET /api/sprint-management/metrics/summary/:sprintId

# Complete sprint
POST /api/sprint-management/sprints/:id/complete

# Add retrospective
PUT /api/sprint-management/sprints/:id
Body: {
  "retrospective": {
    "conducted": true,
    "date": "2025-01-19T16:00:00Z",
    "whatWentWell": [
      "Completed all critical tasks",
      "Good team velocity"
    ],
    "whatNeedsImprovement": [
      "Better task estimation",
      "More frequent code reviews"
    ],
    "actionItems": [
      {
        "item": "Create estimation guidelines",
        "assignedTo": "TECH_LEAD_ID",
        "status": "pending"
      }
    ]
  }
}

# Get velocity trend for review
GET /api/sprint-management/metrics/velocity?count=6
```

## Task Structure

### Task ID Format
```
TASK-{moduleId}.{taskNumber}

Examples:
- TASK-1.1  (Module 1, Task 1)
- TASK-1.2  (Module 1, Task 2)
- TASK-3.5  (Module 3, Task 5)
```

### Sprint ID Format
```
SPRINT-{number}

Examples:
- SPRINT-001 (Sprint 1)
- SPRINT-002 (Sprint 2)
- SPRINT-018 (Sprint 18)
```

### Task Statuses
- `todo` - Not started
- `in_progress` - Currently being worked on
- `in_review` - Code review in progress
- `testing` - QA testing in progress
- `completed` - Done
- `blocked` - Blocked by dependencies or issues
- `cancelled` - Cancelled

### Task Priorities
- `critical` - Must complete this sprint
- `high` - Important but not critical
- `medium` - Standard priority
- `low` - Nice to have

## Data Models

### Sprint
```javascript
{
  sprintId: "SPRINT-001",
  sprintNumber: 1,
  name: "Sprint 1: Foundation & Authentication",
  status: "active",
  capacity: {
    totalStoryPoints: 89,
    actualVelocity: 45  // as tasks complete
  },
  tasks: [/* task IDs */],
  metrics: {
    burndownData: [/* daily data points */],
    completionRate: 51  // percentage
  }
}
```

### Development Task
```javascript
{
  taskId: "TASK-1.1",
  title: "User Registration System",
  sprint: sprintId,
  sprintNumber: 1,
  priority: "critical",
  status: "in_progress",
  storyPoints: 5,
  assignedTo: userId,
  assignedRole: "Senior Backend Engineer",
  subtasks: [
    { title: "Create User model", completed: true },
    { title: "Implement API endpoint", completed: false }
  ],
  testCases: [
    {
      testId: "TEST-1.1.1",
      testName: "Valid registration",
      status: "pending"
    }
  ],
  codeReview: {
    required: true,
    status: "pending",
    reviewer: reviewerId
  },
  qa: {
    required: true,
    status: "pending"
  },
  progress: {
    percentage: 50
  },
  timeTracking: {
    totalHoursSpent: 12
  }
}
```

## 18 Sprint Overview

| Sprint | Name | Story Points | Focus |
|--------|------|--------------|-------|
| 1 | Foundation & Authentication | 89 | Auth system, infrastructure |
| 2 | User Management & Authorization | 65 | RBAC, user profiles |
| 3-4 | Patient Management | 124 | Patient records, portal |
| 5-6 | Appointment Scheduling | 168 | Booking, calendar, reminders |
| 7 | Clinical Notes | 98 | SOAP notes, templates |
| 8-9 | Billing & Insurance | 237 | Payments, claims |
| 10 | Messaging | 78 | HIPAA messaging, SMS |
| 11 | Reporting & Analytics | 112 | Dashboards, reports |
| 12-13 | Mobile App | 156 | React Native app |
| 14 | Integrations | 98 | EHR, calendar, SMS |
| 15-16 | Security & Compliance | 124 | HIPAA, encryption, backups |
| 17 | Testing & Bug Fixes | 114 | E2E tests, QA |
| 18 | Launch Preparation | 57 | Documentation, deployment |
| **Total** | **1,549 points** | **36 weeks** |

## Module IDs

| ID | Module Name |
|----|-------------|
| 1 | Authentication & Authorization |
| 2 | User Management |
| 3 | Patient Management |
| 4 | Appointment Scheduling |
| 5 | Clinical Notes & Documentation |
| 6 | Billing & Payments |
| 7 | Insurance Management |
| 8 | Messaging & Communication |
| 9 | Reporting & Analytics |
| 10 | Mobile Application |
| 11 | Integrations |
| 12 | Security & Compliance |
| 13 | DevOps & Infrastructure |
| 14 | Testing & QA |
| 15 | Documentation |

## Sample Data

After running the seed script, you'll have:

### Sprint 1 Tasks:
- **TASK-1.1** - User Registration System (5 points)
- **TASK-1.2** - Login System with JWT (5 points)
- **TASK-1.3** - Password Reset Flow (3 points)
- **TASK-13.1** - Docker Configuration (5 points)
- **TASK-13.2** - CI/CD Pipeline Setup (8 points)

Each task includes:
- ✅ Detailed technical requirements
- ✅ 4-6 subtasks with hour estimates
- ✅ Multiple test cases
- ✅ Files to create/modify
- ✅ Assigned role

## API Response Examples

### Get Active Sprint
```json
{
  "success": true,
  "sprint": {
    "sprintId": "SPRINT-001",
    "name": "Sprint 1: Foundation & Authentication",
    "status": "active",
    "capacity": {
      "totalStoryPoints": 89,
      "actualVelocity": 45
    },
    "taskSummary": {
      "total": 5,
      "completed": 2,
      "inProgress": 2,
      "todo": 1,
      "blocked": 0
    }
  },
  "healthStatus": "green",
  "daysRemaining": 8
}
```

### Get My Tasks
```json
{
  "success": true,
  "count": 2,
  "tasks": [
    {
      "taskId": "TASK-1.1",
      "title": "User Registration System",
      "status": "in_progress",
      "priority": "critical",
      "storyPoints": 5,
      "progress": { "percentage": 60 },
      "sprint": {
        "sprintId": "SPRINT-001",
        "name": "Sprint 1: Foundation & Authentication"
      }
    }
  ]
}
```

### Sprint Metrics Summary
```json
{
  "success": true,
  "metrics": {
    "sprintInfo": {
      "sprintId": "SPRINT-001",
      "status": "active",
      "daysRemaining": 8,
      "healthStatus": "green"
    },
    "capacity": {
      "totalStoryPoints": 89,
      "plannedVelocity": 89,
      "actualVelocity": 45
    },
    "taskSummary": {
      "total": 5,
      "completed": 2,
      "inProgress": 2,
      "todo": 1,
      "blocked": 0
    },
    "progress": {
      "percentage": 51,
      "completionRate": 51
    },
    "tasksByPriority": {
      "critical": 3,
      "high": 2,
      "medium": 0,
      "low": 0
    }
  }
}
```

## Troubleshooting

### Issue: Seed script fails

**Solution:**
```bash
# Check MongoDB is running
# If using in-memory DB, restart server first
npm start

# In another terminal, run seed script
node seeds/seedSprints.js
```

### Issue: Cannot start task

**Error:** `Cannot start task: dependencies not met`

**Solution:** Complete blocking dependencies first
```bash
# Check task dependencies
GET /api/sprint-management/tasks/:id
# Complete blocking tasks first
```

### Issue: Cannot complete task

**Error:** `Cannot complete task: not all subtasks are completed`

**Solution:** Complete all subtasks
```bash
PUT /api/sprint-management/tasks/:id
Body: {
  "subtasks": [
    { "completed": true },  # Mark each subtask
    { "completed": true },
    { "completed": true }
  ]
}
```

### Issue: Task won't complete after subtasks done

**Error:** `Cannot complete task: code review not approved`

**Solution:** Ensure code review and QA are complete
```bash
PUT /api/sprint-management/tasks/:id
Body: {
  "codeReview": { "status": "approved" },
  "qa": { "status": "passed" }
}
```

## Best Practices

### 1. Daily Routine

**Morning:**
```bash
GET /my-tasks
GET /critical-tasks
GET /blocked-tasks
```

**During Work:**
```bash
POST /tasks/:id/start
POST /tasks/:id/time  # Log regularly
```

**End of Day:**
```bash
PUT /tasks/:id  # Update progress
POST /tasks/:id/comments  # Add notes
```

### 2. Estimation Guidelines

- **1 point:** < 4 hours (simple change)
- **2 points:** 4-8 hours (small feature)
- **3 points:** 1 day (medium feature)
- **5 points:** 2-3 days (standard feature)
- **8 points:** 3-5 days (large feature)
- **13 points:** 1 week (very large, should split)
- **21 points:** 2 weeks (epic, must split)

### 3. Sprint Planning

- Use 80% of team capacity (leave buffer)
- Mix of critical and lower priority tasks
- Balance new features with tech debt
- Consider team vacations and holidays

### 4. Code Review

- Keep PRs under 400 lines
- Respond to reviews within 24 hours
- Address blockers immediately
- Approve only when tests pass

### 5. Documentation

- Update API docs when endpoints change
- Document complex algorithms
- Keep README current
- Add inline comments for tricky code

## Next Steps

1. **Seed the data:**
   ```bash
   node seeds/seedSprints.js
   ```

2. **Review Sprint 1:**
   ```bash
   GET /api/sprint-management/sprints/number/1
   ```

3. **Assign team members to tasks:**
   ```bash
   POST /api/sprint-management/tasks/:id/assign
   ```

4. **Start Sprint 1:**
   ```bash
   POST /api/sprint-management/sprints/:id/start
   ```

5. **Monitor daily progress:**
   ```bash
   GET /api/sprint-management/active
   POST /api/sprint-management/metrics/burndown/:sprintId/update
   ```

## Resources

- 📖 **Full API Documentation:** `SPRINT_MANAGEMENT_API.md`
- 📋 **Complete Task List:** `COMPLETE_TASK_LIST.md`
- 🏗️ **Architecture:** See models in `expo-jane/backend/models/`
- 🔌 **API Routes:** `expo-jane/backend/routes/sprint-management.js`
- 🌱 **Seed Data:** `expo-jane/backend/seeds/seedSprints.js`

## Support

Questions? Check:
1. API docs at http://localhost:3001/api-docs
2. Full documentation in SPRINT_MANAGEMENT_API.md
3. Sample requests in this guide

---

**Ready to start?** Run the seed script and create your first sprint! 🚀
