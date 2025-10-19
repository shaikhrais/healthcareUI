# ExpoJane Complete UI Components & Screens
## Based on Jane App Standards

---

## UI ARCHITECTURE OVERVIEW

**Framework**: React Native (Expo)
**UI Library**: React Native Paper
**Navigation**: React Navigation
**State Management**: Context API + React Query
**Styling**: StyleSheet (React Native)
**Theme**: Custom theme based on Jane App colors

---

## COLOR PALETTE (Jane App Inspired)

```javascript
export const colors = {
  // Primary
  primary: '#667eea',      // Purple
  primaryLight: '#9f7aea',
  primaryDark: '#5a67d8',

  // Secondary
  secondary: '#48bb78',    // Green
  secondaryLight: '#68d391',
  secondaryDark: '#38a169',

  // Accent
  accent: '#ed8936',       // Orange
  accentLight: '#f6ad55',

  // Status
  success: '#48bb78',
  warning: '#ecc94b',
  error: '#f56565',
  info: '#4299e1',

  // Grays
  gray50: '#f7fafc',
  gray100: '#edf2f7',
  gray200: '#e2e8f0',
  gray300: '#cbd5e0',
  gray400: '#a0aec0',
  gray500: '#718096',
  gray600: '#4a5568',
  gray700: '#2d3748',
  gray800: '#1a202c',
  gray900: '#171923',

  // Background
  background: '#f5f5f5',
  surface: '#ffffff',

  // Text
  text: '#2d3748',
  textSecondary: '#718096',
  textLight: '#a0aec0',

  // Borders
  border: '#e2e8f0',

  // Role Colors
  fullAccess: '#667eea',
  adminBilling: '#f093fb',
  practitionerFD: '#4facfe',
  practitionerLimited: '#43e97b',
  noAccess: '#a0aec0'
};
```

---

## COMPONENT LIBRARY (35 Components)

### 1. NAVIGATION COMPONENTS

#### `<AppNavigator />`
```jsx
// Main navigation container
<NavigationContainer>
  <Stack.Navigator>
    {!isAuthenticated ? (
      <Stack.Screen name="Auth" component={AuthNavigator} />
    ) : (
      <Stack.Screen name="Main" component={MainNavigator} />
    )}
  </Stack.Navigator>
</NavigationContainer>
```

#### `<MainNavigator />`
```jsx
// Bottom tab navigation
<Tab.Navigator>
  <Tab.Screen name="Dashboard" icon="view-dashboard" />
  <Tab.Screen name="Schedule" icon="calendar" />
  <Tab.Screen name="Patients" icon="account-group" />
  <Tab.Screen name="Billing" icon="currency-usd" />
  <Tab.Screen name="More" icon="dots-horizontal" />
</Tab.Navigator>
```

#### `<Sidebar />` (Desktop)
```jsx
// Collapsible sidebar for large screens
Props: {
  isOpen: boolean,
  onToggle: function,
  currentRoute: string
}
```

---

### 2. AUTHENTICATION COMPONENTS

#### `<LoginScreen />`
```jsx
// Login form with email & password
Components:
- Logo
- Email TextInput
- Password TextInput
- Remember Me Checkbox
- Login Button
- Forgot Password Link
- Social Login Buttons (optional)
```

#### `<RegisterScreen />`
```jsx
// Registration form for new clinics
Fields:
- Clinic Name
- First Name
- Last Name
- Email
- Password
- Confirm Password
- Phone
- Terms & Conditions Checkbox
```

#### `<ForgotPasswordScreen />`
```jsx
// Password reset request
Fields:
- Email
- Submit Button
- Back to Login Link
```

---

### 3. DASHBOARD COMPONENTS

#### `<DashboardScreen />`
```jsx
// Main dashboard overview
Sections:
- Welcome Header with user name
- Quick Stats Cards (Today's appointments, New patients, Revenue)
- Today's Schedule Preview
- Recent Activity Feed
- Quick Actions (New Appointment, New Patient, View Reports)
```

#### `<StatCard />`
```jsx
Props: {
  title: string,
  value: string | number,
  icon: string,
  color: string,
  trend: { direction: 'up'|'down', value: number },
  onPress: function
}
```

#### `<UpcomingAppointments />`
```jsx
// List of upcoming appointments
Props: {
  limit: number (default: 5),
  showViewAll: boolean
}
```

#### `<RecentActivity />`
```jsx
// Activity feed
Items:
- New patient registered
- Appointment completed
- Payment received
- Form submitted
```

---

### 4. SCHEDULE/CALENDAR COMPONENTS

#### `<ScheduleScreen />`
```jsx
// Main calendar view
Components:
- CalendarHeader (date selector, view switcher)
- PractitionerFilter
- LocationFilter
- CalendarGrid (day/week/month view)
- AppointmentList
- CreateAppointmentButton (FAB)
```

#### `<CalendarHeader />`
```jsx
Props: {
  date: Date,
  onDateChange: function,
  view: 'day'|'week'|'month',
  onViewChange: function
}
```

#### `<CalendarGrid />`
```jsx
// Interactive calendar grid
Props: {
  appointments: array,
  practitioners: array,
  view: string,
  onAppointmentClick: function,
  onTimeSlotClick: function
}
Features:
- Drag & drop appointments
- Color-coded by status
- Time slots (15min intervals)
- Multi-practitioner columns
```

#### `<AppointmentCard />`
```jsx
Props: {
  appointment: object,
  compact: boolean,
  showPatient: boolean,
  showPractitioner: boolean,
  onPress: function,
  onStatusChange: function
}
Display:
- Time range
- Patient name
- Treatment type
- Status badge
- Duration
```

#### `<AppointmentModal />`
```jsx
// Create/Edit appointment
Tabs:
- Details (patient, practitioner, treatment, time)
- Notes
- Billing
Buttons:
- Save
- Save & Create Another
- Cancel
- Delete (if editing)
```

#### `<TimeSlotPicker />`
```jsx
Props: {
  practitioner: object,
  date: Date,
  duration: number,
  onSelect: function
}
```

#### `<RecurringAppointmentDialog />`
```jsx
// Set up recurring pattern
Fields:
- Frequency (daily/weekly/biweekly/monthly)
- Repeat every X [unit]
- End date or # of occurrences
- Days of week (if weekly)
```

---

### 5. PATIENT COMPONENTS

#### `<PatientsScreen />`
```jsx
// Patient list and search
Components:
- SearchBar
- FilterChips (Active, Inactive, Tags)
- SortOptions (Name, Last Visit, Created)
- PatientList (virtualized)
- CreatePatientButton (FAB)
```

#### `<PatientCard />`
```jsx
Props: {
  patient: object,
  onPress: function,
  showLastVisit: boolean
}
Display:
- Avatar/Photo
- Name
- Age, Gender
- Last visit date
- Tags
- Quick actions (Book, Message, Chart)
```

#### `<PatientDetailScreen />`
```jsx
// Patient profile tabs
Tabs:
- Overview (demographics, emergency contact)
- Appointments (history & upcoming)
- Charts (clinical notes)
- Billing (invoices, payments)
- Forms (intake, consent)
- Documents (files, images)
- Notes
```

#### `<PatientForm />`
```jsx
// Create/Edit patient
Sections:
- Personal Info (name, DOB, gender, pronouns)
- Contact (email, phone, address)
- Emergency Contact
- Medical History (allergies, conditions, medications)
- Insurance
- Tags & Custom Fields
- Communication Preferences
```

#### `<PatientSearchBar />`
```jsx
Props: {
  onSearch: function,
  placeholder: string,
  filters: array
}
Features:
- Auto-complete
- Search by name, email, phone
- Recent searches
```

#### `<FamilyRelationshipManager />`
```jsx
// Link family members
Components:
- Search for patient
- Relationship dropdown
- List of linked family members
- Unlink button
```

---

### 6. CHARTING COMPONENTS

#### `<ChartScreen />`
```jsx
// Patient charting interface
Components:
- ChartHeader (patient, appointment, practitioner)
- ChartTemplateSelector
- ChartForm (dynamic based on template)
- AttachmentsSection
- BodyChartDrawing
- SignatureCapture
- SaveButton
- FinalizeButton
```

#### `<SOAPNoteForm />`
```jsx
// SOAP note entry
Sections:
- Subjective (textarea with smart phrases)
- Objective (vitals, findings)
- Assessment (diagnosis)
- Plan (treatment plan, next steps)
```

#### `<VitalsForm />`
```jsx
Fields:
- Blood Pressure (systolic/diastolic)
- Heart Rate (BPM)
- Temperature (°C/°F)
- Weight (kg/lbs)
- Height (cm/in)
- BMI (auto-calculated)
- Respiratory Rate
- O2 Saturation
```

#### `<BodyChartDrawing />`
```jsx
Props: {
  type: 'front'|'back'|'spine',
  annotations: array,
  onChange: function,
  readOnly: boolean
}
Features:
- Draw pain areas
- Add markers/notes
- Color-coded annotations
- Zoom & pan
```

#### `<SmartPhrasesPicker />`
```jsx
// Insert pre-defined phrases
Props: {
  category: string,
  onSelect: function
}
```

#### `<ChartTemplateSelector />`
```jsx
// Choose chart template
Props: {
  templates: array,
  onSelect: function
}
```

#### `<PrescriptionForm />`
```jsx
// Add medication prescription
Fields:
- Medication name (autocomplete)
- Dosage
- Frequency
- Duration
- Instructions
- Refills
```

#### `<ExercisePrescription />`
```jsx
// Assign home exercises
Fields:
- Exercise name/search
- Sets & Reps
- Frequency
- Duration
- Instructions
- Image/video
```

---

### 7. FORMS COMPONENTS

#### `<FormBuilder />`
```jsx
// Create custom forms
Components:
- Field palette (drag & drop)
- Field editor (properties)
- Form preview
- Conditional logic builder
- Save template
```

#### `<FormRenderer />`
```jsx
Props: {
  form: object,
  onSubmit: function,
  readOnly: boolean
}
Features:
- Dynamic field rendering
- Validation
- Conditional fields
- File uploads
- Signature capture
```

#### `<IntakeFormScreen />`
```jsx
// Patient completes intake
Components:
- Progress bar
- Form sections
- Navigation buttons
- Save draft
- Submit
```

#### `<FormSubmissionViewer />`
```jsx
// View completed form
Props: {
  submission: object,
  showEditButton: boolean
}
```

---

### 8. BILLING COMPONENTS

#### `<BillingScreen />`
```jsx
// Billing dashboard
Sections:
- Revenue summary
- Outstanding invoices
- Recent payments
- Quick invoice creation
```

#### `<InvoiceList />`
```jsx
// List of invoices
Props: {
  filter: 'all'|'unpaid'|'overdue',
  patient: ObjectId (optional)
}
```

#### `<InvoiceCard />`
```jsx
Props: {
  invoice: object,
  onPress: function,
  showActions: boolean
}
Display:
- Invoice number
- Patient name
- Amount
- Status badge
- Due date
- Quick actions (View, Email, Record Payment)
```

#### `<InvoiceDetailScreen />`
```jsx
// Invoice details
Sections:
- Header (invoice #, date, patient)
- Line items
- Totals breakdown
- Payment history
- Actions (Email, Print, Record Payment, Void)
```

#### `<CreateInvoiceModal />`
```jsx
// New invoice
Components:
- Patient selector
- Line item adder (treatments, products)
- Discount field
- Tax calculation
- Total display
- Payment options
- Save/Send buttons
```

#### `<LineItemRow />`
```jsx
Props: {
  item: object,
  onEdit: function,
  onDelete: function,
  editable: boolean
}
```

#### `<PaymentDialog />`
```jsx
// Record payment
Fields:
- Amount
- Payment method
- Transaction ID
- Notes
- Email receipt checkbox
```

#### `<ProductSelector />`
```jsx
// Add product to invoice
Components:
- Search bar
- Category filter
- Product grid/list
- Quantity picker
```

#### `<TreatmentSelector />`
```jsx
// Add treatment to invoice
Props: {
  practitioner: ObjectId,
  onSelect: function
}
```

---

### 9. COMMUNICATION COMPONENTS

#### `<MessagesScreen />`
```jsx
// Inbox/messaging
Sections:
- Conversation list
- Message thread
- Compose button
```

#### `<ConversationList />`
```jsx
// List of message threads
Props: {
  filter: 'all'|'unread'|'patient'|'staff'
}
```

#### `<MessageThread />`
```jsx
// Chat interface
Components:
- Header (participant(s))
- Message list (bubble chat)
- Attachment previews
- Input field
- Send button
- Attach file button
```

#### `<ComposeMessage />`
```jsx
// New message
Fields:
- To (user/patient selector)
- Subject
- Body (rich text)
- Attachments
- Send button
```

#### `<NotificationCenter />`
```jsx
// Notification dropdown
Components:
- Unread count badge
- Notification list
- Mark all read
- Settings link
```

#### `<NotificationCard />`
```jsx
Props: {
  notification: object,
  onPress: function,
  onDismiss: function
}
```

---

### 10. REPORTS COMPONENTS

#### `<ReportsScreen />`
```jsx
// Reports dashboard
Components:
- Report categories
- Saved reports
- Quick report buttons
- Generate custom report
```

#### `<ReportViewer />`
```jsx
Props: {
  report: object,
  data: array,
  type: 'table'|'chart'
}
Features:
- Filter controls
- Date range picker
- Export buttons (PDF, Excel, CSV)
- Print button
- Schedule email delivery
```

#### `<ChartWidget />`
```jsx
Props: {
  type: 'line'|'bar'|'pie'|'donut',
  data: array,
  title: string,
  color: string
}
```

#### `<ReportFilterPanel />`
```jsx
// Customizable filters
Fields:
- Date range
- Practitioner
- Location
- Status
- Custom fields
```

---

### 11. SETTINGS COMPONENTS

#### `<SettingsScreen />`
```jsx
// Settings menu
Sections:
- Profile
- Clinic Settings
- Billing Settings
- Booking Settings
- Notification Settings
- User Management
- Integrations
- Security
```

#### `<ProfileSettings />`
```jsx
// User profile
Fields:
- Photo
- Name
- Email
- Phone
- Bio
- Services
- Password change
```

#### `<ClinicSettings />`
```jsx
// Clinic configuration
Fields:
- Clinic name
- Logo
- Colors/branding
- Address
- Contact info
- Hours of operation
```

#### `<BookingSettings />`
```jsx
Fields:
- Min notice hours
- Max advance booking days
- Buffer time between appointments
- Allow double booking
- Require deposit
- Cancellation policy
```

#### `<NotificationSettings />`
```jsx
// Email/SMS/Push preferences
Toggles:
- Appointment reminders
- Booking confirmations
- Cancellation notifications
- Form reminders
- Payment receipts
```

#### `<UserManagement />`
```jsx
// Staff management
Components:
- Staff list
- Add staff button
- Edit roles/permissions
- Deactivate staff
```

#### `<IntegrationSettings />`
```jsx
// Third-party integrations
Sections:
- Calendar sync (Google, Apple, Outlook)
- Email (Mailchimp)
- Accounting (QuickBooks, Xero)
- SMS (Twilio)
- Payment gateway (Stripe)
```

---

### 12. ONLINE BOOKING COMPONENTS

#### `<BookingLandingPage />`
```jsx
// Public booking page
Components:
- Clinic branding
- Service selector
- Practitioner selector
- Calendar availability
- Login/Register for existing patients
```

#### `<ServiceSelector />`
```jsx
Props: {
  services: array,
  onSelect: function
}
Display: Grid of service cards with images, descriptions, durations, prices
```

#### `<PractitionerSelector />`
```jsx
Props: {
  practitioners: array,
  service: object,
  onSelect: function,
  allowAnyAvailable: boolean
}
```

#### `<AvailabilityCalendar />`
```jsx
// Show available time slots
Props: {
  practitioner: object,
  service: object,
  month: Date,
  onSlotSelect: function
}
Features:
- Highlight available days
- Show time slots on day click
- Real-time updates
```

#### `<BookingSummary />`
```jsx
// Confirmation before booking
Display:
- Service details
- Practitioner info
- Date & time
- Price
- Cancellation policy
- Confirm button
```

#### `<NewPatientForm />`
```jsx
// Quick registration during booking
Fields:
- Name
- Email
- Phone
- DOB
- Accept terms
```

---

### 13. WAITLIST COMPONENTS

#### `<WaitlistScreen />`
```jsx
// Manage waitlist
Components:
- Waitlist entries
- Filter by practitioner/treatment
- Contact patient button
- Remove from waitlist
```

#### `<WaitlistEntry />`
```jsx
Props: {
  entry: object,
  onContact: function,
  onBook: function,
  onRemove: function
}
```

#### `<AddToWaitlistDialog />`
```jsx
Fields:
- Patient
- Practitioner (optional)
- Treatment
- Preferred days
- Preferred time of day
- Date range
- Notes
```

---

### 14. TELEHEALTH COMPONENTS

#### `<VideoCallScreen />`
```jsx
// Video appointment interface
Components:
- Video grid (practitioner + patient(s))
- Controls (mute, camera, screen share, end)
- Chat panel (collapsible)
- Participant list
- Waiting room
```

#### `<WaitingRoom />`
```jsx
// Pre-call waiting area
Display:
- "Waiting for [Practitioner]..."
- Camera/mic test
- Connection quality
- Join call button (when ready)
```

---

### 15. SHARED/UTILITY COMPONENTS

#### `<Button />`
```jsx
Props: {
  title: string,
  onPress: function,
  variant: 'primary'|'secondary'|'outline'|'ghost',
  size: 'small'|'medium'|'large',
  icon: string,
  loading: boolean,
  disabled: boolean,
  fullWidth: boolean
}
```

#### `<Card />`
```jsx
Props: {
  title: string,
  subtitle: string,
  children: ReactNode,
  onPress: function,
  actions: array,
  elevated: boolean
}
```

#### `<Badge />`
```jsx
Props: {
  label: string,
  color: string,
  icon: string,
  variant: 'filled'|'outline'
}
```

#### `<Avatar />`
```jsx
Props: {
  source: string | ImageSource,
  name: string (for initials fallback),
  size: number,
  badge: { icon, color }
}
```

#### `<SearchBar />`
```jsx
Props: {
  value: string,
  onChangeText: function,
  onSearch: function,
  placeholder: string,
  autoFocus: boolean,
  showFilters: boolean
}
```

#### `<FilterChips />`
```jsx
Props: {
  filters: array,
  selected: array,
  onSelect: function,
  multi: boolean
}
```

#### `<DatePicker />`
```jsx
Props: {
  value: Date,
  onChange: function,
  mode: 'date'|'time'|'datetime',
  minimumDate: Date,
  maximumDate: Date
}
```

#### `<TimePicker />`
```jsx
Props: {
  value: string ('HH:mm'),
  onChange: function,
  interval: number (15, 30, 60 minutes)
}
```

#### `<Dropdown />`
```jsx
Props: {
  options: array,
  value: any,
  onChange: function,
  placeholder: string,
  searchable: boolean,
  multi: boolean
}
```

#### `<LoadingSpinner />`
```jsx
Props: {
  size: 'small'|'large',
  color: string,
  fullScreen: boolean
}
```

#### `<EmptyState />`
```jsx
Props: {
  icon: string,
  title: string,
  message: string,
  action: { label, onPress }
}
```

#### `<ErrorBoundary />`
```jsx
// Catch errors gracefully
Props: {
  fallback: ReactNode,
  onError: function
}
```

#### `<Toast />`
```jsx
// Notification toast
Props: {
  message: string,
  type: 'success'|'error'|'warning'|'info',
  duration: number,
  action: { label, onPress }
}
```

#### `<Modal />`
```jsx
Props: {
  visible: boolean,
  onClose: function,
  title: string,
  children: ReactNode,
  actions: array,
  size: 'small'|'medium'|'large'|'fullscreen'
}
```

#### `<ConfirmDialog />`
```jsx
Props: {
  visible: boolean,
  title: string,
  message: string,
  confirmText: string,
  cancelText: string,
  onConfirm: function,
  onCancel: function,
  destructive: boolean
}
```

#### `<SwipeableRow />`
```jsx
// Swipeable list item with actions
Props: {
  leftActions: array,
  rightActions: array,
  children: ReactNode
}
```

#### `<Accordion />`
```jsx
Props: {
  title: string,
  children: ReactNode,
  defaultExpanded: boolean,
  icon: string
}
```

#### `<Tabs />`
```jsx
Props: {
  tabs: array,
  activeTab: string,
  onChange: function,
  variant: 'scrollable'|'fixed'
}
```

#### `<Stepper />`
```jsx
Props: {
  steps: array,
  currentStep: number,
  onStepPress: function,
  orientation: 'horizontal'|'vertical'
}
```

#### `<FileUpload />`
```jsx
Props: {
  accept: string,
  multiple: boolean,
  maxSize: number,
  onUpload: function,
  onError: function
}
```

#### `<Signature Capture />`
```jsx
Props: {
  onSave: function,
  onClear: function,
  strokeColor: string,
  strokeWidth: number
}
```

#### `<RichTextEditor />`
```jsx
Props: {
  value: string,
  onChange: function,
  toolbar: array,
  placeholder: string
}
```

---

## SCREEN FLOW DIAGRAM

```
Auth Flow:
Login → Main App

Main App Flow:
├── Dashboard → Quick Actions
├── Schedule
│   ├── Calendar View
│   ├── Create Appointment
│   └── Appointment Details
├── Patients
│   ├── Patient List
│   ├── Patient Profile
│   │   ├── Charts
│   │   ├── Appointments
│   │   ├── Billing
│   │   ├── Forms
│   │   └── Documents
│   └── Create Patient
├── Billing
│   ├── Invoices
│   ├── Payments
│   ├── Products
│   └── Reports
└── More
    ├── Messages
    ├── Reports
    ├── Settings
    ├── Waitlist
    └── Logout
```

---

## RESPONSIVE BREAKPOINTS

```javascript
export const breakpoints = {
  mobile: 0,      // 0-767px
  tablet: 768,    // 768-1023px
  desktop: 1024,  // 1024-1439px
  wide: 1440      // 1440px+
};
```

---

## COMPONENT NAMING CONVENTIONS

- **Screens**: `*Screen.js` (e.g., `DashboardScreen.js`)
- **Components**: PascalCase (e.g., `PatientCard.js`)
- **Utilities**: camelCase (e.g., `formatDate.js`)
- **Contexts**: `*Context.js` (e.g., `AuthContext.js`)
- **Hooks**: `use*.js` (e.g., `useAppointments.js`)

---

## ACCESSIBILITY REQUIREMENTS

All components must include:
- ✅ Proper ARIA labels
- ✅ Keyboard navigation support
- ✅ Screen reader compatibility
- ✅ Sufficient color contrast (WCAG AA)
- ✅ Touch target sizes (min 44x44px)
- ✅ Focus indicators

---

## PERFORMANCE OPTIMIZATION

- ✅ Virtualized lists for large datasets
- ✅ Lazy loading for images
- ✅ Code splitting by route
- ✅ Memoization for expensive computations
- ✅ Debounced search inputs
- ✅ Optimistic UI updates
- ✅ Offline-first architecture (where applicable)

---

**Total Components**: 100+
**Total Screens**: 35+
**Estimated Development**: 4-6 months for complete UI

