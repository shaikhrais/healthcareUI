# 📋 Task Numbering System

## ✅ NEW FORMAT: Sprint-Based Sequential Numbering

### Format Structure

```
TASK-{sprintNumber}.{taskNumber}

Where:
- sprintNumber = Sprint number (1-18)
- taskNumber = Sequential task number within that sprint (1, 2, 3, 4...)
```

---

## 📊 Examples

### Sprint 1 Tasks
```
TASK-1.1 - User Registration System
TASK-1.2 - Login System with JWT
TASK-1.3 - Password Reset Flow
TASK-1.4 - Docker Configuration
TASK-1.5 - CI/CD Pipeline Setup
```

### Sprint 2 Tasks
```
TASK-2.1 - First task in Sprint 2
TASK-2.2 - Second task in Sprint 2
TASK-2.3 - Third task in Sprint 2
TASK-2.4 - Fourth task in Sprint 2
...
```

### Sprint 3 Tasks
```
TASK-3.1 - First task in Sprint 3
TASK-3.2 - Second task in Sprint 3
TASK-3.3 - Third task in Sprint 3
TASK-3.4 - Fourth task in Sprint 3
TASK-3.5 - Fifth task in Sprint 3
...
```

---

## 🎯 Key Benefits

### 1. **Clear Sprint Association**
- TASK-1.x → Belongs to Sprint 1
- TASK-2.x → Belongs to Sprint 2
- TASK-3.x → Belongs to Sprint 3

### 2. **Sequential Numbering**
- Each sprint starts at .1
- Tasks increment sequentially: .1, .2, .3, .4, .5...
- No gaps or confusion

### 3. **Easy Identification**
Just by looking at the task ID, you immediately know:
- Which sprint it belongs to
- What order it appears in that sprint

---

## 📖 Complete Mapping

### Sprint 1 (SPRINT-001)
**Dates:** Jan 6 - Jan 19, 2025
**Tasks:**
- **TASK-1.1** - User Registration System (5 pts) - Module: Authentication
- **TASK-1.2** - Login System with JWT (5 pts) - Module: Authentication
- **TASK-1.3** - Password Reset Flow (3 pts) - Module: Authentication
- **TASK-1.4** - Docker Configuration (5 pts) - Module: DevOps
- **TASK-1.5** - CI/CD Pipeline Setup (8 pts) - Module: DevOps

### Sprint 2 (SPRINT-002)
**Dates:** Jan 20 - Feb 2, 2025
**Tasks:** (To be added)
- **TASK-2.1** - TBD
- **TASK-2.2** - TBD
- **TASK-2.3** - TBD
- ...

### Sprint 3 (SPRINT-003)
**Dates:** Feb 3 - Feb 16, 2025
**Tasks:** (To be added)
- **TASK-3.1** - TBD
- **TASK-3.2** - TBD
- **TASK-3.3** - TBD
- **TASK-3.4** - TBD
- **TASK-3.5** - TBD
- ...

---

## 🔄 How Task Numbers Are Assigned

### Rule: Sprint Number + Sequential Task Number

```javascript
// Sprint 1
TASK-1.1  // Sprint 1, 1st task
TASK-1.2  // Sprint 1, 2nd task
TASK-1.3  // Sprint 1, 3rd task

// Sprint 2
TASK-2.1  // Sprint 2, 1st task
TASK-2.2  // Sprint 2, 2nd task
TASK-2.3  // Sprint 2, 3rd task

// Sprint 10
TASK-10.1  // Sprint 10, 1st task
TASK-10.2  // Sprint 10, 2nd task
```

---

## 🎨 Visual Representation

```
┌──────────────────────────────────────────────────┐
│ SPRINT 1: Foundation & Authentication            │
├──────────────────────────────────────────────────┤
│ ▸ TASK-1.1  User Registration System            │
│ ▸ TASK-1.2  Login System with JWT               │
│ ▸ TASK-1.3  Password Reset Flow                 │
│ ▸ TASK-1.4  Docker Configuration                │
│ ▸ TASK-1.5  CI/CD Pipeline Setup                │
└──────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────┐
│ SPRINT 2: User Management & Authorization        │
├──────────────────────────────────────────────────┤
│ ▸ TASK-2.1  (To be defined)                     │
│ ▸ TASK-2.2  (To be defined)                     │
│ ▸ TASK-2.3  (To be defined)                     │
│ ▸ TASK-2.4  (To be defined)                     │
└──────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────┐
│ SPRINT 3: Patient Management - Part 1            │
├──────────────────────────────────────────────────┤
│ ▸ TASK-3.1  (To be defined)                     │
│ ▸ TASK-3.2  (To be defined)                     │
│ ▸ TASK-3.3  (To be defined)                     │
│ ▸ TASK-3.4  (To be defined)                     │
│ ▸ TASK-3.5  (To be defined)                     │
└──────────────────────────────────────────────────┘
```

---

## 📋 Task Object Structure

```javascript
{
  taskId: "TASK-1.1",              // Sprint 1, Task 1
  taskNumber: "1.1",               // Same as task ID number
  sprintNumber: 1,                 // Which sprint (1-18)
  sprint: ObjectId("..."),         // Reference to Sprint document

  title: "User Registration System",
  moduleId: "1",                   // Still tracks which module
  moduleName: "Authentication & Authorization",

  priority: "critical",
  storyPoints: 5,
  status: "todo"
}
```

---

## 🔍 Lookup Examples

### Question: Which sprint is TASK-1.3 in?
**Answer:** Sprint 1 (the first number is the sprint number)

### Question: What's the 5th task in Sprint 2?
**Answer:** TASK-2.5

### Question: How many tasks are in Sprint 1?
**Answer:** Currently 5 tasks (TASK-1.1 through TASK-1.5)

---

## 📊 Comparison: Old vs New

### ❌ Old System (Module-Based)
```
TASK-1.1   (Module 1, Task 1) - Could be in any sprint
TASK-13.1  (Module 13, Task 1) - Could be in any sprint
```
**Problem:** Can't tell which sprint from the ID

### ✅ New System (Sprint-Based)
```
TASK-1.1   (Sprint 1, Task 1) - Definitely in Sprint 1
TASK-1.4   (Sprint 1, Task 4) - Definitely in Sprint 1
```
**Benefit:** Sprint number is IN the task ID!

---

## 🎯 Usage in Code

### Creating a New Task

```javascript
// For Sprint 3, 6th task
const newTask = {
  taskId: "TASK-3.6",
  taskNumber: "3.6",
  sprintNumber: 3,
  sprint: sprint3._id,
  title: "Implement Patient Search",
  moduleId: "3",
  moduleName: "Patient Management",
  storyPoints: 5
};
```

### Finding Tasks by Sprint

```javascript
// Get all Sprint 2 tasks
const sprint2Tasks = await DevelopmentTask.find({
  sprintNumber: 2
});
// Returns: TASK-2.1, TASK-2.2, TASK-2.3, etc.
```

### Getting Next Task Number

```javascript
// Get next task number for Sprint 5
const lastTask = await DevelopmentTask.find({ sprintNumber: 5 })
  .sort({ taskNumber: -1 })
  .limit(1);

// If last task was TASK-5.12, next is TASK-5.13
const nextTaskId = `TASK-5.${parseInt(lastTask.taskNumber.split('.')[1]) + 1}`;
```

---

## 🚀 API Endpoints

### Get Tasks by Sprint

```bash
# Get all tasks in Sprint 1
GET /api/sprint-task-map/sprint/1

Response:
{
  "taskIds": ["TASK-1.1", "TASK-1.2", "TASK-1.3", "TASK-1.4", "TASK-1.5"]
}
```

### Look Up Task's Sprint

```bash
# Which sprint is TASK-3.5 in?
GET /api/sprint-task-map/lookup/TASK-3.5

Response:
{
  "message": "✅ TASK-3.5 belongs to Sprint 3"
}
```

---

## 📈 Scalability

### Maximum Tasks Per Sprint
The system supports up to 999 tasks per sprint:
```
TASK-1.1 to TASK-1.999
TASK-2.1 to TASK-2.999
...
```

### Maximum Sprints
The system supports 18 sprints (currently planned):
```
Sprint 1 through Sprint 18
```

---

## ✅ Current Status

**Seeded:**
- ✅ 18 Sprints (SPRINT-001 to SPRINT-018)
- ✅ 5 Tasks in Sprint 1 (TASK-1.1 to TASK-1.5)

**To Be Added:**
- ⏳ Tasks for Sprints 2-18 (382 more tasks)

---

## 📝 Summary

### The Format is Simple:
```
TASK-{Sprint}.{Task}

Examples:
TASK-1.1  = Sprint 1, Task 1
TASK-2.3  = Sprint 2, Task 3
TASK-3.5  = Sprint 3, Task 5
TASK-10.7 = Sprint 10, Task 7
```

### Why This Works:
1. ✅ **Sprint number is visible** - You always know which sprint
2. ✅ **Sequential numbering** - Tasks numbered 1, 2, 3, 4... within each sprint
3. ✅ **No confusion** - Clear and intuitive
4. ✅ **Easy to manage** - Simple to add new tasks
5. ✅ **API friendly** - Easy to query by sprint

---

**Task Numbering System Complete!** 🎉

For API documentation, see:
- [SPRINT_TASK_RELATIONSHIP.md](SPRINT_TASK_RELATIONSHIP.md)
- [SPRINT_MANAGEMENT_API.md](SPRINT_MANAGEMENT_API.md)
