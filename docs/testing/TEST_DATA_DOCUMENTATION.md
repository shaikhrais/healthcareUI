# ExpoJane Test Data - Complete Documentation

**Version:** 1.0
**Date:** October 10, 2025
**Purpose:** Complete reference for all test data, parameters, and API endpoints

---

## 📋 Table of Contents

1. [Quick Start](#quick-start)
2. [Master Parameter List](#master-parameter-list)
3. [Test User Credentials](#test-user-credentials)
4. [Sample Test Data](#sample-test-data)
5. [API Endpoint Reference](#api-endpoint-reference)
6. [Seed Data Generator](#seed-data-generator)
7. [Excel/CSV Files](#excelcsv-files)

---

## 🚀 Quick Start

### Load Complete Test Data

```bash
cd expo-jane/backend
node seed-comprehensive-test-data.js
```

This will create:
- 7 Users (3 roles: Admin, Practitioner, Front Desk)
- 5 Patients
- 5 Treatments/Services
- 5 Appointments
- 3 Payment Records
- 3 Tasks

### Test Credentials

| Role | Email | Password | Access Level |
|------|-------|----------|--------------|
| Admin | admin@expojane.com | password123 | full_access |
| Manager | manager@expojane.com | password123 | admin_billing |
| Dr. Smith | dr.smith@expojane.com | doctor123 | practitioner_limited |
| Dr. Jones | dr.jones@expojane.com | doctor123 | practitioner_limited |
| Therapist | therapist@expojane.com | therapy123 | practitioner_limited |
| Front Desk | frontdesk@expojane.com | frontdesk123 | practitioner_frontdesk |
| Reception | reception@expojane.com | reception123 | practitioner_frontdesk |

---

## 📊 Master Parameter List

### File Location
- **CSV File:** `TEST_DATA_MASTER_LIST.csv`
- **Opens in:** Excel, Google Sheets, LibreOffice Calc

### Contents
Complete list of all API endpoints with:
- Category
- Endpoint path
- HTTP Method
- Required parameters
- Optional parameters
- Data types
- Example values
- Role requirements

**Total Endpoints Documented:** 60+

---

## 👥 Test User Credentials

### Admin Users

#### Admin (Full Access)
```json
{
  "email": "admin@expojane.com",
  "password": "password123",
  "firstName": "Admin",
  "lastName": "User",
  "role": "full_access"
}
```

#### Manager (Billing Admin)
```json
{
  "email": "manager@expojane.com",
  "password": "password123",
  "firstName": "Manager",
  "lastName": "Smith",
  "role": "admin_billing"
}
```

### Practitioners

#### Dr. Sarah Smith
```json
{
  "email": "dr.smith@expojane.com",
  "password": "doctor123",
  "firstName": "Sarah",
  "lastName": "Smith",
  "role": "practitioner_limited",
  "specialties": ["Sports Medicine", "Rehabilitation"],
  "licenseNumber": "LIC123456"
}
```

#### Dr. Michael Jones
```json
{
  "email": "dr.jones@expojane.com",
  "password": "doctor123",
  "firstName": "Michael",
  "lastName": "Jones",
  "role": "practitioner_limited",
  "specialties": ["Pediatrics", "Family Medicine"],
  "licenseNumber": "MD987654"
}
```

#### Emily Wilson (Therapist)
```json
{
  "email": "therapist@expojane.com",
  "password": "therapy123",
  "firstName": "Emily",
  "lastName": "Wilson",
  "role": "practitioner_limited",
  "specialties": ["Geriatrics", "Pain Management"],
  "licenseNumber": "PT456789"
}
```

### Front Desk Staff

#### Jessica Brown
```json
{
  "email": "frontdesk@expojane.com",
  "password": "frontdesk123",
  "firstName": "Jessica",
  "lastName": "Brown",
  "role": "practitioner_frontdesk"
}
```

#### Maria Garcia
```json
{
  "email": "reception@expojane.com",
  "password": "reception123",
  "firstName": "Maria",
  "lastName": "Garcia",
  "role": "practitioner_frontdesk"
}
```

---

## 🏥 Sample Test Data

### File Location
- **CSV File:** `TEST_DATA_SAMPLES.csv`
- **Opens in:** Excel, Google Sheets, LibreOffice Calc

### Patient Test Data

#### Patient 1: John Doe
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@email.com",
  "phone": "555-0101",
  "dateOfBirth": "1985-05-15",
  "gender": "Male",
  "address": {
    "street": "123 Main St",
    "city": "Springfield",
    "state": "IL",
    "zipCode": "62701",
    "country": "USA"
  },
  "insuranceInfo": {
    "provider": "Blue Cross",
    "policyNumber": "BC123456789",
    "groupNumber": "GRP123"
  },
  "emergencyContact": {
    "name": "Mary Doe",
    "relationship": "Spouse",
    "phone": "555-0201"
  },
  "medicalHistory": {
    "allergies": ["Penicillin"],
    "conditions": ["Diabetes"],
    "medications": ["Metformin"]
  }
}
```

#### Patient 2: Jane Smith
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane.smith@email.com",
  "phone": "555-0102",
  "dateOfBirth": "1990-08-22",
  "gender": "Female",
  "insuranceInfo": {
    "provider": "Aetna",
    "policyNumber": "AET987654321",
    "groupNumber": "GRP456"
  },
  "medicalHistory": {
    "allergies": ["Latex", "Nuts"],
    "conditions": ["Hypertension"],
    "medications": ["Lisinopril"]
  }
}
```

### Treatment/Service Test Data

| Name | Duration | Price | Category |
|------|----------|-------|----------|
| Massage Therapy | 60 min | $80.00 | Therapy |
| Physical Therapy | 45 min | $120.00 | Rehabilitation |
| Acupuncture | 30 min | $65.00 | Alternative Medicine |
| Initial Consultation | 30 min | $50.00 | Consultation |
| Follow-up Visit | 20 min | $40.00 | Consultation |

---

## 🔌 API Endpoint Reference

### Authentication Endpoints

#### POST /api/auth/register
**Purpose:** Create new user account

**Required Parameters:**
- `email` (String) - Valid email format
- `password` (String) - Min 6 characters
- `firstName` (String) - 1-50 characters
- `lastName` (String) - 1-50 characters

**Optional Parameters:**
- `role` (String) - Defaults to `full_access`

**Example:**
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@expojane.com",
    "password": "password123",
    "firstName": "New",
    "lastName": "User"
  }'
```

#### POST /api/auth/login
**Purpose:** Authenticate user and get token

**Required Parameters:**
- `email` (String)
- `password` (String)

**Example:**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@expojane.com",
    "password": "password123"
  }'
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "email": "admin@expojane.com",
    "firstName": "Admin",
    "lastName": "User",
    "role": "full_access"
  }
}
```

### Patient Endpoints

#### GET /api/patients
**Purpose:** Get all patients (paginated)

**Query Parameters:**
- `limit` (Number) - Results per page (default: 50, max: 100)
- `skip` (Number) - Pagination offset (default: 0)
- `search` (String) - Search by name or email

**Authentication:** Required (any authenticated user)

**Example:**
```bash
curl http://localhost:3001/api/patients?limit=10&skip=0 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### POST /api/patients
**Purpose:** Create new patient

**Required Parameters:**
- `firstName` (String)
- `lastName` (String)
- `email` (String)
- `phone` (String)

**Optional Parameters:**
- `dateOfBirth` (Date)
- `gender` (String)
- `address` (Object)
- `insuranceInfo` (Object)
- `emergencyContact` (Object)
- `medicalHistory` (Object)

**Example:**
```bash
curl -X POST http://localhost:3001/api/patients \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@email.com",
    "phone": "555-0101"
  }'
```

### Appointment Endpoints

#### POST /api/appointments
**Purpose:** Create new appointment

**Required Parameters:**
- `patientId` (ObjectId) - Must exist in database
- `practitionerId` (ObjectId) - Must exist in database
- `startTime` (DateTime) - ISO 8601 format
- `endTime` (DateTime) - ISO 8601 format
- `type` (String) - Appointment type

**Optional Parameters:**
- `status` (String) - Enum: scheduled, confirmed, completed, cancelled
- `notes` (String)
- `serviceId` (ObjectId)

**Example:**
```bash
curl -X POST http://localhost:3001/api/appointments \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "68e858a167be5a8c63d8714f",
    "practitionerId": "68e858a167be5a8c63d87150",
    "startTime": "2025-10-15T09:00:00Z",
    "endTime": "2025-10-15T10:00:00Z",
    "type": "Initial Consultation",
    "status": "scheduled"
  }'
```

---

## 🌱 Seed Data Generator

### Script Location
`expo-jane/backend/seed-comprehensive-test-data.js`

### Usage

#### Run Standalone
```bash
cd expo-jane/backend
node seed-comprehensive-test-data.js
```

#### Import as Module
```javascript
const seedDatabase = require('./seed-comprehensive-test-data');

// In your code
await seedDatabase();
```

### What It Creates

1. **7 Users**
   - 2 Admins (full_access, admin_billing)
   - 3 Practitioners (various specialties)
   - 2 Front Desk Staff

2. **5 Patients**
   - Complete medical records
   - Insurance information
   - Emergency contacts
   - Medical history

3. **5 Treatments/Services**
   - Various durations and prices
   - Different categories

4. **5 Appointments**
   - Today, tomorrow, and next week
   - Various statuses
   - Linked to patients and practitioners

5. **3 Payment Records**
   - Different payment methods
   - Various statuses

6. **3 Tasks**
   - Different priorities
   - Assigned to different staff

### Output Example
```
🌱 Starting comprehensive test data seeding...

🗑️  Clearing existing data...
✅ Existing data cleared

👥 Seeding users...
✅ Created 7 users:
   - admin@expojane.com (full_access)
   - manager@expojane.com (admin_billing)
   - dr.smith@expojane.com (practitioner_limited)
   ...

╔════════════════════════════════════════════════╗
║     TEST DATA SEEDING COMPLETED SUCCESSFULLY    ║
╠════════════════════════════════════════════════╣
║  Users:        7 created                          ║
║  Patients:     5 created                          ║
║  Treatments:   5 created                          ║
║  Appointments: 5 created                          ║
║  Payments:     3 created                          ║
║  Tasks:        3 created                          ║
╚════════════════════════════════════════════════╝
```

---

## 📁 Excel/CSV Files

### TEST_DATA_MASTER_LIST.csv

**Purpose:** Complete API endpoint reference
**Columns:**
- Category
- Endpoint
- Method
- Required Parameters
- Optional Parameters
- Data Type
- Example Value
- Description
- Role Required

**Total Rows:** 60+

**How to Use:**
1. Open in Excel/Google Sheets
2. Filter by Category to find endpoints
3. Sort by Role Required for permission testing
4. Use Example Value column for test data

### TEST_DATA_SAMPLES.csv

**Purpose:** Sample data for all entities
**Columns:**
- Data Category
- Field Name
- Required
- Data Type
- Format/Validation
- Example Value 1
- Example Value 2
- Example Value 3
- Description
- Notes

**Total Rows:** 100+

**How to Use:**
1. Open in Excel/Google Sheets
2. Filter by Data Category (User, Patient, Appointment, etc.)
3. Copy example values for testing
4. Reference validation rules

---

## 🔍 Testing Workflows

### Complete User Registration & Login Test

```bash
# 1. Register new user
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@email.com",
    "password": "test123",
    "firstName": "Test",
    "lastName": "User"
  }'

# 2. Login to get token
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@email.com",
    "password": "test123"
  }'

# 3. Use token to access protected endpoint
curl http://localhost:3001/api/patients \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Complete Patient Workflow

```bash
# 1. Create patient
TOKEN="your_admin_token"

curl -X POST http://localhost:3001/api/patients \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "Patient",
    "email": "testpatient@email.com",
    "phone": "555-9999"
  }'

# 2. Get patient ID from response, then create appointment
PATIENT_ID="returned_patient_id"
PRACTITIONER_ID="68e858a167be5a8c63d87150"

curl -X POST http://localhost:3001/api/appointments \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "'$PATIENT_ID'",
    "practitionerId": "'$PRACTITIONER_ID'",
    "startTime": "2025-10-20T10:00:00Z",
    "endTime": "2025-10-20T11:00:00Z",
    "type": "Initial Consultation"
  }'
```

---

## 📝 Notes

### ObjectId Format
MongoDB ObjectIds are 24-character hexadecimal strings:
- Example: `68e858a167be5a8c63d8714f`
- Generated automatically on creation
- Used for all document references

### Date Formats
- ISO 8601: `2025-10-15T09:00:00Z`
- Simple Date: `YYYY-MM-DD` (e.g., `2025-10-15`)

### Role Hierarchy
1. `full_access` - Full system access (Admin)
2. `admin_billing` - Admin + Billing access (Manager)
3. `practitioner_limited` - Clinical access (Doctors, Therapists)
4. `practitioner_frontdesk` - Front desk operations (Reception)

### Query Parameter Patterns
- Pagination: `?limit=50&skip=0`
- Date Range: `?startDate=2025-01-01&endDate=2025-12-31`
- Filtering: `?status=active&role=practitioner`
- Search: `?search=John`

---

## 🔗 Related Documentation

- **API Documentation:** http://localhost:3001/api-docs/
- **Test Results:** `FINAL_TEST_REPORT.md`
- **Console Errors:** `CONSOLE_ERRORS_FIXED.md`
- **Test Framework:** `expojane-python-tests/README.md`

---

**Last Updated:** October 10, 2025
**Maintained By:** ExpoJane Testing Team
