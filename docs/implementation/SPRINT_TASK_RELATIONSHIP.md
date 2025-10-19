# 🔗 Sprint-Task Relationship Guide

## Overview

This document explains how tasks are linked to sprints in the CloneJane Sprint Management System, making it easy to know which tasks belong to which sprint.

---

## Task ID Format

### Current Format
```
TASK-{moduleId}.{taskNumber}

Examples:
- TASK-1.1  (Module 1: Authentication, Task 1)
- TASK-1.2  (Module 1: Authentication, Task 2)
- TASK-3.5  (Module 3: Patient Management, Task 5)
- TASK-13.1 (Module 13: DevOps, Task 1)
```

### How It Works

Each task has **two** identifiers that link it to its sprint:

1. **`taskId`** - The unique task identifier (e.g., TASK-1.1)
2. **`sprintNumber`** - The sprint number it belongs to (e.g., 1, 2, 3...18)

**Example:**
```json
{
  "taskId": "TASK-1.1",
  "title": "User Registration System",
  "sprintNumber": 1,
  "sprint": "SPRINT-001"
}
```

This means: **TASK-1.1** belongs to **Sprint 1**

---

## Sprint-Task Mapping

### Sprint 1: Foundation & Authentication
**Sprint ID:** SPRINT-001
**Dates:** Jan 6 - Jan 19, 2025
**Points:** 89

**Tasks:**
- TASK-1.1 - User Registration System (5 pts)
- TASK-1.2 - Login System with JWT (5 pts)
- TASK-1.3 - Password Reset Flow (3 pts)
- TASK-13.1 - Docker Configuration (5 pts)
- TASK-13.2 - CI/CD Pipeline Setup (8 pts)

---

## API Endpoints for Sprint-Task Relationship

### 1. Get Complete Sprint-Task Map

```http
GET /api/sprint-task-map
```

**Response:**
```json
{
  "success": true,
  "totalSprints": 18,
  "totalTasks": 5,
  "sprintTaskMap": [
    {
      "sprint": {
        "sprintId": "SPRINT-001",
        "sprintNumber": 1,
        "name": "Sprint 1: Foundation & Authentication",
        "totalPoints": 89
      },
      "tasks": [
        {
          "taskId": "TASK-1.1",
          "title": "User Registration System",
          "belongsToSprint": 1
        }
      ],
      "taskCount": 5,
      "taskIds": "TASK-1.1, TASK-1.2, TASK-1.3, TASK-13.1, TASK-13.2"
    }
  ]
}
```

**Shows:** Every sprint with all its tasks listed

---

### 2. Look Up Which Sprint a Task Belongs To

```http
GET /api/sprint-task-map/lookup/:taskId
```

**Example:**
```bash
GET /api/sprint-task-map/lookup/TASK-1.1
```

**Response:**
```json
{
  "success": true,
  "message": "✅ TASK-1.1 belongs to Sprint 1",
  "task": {
    "taskId": "TASK-1.1",
    "title": "User Registration System",
    "moduleId": "1",
    "moduleName": "Authentication & Authorization",
    "storyPoints": 5
  },
  "sprint": {
    "sprintId": "SPRINT-001",
    "sprintNumber": 1,
    "name": "Sprint 1: Foundation & Authentication",
    "startDate": "2025-01-06",
    "endDate": "2025-01-19"
  },
  "relationship": {
    "taskBelongsTo": "Sprint 1",
    "sprintContains": "TASK-1.1"
  }
}
```

**Use Case:** "Which sprint is TASK-1.1 in?" → Answer: Sprint 1

---

### 3. Get All Tasks in a Sprint

```http
GET /api/sprint-task-map/sprint/:sprintNumber
```

**Example:**
```bash
GET /api/sprint-task-map/sprint/1
```

**Response:**
```json
{
  "success": true,
  "message": "📋 Sprint 1 contains 5 tasks",
  "sprint": {
    "sprintId": "SPRINT-001",
    "sprintNumber": 1,
    "name": "Sprint 1: Foundation & Authentication",
    "totalPoints": 89
  },
  "taskCount": 5,
  "taskIds": ["TASK-1.1", "TASK-1.2", "TASK-1.3", "TASK-13.1", "TASK-13.2"],
  "tasks": [
    {
      "taskId": "TASK-1.1",
      "title": "User Registration System",
      "storyPoints": 5,
      "belongsToSprint": 1
    }
  ]
}
```

**Use Case:** "Show me all tasks in Sprint 1" → Lists all 5 tasks

---

### 4. Get Sprint-Task Summary

```http
GET /api/sprint-task-map/summary
```

**Response:**
```json
{
  "success": true,
  "totalSprints": 18,
  "totalTasks": 5,
  "summary": [
    {
      "sprintNumber": 1,
      "sprintId": "SPRINT-001",
      "name": "Sprint 1: Foundation & Authentication",
      "taskCount": 5,
      "taskIds": ["TASK-1.1", "TASK-1.2", "TASK-1.3", "TASK-13.1", "TASK-13.2"],
      "dates": "2025-01-06 to 2025-01-19"
    },
    {
      "sprintNumber": 2,
      "sprintId": "SPRINT-002",
      "name": "Sprint 2: User Management & Authorization",
      "taskCount": 0,
      "taskIds": [],
      "dates": "2025-01-20 to 2025-02-02"
    }
  ]
}
```

**Shows:** Quick overview of how many tasks in each sprint

---

## Common Use Cases

### Use Case 1: "Which sprint is this task in?"

**Question:** I'm working on TASK-1.2, which sprint is this for?

**Answer:**
```bash
GET /api/sprint-task-map/lookup/TASK-1.2
```

**Result:** Sprint 1 (Jan 6 - Jan 19, 2025)

---

### Use Case 2: "What tasks do I need to complete this sprint?"

**Question:** What tasks are in Sprint 1?

**Answer:**
```bash
GET /api/sprint-task-map/sprint/1
```

**Result:**
- TASK-1.1 - User Registration
- TASK-1.2 - Login System
- TASK-1.3 - Password Reset
- TASK-13.1 - Docker Config
- TASK-13.2 - CI/CD Pipeline

---

### Use Case 3: "Show me all sprint-task relationships"

**Question:** I need to see the complete sprint plan

**Answer:**
```bash
GET /api/sprint-task-map
```

**Result:** Complete mapping of all 18 sprints with their tasks

---

## Data Model Relationship

### Database Schema

```javascript
// Sprint Model
{
  sprintId: "SPRINT-001",
  sprintNumber: 1,
  name: "Sprint 1: Foundation & Authentication",
  tasks: [
    ObjectId("task1_id"),
    ObjectId("task2_id"),
    ObjectId("task3_id")
  ]
}

// DevelopmentTask Model
{
  taskId: "TASK-1.1",
  title: "User Registration System",
  sprint: ObjectId("sprint1_id"),  // Reference to Sprint
  sprintNumber: 1                   // Direct sprint number
}
```

### Relationship Type

**One-to-Many:** One Sprint has Many Tasks

```
Sprint 1
   ├── TASK-1.1
   ├── TASK-1.2
   ├── TASK-1.3
   ├── TASK-13.1
   └── TASK-13.2

Sprint 2
   ├── TASK-2.1
   ├── TASK-2.2
   └── (more tasks...)
```

---

## Visual Representation

```
┌─────────────────────────────────────────────────────────┐
│  SPRINT-001: Foundation & Authentication                │
│  Sprint Number: 1                                       │
│  Dates: Jan 6 - Jan 19, 2025                          │
│  Total Points: 89                                       │
├─────────────────────────────────────────────────────────┤
│  Tasks (5):                                             │
│                                                         │
│  ✓ TASK-1.1  User Registration System          (5 pts) │
│  ✓ TASK-1.2  Login System with JWT             (5 pts) │
│  ✓ TASK-1.3  Password Reset Flow               (3 pts) │
│  ✓ TASK-13.1 Docker Configuration              (5 pts) │
│  ✓ TASK-13.2 CI/CD Pipeline Setup              (8 pts) │
└─────────────────────────────────────────────────────────┘
```

---

## How to Query

### Using cURL (with authentication)

```bash
# First, login to get token
TOKEN=$(curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}' \
  | jq -r '.token')

# Then use the token to query sprint-task relationships

# Get all sprint-task mappings
curl http://localhost:3001/api/sprint-task-map \
  -H "Authorization: Bearer $TOKEN"

# Look up which sprint a task belongs to
curl http://localhost:3001/api/sprint-task-map/lookup/TASK-1.1 \
  -H "Authorization: Bearer $TOKEN"

# Get all tasks in Sprint 1
curl http://localhost:3001/api/sprint-task-map/sprint/1 \
  -H "Authorization: Bearer $TOKEN"

# Get summary
curl http://localhost:3001/api/sprint-task-map/summary \
  -H "Authorization: Bearer $TOKEN"
```

---

## Module to Sprint Mapping

### Which modules are in which sprints?

| Sprint | Modules Covered |
|--------|-----------------|
| **Sprint 1** | Module 1 (Authentication), Module 13 (DevOps) |
| **Sprint 2** | Module 2 (User Management) |
| **Sprint 3-4** | Module 3 (Patient Management) |
| **Sprint 5-6** | Module 4 (Appointment Scheduling) |
| **Sprint 7** | Module 5 (Clinical Notes) |
| **Sprint 8-9** | Module 6 (Billing), Module 7 (Insurance) |
| **Sprint 10** | Module 8 (Messaging) |
| **Sprint 11** | Module 9 (Reporting & Analytics) |
| **Sprint 12-13** | Module 10 (Mobile App) |
| **Sprint 14** | Module 11 (Integrations) |
| **Sprint 15-16** | Module 12 (Security & Compliance) |
| **Sprint 17** | Module 14 (Testing & QA) |
| **Sprint 18** | Module 15 (Documentation) |

---

## Task Naming Convention

### Format Components

```
TASK-{moduleId}.{taskNumber}
  │      │         │
  │      │         └── Task number within module (1, 2, 3...)
  │      └──────────── Module ID (1-15)
  └─────────────────── Prefix "TASK"
```

### Examples with Sprint Assignment

```javascript
{
  taskId: "TASK-1.1",     // Module 1, Task 1
  sprintNumber: 1,        // Assigned to Sprint 1
  moduleName: "Authentication & Authorization"
}

{
  taskId: "TASK-3.5",     // Module 3, Task 5
  sprintNumber: 3,        // Assigned to Sprint 3
  moduleName: "Patient Management"
}

{
  taskId: "TASK-10.12",   // Module 10, Task 12
  sprintNumber: 12,       // Assigned to Sprint 12
  moduleName: "Mobile Application"
}
```

---

## Benefits of This System

### ✅ Clear Ownership
Every task knows exactly which sprint it belongs to

### ✅ Easy Lookup
- Given a task ID → Find its sprint instantly
- Given a sprint → List all its tasks

### ✅ Sprint Planning
- See what needs to be done in each sprint
- Track progress by sprint
- Calculate velocity per sprint

### ✅ Reporting
- "How many tasks in Sprint 1?" → 5 tasks
- "Which sprint has TASK-1.2?" → Sprint 1
- "Show me all Sprint 2 tasks" → Easy query

---

## Integration with Other Systems

### With Task Management
```bash
# Get task details
GET /api/sprint-management/tasks/:id

# Response includes sprint info
{
  "taskId": "TASK-1.1",
  "sprint": ObjectId,
  "sprintNumber": 1
}
```

### With Sprint Management
```bash
# Get sprint details
GET /api/sprint-management/sprints/number/1

# Response includes task references
{
  "sprintId": "SPRINT-001",
  "tasks": [ObjectId, ObjectId, ...]
}
```

### With Project Management
```bash
# Link to project deliverables
Project.deliverables = [
  { name: "Authentication Module", tasks: ["TASK-1.1", "TASK-1.2"] }
]
```

---

## Summary

### Quick Reference

| Need | Endpoint | Example |
|------|----------|---------|
| All mappings | `GET /api/sprint-task-map` | Shows everything |
| Task → Sprint | `GET /api/sprint-task-map/lookup/TASK-1.1` | Which sprint? |
| Sprint → Tasks | `GET /api/sprint-task-map/sprint/1` | What tasks? |
| Overview | `GET /api/sprint-task-map/summary` | Quick stats |

### Key Points

1. **Task IDs remain the same** (TASK-1.1, TASK-2.3, etc.)
2. **Each task has a `sprintNumber`** field (1-18)
3. **Each task references its Sprint** via ObjectId
4. **Each Sprint lists its tasks** via ObjectId array
5. **New API endpoints** make lookups easy

---

## Next Steps

1. ✅ **Seed data is complete** - All sprints and tasks are linked
2. ✅ **API endpoints are ready** - Use them to query relationships
3. ⏳ **Add more tasks to other sprints** - Currently only Sprint 1 has tasks
4. ⏳ **Start Sprint 1** - Begin working on tasks

---

**Documentation complete!** 🎉

For more information, see:
- [SPRINT_MANAGEMENT_API.md](SPRINT_MANAGEMENT_API.md) - Complete API reference
- [SPRINT_MANAGEMENT_README.md](SPRINT_MANAGEMENT_README.md) - Main overview
