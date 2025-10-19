# 🧪 Complete UI Test Plan - ExpoJane System

**Frontend URL:** http://localhost:8081
**Backend API:** http://localhost:3001
**Date:** October 9, 2025

---

## 📋 **COMPLETE TEST CASE LIST**

### **Available Pages/Routes:**
1. Login Page (`/login`)
2. Register Page (`/register`)
3. Dashboard Page (`/dashboard`)
4. Patients Page (`/patients`)
5. Schedule Page (`/schedule`)
6. Day View Page (`/day`)
7. Staff Page (`/staff`)
8. Reports Page (`/reports`)
9. Settings Page (`/settings`)

---

## 👤 **TEST SUITE 1: FULL ACCESS (OWNER/ADMIN)**
**User:** admin@clinic.com
**Password:** password123
**Expected Access:** ALL features

### **Test Cases:**

**TC-1.1: Login**
- Navigate to http://localhost:8081
- Enter email: admin@clinic.com
- Enter password: password123
- Click Login
- ✅ Verify: Successful login, redirect to dashboard

**TC-1.2: Dashboard Page**
- ✅ Verify: Dashboard displays
- ✅ Verify: Summary stats visible
- ✅ Verify: Today's appointments shown
- ✅ Verify: Recent activity displayed

**TC-1.3: Patients Page - View All**
- Navigate to Patients page
- ✅ Verify: All patients list displayed
- ✅ Verify: Search functionality works
- ✅ Verify: Filter options available
- ✅ Verify: Patient details accessible

**TC-1.4: Patients Page - Create New Patient**
- Click "Add New Patient" button
- Fill in patient information:
  - First Name: Test
  - Last Name: Patient
  - Email: testpatient@example.com
  - Phone: 555-9999
  - Date of Birth: 01/01/1990
- ✅ Verify: Patient created successfully
- ✅ Verify: New patient appears in list

**TC-1.5: Patients Page - Edit Patient**
- Select a patient
- Click Edit
- Modify patient information
- Save changes
- ✅ Verify: Changes saved successfully

**TC-1.6: Schedule Page - View All Appointments**
- Navigate to Schedule page
- ✅ Verify: Calendar view displayed
- ✅ Verify: All practitioners' appointments visible
- ✅ Verify: Time slots shown correctly

**TC-1.7: Schedule Page - Create Appointment**
- Click on time slot
- Select patient
- Select practitioner
- Set appointment details
- ✅ Verify: Appointment created successfully

**TC-1.8: Schedule Page - Edit Appointment**
- Click existing appointment
- Modify details
- Save changes
- ✅ Verify: Appointment updated successfully

**TC-1.9: Schedule Page - Cancel Appointment**
- Select appointment
- Click Cancel
- Provide cancellation reason
- ✅ Verify: Appointment cancelled
- ✅ Verify: Notification sent

**TC-1.10: Day View Page**
- Navigate to Day View
- ✅ Verify: Today's schedule displayed
- ✅ Verify: Check-in options available
- ✅ Verify: Patient status visible

**TC-1.11: Staff Page - View All Staff**
- Navigate to Staff page
- ✅ Verify: All staff members listed
- ✅ Verify: Staff roles displayed
- ✅ Verify: Staff schedules accessible

**TC-1.12: Staff Page - Create New Staff**
- Click "Add New Staff"
- Fill in staff information
- Assign role
- Set permissions
- ✅ Verify: Staff member created
- ✅ Verify: Appropriate access granted

**TC-1.13: Staff Page - Edit Staff**
- Select staff member
- Modify information
- Update role/permissions
- ✅ Verify: Changes saved successfully

**TC-1.14: Reports Page - View Reports**
- Navigate to Reports page
- ✅ Verify: Report options displayed
- ✅ Verify: Financial reports accessible
- ✅ Verify: Clinical reports accessible
- ✅ Verify: Export functionality available

**TC-1.15: Reports Page - Generate Report**
- Select report type
- Set date range
- Click Generate
- ✅ Verify: Report generated
- ✅ Verify: Data displayed correctly

**TC-1.16: Settings Page - System Settings**
- Navigate to Settings
- ✅ Verify: System settings accessible
- ✅ Verify: Clinic information editable
- ✅ Verify: Integration settings available
- ✅ Verify: Security settings accessible

**TC-1.17: Settings Page - Update Settings**
- Modify clinic settings
- Save changes
- ✅ Verify: Settings updated successfully
- ✅ Verify: Changes reflected system-wide

**TC-1.18: Logout**
- Click Logout
- ✅ Verify: Logged out successfully
- ✅ Verify: Redirected to login page

---

## 💰 **TEST SUITE 2: ADMIN BILLING**
**User:** billing@clinic.com
**Password:** password123
**Expected Access:** All billing features, limited clinical

### **Test Cases:**

**TC-2.1: Login**
- Navigate to http://localhost:8081
- Enter email: billing@clinic.com
- Enter password: password123
- Click Login
- ✅ Verify: Successful login

**TC-2.2: Dashboard Page**
- ✅ Verify: Billing dashboard displayed
- ✅ Verify: Revenue stats visible
- ✅ Verify: Outstanding balances shown

**TC-2.3: Patients Page - View Billing Info**
- Navigate to Patients page
- Select patient
- ✅ Verify: Billing information accessible
- ✅ Verify: Payment history visible
- ✅ Verify: CANNOT edit clinical notes

**TC-2.4: Process Payment**
- Select patient with outstanding balance
- Click "Process Payment"
- Enter payment amount
- Select payment method
- ✅ Verify: Payment processed
- ✅ Verify: Balance updated

**TC-2.5: Insurance Claims**
- Navigate to insurance section
- View pending claims
- ✅ Verify: Can submit claims
- ✅ Verify: Can track claim status
- ✅ Verify: Can update claim information

**TC-2.6: Reports Page - Financial Reports Only**
- Navigate to Reports page
- ✅ Verify: Financial reports accessible
- ✅ Verify: Revenue reports available
- ✅ Verify: CANNOT access clinical reports

**TC-2.7: Generate Financial Report**
- Select "Revenue Report"
- Set date range
- Generate report
- ✅ Verify: Report displays correctly
- ✅ Verify: Export to Excel works

**TC-2.8: Settings Page - Limited Access**
- Navigate to Settings
- ✅ Verify: Billing settings accessible
- ✅ Verify: CANNOT modify system settings
- ✅ Verify: CANNOT manage users

**TC-2.9: Verify Restricted Access**
- Attempt to access Staff page
- ✅ Verify: Access denied or limited view
- Attempt to edit clinical notes
- ✅ Verify: Edit button not available

**TC-2.10: Logout**
- Click Logout
- ✅ Verify: Logged out successfully

---

## 🏥 **TEST SUITE 3: PRACTITIONER/FRONT DESK**
**User:** frontdesk@clinic.com
**Password:** password123
**Expected Access:** Patient management, scheduling, basic billing

### **Test Cases:**

**TC-3.1: Login**
- Navigate to http://localhost:8081
- Enter email: frontdesk@clinic.com
- Enter password: password123
- Click Login
- ✅ Verify: Successful login

**TC-3.2: Dashboard Page**
- ✅ Verify: Front desk dashboard displayed
- ✅ Verify: Today's appointments visible
- ✅ Verify: Check-in queue shown

**TC-3.3: Check-In Patient**
- Navigate to Day View
- Select arriving patient
- Click "Check In"
- ✅ Verify: Patient checked in
- ✅ Verify: Status updated
- ✅ Verify: Practitioner notified

**TC-3.4: Register Walk-In Patient**
- Click "Walk-In Patient"
- Fill in patient information
- Add insurance details
- ✅ Verify: Patient registered
- ✅ Verify: Can schedule immediate appointment

**TC-3.5: Schedule Appointment**
- Navigate to Schedule page
- Select available time slot
- Choose patient
- Choose practitioner
- ✅ Verify: Appointment scheduled
- ✅ Verify: Confirmation sent

**TC-3.6: Reschedule Appointment**
- Select existing appointment
- Click "Reschedule"
- Choose new time
- ✅ Verify: Appointment rescheduled
- ✅ Verify: Patient notified

**TC-3.7: Cancel Appointment**
- Select appointment
- Click "Cancel"
- Provide reason
- ✅ Verify: Appointment cancelled
- ✅ Verify: Time slot freed

**TC-3.8: Process Co-Payment**
- Check in patient
- Collect co-payment
- Select payment method
- Process payment
- ✅ Verify: Payment recorded
- ✅ Verify: Receipt printed

**TC-3.9: View Patient Charts - Shared Access**
- Navigate to Patients page
- Select patient
- View chart
- ✅ Verify: Can view clinical notes
- ✅ Verify: Can write basic notes
- ✅ Verify: CANNOT edit practitioner's notes

**TC-3.10: Update Patient Information**
- Select patient
- Update contact information
- Update insurance information
- ✅ Verify: Information saved
- ✅ Verify: Changes reflected immediately

**TC-3.11: Verify Limited Access**
- Attempt to access full billing reports
- ✅ Verify: Access denied or limited view
- Attempt to modify system settings
- ✅ Verify: Settings not accessible

**TC-3.12: Logout**
- Click Logout
- ✅ Verify: Logged out successfully

---

## 👨‍⚕️ **TEST SUITE 4: PRACTITIONER (LIMITED)**
**User:** doctor@clinic.com
**Password:** password123
**Expected Access:** Own appointments, own patients only

### **Test Cases:**

**TC-4.1: Login**
- Navigate to http://localhost:8081
- Enter email: doctor@clinic.com
- Enter password: password123
- Click Login
- ✅ Verify: Successful login

**TC-4.2: Dashboard Page - Own Schedule Only**
- ✅ Verify: Dashboard displays
- ✅ Verify: Only OWN appointments visible
- ✅ Verify: CANNOT see other practitioners' schedules

**TC-4.3: View Own Appointments**
- Navigate to Schedule page
- ✅ Verify: Only own appointments shown
- ✅ Verify: Other practitioners' slots not visible
- ✅ Verify: Time slots accurate

**TC-4.4: View Patient Chart - Own Patients**
- Navigate to Patients page
- Select patient with appointment
- ✅ Verify: Patient chart accessible
- ✅ Verify: Previous notes visible
- ✅ Verify: Can add new notes

**TC-4.5: Write SOAP Clinical Note**
- Select patient
- Click "Add Clinical Note"
- Fill in SOAP format:
  - **Subjective:** Patient complaints
  - **Objective:** Clinical findings
  - **Assessment:** Diagnosis
  - **Plan:** Treatment plan
- Add ICD-10 codes
- ✅ Verify: Note saved
- ✅ Verify: Properly formatted

**TC-4.6: Add ICD-10 Diagnosis**
- In clinical note
- Search for ICD-10 code
- Select diagnosis
- ✅ Verify: Diagnosis added
- ✅ Verify: Code displays correctly

**TC-4.7: Create Treatment Plan**
- In clinical note
- Add treatment recommendations
- Schedule follow-up
- ✅ Verify: Plan saved
- ✅ Verify: Follow-up scheduled

**TC-4.8: Sign Clinical Note**
- Complete clinical note
- Review information
- Click "Sign Note"
- ✅ Verify: Note signed
- ✅ Verify: Timestamp recorded
- ✅ Verify: Cannot edit after signing

**TC-4.9: Verify Restricted Access - Billing**
- Attempt to access billing features
- ✅ Verify: Billing not accessible
- ✅ Verify: No payment processing options

**TC-4.10: Verify Restricted Access - Other Practitioners**
- Attempt to view other practitioner's appointments
- ✅ Verify: Not visible
- Attempt to edit other practitioner's notes
- ✅ Verify: Cannot access

**TC-4.11: Verify Restricted Access - Staff Management**
- Attempt to access Staff page
- ✅ Verify: Staff management not accessible
- Attempt to modify user permissions
- ✅ Verify: Not available

**TC-4.12: Settings Page - Personal Settings Only**
- Navigate to Settings
- ✅ Verify: Can modify own profile
- ✅ Verify: Can update own schedule preferences
- ✅ Verify: CANNOT access system settings

**TC-4.13: Logout**
- Click Logout
- ✅ Verify: Logged out successfully

---

## 🔒 **TEST SUITE 5: CROSS-ROLE VERIFICATION TESTS**

### **Test Cases:**

**TC-5.1: Permission Boundaries**
- Login as each role
- Attempt to access restricted features
- ✅ Verify: Appropriate access denied messages
- ✅ Verify: No unauthorized access possible

**TC-5.2: Data Isolation**
- Login as Practitioner (Limited)
- ✅ Verify: Can only see own patients
- ✅ Verify: Cannot access others' data
- Logout, login as Full Access
- ✅ Verify: Can see all patients

**TC-5.3: Navigation Menu Based on Role**
- Login as each role
- ✅ Verify: Menu items reflect permissions
- ✅ Verify: Restricted options not displayed

**TC-5.4: API Authorization**
- Login as limited user
- Attempt API calls for restricted resources
- ✅ Verify: 403 Forbidden responses
- ✅ Verify: Error messages appropriate

**TC-5.5: Session Management**
- Login as one user
- Logout
- Login as different user
- ✅ Verify: Previous session cleared
- ✅ Verify: Correct permissions applied

---

## 📊 **TEST EXECUTION SUMMARY**

### **Total Test Cases: 73**

| Role | Test Cases | Features Tested |
|------|------------|-----------------|
| Full Access | 18 | All features |
| Admin Billing | 10 | Billing + limited clinical |
| Practitioner/FD | 12 | Check-in + scheduling + payments |
| Practitioner Ltd | 13 | Own appointments + clinical notes |
| Cross-Role | 5 | Security + permissions |

---

## 🎬 **TEST EXECUTION PLAN**

### **For Each Role:**

1. **START:** Navigate to http://localhost:8081
2. **LOGIN:** Enter credentials and login
3. **EXECUTE:** Run all test cases for that role in order
4. **VERIFY:** Check expected results for each test
5. **RECORD:** Capture screen recording throughout
6. **LOGOUT:** Log out completely
7. **REPEAT:** Move to next role

### **Recording Requirements:**

- ✅ Screen recording for entire session
- ✅ Screenshot on each page visit
- ✅ Screenshot on successful actions
- ✅ Screenshot on errors/denied access
- ✅ Console log capture
- ✅ Network request monitoring

---

## ✅ **SUCCESS CRITERIA**

For each test case:
- ✅ Expected functionality works
- ✅ Appropriate permissions enforced
- ✅ No unauthorized access
- ✅ UI displays correctly
- ✅ Data persists correctly
- ✅ Errors handled gracefully

---

**Test Plan Ready:** ✅
**Frontend Running:** ✅ http://localhost:8081
**Backend Running:** ✅ http://localhost:3001
**Ready to Execute:** ✅ YES

---

*Generated: October 9, 2025 at 2:35 PM*
