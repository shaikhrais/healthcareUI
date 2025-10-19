# Jane App Complete Feature Research & Implementation Plan

## Research Date: October 7, 2025

This document contains comprehensive research of Jane App's features and standards to guide ExpoJane development.

---

## 1. SCHEDULING & CALENDAR

### Jane App Standard Features:

#### Basic Scheduling
- ✅ **Day/Week/Month View** - Multiple calendar views
- ✅ **Real-time Availability** - Live calendar syncing
- ✅ **Quick Search** - Search by name, phone, email
- ✅ **Multi-staff View** - See 1-3 practitioners simultaneously
- ✅ **Color-coded Appointments** - Visual status indicators
- ✅ **Drag & Drop** - Easy appointment rescheduling
- ✅ **Double Booking Prevention** - Conflict detection
- ✅ **Appointment Status** - Scheduled, Confirmed, Completed, Cancelled, No-show

#### Advanced Scheduling
- ✅ **Book Multiple Appointments** - Chain appointments automatically
- ✅ **Avoid Schedule Gaps** - Smart scheduling to fill gaps
- ✅ **Shift Management** - Create weekly shifts for practitioners
- ✅ **Staggered Bookings** - Manage spaces, tables, devices
- ✅ **Recurring Appointments** - Weekly/monthly patterns
- ✅ **Waitlist Management** - Auto-notify when slots open
- ✅ **Time Blocking** - Reserve time for admin tasks
- ✅ **Break Management** - Schedule lunch/breaks

#### Multi-location
- ✅ **Location Switching** - Jump between locations with one click
- ✅ **Location-specific Schedules** - Different hours per location
- ✅ **Cross-location Booking** - Book across multiple locations

#### Group & Classes
- ✅ **Classes** - Multiple unrelated clients (yoga, Pilates)
- ✅ **Group Appointments** - Multiple related clients (family counseling)
- ✅ **Capacity Management** - Set max participants
- ✅ **Individual Billing** - Bill each participant separately

### ExpoJane Current Status:
- ✅ Basic appointment viewing
- ✅ Date selection with calendar
- ✅ Practitioner grouping
- ✅ Service type display
- ⚠️ **MISSING**: Drag & drop, recurring appointments, waitlist, classes, multi-location

---

## 2. ONLINE BOOKING & PATIENT PORTAL

### Jane App Standard Features:

#### Online Booking
- ✅ **Branded Booking Page** - Customizable with clinic branding
- ✅ **Real-time Availability** - Live updates down to the second
- ✅ **Booking Links** - Direct links for website/social media
- ✅ **Multi-practitioner Selection** - Choose specific practitioner or any available
- ✅ **Service/Treatment Selection** - Pick from available services
- ✅ **Custom Booking Rules** - Minimum notice, max advance booking
- ✅ **New vs. Returning** - Different flows for new/existing patients
- ✅ **Intake Forms Integration** - Collect info during booking
- ✅ **Deposit Collection** - Require payment to confirm
- ✅ **Cancellation/Rescheduling** - Self-service management

#### Patient Portal ("My Account")
- ✅ **Upcoming Appointments** - View scheduled appointments
- ✅ **Past Appointments** - History with dates
- ✅ **Book New Appointments** - Self-service booking
- ✅ **Cancel/Reschedule** - Manage appointments (if allowed)
- ✅ **View Receipts** - Download invoices
- ✅ **View Forms** - Complete intake forms
- ✅ **Secure Messaging** - Communicate with practitioners
- ✅ **Update Contact Info** - Self-manage profile
- ✅ **Credit Card on File** - Store payment methods

### ExpoJane Current Status:
- ⚠️ **MISSING**: All online booking features
- ⚠️ **MISSING**: Patient portal completely

---

## 3. CHARTING & DOCUMENTATION

### Jane App Standard Features:

#### SOAP Notes & Charts
- ✅ **SOAP Format** - Subjective, Objective, Assessment, Plan
- ✅ **Template Library** - Pre-built templates by discipline
- ✅ **Custom Templates** - Create clinic-specific templates
- ✅ **Smart Phrases** - Reusable text snippets
- ✅ **Smart Narratives** - Auto-populate based on selections
- ✅ **Voice-to-Text** - Dictation support
- ✅ **AI Scribe** - AI-powered SOAP note generation ($15/month add-on)
- ✅ **Attach Images/Videos** - Upload media to charts
- ✅ **Draw on Charts** - Annotate body diagrams
- ✅ **Finalized Notes** - Lock notes to prevent changes
- ✅ **Chart Sharing** - Share with other practitioners (permission-based)

#### Forms & Intake
- ✅ **Intake Forms** - Customizable patient intake
- ✅ **Consent Forms** - Treatment consent
- ✅ **Outcome Measures** - Track progress with surveys
- ✅ **Custom Forms** - Create any type of form
- ✅ **Digital Signatures** - Capture signatures electronically
- ✅ **Auto-send Forms** - Trigger forms on booking
- ✅ **Form Templates** - Reusable form templates
- ✅ **Conditional Logic** - Show/hide fields based on answers

#### Treatment Plans
- ✅ **Treatment Plans** - Document treatment goals
- ✅ **Progress Notes** - Track patient progress
- ✅ **Exercise Prescriptions** - Assign home exercises
- ✅ **Patient Education** - Send educational materials

### ExpoJane Current Status:
- ⚠️ **MISSING**: All charting features
- ⚠️ **MISSING**: Forms and intake system
- ⚠️ **MISSING**: Treatment plans

---

## 4. BILLING & PAYMENTS

### Jane App Standard Features:

#### Payment Processing
- ✅ **Jane Payments** - Integrated payment processing
- ✅ **Credit Card Processing** - PCI-compliant
- ✅ **Card on File** - Store for future charges
- ✅ **Quick Checkout** - Bill in 2 clicks
- ✅ **Split Payments** - Multiple payment methods
- ✅ **Refunds** - Process refunds
- ✅ **Discounts** - Apply percentage or fixed discounts
- ✅ **Custom Rates** - Override default pricing
- ✅ **Payment Plans** - Set up installments
- ✅ **Auto-charge** - Automatic billing

#### Insurance
- ✅ **Insurance Billing** - Track 3rd party claims ($20/month add-on)
- ✅ **Direct Billing** - Submit to insurers directly
- ✅ **ICD-10 Codes** - Diagnosis codes
- ✅ **CPT Codes** - Procedure codes
- ✅ **Claims Tracking** - Monitor claim status
- ✅ **Insurance Reports** - Outstanding claims reports

#### Products & Services
- ✅ **Service Library** - Treatments and services
- ✅ **Product Catalog** - Retail products
- ✅ **Inventory Management** - Track stock levels
- ✅ **Multi-location Inventory** - Per-location stock
- ✅ **Packages** - Service bundles with discounts
- ✅ **Memberships** - Recurring subscriptions
- ✅ **Gift Certificates** - Sell gift cards
- ✅ **Remedy Prescriptions** - Prescribe supplements

#### Financial Reports
- ✅ **Revenue Reports** - Daily/weekly/monthly
- ✅ **Transaction Reports** - All financial transactions
- ✅ **Staff Commission** - Track practitioner earnings
- ✅ **Product Sales** - Inventory sold
- ✅ **Package/Membership Sales** - Subscription revenue
- ✅ **Tax Reports** - HST/GST/Sales tax
- ✅ **Outstanding Balances** - AR aging reports
- ✅ **Export to Excel/CSV** - Data export

### ExpoJane Current Status:
- ⚠️ **MISSING**: All billing features
- ⚠️ **MISSING**: Payment processing
- ⚠️ **MISSING**: Insurance billing
- ⚠️ **MISSING**: Products, packages, memberships
- ⚠️ **MISSING**: Financial reports

---

## 5. COMMUNICATION & NOTIFICATIONS

### Jane App Standard Features:

#### Automated Reminders
- ✅ **Email Reminders** - Included in all plans
- ✅ **SMS Reminders** - Text message reminders (paid plans)
- ✅ **Customizable Timing** - Set reminder schedule (24hr, 48hr, etc.)
- ✅ **Customizable Templates** - Personalize message content
- ✅ **Multiple Reminders** - Send multiple reminders per appointment
- ✅ **Confirmation Requests** - Ask patients to confirm
- ✅ **Cancellation Links** - Allow online cancellation

#### Secure Messaging
- ✅ **HIPAA-compliant Messaging** - Encrypted communication
- ✅ **Patient-Practitioner Chat** - Direct messaging
- ✅ **Attach Files** - Send documents securely
- ✅ **Read Receipts** - See when messages are read
- ✅ **Message History** - View past conversations

#### Marketing & Campaigns
- ✅ **Mailchimp Integration** - Email list sync
- ✅ **Broadcast Messages** - Send to patient groups
- ✅ **Recall Campaigns** - Re-engage inactive patients
- ✅ **Birthday Messages** - Automated birthday wishes
- ✅ **Campaign Analytics** - Track open/click rates

#### Notifications
- ✅ **Booking Notifications** - New appointment alerts
- ✅ **Cancellation Notifications** - Alert on cancellations
- ✅ **Form Completion** - Notify when forms submitted
- ✅ **Payment Notifications** - Payment received alerts
- ✅ **Staff Notifications** - Team member alerts

### ExpoJane Current Status:
- ⚠️ **MISSING**: All reminder features
- ⚠️ **MISSING**: Secure messaging
- ⚠️ **MISSING**: Marketing tools
- ⚠️ **MISSING**: Notification system

---

## 6. TELEHEALTH & VIDEO

### Jane App Standard Features:

#### 1:1 Telehealth
- ✅ **HIPAA-compliant Video** - Secure encrypted video
- ✅ **No Recording/Storage** - Privacy-first approach
- ✅ **Waiting Room** - Virtual waiting area
- ✅ **In-call Chat** - Text during video session
- ✅ **Screen Share** - Share screen with patient
- ✅ **Camera/Mic Control** - Manage participant access
- ✅ **Auto-email Link** - Send join link automatically
- ✅ **Works in Browser** - No download required
- ✅ **Mobile Compatible** - Works on phones/tablets

#### Group Telehealth
- ✅ **Up to 12 Participants** - Related clients only
- ✅ **Family Sessions** - Family counseling support
- ✅ **Group Therapy** - Multi-participant sessions
- ✅ **All 1:1 Features** - Same capabilities as individual
- ✅ **Add-on: $15/month** - Per practitioner pricing

### ExpoJane Current Status:
- ⚠️ **MISSING**: All telehealth features

---

## 7. PATIENT/CLIENT MANAGEMENT

### Jane App Standard Features:

#### Patient Profiles
- ✅ **Demographics** - Name, DOB, contact info
- ✅ **Emergency Contact** - Emergency contact details
- ✅ **Insurance Info** - Coverage details
- ✅ **Medical History** - Allergies, conditions, medications
- ✅ **Family Relationships** - Link related patients
- ✅ **Preferred Name** - How patient likes to be addressed
- ✅ **Pronouns** - Gender pronouns
- ✅ **Communication Preferences** - Email/SMS preferences
- ✅ **Tags** - Custom labels for organization
- ✅ **Notes** - Private notes about patient
- ✅ **Photo** - Patient photo for identification
- ✅ **Custom Fields** - Add clinic-specific fields

#### Patient History
- ✅ **Appointment History** - All past appointments
- ✅ **Chart History** - All clinical notes
- ✅ **Billing History** - Payment records
- ✅ **Form Submissions** - Completed forms
- ✅ **Communication Log** - All messages/emails
- ✅ **Document Storage** - Store patient files
- ✅ **Lab Results** - Upload test results
- ✅ **Imaging** - X-rays, MRIs, etc.

#### Patient Analytics
- ✅ **Last Visit Date** - Track engagement
- ✅ **Visit Frequency** - Appointment patterns
- ✅ **Lifetime Value** - Total revenue per patient
- ✅ **Outstanding Balance** - AR per patient
- ✅ **Treatment Adherence** - Compliance tracking
- ✅ **Referral Source** - How they found you

### ExpoJane Current Status:
- ✅ Basic patient info (name, email, phone, DOB)
- ✅ Address and emergency contact
- ✅ Medical history (allergies, conditions, medications)
- ⚠️ **MISSING**: Family relationships, tags, custom fields
- ⚠️ **MISSING**: Document storage, imaging
- ⚠️ **MISSING**: Patient analytics

---

## 8. STAFF & ROLE MANAGEMENT

### Jane App Standard Features:

#### Staff Roles (Already Implemented ✅)
- ✅ **Full Access** - Complete control
- ✅ **Admin/Billing** - Billing and settings
- ✅ **Practitioner/Front Desk** - Clinical + reception
- ✅ **Practitioner (Limited)** - Own patients only
- ✅ **No Access** - Patient-level access

#### Staff Permissions (Already Implemented ✅)
- ✅ **Access Billing** - Payment processing
- ✅ **View Shared Charts** - See other practitioners' notes
- ✅ **Manage Shifts** - Schedule management

#### Staff Management Features
- ✅ **Staff Profiles** - Bio, credentials, photo
- ✅ **Disciplines** - Specialties/modalities
- ✅ **Services Offered** - What each staff member provides
- ✅ **Locations** - Which locations staff work at
- ✅ **Availability** - Working hours
- ✅ **Commission Rates** - Staff compensation
- ✅ **Booking Preferences** - Buffer times, max bookings
- ✅ **Deactivate Staff** - Temporarily disable access

### ExpoJane Current Status:
- ✅ **COMPLETE**: Role system implemented
- ✅ **COMPLETE**: Permission toggles
- ✅ **COMPLETE**: Service assignment
- ⚠️ **MISSING**: Staff profiles, disciplines, commission
- ⚠️ **MISSING**: Availability management, booking preferences

---

## 9. REPORTS & ANALYTICS

### Jane App Standard Features:

#### Appointment Reports
- ✅ **Appointment Summary** - Total appointments by date range
- ✅ **Practitioner Schedule** - Per-practitioner breakdown
- ✅ **Appointment Types** - By treatment/service
- ✅ **No-show Report** - Missed appointments
- ✅ **Cancellation Report** - Cancelled appointments
- ✅ **Utilization Report** - Schedule capacity usage

#### Client Reports
- ✅ **New Clients** - New patient acquisition
- ✅ **Active Clients** - Currently active patients
- ✅ **Inactive Clients** - Patients needing recall
- ✅ **Client Demographics** - Age, gender, location breakdown
- ✅ **Referral Sources** - How patients found you
- ✅ **Client Retention** - Churn analysis

#### Financial Reports
- ✅ **Revenue Report** - Income by date range
- ✅ **Transaction Report** - All financial transactions
- ✅ **Product Sales** - Retail revenue
- ✅ **Package Sales** - Package revenue
- ✅ **Membership Revenue** - Subscription income
- ✅ **Outstanding Balances** - Accounts receivable
- ✅ **Tax Report** - Sales tax collected
- ✅ **Practitioner Commission** - Staff earnings

#### Clinical Reports
- ✅ **Patient Forms** - Form completion status
- ✅ **Chart Completion** - Note compliance
- ✅ **Treatment Plans** - Active treatment plans
- ✅ **Outcome Measures** - Patient progress

#### Export Options
- ✅ **PDF Export** - Print-friendly reports
- ✅ **Excel Export** - .xlsx format
- ✅ **CSV Export** - Data export
- ✅ **Custom Date Ranges** - Flexible filtering
- ✅ **Email Reports** - Schedule automated reports

### ExpoJane Current Status:
- ⚠️ **MISSING**: All reporting features

---

## 10. INTEGRATIONS & API

### Jane App Standard Features:

#### Email & Marketing
- ✅ **Mailchimp** - Email marketing sync
- ✅ **Google Analytics** - Website tracking
- ✅ **Facebook Pixel** - Ad tracking

#### Calendar Sync
- ✅ **Google Calendar** - Two-way sync
- ✅ **Apple Calendar** - iCal sync
- ✅ **Outlook Calendar** - Exchange sync

#### Accounting
- ✅ **QuickBooks** - Accounting sync
- ✅ **Xero** - Financial integration
- ✅ **Wave** - Small business accounting

#### Communication
- ✅ **Twilio** - SMS messaging
- ✅ **Fax Integration** - Send/receive faxes

#### Other
- ✅ **Zapier** - Connect to 1000+ apps
- ✅ **API Access** - Developer API (contact sales)
- ✅ **Webhooks** - Event notifications

### ExpoJane Current Status:
- ⚠️ **MISSING**: All integrations

---

## 11. COMPLIANCE & SECURITY

### Jane App Standard Features:

#### Compliance
- ✅ **HIPAA Compliant** - US health data protection
- ✅ **PIPEDA Compliant** - Canadian privacy law
- ✅ **GDPR Compliant** - EU data protection
- ✅ **PHIPA Compliant** - Ontario health privacy
- ✅ **SOC 2 Audited** - Security controls verified

#### Security Features
- ✅ **256-bit Encryption** - Data at rest
- ✅ **128-bit Encryption** - Data in transit
- ✅ **Daily Backups** - Multiple backup tiers
- ✅ **Multi-AZ Storage** - Redundant storage
- ✅ **Encrypted Backups** - Secure backups
- ✅ **Audit Logs** - Activity tracking
- ✅ **Role-based Access** - Granular permissions
- ✅ **Two-factor Auth** - Optional 2FA
- ✅ **Session Timeout** - Auto-logout
- ✅ **IP Whitelisting** - Restrict access by location

#### Data Privacy
- ✅ **Patient Consent** - Documented consent
- ✅ **Data Deletion** - Right to be forgotten
- ✅ **Data Export** - Patient data portability
- ✅ **Breach Notification** - Incident response plan

### ExpoJane Current Status:
- ⚠️ Basic authentication only
- ⚠️ **MISSING**: Encryption, backups, audit logs
- ⚠️ **MISSING**: Compliance certifications

---

## 12. MOBILE EXPERIENCE

### Jane App Standard Features:

#### Responsive Web App
- ✅ **Works on Mobile Browser** - No app needed
- ✅ **Tablet Optimized** - iPad/tablet friendly
- ✅ **Touch-friendly** - Mobile-optimized UI
- ✅ **Offline Mode** - Limited offline functionality

#### Mobile-specific Features
- ✅ **Mobile Booking** - Book on phone
- ✅ **Mobile Charting** - Chart on tablet
- ✅ **Mobile Payments** - Process payments on mobile
- ✅ **Push Notifications** - Mobile alerts (via browser)

### ExpoJane Current Status:
- ✅ Built with React Native/Expo (mobile-ready)
- ✅ Responsive design
- ⚠️ **MISSING**: Offline mode, push notifications

---

## PRIORITY IMPLEMENTATION ROADMAP

### Phase 1: Core Scheduling (HIGH PRIORITY)
1. ⚠️ Appointment CRUD operations
2. ⚠️ Status management (scheduled, confirmed, completed, cancelled, no-show)
3. ⚠️ Multi-practitioner calendar view
4. ⚠️ Waitlist functionality
5. ⚠️ Recurring appointments

### Phase 2: Patient Management (HIGH PRIORITY)
1. ⚠️ Complete patient profile management
2. ⚠️ Patient tags and custom fields
3. ⚠️ Document/file upload
4. ⚠️ Patient search and filtering
5. ⚠️ Family relationship linking

### Phase 3: Online Booking (HIGH PRIORITY)
1. ⚠️ Public booking page
2. ⚠️ Real-time availability
3. ⚠️ Service selection
4. ⚠️ New patient vs returning flow
5. ⚠️ Cancellation/rescheduling

### Phase 4: Communication (MEDIUM PRIORITY)
1. ⚠️ Email notifications
2. ⚠️ SMS reminders (Twilio integration)
3. ⚠️ Appointment confirmations
4. ⚠️ Automated reminder scheduling
5. ⚠️ Secure messaging system

### Phase 5: Charting & Forms (MEDIUM PRIORITY)
1. ⚠️ SOAP note templates
2. ⚠️ Custom form builder
3. ⚠️ Intake forms
4. ⚠️ Consent forms
5. ⚠️ Digital signatures
6. ⚠️ Chart sharing (permission-based)

### Phase 6: Billing & Payments (MEDIUM PRIORITY)
1. ⚠️ Service/treatment pricing
2. ⚠️ Payment processing (Stripe integration)
3. ⚠️ Invoice generation
4. ⚠️ Receipt generation
5. ⚠️ Payment history
6. ⚠️ Products and inventory

### Phase 7: Patient Portal (MEDIUM PRIORITY)
1. ⚠️ Patient login/registration
2. ⚠️ View appointments
3. ⚠️ Book appointments
4. ⚠️ View receipts
5. ⚠️ Complete forms
6. ⚠️ Secure messaging

### Phase 8: Reporting & Analytics (LOW PRIORITY)
1. ⚠️ Appointment reports
2. ⚠️ Revenue reports
3. ⚠️ Client reports
4. ⚠️ Export to Excel/CSV
5. ⚠️ Dashboard with KPIs

### Phase 9: Advanced Features (LOW PRIORITY)
1. ⚠️ Telehealth video calls
2. ⚠️ Classes and group appointments
3. ⚠️ Packages and memberships
4. ⚠️ Multi-location support
5. ⚠️ Insurance billing

### Phase 10: Integrations (LOW PRIORITY)
1. ⚠️ Calendar sync (Google, Apple, Outlook)
2. ⚠️ Mailchimp integration
3. ⚠️ Accounting software (QuickBooks, Xero)
4. ⚠️ Zapier integration
5. ⚠️ API development

---

## CURRENT IMPLEMENTATION STATUS SUMMARY

### ✅ Completed (20% of total features):
- User authentication system
- Role-based access control (5 role levels)
- Permission toggles (Access Billing, View Charts, Manage Shifts)
- Service types for practitioners
- Basic schedule viewing
- Basic patient model (demographics, medical history)
- Basic appointment model with service types
- Staff management endpoints

### ⚠️ Pending (80% of total features):
- Appointment booking/creation UI
- Calendar interaction (drag & drop, status changes)
- Waitlist system
- Recurring appointments
- Patient CRUD operations
- Online booking system
- Patient portal
- SOAP notes and charting
- Forms and intake
- Billing and payments
- Products, packages, memberships
- Communication (email/SMS)
- Secure messaging
- Telehealth
- Reports and analytics
- Multi-location support
- Classes and group appointments
- All integrations
- Security enhancements (encryption, backups, audit logs)
- Mobile optimizations

---

## TECHNICAL REQUIREMENTS FOR FULL IMPLEMENTATION

### Backend Requirements:
- Payment gateway (Stripe/Square)
- SMS provider (Twilio)
- Email service (SendGrid/AWS SES)
- Video conferencing (Twilio Video/Agora/WebRTC)
- File storage (AWS S3/Cloudinary)
- PDF generation (PDFKit/Puppeteer)
- Queue system (Bull/Redis)
- Caching (Redis)
- Search engine (Elasticsearch)
- Backup automation

### Frontend Requirements:
- Calendar library (react-big-calendar/FullCalendar)
- Form builder (React Hook Form/Formik)
- Rich text editor (Quill/Draft.js)
- Charts/graphs (Recharts/Chart.js)
- File upload (react-dropzone)
- Video calls (Twilio Video/WebRTC)
- PDF viewer (react-pdf)
- Mobile app build (Expo/EAS)

### Database Schema Additions Needed:
- Treatments/Services table
- Forms table
- Form submissions table
- Charts/SOAP notes table
- Products table
- Inventory table
- Packages table
- Memberships table
- Invoices table
- Payments table
- Messages table
- Notifications table
- Reports/Analytics tables
- Locations table
- Availability/Shifts table
- Waitlist table

---

## ESTIMATED DEVELOPMENT TIMELINE

### Phase 1-3 (Core Features): 8-12 weeks
### Phase 4-6 (Communication & Billing): 6-8 weeks
### Phase 7-8 (Portal & Reports): 4-6 weeks
### Phase 9-10 (Advanced & Integrations): 6-10 weeks

**Total Estimated Development: 6-9 months for full Jane App clone**

---

## NOTES & RECOMMENDATIONS

1. **Start with MVP**: Focus on Phases 1-3 first to get a working product
2. **Prioritize Revenue Features**: Billing/payments should come early for monetization
3. **Compliance Early**: Build HIPAA compliance into foundation, not as afterthought
4. **Use Proven Libraries**: Don't reinvent payment processing, video calls, etc.
5. **Mobile-First Design**: Jane is web-first but mobile-optimized, keep this approach
6. **Scalability**: Design for multi-tenancy from the start
7. **Testing**: Implement automated testing for healthcare compliance
8. **Documentation**: Document all features for future team members

---

**Research Completed**: October 7, 2025
**Next Steps**: Review with stakeholders and select Phase 1 features to implement
