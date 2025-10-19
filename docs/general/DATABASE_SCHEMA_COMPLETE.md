# ExpoJane Complete Database Schema
## Based on Jane App Standards & Healthcare Best Practices

---

## DATABASE OVERVIEW

**Total Tables**: 35
**Database Type**: MongoDB (Document-based with relational patterns)
**Naming Convention**: PascalCase for models, camelCase for fields
**Timestamps**: All models include `createdAt` and `updatedAt`

---

## 1. USER & AUTHENTICATION

### User
```javascript
{
  _id: ObjectId,
  email: String (unique, required),
  password: String (hashed, required),
  firstName: String (required),
  lastName: String (required),
  preferredName: String,
  pronouns: String (enum: ['he/him', 'she/her', 'they/them', 'other']),

  // Role & Permissions
  role: String (enum: ['full_access', 'admin_billing', 'practitioner_frontdesk', 'practitioner_limited', 'no_access']),
  permissions: {
    accessBilling: Boolean (default: false),
    viewChartsShared: Boolean (default: false),
    manageShifts: Boolean (default: false)
  },

  // Professional Info
  services: [String] (enum: ['RMT', 'RPT', 'Physiotherapy', 'Massage Therapy', 'Acupuncture', 'Chiropractic', 'Administrative']),
  disciplines: [String],
  credentials: String,
  bio: Text,
  photo: String (URL),

  // Contact
  phone: String,
  mobile: String,
  email: String,

  // Settings
  timezone: String (default: 'America/New_York'),
  language: String (default: 'en'),
  preferences: {
    notifications: {
      email: Boolean (default: true),
      sms: Boolean (default: false),
      push: Boolean (default: true)
    },
    theme: String (enum: ['light', 'dark', 'auto'], default: 'auto'),
    calendarView: String (enum: ['day', 'week', 'month'], default: 'week')
  },

  // Availability
  workingHours: [{
    dayOfWeek: Number (0-6),
    startTime: String ('HH:mm'),
    endTime: String ('HH:mm'),
    location: ObjectId (ref: 'Location')
  }],

  // Billing
  commissionRate: Number,
  hourlyRate: Number,

  // System
  active: Boolean (default: true),
  lastLogin: Date,
  twoFactorEnabled: Boolean (default: false),

  createdAt: Date,
  updatedAt: Date
}
```

### Session
```javascript
{
  _id: ObjectId,
  user: ObjectId (ref: 'User', required),
  token: String (required, unique),
  ipAddress: String,
  userAgent: String,
  expiresAt: Date (required),
  createdAt: Date
}
```

---

## 2. LOCATION MANAGEMENT

### Location
```javascript
{
  _id: ObjectId,
  name: String (required),
  type: String (enum: ['main', 'satellite', 'home', 'virtual']),

  // Address
  address: {
    street: String,
    city: String,
    province: String,
    postalCode: String,
    country: String
  },

  // Contact
  phone: String,
  email: String,
  fax: String,
  website: String,

  // Operating Hours
  hours: [{
    dayOfWeek: Number (0-6),
    openTime: String ('HH:mm'),
    closeTime: String ('HH:mm'),
    isClosed: Boolean (default: false)
  }],

  // Facilities
  rooms: [{
    name: String,
    capacity: Number,
    equipment: [String],
    active: Boolean (default: true)
  }],

  // Settings
  timezone: String,
  bookingEnabled: Boolean (default: true),
  active: Boolean (default: true),

  createdAt: Date,
  updatedAt: Date
}
```

---

## 3. PATIENT MANAGEMENT

### Patient
```javascript
{
  _id: ObjectId,

  // Personal Info
  firstName: String (required),
  lastName: String (required),
  preferredName: String,
  dateOfBirth: Date (required),
  gender: String (enum: ['male', 'female', 'non-binary', 'other', 'prefer_not_to_say']),
  pronouns: String,
  photo: String (URL),

  // Contact
  email: String (unique, sparse),
  phone: String,
  mobile: String,

  // Address
  address: {
    street: String,
    city: String,
    province: String,
    postalCode: String,
    country: String
  },

  // Emergency Contact
  emergencyContact: {
    name: String,
    relationship: String,
    phone: String,
    email: String
  },

  // Medical Info
  medicalHistory: {
    allergies: [String],
    conditions: [String],
    medications: [String],
    surgeries: [String],
    familyHistory: [String]
  },

  // Insurance
  insurance: [{
    provider: String,
    policyNumber: String,
    groupNumber: String,
    subscriberName: String,
    subscriberRelationship: String,
    expiryDate: Date,
    isPrimary: Boolean
  }],

  // Relationships
  family: [{
    patient: ObjectId (ref: 'Patient'),
    relationship: String
  }],

  // Tags & Categories
  tags: [String],
  customFields: Map,

  // Preferences
  communicationPreferences: {
    email: Boolean (default: true),
    sms: Boolean (default: true),
    phone: Boolean (default: true),
    mail: Boolean (default: false)
  },
  language: String (default: 'en'),

  // Tracking
  referralSource: String,
  primaryPractitioner: ObjectId (ref: 'User'),
  primaryLocation: ObjectId (ref: 'Location'),

  // Billing
  balance: Number (default: 0),
  creditBalance: Number (default: 0),

  // Status
  status: String (enum: ['active', 'inactive', 'archived'], default: 'active'),
  notes: Text,

  // System
  createdBy: ObjectId (ref: 'User'),

  createdAt: Date,
  updatedAt: Date,
  lastVisit: Date
}
```

### PatientDocument
```javascript
{
  _id: ObjectId,
  patient: ObjectId (ref: 'Patient', required),

  // File Info
  fileName: String (required),
  fileType: String,
  fileSize: Number,
  fileUrl: String (required),

  // Classification
  category: String (enum: ['lab_result', 'imaging', 'form', 'consent', 'referral', 'other']),
  title: String,
  description: Text,

  // Metadata
  uploadedBy: ObjectId (ref: 'User'),
  relatedAppointment: ObjectId (ref: 'Appointment'),

  createdAt: Date
}
```

---

## 4. SCHEDULING & APPOINTMENTS

### Appointment
```javascript
{
  _id: ObjectId,

  // Core Info
  patient: ObjectId (ref: 'Patient', required),
  practitioner: ObjectId (ref: 'User', required),
  location: ObjectId (ref: 'Location', required),

  // Timing
  startTime: Date (required),
  endTime: Date (required),
  duration: Number (minutes, required),

  // Service
  treatment: ObjectId (ref: 'Treatment', required),
  serviceType: String (enum: ['RMT', 'RPT', 'Physiotherapy', 'Massage Therapy', 'Acupuncture', 'Chiropractic', 'General']),
  appointmentType: String (enum: ['consultation', 'follow-up', 'checkup', 'procedure', 'other'], required),

  // Status
  status: String (enum: ['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'], default: 'scheduled'),

  // Details
  notes: Text,
  internalNotes: Text,

  // Clinical
  symptoms: [String],
  diagnosis: String,
  treatmentProvided: Text,

  // Type
  isVirtual: Boolean (default: false),
  meetingLink: String,
  isGroupSession: Boolean (default: false),
  participants: [ObjectId] (ref: 'Patient'),

  // Recurrence
  isRecurring: Boolean (default: false),
  recurrencePattern: {
    frequency: String (enum: ['daily', 'weekly', 'biweekly', 'monthly']),
    interval: Number,
    endDate: Date,
    occurrences: Number
  },
  recurringParent: ObjectId (ref: 'Appointment'),

  // Reminders
  reminders: [{
    type: String (enum: ['email', 'sms', 'push']),
    sentAt: Date,
    status: String (enum: ['sent', 'delivered', 'failed'])
  }],

  // Billing
  invoice: ObjectId (ref: 'Invoice'),

  // Room/Equipment
  room: String,
  equipment: [String],

  // Chart
  chartCompleted: Boolean (default: false),
  chart: ObjectId (ref: 'Chart'),

  // Tracking
  bookedBy: ObjectId (ref: 'User'),
  bookedVia: String (enum: ['admin', 'online', 'phone', 'walk_in']),
  confirmationSent: Date,
  cancelledAt: Date,
  cancelledBy: ObjectId (ref: 'User'),
  cancellationReason: String,

  createdBy: ObjectId (ref: 'User'),
  createdAt: Date,
  updatedAt: Date
}
```

### Waitlist
```javascript
{
  _id: ObjectId,
  patient: ObjectId (ref: 'Patient', required),
  practitioner: ObjectId (ref: 'User'),
  location: ObjectId (ref: 'Location'),
  treatment: ObjectId (ref: 'Treatment'),

  // Preferences
  preferredDays: [Number] (0-6),
  preferredTimeOfDay: String (enum: ['morning', 'afternoon', 'evening', 'any']),
  earliestDate: Date,
  latestDate: Date,

  // Status
  status: String (enum: ['active', 'contacted', 'booked', 'expired', 'cancelled'], default: 'active'),

  // Notifications
  notified: Boolean (default: false),
  notifiedAt: Date,

  notes: Text,
  priority: Number (default: 0),

  createdAt: Date,
  updatedAt: Date
}
```

### Shift
```javascript
{
  _id: ObjectId,
  practitioner: ObjectId (ref: 'User', required),
  location: ObjectId (ref: 'Location', required),

  // Timing
  startTime: Date (required),
  endTime: Date (required),

  // Breaks
  breaks: [{
    startTime: String ('HH:mm'),
    endTime: String ('HH:mm'),
    type: String (enum: ['lunch', 'break', 'admin'])
  }],

  // Recurrence
  isRecurring: Boolean (default: false),
  recurrencePattern: {
    frequency: String,
    endDate: Date
  },

  notes: Text,

  createdBy: ObjectId (ref: 'User'),
  createdAt: Date,
  updatedAt: Date
}
```

---

## 5. CHARTING & DOCUMENTATION

### Chart
```javascript
{
  _id: ObjectId,
  patient: ObjectId (ref: 'Patient', required),
  appointment: ObjectId (ref: 'Appointment'),
  practitioner: ObjectId (ref: 'User', required),

  // Chart Type
  type: String (enum: ['soap', 'intake', 'assessment', 'progress', 'custom'], required),
  template: ObjectId (ref: 'ChartTemplate'),

  // SOAP Components
  soap: {
    subjective: Text,
    objective: Text,
    assessment: Text,
    plan: Text
  },

  // Vital Signs
  vitals: {
    bloodPressure: String,
    heartRate: Number,
    temperature: Number,
    weight: Number,
    height: Number,
    bmi: Number,
    respiratoryRate: Number,
    oxygenSaturation: Number
  },

  // Dynamic Fields
  fields: [{
    label: String,
    type: String (enum: ['text', 'number', 'date', 'dropdown', 'checkbox', 'image', 'bodyChart']),
    value: Mixed
  }],

  // Attachments
  attachments: [{
    type: String (enum: ['image', 'video', 'document']),
    url: String,
    caption: String
  }],

  // Body Charts
  bodyCharts: [{
    type: String (enum: ['front', 'back', 'spine']),
    annotations: Mixed (JSON)
  }],

  // Diagnosis & Treatment
  diagnosis: [String],
  treatmentProvided: Text,

  // Prescriptions
  prescriptions: [{
    medication: String,
    dosage: String,
    frequency: String,
    duration: String,
    instructions: Text
  }],

  // Exercise/Home Care
  exercises: [{
    name: String,
    description: Text,
    frequency: String,
    duration: String,
    imageUrl: String
  }],

  // Privacy & Sharing
  isShared: Boolean (default: false),
  sharedWith: [ObjectId] (ref: 'User'),

  // Status
  status: String (enum: ['draft', 'finalized', 'locked'], default: 'draft'),
  finalizedAt: Date,
  finalizedBy: ObjectId (ref: 'User'),

  // Signatures
  signatures: [{
    signatory: String (enum: ['practitioner', 'patient']),
    name: String,
    signatureUrl: String,
    signedAt: Date
  }],

  notes: Text,

  createdBy: ObjectId (ref: 'User'),
  createdAt: Date,
  updatedAt: Date
}
```

### ChartTemplate
```javascript
{
  _id: ObjectId,
  name: String (required),
  description: Text,
  type: String (enum: ['soap', 'intake', 'assessment', 'custom']),

  // Fields Definition
  fields: [{
    label: String (required),
    type: String (required),
    required: Boolean (default: false),
    options: [String],
    defaultValue: Mixed,
    order: Number
  }],

  // Sharing
  isPublic: Boolean (default: false),
  discipline: String,

  // Usage
  usageCount: Number (default: 0),

  createdBy: ObjectId (ref: 'User'),
  createdAt: Date,
  updatedAt: Date
}
```

### Form
```javascript
{
  _id: ObjectId,
  name: String (required),
  description: Text,

  // Form Configuration
  type: String (enum: ['intake', 'consent', 'outcome', 'custom']),
  fields: [{
    label: String (required),
    type: String (enum: ['text', 'textarea', 'number', 'email', 'phone', 'date', 'dropdown', 'checkbox', 'radio', 'signature', 'file']),
    required: Boolean (default: false),
    options: [String],
    validation: {
      min: Number,
      max: Number,
      pattern: String
    },
    conditionalLogic: {
      showIf: {
        field: String,
        value: Mixed
      }
    },
    order: Number
  }],

  // Distribution
  sendOnBooking: Boolean (default: false),
  sendDaysBeforeAppointment: Number,

  // Status
  active: Boolean (default: true),

  createdBy: ObjectId (ref: 'User'),
  createdAt: Date,
  updatedAt: Date
}
```

### FormSubmission
```javascript
{
  _id: ObjectId,
  form: ObjectId (ref: 'Form', required),
  patient: ObjectId (ref: 'Patient', required),
  appointment: ObjectId (ref: 'Appointment'),

  // Responses
  responses: [{
    field: String,
    value: Mixed
  }],

  // Completion
  status: String (enum: ['sent', 'in_progress', 'completed'], default: 'sent'),
  completedAt: Date,

  // Signatures
  signatures: [{
    field: String,
    signatureUrl: String,
    signedAt: Date
  }],

  // Files
  fileUploads: [{
    field: String,
    fileUrl: String,
    fileName: String
  }],

  createdAt: Date,
  updatedAt: Date
}
```

---

## 6. BILLING & PAYMENTS

### Treatment
```javascript
{
  _id: ObjectId,
  name: String (required),
  code: String,
  category: String,

  // Pricing
  price: Number (required),
  duration: Number (minutes, required),

  // Tax
  taxable: Boolean (default: true),
  taxRate: Number,

  // Booking
  bookingEnabled: Boolean (default: true),
  onlineBookingEnabled: Boolean (default: true),

  // Capacity
  capacity: Number (default: 1),

  // Practitioners
  availableFor: [ObjectId] (ref: 'User'),

  // Insurance
  insuranceBillable: Boolean (default: false),
  insuranceCodes: [{
    system: String,
    code: String
  }],

  description: Text,
  color: String,

  active: Boolean (default: true),

  createdAt: Date,
  updatedAt: Date
}
```

### Product
```javascript
{
  _id: ObjectId,
  name: String (required),
  sku: String (unique),

  // Pricing
  price: Number (required),
  cost: Number,

  // Tax
  taxable: Boolean (default: true),
  taxRate: Number,

  // Inventory
  trackInventory: Boolean (default: true),
  inventory: [{
    location: ObjectId (ref: 'Location'),
    quantity: Number (default: 0),
    reorderPoint: Number,
    reorderQuantity: Number
  }],

  // Details
  description: Text,
  category: String,
  brand: String,
  supplier: String,

  // Images
  images: [String] (URLs),

  active: Boolean (default: true),

  createdAt: Date,
  updatedAt: Date
}
```

### Package
```javascript
{
  _id: ObjectId,
  name: String (required),
  description: Text,

  // Pricing
  price: Number (required),
  discountType: String (enum: ['percentage', 'fixed']),
  discountValue: Number,

  // Contents
  treatments: [{
    treatment: ObjectId (ref: 'Treatment'),
    quantity: Number
  }],

  // Validity
  expiryDays: Number,

  // Usage
  usageCount: Number (default: 0),

  active: Boolean (default: true),

  createdAt: Date,
  updatedAt: Date
}
```

### Membership
```javascript
{
  _id: ObjectId,
  name: String (required),
  description: Text,

  // Pricing
  price: Number (required),
  billingCycle: String (enum: ['monthly', 'quarterly', 'annual']),

  // Benefits
  includedTreatments: [{
    treatment: ObjectId (ref: 'Treatment'),
    quantity: Number,
    perCycle: Boolean
  }],
  discountRate: Number,

  active: Boolean (default: true),

  createdAt: Date,
  updatedAt: Date
}
```

### Invoice
```javascript
{
  _id: ObjectId,
  invoiceNumber: String (unique, required),
  patient: ObjectId (ref: 'Patient', required),
  appointment: ObjectId (ref: 'Appointment'),

  // Line Items
  items: [{
    type: String (enum: ['treatment', 'product', 'package']),
    item: ObjectId (refPath: 'items.type'),
    description: String,
    quantity: Number (default: 1),
    unitPrice: Number (required),
    discount: {
      type: String (enum: ['percentage', 'fixed']),
      value: Number
    },
    tax: Number,
    total: Number
  }],

  // Totals
  subtotal: Number (required),
  totalTax: Number (required),
  totalDiscount: Number (default: 0),
  total: Number (required),

  // Payment
  amountPaid: Number (default: 0),
  balance: Number (required),

  // Status
  status: String (enum: ['draft', 'sent', 'paid', 'partial', 'overdue', 'cancelled'], default: 'draft'),

  // Dates
  issueDate: Date (required),
  dueDate: Date,
  paidDate: Date,

  // Insurance
  insuranceClaim: ObjectId (ref: 'InsuranceClaim'),

  notes: Text,

  createdBy: ObjectId (ref: 'User'),
  createdAt: Date,
  updatedAt: Date
}
```

### Payment
```javascript
{
  _id: ObjectId,
  invoice: ObjectId (ref: 'Invoice', required),
  patient: ObjectId (ref: 'Patient', required),

  // Amount
  amount: Number (required),

  // Method
  paymentMethod: String (enum: ['cash', 'credit_card', 'debit_card', 'check', 'e_transfer', 'insurance'], required),

  // Card Details (if applicable)
  card: {
    last4: String,
    brand: String,
    cardholderName: String
  },

  // Transaction
  transactionId: String,
  processorResponse: Mixed,

  // Status
  status: String (enum: ['pending', 'completed', 'failed', 'refunded'], default: 'pending'),

  // Refund
  refundedAmount: Number (default: 0),
  refundReason: String,

  notes: Text,

  processedBy: ObjectId (ref: 'User'),
  createdAt: Date,
  updatedAt: Date
}
```

### InsuranceClaim
```javascript
{
  _id: ObjectId,
  patient: ObjectId (ref: 'Patient', required),
  appointment: ObjectId (ref: 'Appointment'),
  invoice: ObjectId (ref: 'Invoice'),

  // Insurance Info
  insuranceProvider: String (required),
  policyNumber: String (required),
  claimNumber: String,

  // Diagnosis
  diagnosisCodes: [{
    system: String (enum: ['ICD-10', 'ICD-9']),
    code: String
  }],

  // Procedures
  procedureCodes: [{
    system: String (enum: ['CPT', 'HCPCS']),
    code: String,
    modifiers: [String],
    units: Number
  }],

  // Amounts
  amountBilled: Number (required),
  amountApproved: Number,
  amountPaid: Number,

  // Status
  status: String (enum: ['draft', 'submitted', 'pending', 'approved', 'partial', 'denied', 'paid'], default: 'draft'),

  // Dates
  serviceDate: Date (required),
  submittedDate: Date,
  processedDate: Date,

  // Response
  denialReason: String,
  eobDocument: String (URL),

  notes: Text,

  createdBy: ObjectId (ref: 'User'),
  createdAt: Date,
  updatedAt: Date
}
```

---

## 7. COMMUNICATION

### Message
```javascript
{
  _id: ObjectId,

  // Participants
  from: ObjectId (ref: 'User', required),
  to: [{
    user: ObjectId (ref: 'User'),
    patient: ObjectId (ref: 'Patient')
  }],

  // Content
  subject: String,
  body: Text (required),

  // Attachments
  attachments: [{
    fileName: String,
    fileUrl: String,
    fileSize: Number
  }],

  // Type
  type: String (enum: ['internal', 'patient', 'broadcast']),

  // Thread
  thread: ObjectId (ref: 'Message'),

  // Status
  status: String (enum: ['draft', 'sent', 'delivered', 'read', 'failed'], default: 'sent'),
  readAt: Date,

  // Encryption
  encrypted: Boolean (default: true),

  createdAt: Date,
  updatedAt: Date
}
```

### Notification
```javascript
{
  _id: ObjectId,
  user: ObjectId (ref: 'User'),
  patient: ObjectId (ref: 'Patient'),

  // Type
  type: String (enum: ['appointment_reminder', 'appointment_confirmation', 'appointment_cancelled', 'form_reminder', 'payment_received', 'message_received', 'system'], required),

  // Channel
  channel: String (enum: ['email', 'sms', 'push', 'in_app'], required),

  // Content
  title: String,
  message: Text (required),

  // Metadata
  data: Mixed,
  relatedTo: {
    model: String,
    id: ObjectId
  },

  // Status
  status: String (enum: ['pending', 'sent', 'delivered', 'failed', 'read'], default: 'pending'),
  sentAt: Date,
  readAt: Date,
  error: String,

  createdAt: Date
}
```

### Campaign
```javascript
{
  _id: ObjectId,
  name: String (required),
  description: Text,

  // Type
  type: String (enum: ['recall', 'birthday', 'newsletter', 'promotion', 'custom']),

  // Recipients
  targetAudience: {
    filters: Mixed,
    excludePatients: [ObjectId] (ref: 'Patient')
  },
  recipientCount: Number,

  // Content
  subject: String (required),
  body: Text (required),
  template: String,

  // Channel
  channels: [String] (enum: ['email', 'sms']),

  // Schedule
  scheduledFor: Date,

  // Status
  status: String (enum: ['draft', 'scheduled', 'sending', 'sent', 'cancelled'], default: 'draft'),

  // Analytics
  stats: {
    sent: Number (default: 0),
    delivered: Number (default: 0),
    opened: Number (default: 0),
    clicked: Number (default: 0),
    bounced: Number (default: 0)
  },

  createdBy: ObjectId (ref: 'User'),
  createdAt: Date,
  updatedAt: Date
}
```

---

## 8. ANALYTICS & REPORTING

### Report
```javascript
{
  _id: ObjectId,
  name: String (required),
  type: String (enum: ['appointment', 'revenue', 'patient', 'clinical', 'custom'], required),

  // Configuration
  filters: Mixed,
  dateRange: {
    start: Date,
    end: Date
  },

  // Data
  data: Mixed,
  generatedAt: Date,

  // Export
  exportFormat: String (enum: ['pdf', 'excel', 'csv']),
  exportUrl: String,

  // Schedule
  isScheduled: Boolean (default: false),
  schedule: {
    frequency: String (enum: ['daily', 'weekly', 'monthly']),
    recipients: [String] (emails)
  },

  createdBy: ObjectId (ref: 'User'),
  createdAt: Date
}
```

### AuditLog
```javascript
{
  _id: ObjectId,
  user: ObjectId (ref: 'User'),

  // Action
  action: String (enum: ['create', 'read', 'update', 'delete', 'login', 'logout'], required),
  resource: String (required),
  resourceId: ObjectId,

  // Details
  changes: Mixed,
  ipAddress: String,
  userAgent: String,

  // PHI Access
  isPHI: Boolean (default: false),

  timestamp: Date (required, default: Date.now)
}
```

---

## 9. SETTINGS & CONFIGURATION

### ClinicSettings
```javascript
{
  _id: ObjectId,

  // Clinic Info
  clinicName: String (required),
  logo: String (URL),

  // Branding
  primaryColor: String,
  secondaryColor: String,

  // Booking
  bookingSettings: {
    minNoticeHours: Number (default: 24),
    maxAdvanceDays: Number (default: 90),
    bufferMinutes: Number (default: 0),
    allowDoubleBooking: Boolean (default: false),
    requireDeposit: Boolean (default: false),
    depositAmount: Number
  },

  // Reminders
  reminderSettings: {
    emailEnabled: Boolean (default: true),
    smsEnabled: Boolean (default: false),
    email: {
      timing: [Number] (hours before),
      template: String
    },
    sms: {
      timing: [Number],
      template: String
    }
  },

  // Billing
  billingSettings: {
    currency: String (default: 'CAD'),
    taxName: String (default: 'HST'),
    taxRate: Number (default: 0.13),
    paymentMethods: [String],
    allowPartialPayments: Boolean (default: true)
  },

  // Compliance
  complianceSettings: {
    hipaaEnabled: Boolean (default: true),
    dataRetentionYears: Number (default: 7),
    consentRequired: Boolean (default: true)
  },

  updatedBy: ObjectId (ref: 'User'),
  updatedAt: Date
}
```

---

## INDEXES (Performance Optimization)

```javascript
// User
User.index({ email: 1 }, { unique: true });
User.index({ role: 1, active: 1 });

// Patient
Patient.index({ email: 1 }, { unique: true, sparse: true });
Patient.index({ firstName: 1, lastName: 1 });
Patient.index({ phone: 1 });
Patient.index({ status: 1 });

// Appointment
Appointment.index({ patient: 1, startTime: -1 });
Appointment.index({ practitioner: 1, startTime: 1 });
Appointment.index({ location: 1, startTime: 1 });
Appointment.index({ status: 1, startTime: 1 });
Appointment.index({ startTime: 1, endTime: 1 });

// Invoice
Invoice.index({ patient: 1, status: 1 });
Invoice.index({ invoiceNumber: 1 }, { unique: true });
Invoice.index({ status: 1, dueDate: 1 });

// Chart
Chart.index({ patient: 1, createdAt: -1 });
Chart.index({ practitioner: 1, createdAt: -1 });
Chart.index({ status: 1 });

// Message
Message.index({ 'to.user': 1, status: 1 });
Message.index({ thread: 1, createdAt: 1 });

// AuditLog
AuditLog.index({ user: 1, timestamp: -1 });
AuditLog.index({ resource: 1, resourceId: 1 });
AuditLog.index({ timestamp: -1 });
```

---

## DATA RELATIONSHIPS SUMMARY

- **User** → Appointments, Charts, Shifts, Messages
- **Patient** → Appointments, Charts, Invoices, Documents, FormSubmissions
- **Appointment** → Chart, Invoice, Waitlist
- **Location** → Appointments, Shifts, Users
- **Treatment** → Appointments, Invoices, Packages
- **Invoice** → Payments, InsuranceClaim
- **Form** → FormSubmissions

---

## NOTES

1. **Soft Delete**: Use `active` or `status` fields instead of hard deletes
2. **Audit Trail**: All modifications tracked via `createdBy`, `updatedBy`, `createdAt`, `updatedAt`
3. **HIPAA Compliance**: Implement encryption at rest and in transit
4. **Scalability**: Design supports multi-tenancy and horizontal scaling
5. **Performance**: Proper indexing on frequently queried fields
6. **Data Integrity**: Use Mongoose schema validation and pre/post hooks

---

**Total Database Size Estimate**: 500MB - 5GB for small-medium clinic (1-20 practitioners)
**Expected Growth**: ~100-500MB per year depending on patient volume

