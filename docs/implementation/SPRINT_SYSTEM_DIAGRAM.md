# 📊 Sprint & Task Management System - Visual Diagrams

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                    SPRINT MANAGEMENT SYSTEM                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────┐      ┌──────────────┐      ┌──────────────┐     │
│  │   18 SPRINTS │─────▶│  387 TASKS   │─────▶│   METRICS    │     │
│  │              │      │              │      │              │     │
│  │ 2-week cycles│      │ Unique IDs   │      │ Velocity     │     │
│  │ 36 weeks     │      │ TASK-1.1     │      │ Burndown     │     │
│  │ 1,549 points │      │ Subtasks     │      │ Health       │     │
│  └──────────────┘      └──────────────┘      └──────────────┘     │
│         │                     │                      │              │
│         └─────────────────────┴──────────────────────┘              │
│                              │                                      │
│                              ▼                                      │
│                  ┌────────────────────────┐                        │
│                  │   40+ API ENDPOINTS    │                        │
│                  │  /api/sprint-management│                        │
│                  └────────────────────────┘                        │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

## Sprint Lifecycle

```
┌─────────────────────────────────────────────────────────────────────┐
│                        SPRINT LIFECYCLE                              │
└─────────────────────────────────────────────────────────────────────┘

    PLANNING ──┬──▶ ACTIVE ──┬──▶ COMPLETED
               │             │
               │             └──▶ CANCELLED
               │
               └──▶ CANCELLED


Detailed Flow:

1. PLANNING PHASE
   ┌──────────────────────────────┐
   │ • Create sprint              │
   │ • Define goals               │
   │ • Assign tasks               │
   │ • Set capacity               │
   │ • Add team members           │
   └──────────────────────────────┘
              │
              ▼ POST /sprints/:id/start
              │
2. ACTIVE PHASE
   ┌──────────────────────────────┐
   │ • Daily standups             │
   │ • Update burndown chart      │
   │ • Complete tasks             │
   │ • Monitor velocity           │
   │ • Track blockers             │
   └──────────────────────────────┘
              │
              ▼ POST /sprints/:id/complete
              │
3. COMPLETED PHASE
   ┌──────────────────────────────┐
   │ • Sprint review              │
   │ • Calculate velocity         │
   │ • Retrospective              │
   │ • Action items               │
   │ • Archive metrics            │
   └──────────────────────────────┘
```

## Task Lifecycle

```
┌─────────────────────────────────────────────────────────────────────┐
│                         TASK LIFECYCLE                               │
└─────────────────────────────────────────────────────────────────────┘

TODO ──▶ IN_PROGRESS ──▶ IN_REVIEW ──▶ TESTING ──▶ COMPLETED
  │           │              │             │
  │           │              │             ▼
  │           │              │          FAILED ──▶ IN_PROGRESS
  │           │              │
  │           │              ▼
  │           │         CHANGES_REQUESTED ──▶ IN_PROGRESS
  │           │
  │           ▼
  │        BLOCKED ──▶ IN_PROGRESS (after unblock)
  │
  └──────▶ CANCELLED


Detailed Task Flow:

┌─────────────────────┐
│      TODO           │  • Task created
│                     │  • Dependencies checked
│  Dependencies: ?    │  • Waiting to start
└─────────────────────┘
          │
          ▼ POST /tasks/:id/start
┌─────────────────────┐
│   IN_PROGRESS       │  • Developer working
│                     │  • Subtasks being completed
│  Progress: 40%      │  • Time being logged
│  Time: 12h          │  • Comments added
└─────────────────────┘
          │
          ▼ Status: in_review
┌─────────────────────┐
│    IN_REVIEW        │  • Code review requested
│                     │  • PR created
│  PR: #123          │  • Reviewer assigned
│  Reviewer: John     │  • Review comments
└─────────────────────┘
          │
          ▼ Review: approved
┌─────────────────────┐
│     TESTING         │  • QA tester assigned
│                     │  • Test cases executed
│  QA: Sarah         │  • Results recorded
│  Tests: 5/6 passed  │  • Notes added
└─────────────────────┘
          │
          ▼ QA: passed
┌─────────────────────┐
│    COMPLETED        │  • All requirements met
│                     │  • Subtasks done: 100%
│  Done: ✓           │  • Code reviewed: ✓
│  Sprint: +5 pts     │  • QA passed: ✓
└─────────────────────┘
```

## Task Structure

```
┌─────────────────────────────────────────────────────────────────────┐
│                      TASK STRUCTURE                                  │
│                      TASK-1.1: User Registration System              │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ METADATA                                                             │
├─────────────────────────────────────────────────────────────────────┤
│ ID: TASK-1.1                    Module: 1 (Authentication)          │
│ Title: User Registration System                                     │
│ Priority: Critical              Story Points: 5                     │
│ Status: In Progress             Progress: 60%                       │
│ Sprint: SPRINT-001              Assigned: Senior Backend Eng        │
│ Estimated: 3 days (24h)         Actual: 12h so far                 │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ TECHNICAL REQUIREMENTS (4/4)                                         │
├─────────────────────────────────────────────────────────────────────┤
│ ✓ Email/password registration                                       │
│ ✓ Email verification workflow                                       │
│ □ Password strength validation                                      │
│ □ Role assignment logic                                             │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ SUBTASKS (3/6 completed = 50%)                                      │
├─────────────────────────────────────────────────────────────────────┤
│ ✓ 1. Create User model with validation          (4h) [Done]        │
│ ✓ 2. Implement registration API endpoint        (6h) [Done]        │
│ ✓ 3. Email verification service                 (4h) [Done]        │
│ □ 4. Password hashing with bcrypt               (2h) [In Progress] │
│ □ 5. Role assignment logic                      (3h) [Todo]        │
│ □ 6. Error handling and validation              (3h) [Todo]        │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ TEST CASES (1/2 passed)                                             │
├─────────────────────────────────────────────────────────────────────┤
│ ✓ TEST-1.1.1: Valid registration → 201 created  [PASSED]           │
│ □ TEST-1.1.2: Duplicate email → 409 conflict    [PENDING]          │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ FILES (2/4 created)                                                  │
├─────────────────────────────────────────────────────────────────────┤
│ ✓ models/User.js                [Created, Reviewed, Merged]         │
│ ✓ routes/auth.js                [Created, In Review]                │
│ □ controllers/authController.js [Pending]                           │
│ □ services/emailService.js      [Pending]                           │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ CODE REVIEW                                                          │
├─────────────────────────────────────────────────────────────────────┤
│ Status: IN_REVIEW               PR: #123 (Open)                     │
│ Reviewer: John Doe              Created: 2025-01-08                 │
│ Comments: 2                     └─ Minor: "Add input validation"    │
│                                 └─ Suggestion: "Use async/await"    │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ QA TESTING                                                           │
├─────────────────────────────────────────────────────────────────────┤
│ Status: PENDING                 Tester: Sarah Smith                 │
│ Test Results: 0/2               Waiting for code review approval    │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ TIME TRACKING                                                        │
├─────────────────────────────────────────────────────────────────────┤
│ Total Hours: 12h / 24h (50%)    Started: 2025-01-06                │
│                                                                      │
│ Time Entries:                                                        │
│ • 2025-01-06: 6h - Created User model and API endpoint              │
│ • 2025-01-07: 6h - Implemented email verification                   │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ DEPENDENCIES                                                         │
├─────────────────────────────────────────────────────────────────────┤
│ BLOCKS:     TASK-2.1 (User Profile Management)                      │
│ RELATED TO: TASK-1.2 (Login System)                                 │
└─────────────────────────────────────────────────────────────────────┘
```

## Sprint Dashboard View

```
┌─────────────────────────────────────────────────────────────────────┐
│                  SPRINT-001: FOUNDATION & AUTHENTICATION             │
│                      Status: ACTIVE  |  Health: 🟢 GREEN            │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ OVERVIEW                                                             │
├─────────────────────────────────────────────────────────────────────┤
│ Dates: 2025-01-06 to 2025-01-19              Days Remaining: 8      │
│ Story Points: 45 / 89 (51%)                   Velocity: 45           │
│ Completion Rate: 51%                          Team: 5 members        │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ GOALS (2/4 completed)                                                │
├─────────────────────────────────────────────────────────────────────┤
│ ✓ Complete user authentication system                               │
│ ✓ Set up development infrastructure                                 │
│ □ Implement JWT token management                   [In Progress]    │
│ □ Configure CI/CD pipeline                         [Not Started]    │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ TASKS (5 total)                                                      │
├─────────────────────────────────────────────────────────────────────┤
│ Status Breakdown:           Priority Breakdown:                     │
│ • Completed:  2 (40%)       • Critical: 3                           │
│ • In Progress: 2 (40%)      • High:     2                           │
│ • Todo:        1 (20%)      • Medium:   0                           │
│ • Blocked:     0            • Low:      0                           │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ BURNDOWN CHART                                                       │
├─────────────────────────────────────────────────────────────────────┤
│ Points │                                                             │
│   89   │ ●                                                           │
│   80   │   ●─── Ideal                                                │
│   70   │     ●                                                       │
│   60   │       ●                                                     │
│   50   │ ●       ●                                                   │
│   40   │   ●─── Actual (ahead of ideal!)                            │
│   30   │     ●                                                       │
│   20   │       ●                                                     │
│   10   │         ●                                                   │
│    0   │           ●                                                 │
│        └───────────────────────────────────                         │
│         Day 1  3  5  7  9  11  13                                   │
│                                                                      │
│ Current: Day 6  |  Remaining: 44 points  |  On track: ✓            │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ CRITICAL TASKS                                                       │
├─────────────────────────────────────────────────────────────────────┤
│ TASK-1.1  User Registration        ⚙️  In Progress    60%    5pts  │
│ TASK-1.2  Login with JWT           ⚙️  In Progress    40%    5pts  │
│ TASK-13.1 Docker Configuration     ✅ Completed       100%   5pts  │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ TEAM UTILIZATION                                                     │
├─────────────────────────────────────────────────────────────────────┤
│ Senior Backend Engineer  ████████░░ 80%  (2 tasks)                  │
│ Mid Backend Engineer     ██████░░░░ 60%  (1 task)                   │
│ DevOps Engineer          ██████████ 100% (2 tasks)                  │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ ALERTS & BLOCKERS                                                    │
├─────────────────────────────────────────────────────────────────────┤
│ ⚠️  No blockers (Good!)                                              │
│ ℹ️  1 task pending code review (TASK-1.1)                           │
│ ℹ️  2 tasks need QA assignment                                      │
└─────────────────────────────────────────────────────────────────────┘
```

## Velocity Trend Chart

```
┌─────────────────────────────────────────────────────────────────────┐
│                        VELOCITY TREND (6 Sprints)                    │
└─────────────────────────────────────────────────────────────────────┘

Points
  100 │                                       ●
   90 │                             ●       ● │ ●
   80 │                       ●   ● │ ●   ●   │
   70 │                 ●   ●       │       ● │
   60 │           ●   ●             │         │
   50 │     ●   ●                   │         │
   40 │   ●                         │         │
   30 │                             │         │
   20 │                             │         │
   10 │                             │         │
    0 └─────────────────────────────┴─────────┴─────
      Sprint 1   2   3   4   5   6
               Actual Velocity  │  Average: 88 points
                               │  Trend: Improving ↗
```

## Module Distribution

```
┌─────────────────────────────────────────────────────────────────────┐
│                  TASK DISTRIBUTION BY MODULE (387 Tasks)             │
└─────────────────────────────────────────────────────────────────────┘

Module 4:  Appointments          ████████████████████  41 tasks (11%)
Module 10: Mobile App            ███████████████████   38 tasks (10%)
Module 6:  Billing               █████████████████     35 tasks (9%)
Module 3:  Patients              ████████████████      32 tasks (8%)
Module 9:  Analytics             ███████████████       30 tasks (8%)
Module 5:  Clinical Notes        ██████████████        28 tasks (7%)
Module 7:  Insurance             █████████████         26 tasks (7%)
Module 1:  Authentication        ████████████          24 tasks (6%)
Module 11: Integrations          ████████████          24 tasks (6%)
Module 8:  Messaging             ███████████           22 tasks (6%)
Module 14: Testing               ██████████            20 tasks (5%)
Module 12: Security              █████████             19 tasks (5%)
Module 2:  User Mgmt             █████████             18 tasks (5%)
Module 15: Documentation         ███████               15 tasks (4%)
Module 13: DevOps                ███████               15 tasks (4%)

Total: 387 tasks across 15 modules
```

## Story Points Distribution

```
┌─────────────────────────────────────────────────────────────────────┐
│             STORY POINTS BY SPRINT (1,549 Total Points)              │
└─────────────────────────────────────────────────────────────────────┘

Sprint  1: ████████████████████              89 points  (6%)
Sprint  2: ██████████████                    65 points  (4%)
Sprint  3: ██████████████                    62 points  (4%)
Sprint  4: ██████████████                    62 points  (4%)
Sprint  5: ████████████████████              84 points  (5%)
Sprint  6: ████████████████████              84 points  (5%)
Sprint  7: ██████████████████████            98 points  (6%)
Sprint  8: ███████████████                   71 points  (5%)
Sprint  9: █████████████████████████████████ 166 points (11%) 🔥
Sprint 10: ████████████████                  78 points  (5%)
Sprint 11: ████████████████████████          112 points (7%)
Sprint 12: ████████████████                  78 points  (5%)
Sprint 13: ████████████████                  78 points  (5%)
Sprint 14: ██████████████████████            98 points  (6%)
Sprint 15: ██████████████                    62 points  (4%)
Sprint 16: ██████████████                    62 points  (4%)
Sprint 17: ████████████████████████          114 points (7%)
Sprint 18: ████████████                      57 points  (4%)

Note: Sprint 9 (Billing & Insurance) has highest complexity
```

## Data Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                           DATA FLOW                                  │
└─────────────────────────────────────────────────────────────────────┘

CLIENT (Web/Mobile App)
        │
        │ HTTP Request (JWT Auth)
        ▼
┌──────────────────────┐
│   Express Router     │  /api/sprint-management/*
│  sprint-management.js│
└──────────────────────┘
        │
        │ Validate & Route
        ▼
┌──────────────────────┐
│   Auth Middleware    │  Verify JWT, Check Permissions
└──────────────────────┘
        │
        │ Authorized
        ▼
┌──────────────────────┐
│  Route Handler       │  Execute business logic
│                      │  • Create/update sprint
│                      │  • Manage tasks
│                      │  • Calculate metrics
└──────────────────────┘
        │
        │ Query/Update
        ▼
┌──────────────────────┬──────────────────────┐
│   Sprint Model       │  DevelopmentTask     │
│   (MongoDB)          │  Model (MongoDB)     │
│                      │                      │
│  • Sprint data       │  • Task data         │
│  • Team info         │  • Subtasks          │
│  • Metrics           │  • Test cases        │
│  • Retrospective     │  • Code review       │
└──────────────────────┴──────────────────────┘
        │
        │ Response Data
        ▼
┌──────────────────────┐
│   JSON Response      │  { success, data }
└──────────────────────┘
        │
        │ HTTP Response
        ▼
CLIENT (Web/Mobile App)
```

## Workflow Example: Complete a Task

```
┌─────────────────────────────────────────────────────────────────────┐
│              WORKFLOW: COMPLETE TASK-1.1                             │
└─────────────────────────────────────────────────────────────────────┘

Developer:
  │
  ├─▶ 1. Start task
  │     POST /tasks/:id/start
  │     ✓ Sets status: in_progress
  │     ✓ Records startedAt timestamp
  │
  ├─▶ 2. Complete subtasks (over 3 days)
  │     PUT /tasks/:id
  │     ✓ Mark subtasks as completed
  │     ✓ Progress auto-updates: 16% → 33% → 50% → 66% → 83% → 100%
  │
  ├─▶ 3. Log time daily
  │     POST /tasks/:id/time
  │     ✓ Day 1: 6 hours
  │     ✓ Day 2: 8 hours
  │     ✓ Day 3: 6 hours
  │     ✓ Total: 20 hours
  │
  ├─▶ 4. Create PR and submit for review
  │     PUT /tasks/:id
  │     ✓ status: in_review
  │     ✓ pullRequest: { url, number: 123, status: open }
  │     ✓ codeReview: { status: pending, reviewer: reviewerId }
  │
Code Reviewer:
  │
  ├─▶ 5. Review code
  │     GET /tasks-for-review
  │     ✓ See TASK-1.1 in review queue
  │     ✓ Review PR #123 on GitHub
  │
  ├─▶ 6. Add review comments
  │     PUT /tasks/:id
  │     ✓ codeReview.comments: [{ comment, severity }]
  │     ✓ Request minor changes
  │
Developer:
  │
  ├─▶ 7. Address review comments
  │     ✓ Fix issues
  │     ✓ Push updates to PR
  │
Code Reviewer:
  │
  ├─▶ 8. Approve review
  │     PUT /tasks/:id
  │     ✓ codeReview: { status: approved, approvedAt: Date }
  │     ✓ Auto-advances to: status: testing
  │
QA Tester:
  │
  ├─▶ 9. Get task for QA
  │     GET /tasks-for-qa
  │     ✓ See TASK-1.1 in QA queue
  │
  ├─▶ 10. Execute test cases
  │      PUT /tasks/:id
  │      ✓ testCases[0]: { status: passed }
  │      ✓ testCases[1]: { status: passed }
  │
  ├─▶ 11. Pass QA
  │      PUT /tasks/:id
  │      ✓ qa: { status: passed, passedAt: Date }
  │
  ├─▶ 12. Complete task
  │      POST /tasks/:id/complete
  │      ✓ Validates: ✓ subtasks done ✓ code review approved ✓ QA passed
  │      ✓ Sets status: completed
  │      ✓ Records completedAt timestamp
  │      ✓ Updates sprint velocity: +5 points
  │      ✓ Updates sprint metrics
  │
  └─▶ TASK COMPLETED! ✅
```

## System Integration

```
┌─────────────────────────────────────────────────────────────────────┐
│                    SYSTEM INTEGRATION OVERVIEW                       │
└─────────────────────────────────────────────────────────────────────┘

┌──────────────────┐
│ Sprint Management│
│    System        │
└────────┬─────────┘
         │
         ├─────────────────────────┐
         │                         │
         ▼                         ▼
┌─────────────────┐       ┌──────────────────┐
│ Test Management │       │ Project Mgmt     │
│                 │       │                  │
│ • Link test     │       │ • Link tasks to  │
│   executions    │       │   deliverables   │
│   to tasks      │       │ • Track progress │
│                 │       │   at project     │
│ TestExecution   │       │   level          │
│   ↔ Task        │       │                  │
└─────────────────┘       └──────────────────┘
         │                         │
         │                         │
         ▼                         ▼
┌──────────────────────────────────────────┐
│           User Management                │
│                                          │
│ • Assign users to tasks                 │
│ • Track user time entries               │
│ • Role-based permissions                │
│                                          │
│ User ↔ DevelopmentTask                  │
└──────────────────────────────────────────┘
         │
         │
         ▼
┌──────────────────────────────────────────┐
│         Notification System              │
│                                          │
│ • Task assigned notifications           │
│ • Review requested alerts               │
│ • Sprint completion notices             │
│ • Blocker alerts                        │
└──────────────────────────────────────────┘
```

---

## Quick Reference: Task IDs by Module

```
MODULE 1: Authentication (TASK-1.1 to TASK-1.24)
├─ TASK-1.1   User Registration System
├─ TASK-1.2   Login System with JWT
├─ TASK-1.3   Password Reset Flow
├─ TASK-1.4   Multi-Factor Authentication
└─ ... (20 more tasks)

MODULE 3: Patient Management (TASK-3.1 to TASK-3.32)
├─ TASK-3.1   Patient Registration
├─ TASK-3.2   Patient Demographics
├─ TASK-3.3   Medical History
└─ ... (29 more tasks)

MODULE 4: Appointments (TASK-4.1 to TASK-4.41)
├─ TASK-4.1   Appointment Booking
├─ TASK-4.2   Provider Availability
├─ TASK-4.3   Calendar Integration
└─ ... (38 more tasks)

[...all 15 modules...]
```

---

**Visual diagrams complete!** 🎨

Use these diagrams to:
- Understand system architecture
- Train new team members
- Present to stakeholders
- Document workflows
