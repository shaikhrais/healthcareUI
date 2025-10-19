# ExpoJane - Complete Role System Documentation

**Version:** 3.0
**Date:** October 10, 2025
**Total Roles:** 13

---

## 📋 Quick Reference

### All 13 Roles (Highest to Lowest Access)

| # | Role | Code | Level | Key Feature |
|---|------|------|-------|-------------|
| 1 | Owner | `owner` | 13 | Highest authority - Practice ownership |
| 2 | Full Access | `full_access` | 12 | Complete system control |
| 3 | Admin Billing | `admin_billing` | 11 | Billing & administration |
| 4 | Admin Scheduling | `admin_scheduling` | 10 | Schedule management |
| 5 | Admin Reports | `admin_reports` | 9 | Analytics & reporting |
| 6 | Practitioner/Front Desk | `practitioner_frontdesk` | 8 | Combined duties |
| 7 | Practitioner Limited | `practitioner_limited` | 7 | Strict confidentiality |
| 8 | Front Desk Only | `frontdesk_only` | 6 | Reception duties |
| 9 | Billing Only | `billing_only` | 5 | Payment processing |
| 10 | Scheduler Only | `scheduler_only` | 4 | Appointment coordination |
| 11 | Support Staff | `support_staff` | 3 | Basic support |
| 12 | Patient | `patient` | 2 | Patient portal |
| 13 | No Access | `no_access` | 1 | Deactivated |

---

## 🔐 Test Credentials

All test accounts use password: `password123`

```
Owner:             owner@expojane.com
Full Access:       admin@expojane.com
Admin Billing:     billing.admin@expojane.com
Admin Scheduling:  scheduling.admin@expojane.com
Admin Reports:     reports.admin@expojane.com
Pract/Front Desk:  practitioner.frontdesk@expojane.com
Practitioner:      dr.limited@expojane.com
Front Desk:        frontdesk@expojane.com
Billing:           billing.specialist@expojane.com
Scheduler:         scheduler@expojane.com
Support:           support@expojane.com
Patient:           patient.portal@expojane.com
No Access:         no.access@expojane.com
```

---

## 👑 OWNERSHIP & ADMINISTRATIVE ROLES

### 1. Owner (`owner`)

**Hierarchy Level:** 13 (Highest Authority)

**Description:**
Practice Owner with the highest level of authority over all operations. This role has exclusive access to critical practice management functions including staff role management and practice data deletion. Only the practice owner or founders should have this role.

**Permissions:**
- ✅ ALL permissions from Full Access role
- ✅ Manage staff roles and permissions (EXCLUSIVE)
- ✅ Delete practice data (EXCLUSIVE)
- ✅ View all staff members' invoices, schedules, and patients
- ✅ Access to all clinic settings and configurations
- ✅ Manage all aspects of the practice
- ✅ Create, edit, delete any record
- ✅ Access billing and financial reports
- ✅ View and manage all appointments
- ✅ Full access to reports and analytics
- ✅ Cannot be restricted by other roles

**Default Toggles:**
- Access Billing: ✅ Enabled
- View Charts Shared: ✅ Enabled
- Manage Shifts: ✅ Enabled

**Use Cases:**
- Practice owners
- Founding partners
- Highest authority personnel
- Business owners

**API Endpoints Access:** ALL (includes exclusive endpoints for role management and critical data operations)

**Special Notes:**
- Only owners can manage other staff roles
- Only owners can delete practice-wide data
- This role should be assigned sparingly to maintain security
- Typically only 1-2 people in a practice should have this role

---

### 2. Full Access (`full_access`)

**Hierarchy Level:** 12

**Description:**
Complete administrative control over the entire system. This role has unrestricted access to all features, settings, and data across the practice, except for owner-exclusive functions.

**Permissions:**
- ✅ View all staff members' invoices, schedules, and patients
- ✅ Access to all clinic settings and configurations
- ✅ Manage all aspects of the practice
- ✅ Create, edit, delete any record
- ✅ Access billing and financial reports
- ✅ View and manage all appointments
- ✅ Full access to reports and analytics
- ❌ Cannot manage staff roles (owner only)
- ❌ Cannot delete practice data (owner only)

**Default Toggles:**
- Access Billing: ✅ Enabled
- View Charts Shared: ✅ Enabled
- Manage Shifts: ✅ Enabled

**Use Cases:**
- Clinic administrators
- Managing partners
- Practice managers
- Operations directors

**API Endpoints Access:** ALL (except owner-exclusive endpoints)

---

### 3. Admin Billing (`admin_billing`)

**Hierarchy Level:** 11

**Description:**
Administrative role with focus on billing and practice management. Can handle all financial aspects and clinic-wide settings.

**Permissions:**
- ✅ Access to billing and clinic-wide settings
- ✅ Create and manage Tags, Treatments, Products, Packages, Memberships
- ✅ View all staff invoices and reports
- ✅ Manage clinic-wide data
- ✅ View all patient records
- ✅ Process payments for all practitioners
- ✅ Generate financial reports
- ❌ Cannot log clinical notes (unless also a practitioner)

**Default Toggles:**
- Access Billing: ✅ Enabled
- View Charts Shared: ✅ Enabled
- Manage Shifts: ✅ Enabled

**Use Cases:**
- Office managers
- Billing administrators
- Bookkeepers
- Practice managers

**Key Endpoints:**
- `/api/billing/*` - Full access
- `/api/payments/*` - Full access
- `/api/reports/*` - Full access
- `/api/patients/*` - Read/Write
- `/api/settings/*` - Full access

---

### 4. Admin Scheduling (`admin_scheduling`)

**Hierarchy Level:** 10

**Description:**
Specialized administrative role for managing schedules, shifts, and appointments across the practice.

**Permissions:**
- ✅ View and manage all practitioners' schedules
- ✅ Create, edit, delete shifts for any practitioner
- ✅ Handle schedule conflicts and coordination
- ✅ View all patient appointments
- ✅ Access clinic settings (scheduling-related)
- ✅ View all staff availability
- ❌ Limited billing access (unless permission enabled)
- ❌ Cannot access financial reports

**Default Toggles:**
- Access Billing: ❌ Disabled (can be enabled)
- View Charts Shared: ✅ Enabled
- Manage Shifts: ✅ Enabled

**Use Cases:**
- Scheduling coordinators
- Appointment managers
- Schedule administrators

**Key Endpoints:**
- `/api/schedule/*` - Full access
- `/api/appointments/*` - Full access
- `/api/shifts/*` - Full access
- `/api/staff` - Read access
- `/api/patients` - Read/Write

---

### 5. Admin Reports (`admin_reports`)

**Hierarchy Level:** 9

**Description:**
Administrative role focused on analytics, reporting, and business intelligence.

**Permissions:**
- ✅ Access all reports and analytics
- ✅ View practice-wide statistics
- ✅ Generate custom reports
- ✅ Export data for analysis
- ✅ View all patient and appointment data
- ✅ Access billing reports (read-only unless permission enabled)
- ❌ Cannot manage shifts (unless permission enabled)
- ❌ Limited editing capabilities

**Default Toggles:**
- Access Billing: ✅ Enabled (read-only)
- View Charts Shared: ✅ Enabled
- Manage Shifts: ❌ Disabled

**Use Cases:**
- Business analysts
- Practice managers
- Quality assurance staff
- Compliance officers

**Key Endpoints:**
- `/api/reports/*` - Full access
- `/api/analytics/*` - Full access
- `/api/patients` - Read access
- `/api/appointments` - Read access
- `/api/billing` - Read access

---

## 🏥 PRACTITIONER ROLES

### 6. Practitioner/Front Desk (`practitioner_frontdesk`)

**Hierarchy Level:** 8

**Description:**
Combined role for practitioners who also handle front desk responsibilities. Common in small practices.

**Permissions:**
- ✅ View and edit all patient profiles
- ✅ View other staff profiles (limited info)
- ✅ View other practitioners' schedules at own location
- ✅ Process payments for other practitioners' appointments
- ✅ Schedule appointments for any practitioner
- ✅ Check-in patients
- ✅ Create and manage own clinical notes
- ✅ Optional: Access billing
- ✅ Optional: View shared charts

**Default Toggles:**
- Access Billing: ⚙️ Optional
- View Charts Shared: ⚙️ Optional
- Manage Shifts: ❌ Disabled

**Use Cases:**
- Practitioners in small clinics
- Multi-role staff members
- Solo practitioners with reception duties

**Key Endpoints:**
- `/api/patients/*` - Full access
- `/api/appointments/*` - Full access
- `/api/clinical-notes/*` - Full access (own patients)
- `/api/checkin/*` - Full access
- `/api/schedule/*` - Read all, Edit own

---

### 7. Practitioner Limited (`practitioner_limited`)

**Hierarchy Level:** 7

**Description:**
Basic practitioner role with strict patient confidentiality. Can only access own patients.

**Permissions:**
- ✅ View ONLY own patients (with past or future appointments)
- ✅ View contacts who have relationships with own patients
- ✅ Create and manage clinical notes for own patients
- ✅ Schedule appointments for own patients
- ✅ View own schedule only
- ❌ Cannot view other practitioners' patients
- ❌ Cannot view other practitioners' schedules
- ❌ Cannot access billing (unless permission enabled)
- ❌ Restricted settings access

**Default Toggles:**
- Access Billing: ❌ Disabled
- View Charts Shared: ❌ Disabled
- Manage Shifts: ❌ Disabled

**Use Cases:**
- Locum practitioners
- Contract staff
- Practitioners requiring strict confidentiality
- Independent contractors

**Key Endpoints:**
- `/api/patients` - Own patients only
- `/api/appointments` - Own appointments only
- `/api/clinical-notes` - Own notes only
- `/api/schedule` - Own schedule only

---

## 🔧 SPECIALIZED STAFF ROLES

### 8. Front Desk Only (`frontdesk_only`)

**Hierarchy Level:** 6

**Description:**
Reception staff without practitioner responsibilities. Handles patient management and appointments.

**Permissions:**
- ✅ View and edit all patient profiles
- ✅ Schedule appointments for any practitioner
- ✅ Check-in patients
- ✅ View all practitioners' schedules
- ✅ Process check-in workflow
- ✅ Manage patient files and documents
- ✅ Optional: Process payments
- ❌ Cannot create clinical notes
- ❌ Cannot manage practitioner shifts
- ❌ Cannot access reports

**Default Toggles:**
- Access Billing: ⚙️ Optional
- View Charts Shared: ❌ Disabled
- Manage Shifts: ❌ Disabled

**Use Cases:**
- Receptionists
- Patient coordinators
- Check-in staff
- Front office administrators

**Key Endpoints:**
- `/api/patients/*` - Full access
- `/api/appointments/*` - Create, Read, Update
- `/api/checkin/*` - Full access
- `/api/schedule/*` - Read access
- `/api/waitlist/*` - Full access

---

### 9. Billing Only (`billing_only`)

**Hierarchy Level:** 5

**Description:**
Specialized role for billing and payment processing only. No clinical or patient management access.

**Permissions:**
- ✅ Process payments and refunds
- ✅ Manage insurance claims
- ✅ View billing records
- ✅ Generate invoices
- ✅ Handle payment methods
- ❌ Cannot view patient clinical information
- ❌ Cannot schedule appointments
- ❌ Cannot access patient records
- ❌ Cannot view schedules

**Default Toggles:**
- Access Billing: ✅ Enabled
- View Charts Shared: ❌ Disabled
- Manage Shifts: ❌ Disabled

**Use Cases:**
- Billing specialists
- Payment processors
- Insurance coordinators
- Accounts receivable staff

**Key Endpoints:**
- `/api/billing/*` - Full access
- `/api/payments/*` - Full access
- `/api/insurance/*` - Full access
- `/api/patients` - Limited (billing info only)

---

### 10. Scheduler Only (`scheduler_only`)

**Hierarchy Level:** 4

**Description:**
Dedicated scheduling and appointment coordination role without patient record access.

**Permissions:**
- ✅ View all practitioners' schedules
- ✅ Schedule appointments for any practitioner
- ✅ Manage shifts and availability
- ✅ Handle waitlist
- ✅ Coordinate appointments
- ❌ Cannot view patient details beyond basic info
- ❌ Cannot check-in patients
- ❌ Cannot access billing
- ❌ Cannot view clinical notes

**Default Toggles:**
- Access Billing: ❌ Disabled
- View Charts Shared: ❌ Disabled
- Manage Shifts: ✅ Enabled

**Use Cases:**
- Appointment coordinators
- Scheduling assistants
- Call center staff
- Remote schedulers

**Key Endpoints:**
- `/api/schedule/*` - Full access
- `/api/appointments/*` - Create, Read, Update
- `/api/shifts/*` - Full access
- `/api/waitlist/*` - Full access
- `/api/patients` - Read (name, phone, email only)

---

### 11. Support Staff (`support_staff`)

**Hierarchy Level:** 3

**Description:**
Basic support role with minimal access. Primarily for check-in and basic patient assistance.

**Permissions:**
- ✅ Check-in patients
- ✅ View today's appointment list
- ✅ Basic patient lookup (name, phone)
- ❌ Cannot schedule appointments
- ❌ Cannot edit patient records
- ❌ Cannot access billing
- ❌ Cannot view schedules
- ❌ Cannot view clinical notes

**Default Toggles:**
- Access Billing: ❌ Disabled
- View Charts Shared: ❌ Disabled
- Manage Shifts: ❌ Disabled

**Use Cases:**
- Support staff
- Assistants
- Volunteers
- Student helpers

**Key Endpoints:**
- `/api/checkin/*` - Limited access
- `/api/appointments/today` - Read access
- `/api/patients` - Read (basic info only)

---

## 🚫 LIMITED ACCESS ROLES

### 12. Patient (`patient`)

**Hierarchy Level:** 2

**Description:**
Patient portal access for self-service booking and record viewing.

**Permissions:**
- ✅ View own appointment history
- ✅ Book own appointments (if enabled)
- ✅ View own medical records
- ✅ Update own contact information
- ✅ Manage own preferences
- ❌ No staff or administrative access
- ❌ Cannot view other patients
- ❌ Cannot access clinic data

**Default Toggles:**
- All disabled (not applicable)

**Use Cases:**
- Patients using online portal
- Self-booking patients
- Patient record access

**Key Endpoints:**
- `/api/public/booking/*` - Create appointments
- `/api/patients/me` - Own record only
- `/api/appointments/mine` - Own appointments only

---

### 13. No Access (`no_access`)

**Hierarchy Level:** 1 (Lowest)

**Description:**
Deactivated or former staff with no system access. Account exists but cannot perform any actions.

**Permissions:**
- ❌ No administrative access
- ❌ No patient access
- ❌ No data visibility
- ❌ Cannot log in to staff portal

**Use Cases:**
- Former staff members
- Deactivated accounts
- Suspended users

**Key Endpoints:**
- None (authentication denied)

---

## 📊 Permission Matrix

| Permission | Full | Admin Bill | Admin Sched | Admin Rep | Pract/FD | Pract Ltd | FD Only | Bill Only | Sched Only | Support | Patient | No Access |
|------------|------|------------|-------------|-----------|----------|-----------|---------|-----------|------------|---------|---------|-----------|
| View All Patients | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Edit All Patients | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| View All Schedules | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ |
| Manage Shifts | ✅ | ✅ | ✅ | ❌* | ❌* | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| Access Billing | ✅ | ✅ | ❌* | ✅ | ❌* | ❌* | ❌* | ✅ | ❌ | ❌ | ❌ | ❌ |
| Process Payments | ✅ | ✅ | ❌* | ❌* | ❌* | ❌ | ❌* | ✅ | ❌ | ❌ | ❌ | ❌ |
| View Reports | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Schedule Appts | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ✅ | ❌ |
| Check-in Patients | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ |
| Clinical Notes | ✅* | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Manage Settings | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

*✅ = Always enabled
*❌ = Always disabled
*❌* = Disabled by default, can be enabled via permission toggle
*✅* = Enabled by default, can be disabled via permission toggle

---

## 🔄 Role Assignment Guide

### When to Use Each Role

**Full Access:**
- Practice owner
- Primary administrator
- Someone who needs complete control

**Admin Billing:**
- Office manager who handles money
- Bookkeeper
- Billing coordinator

**Admin Scheduling:**
- Dedicated scheduling coordinator
- Multi-location scheduler
- Appointment manager

**Admin Reports:**
- Business analyst
- Practice consultant
- Quality assurance manager

**Practitioner/Front Desk:**
- Solo practitioner
- Small clinic practitioner
- Multi-role staff

**Practitioner Limited:**
- Contract practitioner
- Locum staff
- Practitioner needing strict confidentiality

**Front Desk Only:**
- Receptionist
- Check-in staff
- Patient coordinator

**Billing Only:**
- Dedicated billing specialist
- Insurance coordinator
- Accounts receivable clerk

**Scheduler Only:**
- Appointment booking staff
- Call center staff
- Remote schedulers

**Support Staff:**
- Assistants
- Volunteers
- Student helpers

**Patient:**
- Anyone booking online
- Patient portal users

**No Access:**
- Former employees
- Suspended accounts

---

## 🚀 Quick Start

### Seed All 12 Roles

```bash
cd expo-jane/backend
node seed-all-roles-data.js
```

### Test Role-Based Access

```bash
# Login as specific role
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "frontdesk@expojane.com",
    "password": "password123"
  }'

# Use returned token for requests
curl http://localhost:3001/api/patients \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 📝 Testing Matrix

Use the provided CSV file `ALL_ROLES_COMPLETE_LIST.csv` for:
- Permission testing
- Role validation
- Access control verification
- Integration testing

---

**Last Updated:** October 10, 2025
**Total Roles:** 12
**Status:** Production Ready
