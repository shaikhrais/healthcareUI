# Master Test Case List - ExpoJane

## Overview
Comprehensive list of all test cases needed for ExpoJane role-based healthcare management system.

---

## Test Organization Strategy

### Recommended Structure: **Hybrid Approach**
Combine **Feature/Module** + **Role** organization for maximum clarity.

```
tests/
├── 01_authentication/          # Auth-related tests
├── 02_roles/                   # Role-specific workflows
├── 03_modules/                 # Feature/module tests
│   ├── appointments/
│   ├── patients/
│   ├── billing/
│   ├── clinical_notes/
│   ├── schedule/
│   └── ...
├── 04_integration/             # Cross-module tests
├── 05_api/                     # API/Backend tests
└── 06_ui/                      # UI-specific tests
```

---

## Complete Test Case Inventory

### 📊 Test Statistics
- **Total Test Categories**: 15
- **Total Test Cases**: 180+
- **Roles to Test**: 12
- **Modules to Test**: 20
- **API Endpoints**: 171

---

## 1. AUTHENTICATION TESTS (Category: authentication/)

### 1.1 Login Tests
- [ ] TC_AUTH_001: Valid login - Owner role
- [ ] TC_AUTH_002: Valid login - Full Access role
- [ ] TC_AUTH_003: Valid login - Admin Billing role
- [ ] TC_AUTH_004: Valid login - Admin Scheduling role
- [ ] TC_AUTH_005: Valid login - Admin Reports role
- [ ] TC_AUTH_006: Valid login - Practitioner FrontDesk role
- [ ] TC_AUTH_007: Valid login - Practitioner Limited role
- [ ] TC_AUTH_008: Valid login - FrontDesk Only role
- [ ] TC_AUTH_009: Valid login - Billing Only role
- [ ] TC_AUTH_010: Valid login - Scheduler Only role
- [ ] TC_AUTH_011: Valid login - Support Staff role
- [ ] TC_AUTH_012: Valid login - Patient role
- [ ] TC_AUTH_013: Invalid email format
- [ ] TC_AUTH_014: Invalid password
- [ ] TC_AUTH_015: Non-existent user
- [ ] TC_AUTH_016: Empty email field
- [ ] TC_AUTH_017: Empty password field
- [ ] TC_AUTH_018: SQL injection attempt
- [ ] TC_AUTH_019: XSS attempt in login
- [ ] TC_AUTH_020: Login with special characters

### 1.2 Registration Tests
- [ ] TC_REG_001: Valid registration - all fields
- [ ] TC_REG_002: Duplicate email registration
- [ ] TC_REG_003: Weak password validation
- [ ] TC_REG_004: Missing required fields
- [ ] TC_REG_005: Invalid email format
- [ ] TC_REG_006: Password mismatch
- [ ] TC_REG_007: Special characters in name

### 1.3 Session Management
- [ ] TC_SESS_001: Session persists after page refresh
- [ ] TC_SESS_002: Session timeout after inactivity
- [ ] TC_SESS_003: Logout clears session
- [ ] TC_SESS_004: Multiple device login
- [ ] TC_SESS_005: Token expiration handling
- [ ] TC_SESS_006: Remember me functionality

### 1.4 Password Reset
- [ ] TC_PWD_001: Request password reset
- [ ] TC_PWD_002: Reset with valid token
- [ ] TC_PWD_003: Reset with expired token
- [ ] TC_PWD_004: Reset with invalid token
- [ ] TC_PWD_005: Change password while logged in

**Subtotal: 38 test cases**

---

## 2. ROLE-BASED ACCESS CONTROL (Category: roles/)

### 2.1 Owner Role Tests
- [ ] TC_ROLE_OWNER_001: Access all features
- [ ] TC_ROLE_OWNER_002: Manage staff roles
- [ ] TC_ROLE_OWNER_003: Access system settings
- [ ] TC_ROLE_OWNER_004: View security dashboard
- [ ] TC_ROLE_OWNER_005: Delete practice data
- [ ] TC_ROLE_OWNER_006: View all reports
- [ ] TC_ROLE_OWNER_007: Manage billing
- [ ] TC_ROLE_OWNER_008: Access clinical notes

### 2.2 Full Access Role Tests
- [ ] TC_ROLE_FA_001: Access most features
- [ ] TC_ROLE_FA_002: Cannot manage owner accounts
- [ ] TC_ROLE_FA_003: Cannot delete practice data
- [ ] TC_ROLE_FA_004: View all patients
- [ ] TC_ROLE_FA_005: Access reports
- [ ] TC_ROLE_FA_006: Manage appointments
- [ ] TC_ROLE_FA_007: Access billing

### 2.3 Admin Billing Role Tests
- [ ] TC_ROLE_AB_001: Process payments
- [ ] TC_ROLE_AB_002: Submit insurance claims
- [ ] TC_ROLE_AB_003: View financial reports
- [ ] TC_ROLE_AB_004: Cannot access clinical notes
- [ ] TC_ROLE_AB_005: Cannot manage schedule
- [ ] TC_ROLE_AB_006: Cannot access staff settings
- [ ] TC_ROLE_AB_007: View patient demographics only

### 2.4 Admin Scheduling Role Tests
- [ ] TC_ROLE_AS_001: Book appointments for all practitioners
- [ ] TC_ROLE_AS_002: Manage waitlist
- [ ] TC_ROLE_AS_003: Set practitioner shifts
- [ ] TC_ROLE_AS_004: Cannot access billing
- [ ] TC_ROLE_AS_005: Cannot access clinical notes
- [ ] TC_ROLE_AS_006: View scheduling reports only

### 2.5 Admin Reports Role Tests
- [ ] TC_ROLE_AR_001: Generate all reports
- [ ] TC_ROLE_AR_002: Access analytics dashboard
- [ ] TC_ROLE_AR_003: Export data
- [ ] TC_ROLE_AR_004: Schedule automated reports
- [ ] TC_ROLE_AR_005: Cannot edit billing
- [ ] TC_ROLE_AR_006: Cannot edit schedule

### 2.6 Practitioner FrontDesk Role Tests
- [ ] TC_ROLE_PFD_001: Check in patients
- [ ] TC_ROLE_PFD_002: Create clinical notes
- [ ] TC_ROLE_PFD_003: Sign own notes
- [ ] TC_ROLE_PFD_004: View shared charts
- [ ] TC_ROLE_PFD_005: Book appointments
- [ ] TC_ROLE_PFD_006: Cannot access billing
- [ ] TC_ROLE_PFD_007: Cannot manage staff

### 2.7 Practitioner Limited Role Tests
- [ ] TC_ROLE_PL_001: View own schedule only
- [ ] TC_ROLE_PL_002: Access assigned patients only
- [ ] TC_ROLE_PL_003: Create own clinical notes
- [ ] TC_ROLE_PL_004: Cannot view all patients
- [ ] TC_ROLE_PL_005: Cannot access billing
- [ ] TC_ROLE_PL_006: Cannot check in patients

### 2.8 FrontDesk Only Role Tests
- [ ] TC_ROLE_FD_001: Check in patients
- [ ] TC_ROLE_FD_002: Book appointments
- [ ] TC_ROLE_FD_003: Manage waitlist
- [ ] TC_ROLE_FD_004: Cannot access clinical notes
- [ ] TC_ROLE_FD_005: Cannot access billing
- [ ] TC_ROLE_FD_006: View patient demographics only

### 2.9 Billing Only Role Tests
- [ ] TC_ROLE_BO_001: Process payments
- [ ] TC_ROLE_BO_002: Generate invoices
- [ ] TC_ROLE_BO_003: View payment history
- [ ] TC_ROLE_BO_004: Cannot access schedule
- [ ] TC_ROLE_BO_005: Cannot access clinical notes
- [ ] TC_ROLE_BO_006: View patient billing info only

### 2.10 Scheduler Only Role Tests
- [ ] TC_ROLE_SO_001: Book appointments
- [ ] TC_ROLE_SO_002: Manage waitlist
- [ ] TC_ROLE_SO_003: View schedules
- [ ] TC_ROLE_SO_004: Cannot access billing
- [ ] TC_ROLE_SO_005: Cannot access clinical notes

### 2.11 Support Staff Role Tests
- [ ] TC_ROLE_SS_001: View assigned tasks
- [ ] TC_ROLE_SS_002: Complete tasks
- [ ] TC_ROLE_SS_003: Send task messages
- [ ] TC_ROLE_SS_004: Cannot access schedule
- [ ] TC_ROLE_SS_005: Cannot access patients

### 2.12 Patient Role Tests
- [ ] TC_ROLE_PAT_001: Book own appointments
- [ ] TC_ROLE_PAT_002: View own records
- [ ] TC_ROLE_PAT_003: Message practice
- [ ] TC_ROLE_PAT_004: Pay invoices
- [ ] TC_ROLE_PAT_005: Cannot access other patients
- [ ] TC_ROLE_PAT_006: Cannot access practice management

**Subtotal: 78 test cases**

---

## 3. NAVIGATION TESTS (Category: ui/navigation/)

- [ ] TC_NAV_001: Owner sees all menu items
- [ ] TC_NAV_002: Full Access sees correct menu
- [ ] TC_NAV_003: Admin Billing sees billing menu
- [ ] TC_NAV_004: Admin Scheduling sees schedule menu
- [ ] TC_NAV_005: Admin Reports sees reports menu
- [ ] TC_NAV_006: Practitioner FD sees clinical menu
- [ ] TC_NAV_007: Practitioner Limited sees limited menu
- [ ] TC_NAV_008: FrontDesk Only sees reception menu
- [ ] TC_NAV_009: Billing Only sees billing menu
- [ ] TC_NAV_010: Scheduler Only sees schedule menu
- [ ] TC_NAV_011: Support Staff sees tasks menu
- [ ] TC_NAV_012: Patient sees portal menu
- [ ] TC_NAV_013: Menu items are clickable
- [ ] TC_NAV_014: Active menu item highlighted
- [ ] TC_NAV_015: Breadcrumb navigation works

**Subtotal: 15 test cases**

---

## 4. APPOINTMENT MODULE (Category: modules/appointments/)

### 4.1 Create Appointment
- [ ] TC_APT_CREATE_001: Create valid appointment
- [ ] TC_APT_CREATE_002: Select patient from list
- [ ] TC_APT_CREATE_003: Select practitioner
- [ ] TC_APT_CREATE_004: Select treatment/service
- [ ] TC_APT_CREATE_005: Set date and time
- [ ] TC_APT_CREATE_006: Add notes
- [ ] TC_APT_CREATE_007: Validate required fields
- [ ] TC_APT_CREATE_008: Check for conflicts
- [ ] TC_APT_CREATE_009: Create recurring appointment
- [ ] TC_APT_CREATE_010: Double booking prevention

### 4.2 View Appointment
- [ ] TC_APT_VIEW_001: View appointment details
- [ ] TC_APT_VIEW_002: View appointment list
- [ ] TC_APT_VIEW_003: Filter by date
- [ ] TC_APT_VIEW_004: Filter by practitioner
- [ ] TC_APT_VIEW_005: Filter by status
- [ ] TC_APT_VIEW_006: Search appointments
- [ ] TC_APT_VIEW_007: Calendar view
- [ ] TC_APT_VIEW_008: List view

### 4.3 Edit Appointment
- [ ] TC_APT_EDIT_001: Update appointment time
- [ ] TC_APT_EDIT_002: Change practitioner
- [ ] TC_APT_EDIT_003: Update notes
- [ ] TC_APT_EDIT_004: Change status
- [ ] TC_APT_EDIT_005: Reschedule
- [ ] TC_APT_EDIT_006: Edit validation

### 4.4 Cancel Appointment
- [ ] TC_APT_CANCEL_001: Cancel appointment
- [ ] TC_APT_CANCEL_002: Cancel with reason
- [ ] TC_APT_CANCEL_003: No-show appointment
- [ ] TC_APT_CANCEL_004: Cancel notification

**Subtotal: 28 test cases**

---

## 5. PATIENT MODULE (Category: modules/patients/)

### 5.1 Create Patient
- [ ] TC_PAT_CREATE_001: Create with all required fields
- [ ] TC_PAT_CREATE_002: Add demographics
- [ ] TC_PAT_CREATE_003: Add contact info
- [ ] TC_PAT_CREATE_004: Add insurance info
- [ ] TC_PAT_CREATE_005: Add medical history
- [ ] TC_PAT_CREATE_006: Add emergency contact
- [ ] TC_PAT_CREATE_007: Duplicate check
- [ ] TC_PAT_CREATE_008: Field validation

### 5.2 View Patient
- [ ] TC_PAT_VIEW_001: View patient profile
- [ ] TC_PAT_VIEW_002: View medical history
- [ ] TC_PAT_VIEW_003: View appointment history
- [ ] TC_PAT_VIEW_004: View billing info
- [ ] TC_PAT_VIEW_005: View clinical notes
- [ ] TC_PAT_VIEW_006: Search patients
- [ ] TC_PAT_VIEW_007: Filter patients
- [ ] TC_PAT_VIEW_008: Patient list pagination

### 5.3 Edit Patient
- [ ] TC_PAT_EDIT_001: Update demographics
- [ ] TC_PAT_EDIT_002: Update contact info
- [ ] TC_PAT_EDIT_003: Update insurance
- [ ] TC_PAT_EDIT_004: Update medical history
- [ ] TC_PAT_EDIT_005: Update emergency contact
- [ ] TC_PAT_EDIT_006: Edit validation

### 5.4 Delete Patient
- [ ] TC_PAT_DELETE_001: Soft delete patient
- [ ] TC_PAT_DELETE_002: Cannot delete with appointments
- [ ] TC_PAT_DELETE_003: Restore deleted patient

**Subtotal: 23 test cases**

---

## 6. BILLING MODULE (Category: modules/billing/)

### 6.1 Payment Processing
- [ ] TC_BILL_PAY_001: Process cash payment
- [ ] TC_BILL_PAY_002: Process credit card payment
- [ ] TC_BILL_PAY_003: Process debit payment
- [ ] TC_BILL_PAY_004: Process check payment
- [ ] TC_BILL_PAY_005: Partial payment
- [ ] TC_BILL_PAY_006: Full payment
- [ ] TC_BILL_PAY_007: Overpayment handling
- [ ] TC_BILL_PAY_008: Generate receipt

### 6.2 Invoice Management
- [ ] TC_BILL_INV_001: Create invoice
- [ ] TC_BILL_INV_002: View invoice
- [ ] TC_BILL_INV_003: Edit invoice
- [ ] TC_BILL_INV_004: Send invoice via email
- [ ] TC_BILL_INV_005: Print invoice
- [ ] TC_BILL_INV_006: Invoice status tracking

### 6.3 Insurance Claims
- [ ] TC_BILL_INS_001: Verify insurance
- [ ] TC_BILL_INS_002: Submit claim
- [ ] TC_BILL_INS_003: Track claim status
- [ ] TC_BILL_INS_004: Process claim response
- [ ] TC_BILL_INS_005: Batch claim submission

**Subtotal: 19 test cases**

---

## 7. CLINICAL NOTES MODULE (Category: modules/clinical_notes/)

- [ ] TC_CN_001: Create clinical note
- [ ] TC_CN_002: Add SOAP format
- [ ] TC_CN_003: Add diagnosis
- [ ] TC_CN_004: Add treatment plan
- [ ] TC_CN_005: Sign note
- [ ] TC_CN_006: Co-sign note
- [ ] TC_CN_007: Amend signed note
- [ ] TC_CN_008: Add addendum
- [ ] TC_CN_009: Use note template
- [ ] TC_CN_010: Lock note after signing
- [ ] TC_CN_011: View note history
- [ ] TC_CN_012: Search notes

**Subtotal: 12 test cases**

---

## 8. SCHEDULE MODULE (Category: modules/schedule/)

- [ ] TC_SCHED_001: View daily schedule
- [ ] TC_SCHED_002: View weekly schedule
- [ ] TC_SCHED_003: View monthly schedule
- [ ] TC_SCHED_004: Filter by practitioner
- [ ] TC_SCHED_005: Filter by treatment
- [ ] TC_SCHED_006: Block time slot
- [ ] TC_SCHED_007: Set practitioner shifts
- [ ] TC_SCHED_008: View availability
- [ ] TC_SCHED_009: Drag and drop appointments
- [ ] TC_SCHED_010: Print schedule

**Subtotal: 10 test cases**

---

## 9. WAITLIST MODULE (Category: modules/waitlist/)

- [ ] TC_WAIT_001: Add patient to waitlist
- [ ] TC_WAIT_002: Set preferences
- [ ] TC_WAIT_003: View waitlist
- [ ] TC_WAIT_004: Contact patient from waitlist
- [ ] TC_WAIT_005: Book from waitlist
- [ ] TC_WAIT_006: Remove from waitlist
- [ ] TC_WAIT_007: Waitlist priority
- [ ] TC_WAIT_008: Waitlist expiration

**Subtotal: 8 test cases**

---

## 10. REPORTS MODULE (Category: modules/reports/)

- [ ] TC_RPT_001: Generate appointment report
- [ ] TC_RPT_002: Generate revenue report
- [ ] TC_RPT_003: Generate practitioner report
- [ ] TC_RPT_004: Generate patient report
- [ ] TC_RPT_005: Export to PDF
- [ ] TC_RPT_006: Export to CSV
- [ ] TC_RPT_007: Export to Excel
- [ ] TC_RPT_008: Schedule automated reports
- [ ] TC_RPT_009: Custom date range
- [ ] TC_RPT_010: Filter reports

**Subtotal: 10 test cases**

---

## 11. MESSAGING MODULE (Category: modules/messaging/)

- [ ] TC_MSG_001: Send message
- [ ] TC_MSG_002: Reply to message
- [ ] TC_MSG_003: View conversations
- [ ] TC_MSG_004: Mark as read
- [ ] TC_MSG_005: Delete message
- [ ] TC_MSG_006: Message notifications
- [ ] TC_MSG_007: Search messages
- [ ] TC_MSG_008: Message reactions

**Subtotal: 8 test cases**

---

## 12. TASKS MODULE (Category: modules/tasks/)

- [ ] TC_TASK_001: Create task
- [ ] TC_TASK_002: Assign task
- [ ] TC_TASK_003: Set priority
- [ ] TC_TASK_004: Set due date
- [ ] TC_TASK_005: Complete task
- [ ] TC_TASK_006: View assigned tasks
- [ ] TC_TASK_007: Filter tasks
- [ ] TC_TASK_008: Task notifications

**Subtotal: 8 test cases**

---

## 13. CHECK-IN MODULE (Category: modules/checkin/)

- [ ] TC_CHK_001: Check in patient
- [ ] TC_CHK_002: Update arrival time
- [ ] TC_CHK_003: View check-in queue
- [ ] TC_CHK_004: Process insurance
- [ ] TC_CHK_005: Collect co-pay
- [ ] TC_CHK_006: Update patient info
- [ ] TC_CHK_007: Print forms
- [ ] TC_CHK_008: No-show handling

**Subtotal: 8 test cases**

---

## 14. API TESTS (Category: api/)

- [ ] TC_API_001: All 171 endpoints documented
- [ ] TC_API_002: Authentication endpoints work
- [ ] TC_API_003: Authorization enforced
- [ ] TC_API_004: Rate limiting works
- [ ] TC_API_005: Error responses consistent
- [ ] TC_API_006: Data validation works
- [ ] TC_API_007: CORS configured
- [ ] TC_API_008: API versioning
- [ ] TC_API_009: Response times acceptable
- [ ] TC_API_010: Swagger UI accessible

**Subtotal: 10 test cases**

---

## 15. INTEGRATION TESTS (Category: integration/)

- [ ] TC_INT_001: Book appointment creates schedule entry
- [ ] TC_INT_002: Check-in updates appointment status
- [ ] TC_INT_003: Payment updates billing balance
- [ ] TC_INT_004: Clinical note links to appointment
- [ ] TC_INT_005: Waitlist to appointment flow
- [ ] TC_INT_006: Insurance claim to payment flow
- [ ] TC_INT_007: Task completion notification
- [ ] TC_INT_008: Message to task conversion

**Subtotal: 8 test cases**

---

## GRAND TOTAL: 269 Test Cases

### Priority Distribution
- **P0 - Critical**: 80 test cases (Authentication, RBAC, Core Features)
- **P1 - High**: 120 test cases (Module functionality)
- **P2 - Medium**: 50 test cases (Nice-to-have features)
- **P3 - Low**: 19 test cases (Edge cases)

### Test Type Distribution
- **Functional**: 200 test cases
- **Security**: 20 test cases
- **Performance**: 10 test cases
- **Integration**: 39 test cases

---

## Test Execution Strategy

### Phase 1: Critical Path (Week 1)
- Authentication (all 38 tests)
- RBAC Owner + Full Access (15 tests)
- Basic CRUD operations (20 tests)
**Total: 73 tests**

### Phase 2: Core Modules (Week 2)
- Appointments (all 28 tests)
- Patients (all 23 tests)
- Billing (all 19 tests)
- Navigation (all 15 tests)
**Total: 85 tests**

### Phase 3: Extended Features (Week 3)
- Clinical Notes (12 tests)
- Schedule (10 tests)
- Waitlist (8 tests)
- Remaining RBAC roles (48 tests)
**Total: 78 tests**

### Phase 4: Integration & Polish (Week 4)
- Integration tests (8 tests)
- API tests (10 tests)
- Reports, Messaging, Tasks (26 tests)
- Remaining edge cases (all)
**Total: 44+ tests**

---

## Automation Priority

### Must Automate (P0)
- All authentication tests
- Critical path workflows
- Regression suite (50 core tests)

### Should Automate (P1)
- Module CRUD operations
- RBAC verification
- API endpoint tests

### Can Automate (P2)
- Extended features
- Edge cases
- Performance tests

### Manual Only
- Visual UI review
- Exploratory testing
- Usability testing

---

**Document Created**: 2025-10-10
**Last Updated**: 2025-10-10
**Status**: Master List - Ready for Implementation
