# ExpoJane Page Objects Creation Guide

## Overview
This document lists all Page Objects that need to be created for the ExpoJane Selenium tests based on React Native screens.

## Page Objects Structure

All Page Objects should:
1. Extend `BasePage` class
2. Include `constructor(page, recorder)`
3. Define `this.selectors` object with UI element selectors
4. Include methods for common page interactions
5. Call `this.screenshot()` after important actions
6. Document which React Native screen they're based on

## Page Objects To Create

### 1. Main Pages (5 screens)

#### 1.1 ReportsPage.js
**Based on:** `expo-jane/src/pages/ReportsPage.js`

**Key UI Elements:**
- Sidebar with "Reports" title
- Report categories: "Activity", "Financial"
- Report items: Appointments 📅, Cancellations ❌, Revenue Summary 💰, Payment History 💳
- Export button with "⬇️ Export" text
- Summary cards showing "Total Records" and "Average Value"
- Empty state with "📊" icon and "Select a report to view" message

**Selectors:**
```javascript
this.selectors = {
  // Sidebar
  sidebarTitle: 'text=Reports',
  reportCategoryActivity: 'text=Activity',
  reportCategoryFinancial: 'text=Financial',

  // Report items (by emoji icon)
  appointmentsReport: 'text=📅',
  cancellationsReport: 'text=❌',
  revenueReport: 'text=💰',
  paymentsReport: 'text=💳',

  // Main content
  exportButton: 'text=⬇️ Export',
  totalRecordsCard: 'text=Total Records',
  averageValueCard: 'text=Average Value',
  emptyStateIcon: 'text=📊',
  emptyStateMessage: 'text=Select a report to view',
};
```

#### 1.2 SchedulePage.js
**Based on:** `expo-jane/src/pages/SchedulePage.js`

**Key UI Elements:**
- View mode buttons: "Day", "Week"
- Date navigation: "‹", "Today", "›"
- Patient search placeholder: "Patient Search..."
- Staff dropdown: "All Staff ▼"
- Break button: "☕ Break"
- Appointment booking sidebar with "New Appointment" and "Book Appointment"
- Checkboxes for day visibility: "All", "Weekdays", "Weekend", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"
- "📅 Go To Date" button
- Fullscreen toggle button: "⛶"

**Selectors:**
```javascript
this.selectors = {
  // Navigation
  viewModeDay: 'text=Day',
  viewModeWeek: 'text=Week',
  navPrevious: 'text=‹',
  todayButton: 'text=Today',
  navNext: 'text=›',

  // Sidebar
  patientSearch: 'input[placeholder="Patient Search..."]',
  staffDropdown: 'text=All Staff ▼',
  breakButton: 'text=☕ Break',

  // Booking sidebar
  newAppointmentTitle: 'text=New Appointment',
  bookAppointmentButton: 'text=Book Appointment',
  treatmentDropdown: 'text=Select a treatment...',
  addPatientInput: 'input[placeholder="Add Patient..."]',
  newPatientButton: 'text=New Patient',

  // Day visibility checkboxes
  checkboxAll: 'text=All',
  checkboxWeekdays: 'text=Weekdays',
  checkboxWeekend: 'text=Weekend',

  // Bottom controls
  goToDateButton: 'text=📅 Go To Date',
  fullscreenButton: 'text=⛶',
};
```

#### 1.3 DayPage.js
**Based on:** `expo-jane/src/pages/DayPage.js`

**Key UI Elements:**
- Date header showing current date
- "Refresh" button
- Empty state with "📅" icon, "No Appointments Today" message
- Staff badge with initials
- "Today" label (when viewing today)
- Navigation buttons: "‹", "Today", "›"
- Appointment count badge
- Time slots with appointment indicators

**Selectors:**
```javascript
this.selectors = {
  // Header
  dateHeader: 'text=/EEEE, MMMM d, yyyy/',
  refreshButton: 'text=Refresh',

  // Empty state
  emptyStateIcon: 'text=📅',
  emptyStateTitle: 'text=No Appointments Today',
  emptyIllustrationCursor: 'text=🖱️',

  // Sidebar
  todayLabel: 'text=Today',
  staffInitials: ':text-matches("[A-Z]{2}")',
  appointmentCount: ':has-text("0")',

  // Navigation
  navPrevious: 'text=‹',
  todayButton: 'text=Today',
  navNext: 'text=›',
};
```

#### 1.4 StaffPage.js
**Based on:** `expo-jane/src/pages/StaffPage.js`

**Key UI Elements:**
- Search: "Staff Search..." placeholder
- Results count: "X of Y staff members"
- Staff member cards with initials and name
- Tabs: "Profile", "Edit / Settings", "Treatments", "Templates", "Charts"
- "Show Tasks" / "Hide Tasks" toggle button
- Tasks sidebar with "Tasks" title, "Add Task..." input
- Verified badge showing "Active"
- Empty state: "👤" icon, "Select a staff member to view details"

**Selectors:**
```javascript
this.selectors = {
  // Search
  staffSearch: 'input[placeholder="Staff Search..."]',
  resultsCount: ':text-matches("\\d+ of \\d+ staff members")',

  // Staff list
  staffAvatar: ':text-matches("[A-Z]{2}")',

  // Tabs
  profileTab: 'text=Profile',
  settingsTab: 'text=Edit / Settings',
  treatmentsTab: 'text=Treatments',
  templatesTab: 'text=Templates',
  chartsTab: 'text=Charts',

  // Tasks sidebar
  tasksToggle: [
    'text=Show Tasks',
    'text=Hide Tasks',
  ],
  tasksTitle: 'text=Tasks',
  addTaskInput: 'input[placeholder="Add Task..."]',
  addTaskButton: 'text=+',

  // Profile
  verifiedBadge: 'text=Active',

  // Empty state
  emptyIcon: 'text=👤',
  emptyMessage: 'text=Select a staff member to view details',
};
```

#### 1.5 RegisterPage.js (Note: Not found in files, may need to be located)

---

### 2. Check-In Screens (7 screens in `expo-jane/src/screens/CheckIn/`)

#### 2.1 PatientCheckInPage.js
**Based on:** `CheckIn/PatientCheckInScreen.js`

**Key UI Elements:**
- Title: "Patient Check-In"
- Subtitle showing count: "X patients expected"
- Search input: "Search by name or appointment..."
- Section title: "Expected Arrivals"
- Status dots (colored indicators)
- "Check In" buttons
- "Walk-in Patient" button (orange background)
- Empty state: "No expected arrivals"

**Selectors:**
```javascript
this.selectors = {
  title: 'text=Patient Check-In',
  patientsExpected: ':text-matches("\\d+ patients expected")',
  searchInput: 'input[placeholder="Search by name or appointment..."]',
  expectedArrivalsTitle: 'text=Expected Arrivals',
  checkInButton: 'text=Check In',
  walkInButton: 'text=Walk-in Patient',
  emptyMessage: 'text=No expected arrivals',
};
```

#### 2.2 CheckInFormPage.js
**Based on:** `CheckIn/CheckInFormScreen.js`

**Key UI Elements:**
- Progress bar (4 steps)
- Step titles: "Step 1/4: Verify Information", "Step 2/4: Reason for Visit", etc.
- Checkboxes: "Information is correct", "Verify insurance now"
- Insurance status: "✓ Active"
- Symptoms textarea: "Describe symptoms (comma separated)..."
- Pain level slider (1-10 buttons)
- Vitals inputs: "Systolic", "Diastolic", "Heart rate (bpm)", "Temperature (°F)", "Weight (lbs)"
- Room options: "WAITING_ROOM", "EXAM_1", "EXAM_2", "TREATMENT_A"
- Footer buttons: "Cancel"/"Previous", "Next"/"Complete Check-In"

**Selectors:**
```javascript
this.selectors = {
  // Steps
  step1Title: 'text=Step 1/4: Verify Information',
  step2Title: 'text=Step 2/4: Reason for Visit',
  step3Title: 'text=Step 3/4: Vital Signs',
  step4Title: 'text=Step 4/4: Confirm Check-In',

  // Step 1
  infoCorrectCheckbox: 'text=Information is correct',
  verifyInsuranceCheckbox: 'text=Verify insurance now',
  insuranceStatus: 'text=✓ Active',

  // Step 2
  symptomsInput: 'input[placeholder="Describe symptoms (comma separated)..."]',
  painLevelButtons: ':text-matches("^[1-9]|10$")',

  // Step 3
  systolicInput: 'input[placeholder="Systolic"]',
  diastolicInput: 'input[placeholder="Diastolic"]',
  heartRateInput: 'input[placeholder="Heart rate (bpm)"]',
  temperatureInput: 'input[placeholder="Temperature (°F)"]',
  weightInput: 'input[placeholder="Weight (lbs)"]',

  // Step 4
  roomWaiting: 'text=WAITING ROOM',
  roomExam1: 'text=EXAM 1',
  roomExam2: 'text=EXAM 2',
  roomTreatmentA: 'text=TREATMENT A',
  notesInput: 'input[placeholder="Additional notes..."]',

  // Footer
  cancelButton: 'text=Cancel',
  previousButton: 'text=Previous',
  nextButton: 'text=Next',
  completeButton: 'text=Complete Check-In',
};
```

#### 2.3 VitalsInputPage.js
**Based on:** `CheckIn/VitalsInputScreen.js`

**Key UI Elements:**
- Title: "Record Vitals"
- Patient card with person icon
- Alert badges: "High Blood Pressure Detected", "Elevated Heart Rate (Tachycardia)", "Fever Detected", "Low Oxygen Saturation"
- Vitals sections: "Blood Pressure *", "Heart Rate *", "Temperature", "Weight", "Height", "Oxygen Saturation (SpO2)", "Respiratory Rate"
- Placeholders: "120", "80", "mmHg", "72", "bpm", "37.0", "°C", "70.0", "kg", "170", "cm", "98", "%", "16", "breaths/min"
- Required note: "* Required fields"
- "Save Vitals" button

**Selectors:**
```javascript
this.selectors = {
  title: 'text=Record Vitals',
  patientIcon: 'text=🏥', // or use Ionicons selector

  // Alerts
  highBPAlert: 'text=High Blood Pressure Detected',
  highHRAlert: 'text=Elevated Heart Rate (Tachycardia)',
  feverAlert: 'text=Fever Detected',
  lowO2Alert: 'text=Low Oxygen Saturation',

  // Vitals
  bloodPressureTitle: 'text=Blood Pressure *',
  systolicLabel: 'text=Systolic',
  diastolicLabel: 'text=Diastolic',
  systolicInput: 'input[placeholder="120"]',
  diastolicInput: 'input[placeholder="80"]',

  heartRateTitle: 'text=Heart Rate *',
  heartRateInput: 'input[placeholder="72"]',

  temperatureTitle: 'text=Temperature',
  temperatureInput: 'input[placeholder="37.0"]',

  weightTitle: 'text=Weight',
  weightInput: 'input[placeholder="70.0"]',

  heightTitle: 'text=Height',
  heightInput: 'input[placeholder="170"]',

  oxygenTitle: 'text=Oxygen Saturation (SpO2)',
  oxygenInput: 'input[placeholder="98"]',

  respiratoryTitle: 'text=Respiratory Rate',
  respiratoryInput: 'input[placeholder="16"]',

  requiredNote: 'text=* Required fields',
  saveButton: 'text=Save Vitals',
};
```

#### 2.4 WalkInPatientPage.js
**Based on:** `CheckIn/WalkInPatientScreen.js`

**Key UI Elements:**
- Title: "Walk-In Patient"
- Progress indicators (3 steps with numbered dots)
- Step 1: "Search for Patient" with search icon, placeholder "Search by name, phone, or health card..."
- "Create New Patient" button with person-add icon
- Step 2 fields: "First Name *", "Last Name *", "Phone *", "Email", "Date of Birth", "Health Card Number"
- Placeholders: "Enter first name", "Enter last name", "(555) 123-4567", "email@example.com", "YYYY-MM-DD", "1234-567-890"
- Step 3: "Select Practitioner *", "Treatment Type *", "Reason for Visit", "Urgency Level" (normal/urgent/emergency)
- "Save & Continue", "Check In Patient" buttons

**Selectors:**
```javascript
this.selectors = {
  title: 'text=Walk-In Patient',

  // Progress
  step1Dot: ':nth-match([class*="progressDot"], 1)',
  step2Dot: ':nth-match([class*="progressDot"], 2)',
  step3Dot: ':nth-match([class*="progressDot"], 3)',

  // Step 1
  searchPatientTitle: 'text=Search for Patient',
  searchInput: 'input[placeholder*="Search by name"]',
  createNewPatientButton: 'text=Create New Patient',

  // Step 2
  newPatientTitle: 'text=New Patient Information',
  firstNameInput: 'input[placeholder="Enter first name"]',
  lastNameInput: 'input[placeholder="Enter last name"]',
  phoneInput: 'input[placeholder="(555) 123-4567"]',
  emailInput: 'input[placeholder="email@example.com"]',
  dobInput: 'input[placeholder="YYYY-MM-DD"]',
  healthCardInput: 'input[placeholder="1234-567-890"]',
  saveContinueButton: 'text=Save & Continue',

  // Step 3
  appointmentTitle: 'text=Walk-In Appointment Details',
  practitionerLabel: 'text=Select Practitioner *',
  treatmentTypeInput: 'input[placeholder*="Consultation"]',
  reasonInput: 'input[placeholder*="Brief description"]',
  urgencyNormal: 'text=Normal',
  urgencyUrgent: 'text=Urgent',
  urgencyEmergency: 'text=Emergency',
  checkInPatientButton: 'text=Check In Patient',
};
```

#### 2.5 QueueDisplayPage.js
**Based on:** `CheckIn/QueueDisplayScreen.js`

**Key UI Elements:**
- Title: "Patient Queue"
- Refresh icon/button
- Stats cards showing counts for "Waiting", "In Room", "With Provider"
- Filter buttons: "All (X)", "Waiting (X)", "In Room (X)", "Active (X)"
- Queue items with status indicators, patient names, "Walk-in" badges
- Urgency badges: "URGENT", "EMERGENCY"
- Wait time indicators: "Waiting X min"
- Empty state: "No patients in queue"

**Selectors:**
```javascript
this.selectors = {
  title: 'text=Patient Queue',
  refreshButton: 'text=♻', // or use icon selector

  // Stats
  waitingCount: ':text-matches("Waiting")',
  inRoomCount: ':text-matches("In Room")',
  withProviderCount: ':text-matches("With Provider")',

  // Filters
  filterAll: ':text-matches("All \\(\\d+\\)")',
  filterWaiting: ':text-matches("Waiting \\(\\d+\\)")',
  filterInRoom: ':text-matches("In Room \\(\\d+\\)")',
  filterActive: ':text-matches("Active \\(\\d+\\)")',

  // Queue items
  walkInBadge: 'text=Walk-in',
  urgentBadge: 'text=URGENT',
  emergencyBadge: 'text=EMERGENCY',
  waitTimeIndicator: ':text-matches("Waiting \\d+ min")',

  // Empty state
  emptyMessage: 'text=No patients in queue',
};
```

#### 2.6 RoomAssignmentPage.js
**Based on:** `CheckIn/RoomAssignmentScreen.js`

**Key UI Elements:**
- Title: "Assign Room"
- Stats: "X Available", "X Occupied", "X Total"
- Section titles: "Available Rooms", "Unavailable Rooms"
- Room cards showing room type icons (medical, fitness, chatbubbles)
- Room names: "Room 1", "Room 2", "Treatment 1", "Consultation"
- Status badges: "Available", "Occupied", "Cleaning", "Maintenance"
- Footer button: "Assign to [Room Name]" or "Select a Room"

**Selectors:**
```javascript
this.selectors = {
  title: 'text=Assign Room',

  // Stats
  availableCount: ':text-matches("\\d+.*Available")',
  occupiedCount: ':text-matches("\\d+.*Occupied")',
  totalCount: ':text-matches("\\d+.*Total")',

  // Sections
  availableRoomsTitle: 'text=Available Rooms',
  unavailableRoomsTitle: 'text=Unavailable Rooms',

  // Room cards
  roomExam: 'text=/Room \\d+/',
  roomTreatment: 'text=/Treatment \\d+/',
  roomConsultation: 'text=Consultation',

  // Status badges
  statusAvailable: 'text=Available',
  statusOccupied: 'text=Occupied',
  statusCleaning: 'text=Cleaning',

  // Footer
  assignButton: [
    ':text-matches("Assign to .+")',
    'text=Select a Room',
  ],
};
```

#### 2.7 CheckInSuccessPage.js
**Based on:** `CheckIn/CheckInSuccessScreen.js`

**Key UI Elements:**
- Success icon (green checkmark circle)
- "Check-In Complete!" title
- "Patient is ready for appointment" subtitle
- Summary sections with icons and labels
- Vitals grid showing BP, HR, Temp, Weight
- Symptoms chips
- Next steps checklist with checkmark icons
- "View Queue" and "Done" buttons

**Selectors:**
```javascript
this.selectors = {
  successIcon: 'text=✓', // or use Ionicons checkmark-circle
  successTitle: 'text=Check-In Complete!',
  successSubtitle: 'text=Patient is ready for appointment',

  // Summary
  summaryTitle: 'text=Check-In Summary',
  patientLabel: 'text=Patient',
  practitionerLabel: 'text=Practitioner',
  treatmentLabel: 'text=Treatment',
  roomLabel: 'text=Room Assignment',
  checkInTimeLabel: 'text=Check-In Time',
  estimatedWaitLabel: 'text=Estimated Wait',

  // Vitals
  vitalsTitle: 'text=Vitals Recorded',
  bpVital: 'text=BP',
  hrVital: 'text=HR',
  tempVital: 'text=Temp',
  weightVital: 'text=Weight',

  // Symptoms
  symptomsTitle: 'text=Symptoms Noted',

  // Next steps
  nextStepsTitle: 'text=Next Steps',

  // Actions
  viewQueueButton: 'text=View Queue',
  doneButton: 'text=Done',
};
```

---

### 3. Billing Screens (4 screens in `expo-jane/src/screens/Billing/`)

#### 3.1 PatientBillingPage.js
**Based on:** `Billing/PatientBillingScreen.js`

**Key UI Elements:**
- Title: "Patient Billing"
- Patient info card with person-circle icon
- Billing overview grid: "Total Billed", "Total Paid", "Outstanding", "Insurance Claims"
- Action buttons: "Collect Payment" (with card icon), "Submit Claim" (with document icon)
- Recent payments section with payment method icons (card, cash, medical, document-text, arrow-forward-circle)
- Payment status badges: "Completed", "Pending", "Refunded"
- Insurance information section
- "View All" link

**Selectors:**
```javascript
this.selectors = {
  title: 'text=Patient Billing',

  // Patient info
  patientName: ':text-matches("[A-Z][a-z]+ [A-Z][a-z]+")',
  patientDOB: ':text-matches("DOB:.*")',
  patientPhone: ':text-matches("Phone:.*")',

  // Overview
  overviewTitle: 'text=Billing Overview',
  totalBilled: 'text=Total Billed',
  totalPaid: 'text=Total Paid',
  outstanding: 'text=Outstanding',
  insuranceClaims: 'text=Insurance Claims',

  // Actions
  collectPaymentButton: 'text=Collect Payment',
  submitClaimButton: 'text=Submit Claim',

  // Recent payments
  recentPaymentsTitle: 'text=Recent Payments',
  viewAllLink: 'text=View All',
  statusCompleted: 'text=Completed',
  statusPending: 'text=Pending',
  statusRefunded: 'text=Refunded',

  // Insurance
  insuranceTitle: 'text=Insurance Information',

  // Empty states
  noPaymentsMessage: 'text=No payments recorded',
  noInvoicesMessage: 'text=No outstanding invoices',
};
```

#### 3.2 PaymentCollectionPage.js
**Based on:** `Billing/PaymentCollectionScreen.js`

**Key UI Elements:**
- Title: "Collect Payment"
- Amount input with "$" currency symbol and placeholder "0.00"
- Payment method grid cards: "Cash", "Credit Card", "Debit Card", "Check", "E-Transfer", "Insurance" (with icons)
- Notes textarea: "Add notes about this payment..."
- Summary card showing Amount, Method, Processing Fee, Total
- "Process Payment $X.XX" button with checkmark-circle icon

**Selectors:**
```javascript
this.selectors = {
  title: 'text=Collect Payment',

  // Amount
  amountLabel: 'text=Payment Amount *',
  currencySymbol: 'text=$',
  amountInput: 'input[placeholder="0.00"]',

  // Payment methods
  methodTitle: 'text=Payment Method *',
  methodCash: 'text=Cash',
  methodCreditCard: 'text=Credit Card',
  methodDebitCard: 'text=Debit Card',
  methodCheck: 'text=Check',
  methodETransfer: 'text=E-Transfer',
  methodInsurance: 'text=Insurance',

  // Notes
  notesLabel: 'text=Payment Notes (Optional)',
  notesInput: 'input[placeholder="Add notes about this payment..."]',

  // Summary
  summaryTitle: 'text=Payment Summary',
  summaryAmount: 'text=Amount',
  summaryMethod: 'text=Method',
  processingFee: 'text=Processing Fee',
  summaryTotal: 'text=Total',

  // Process button
  processButton: ':text-matches("Process Payment \\$\\d+\\.\\d{2}")',
};
```

#### 3.3 StripePaymentPage.js
**Based on:** `Billing/StripePaymentScreen.js`

**Key UI Elements:**
- Title: "Card Payment"
- Secure badge: "Secure Payment via Stripe" (with lock-closed icon)
- Amount display: "Amount to Charge", processing fee text
- Card preview showing card number, cardholder, expiry in card-like layout
- Form inputs: "Card Number *", "Expiry Month *", "Expiry Year *", "CVV *", "Cardholder Name *", "Billing ZIP Code"
- Placeholders: "1234 5678 9012 3456", "MM", "YY", "123", "JOHN DOE", "12345"
- Test card info: "Test Mode", "Use card: 4242 4242 4242 4242"
- Security notice with shield-checkmark icon
- "Pay $X.XX Securely" button

**Selectors:**
```javascript
this.selectors = {
  title: 'text=Card Payment',

  // Secure badge
  secureBadge: 'text=Secure Payment via Stripe',
  lockIcon: 'text=🔒', // or Ionicons selector

  // Amount
  amountLabel: 'text=Amount to Charge',
  amountValue: ':text-matches("\\$\\d+\\.\\d{2}")',
  processingFeeText: ':text-matches("Processing fee:.*")',

  // Card preview
  cardNumber: ':text-matches("(\\d{4}\\s){3}\\d{4}|•{4}\\s•{4}\\s•{4}\\s•{4}")',
  cardholderLabel: 'text=CARDHOLDER',
  expiryLabel: 'text=EXPIRES',

  // Form
  cardNumberInput: 'input[placeholder="1234 5678 9012 3456"]',
  expiryMonthInput: 'input[placeholder="MM"]',
  expiryYearInput: 'input[placeholder="YY"]',
  cvvInput: 'input[placeholder="123"]',
  cardholderInput: 'input[placeholder="JOHN DOE"]',
  zipInput: 'input[placeholder="12345"]',

  // Test info
  testModeTitle: 'text=Test Mode',
  testCardInfo: 'text=Use card: 4242 4242 4242 4242',

  // Security
  securityNotice: ':text-matches(".*encrypted and secure.*")',

  // Pay button
  payButton: ':text-matches("Pay \\$\\d+\\.\\d{2} Securely")',
};
```

#### 3.4 InvoicePage.js
**Based on:** `Billing/InvoiceScreen.js`

**Key UI Elements:**
- Title: "Invoice"
- Download icon/button
- Clinic name: "ExpoJane Clinic"
- Receipt number
- "Bill To:" section with patient name
- Payment details: "Payment Method", "Amount", "Status"
- "PAID" status indicator
- "Total Paid" summary
- Action buttons: "Email" and "Print" (with mail and print icons)

**Selectors:**
```javascript
this.selectors = {
  title: 'text=Invoice',
  downloadButton: 'text=⬇', // or download icon

  // Header
  clinicName: 'text=ExpoJane Clinic',
  receiptNumber: ':text-matches("Receipt #\\d+")',

  // Bill to
  billToLabel: 'text=Bill To:',
  patientName: ':text-matches("[A-Z][a-z]+ [A-Z][a-z]+")',

  // Payment details
  paymentMethodLabel: 'text=Payment Method',
  amountLabel: 'text=Amount',
  statusLabel: 'text=Status',
  paidStatus: 'text=PAID',

  // Total
  totalLabel: 'text=Total Paid',
  totalAmount: ':text-matches("\\$\\d+\\.\\d{2}")',

  // Actions
  emailButton: 'text=Email',
  printButton: 'text=Print',
};
```

---

### 4. Other Screens (8 screens in `expo-jane/src/screens/`)

#### 4.1 TasksScreenPage.js
**Based on:** `TasksScreen.js`

**Key UI Elements:**
- Header title: "Tasks"
- Task cards with checkboxes
- Priority chips: "urgent" (red), "high" (yellow), "medium" (blue), "low" (green)
- Due date: "Due: MMM d, yyyy"
- Assigned to info
- Completed tasks with strikethrough text
- Empty message: "No tasks found"

**Selectors:**
```javascript
this.selectors = {
  headerTitle: 'text=Tasks',

  // Task items
  taskCheckbox: '[role="checkbox"]',
  taskTitle: ':text-matches(".+")', // within task card
  completedTask: '[class*="completedText"]',

  // Priority
  urgentChip: 'text=urgent',
  highChip: 'text=high',
  mediumChip: 'text=medium',
  lowChip: 'text=low',

  // Meta
  dueDate: ':text-matches("Due:.*")',
  assignedTo: ':text-matches("Assigned to:.*")',

  // Empty state
  emptyMessage: 'text=No tasks found',
};
```

#### 4.2 JaneScheduleScreenPage.js
**Based on:** `JaneScheduleScreen.js`

**Key UI Elements:**
- Jane top bar with cyan background (#00C1CA)
- Navigation tabs: "Day", "Schedule", "Patients", "Staff", "Reports", "Settings"
- Active tab: "Schedule"
- Jane logo: "jane" (italic)
- Clinic name: "Oxford College- Burlington Student Clinic"
- User section: "Need Help ?", user initials "MS", "Mohammedrais Shaikh ▼"
- Date header with view mode controls
- Staff search: "🔍 Patient Search..."
- Staff dropdown: "All Staff ▼"
- Break button: "☕ Break"
- Bottom controls: "‹", "Today", "›", "Day", "Week", "👤 Staff Today", "📅 Go To Date", "⚙"

**Selectors:**
```javascript
this.selectors = {
  // Top bar
  janeTopBar: '[style*="#00C1CA"]',
  navDay: 'text=Day',
  navScheduleActive: 'text=Schedule',
  navPatients: 'text=Patients',
  navStaff: 'text=Staff',
  navReports: 'text=Reports',
  navSettings: 'text=Settings',

  janeLogo: 'text=jane',
  clinicName: 'text=Oxford College- Burlington Student Clinic',

  helpText: 'text=Need Help ?',
  userInitials: 'text=MS',
  userName: 'text=Mohammedrais Shaikh ▼',

  // Date header
  dateTitle: ':text-matches("(MMMM do yyyy|Week of.*)")',
  remindersButton: 'text=Reminders',
  waitListButton: 'text=Wait List',
  menuButton: 'text=☰',

  // Sidebar
  patientSearch: 'text=🔍 Patient Search...',
  staffDropdown: 'text=All Staff ▼',
  breakButton: 'text=☕ Break',

  // Bottom controls
  navPrevious: 'text=‹',
  todayButton: 'text=Today',
  navNext: 'text=›',
  dayView: 'text=Day',
  weekView: 'text=Week',
  staffToday: 'text=👤 Staff Today',
  goToDate: 'text=📅 Go To Date',
  settingsIcon: 'text=⚙',
};
```

#### 4.3 JaneStaffScreenPage.js
**Based on:** `JaneStaffScreen.js`

**Key UI Elements:**
- Staff search: "🔍 Staff Search..."
- Staff dropdown: "All Staff ▼"
- Staff member name split: "Mohammedrais" "Shaikh" (bold)
- Active staff item background: #e8f8f9
- Main header: "Mohammedrais Shaikh" (large, light font)
- Tabs (horizontal scroll): "Profile", "Edit / Settings", "Treatments, Classes & Group Appointments", "Templates", "Charts", "Communications", "Tasks", "Phrases", "Billing", "Timesheets"
- Profile fields: "Name", "Discipline" (Massage Therapy), "Email" (cyan color), "Verified" badge, "Google" badge (green), "Username" badge, "Last Login" timestamp, "Mobile" with phone emoji, "Address"
- Action buttons: "View Schedule", "View Day Sheet", "Edit"
- Tasks sidebar: "Tasks" title, "✕" close button, tabs "Assigned To Me", "Created By Me", "Complete"
- Add task: "○ Add Task..." input

**Selectors:**
```javascript
this.selectors = {
  // Sidebar
  staffSearch: 'text=🔍 Staff Search...',
  staffDropdown: 'text=All Staff',
  staffMemberActive: '[style*="#e8f8f9"]',
  staffFirstName: 'text=Mohammedrais',
  staffLastName: 'text=Shaikh',

  // Header
  staffHeaderName: 'text=Mohammedrais Shaikh',

  // Tabs
  profileTab: 'text=Profile',
  editSettingsTab: 'text=Edit / Settings',
  treatmentsTab: 'text=Treatments, Classes & Group Appointments',

  // Profile
  nameLabel: 'text=Name',
  disciplineLabel: 'text=Discipline',
  disciplineValue: 'text=Massage Therapy',
  emailLabel: 'text=Email',
  emailValue: 'text=itpro.mohammed@gmail.com',
  verifiedBadge: 'text=Verified',
  googleBadge: 'text=Google',
  usernameLabel: 'text=Username / Logins',
  lastLoginText: ':text-matches("Last Login:.*")',
  mobileLabel: 'text=Mobile',
  mobileValue: 'text=📱 (289) 887-3200',

  // Actions
  viewScheduleButton: 'text=View Schedule',
  viewDaySheetButton: 'text=View Day Sheet',
  editButton: 'text=Edit',

  // Tasks sidebar
  tasksTitle: 'text=Tasks',
  closeTasksButton: 'text=✕',
  assignedToMeTab: 'text=Assigned To Me',
  createdByMeTab: 'text=Created By Me',
  completeTab: 'text=Complete',
  addTaskIcon: 'text=○',
  addTaskInput: 'input[placeholder="Add Task..."]',
};
```

#### 4.4 JanePatientsScreenPage.js
**Based on:** `JanePatientsScreen.js`

**Key UI Elements:**
- Patient search: "🔍 Patient Search..."
- Filter: "All Patients ▼"
- Patient list items with initials circles (cyan background), name, email
- Active patient: #e8f8f9 background
- "No patients found" message
- Add patient button: "+ Add Patient" (cyan background)
- Patient header with large avatar, name, "Last visit:" text
- Action buttons: "Book Appointment" (cyan), "Edit" (outline)
- Tabs: "Profile", "Appointments", "Charts", "Files", "Billing", "Communications"
- Profile sections: "Contact Information", "Medical Information", "Appointment History"
- Profile rows: "Email" (cyan), "Phone" with 📱, "Date of Birth", "Health Card" (Not on file), "Allergies" (None reported)
- Empty state: "👥" icon, "Select a patient to view details", subtitle

**Selectors:**
```javascript
this.selectors = {
  // Sidebar
  patientSearch: 'text=🔍 Patient Search...',
  filterDropdown: 'text=All Patients ▼',
  patientInitialsCircle: '[style*="#00C1CA"]', // cyan background
  patientItemActive: '[style*="#e8f8f9"]',
  noResults: 'text=No patients found',
  addPatientButton: 'text=+ Add Patient',

  // Main content
  patientAvatar: ':text-matches("[A-Z]{2}")', // 2 initials
  patientHeaderName: ':text-matches("[A-Z][a-z]+ [A-Z][a-z]+")',
  lastVisitText: ':text-matches("Last visit:.*")',
  bookAppointmentButton: 'text=Book Appointment',
  editButton: 'text=Edit',

  // Tabs
  profileTab: 'text=Profile',
  appointmentsTab: 'text=Appointments',
  chartsTab: 'text=Charts',
  filesTab: 'text=Files',
  billingTab: 'text=Billing',
  communicationsTab: 'text=Communications',

  // Profile sections
  contactInfoTitle: 'text=Contact Information',
  emailLabel: 'text=Email',
  phoneLabel: 'text=Phone',
  dobLabel: 'text=Date of Birth',

  medicalInfoTitle: 'text=Medical Information',
  healthCardLabel: 'text=Health Card',
  healthCardValue: 'text=Not on file',
  allergiesLabel: 'text=Allergies',
  allergiesValue: 'text=None reported',

  appointmentHistoryTitle: 'text=Appointment History',
  noAppointments: 'text=No recent appointments',

  // Empty state
  emptyIcon: 'text=👥',
  emptyMessage: 'text=Select a patient to view details',
  emptySubtext: ':text-matches("Search for a patient.*")',
};
```

#### 4.5-4.8 JaneReportsScreen, JaneTodayScreen, JaneTasksScreen, JaneSettingsScreen

*Note: These screens were not read in the provided files. They should be located and analyzed to create their Page Objects following the same pattern.*

---

## Implementation Instructions

For each Page Object:

1. **Create the file** in `expojane-selenium-tests/page-objects/` directory
2. **Use this template structure:**

```javascript
/**
 * [PageName] Page Object Model
 * Based on: expo-jane/src/[path]/[ScreenName].js
 *
 * Key UI Elements:
 * - [list main UI elements from actual screen]
 */

const BasePage = require('./BasePage');

class [PageName]Page extends BasePage {
  constructor(page, recorder) {
    super(page, recorder);

    this.selectors = {
      // [Organized selectors based on actual UI]
    };
  }

  // Core navigation methods
  async navigateTo() {
    // Navigation logic
    await this.screenshot('[page-name]-loaded');
  }

  // Interaction methods
  async [actionMethod]() {
    // Action implementation
    await this.screenshot('[page-name]-[action]');
  }

  // Verification methods
  async verify[Element]Exists() {
    return await this.isElementVisible(this.selectors.[element]);
  }
}

module.exports = [PageName]Page;
```

3. **Follow React Native Web selector patterns:**
   - Text content: `'text=Button Label'`
   - Placeholders: `'input[placeholder="Enter text"]'`
   - Emoji icons: `'text=📅'`
   - Contains text: `':has-text("partial")'`
   - Regex patterns: `':text-matches("pattern")'`
   - Style-based: `'[style*="color"]'`

4. **Include screenshot calls** after important actions
5. **Document** which React Native screen it's based on

## Next Steps

1. Create remaining Page Objects for screens not covered
2. Update test suites to use these Page Objects
3. Ensure all selectors work with React Native Web rendering
4. Add integration tests for each screen workflow

---

**Total Page Objects Needed:** 24+
- Main Pages: 5
- Check-In Screens: 7
- Billing Screens: 4
- Other Screens: 8+
