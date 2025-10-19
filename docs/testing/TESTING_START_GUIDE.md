# 🚀 Testing Start Guide - Quick Reference

**3-Minute Quick Start for ExpoJane Testing**

---

## ✅ Pre-Flight Checklist (Do This First!)

```bash
# 1️⃣ Start Backend (Terminal 1)
cd expo-jane/backend
npm start
# Wait for: "Server running on port 3001"

# 2️⃣ Start Frontend (Terminal 2)
cd expo-jane
npm start
# Wait for: "Metro waiting on exp://..."

# 3️⃣ Create Test Users (Terminal 3 - ONE TIME ONLY)
curl -X POST http://localhost:3001/api/seed/all-roles \
  -H "Content-Type: application/json"
# Should see: "All role test users created successfully"

# 4️⃣ Install Python Dependencies (ONE TIME ONLY)
cd expojane-python-tests
pip install -r requirements.txt
```

**✅ You're ready when:**
- Backend shows: ✓ MongoDB connected, ✓ Server running on 3001
- Frontend shows: ✓ Metro bundler running
- Seed returns: ✓ 12 users created
- Python shows: ✓ Successfully installed selenium pytest

---

## 🎯 Your First Test (Choose One)

### Option A: Super Simple Test (Recommended)
```bash
# From project root
python simple_login_test.py
```
**Takes:** 30 seconds | **Browser:** Opens Chrome | **Result:** Login attempt + screenshots

---

### Option B: Complete Test Suite
```bash
cd expojane-python-tests/test-suite
python run_all_tests.py
```
**Takes:** 15 minutes | **Browser:** Opens Chrome | **Result:** Full test report

---

### Option C: Single Role Test
```bash
cd expojane-python-tests/test-suite
python tests/roles/test_owner.py
```
**Takes:** 3 minutes | **Browser:** Opens Chrome | **Result:** Owner role validation

---

## 📋 Available Test Commands

### Quick Tests (2-5 minutes each)
```bash
cd expojane-python-tests/test-suite

# Test specific roles
python tests/roles/test_owner.py                    # Owner (Level 13)
python tests/roles/test_full_access.py              # Full Access (Level 12)
python tests/roles/test_admin_billing.py            # Admin Billing (Level 11)
python tests/roles/test_patient.py                  # Patient (Level 1)

# Test workflows
python tests/flows/test_login_flow.py               # Login for all roles
python tests/flows/test_navigation_flow.py          # Navigation testing
python tests/flows/test_dashboard_flow.py           # Dashboard testing
```

### Complete Tests (15-20 minutes)
```bash
cd expojane-python-tests/test-suite

# Run everything
python run_all_tests.py

# Run with detailed console logs
python run_with_devtools.py
```

---

## 🎓 Test User Credentials

**Password for ALL users:** `password123`

| Email | Role | Level |
|-------|------|-------|
| owner@expojane.com | Owner | 13 |
| fullaccess@expojane.com | Full Access | 12 |
| adminbilling@expojane.com | Admin Billing | 11 |
| adminscheduling@expojane.com | Admin Scheduling | 10 |
| pracfd@expojane.com | Practitioner + Front Desk | 6 |
| frontdesk@expojane.com | Front Desk Only | 4 |
| patient@expojane.com | Patient | 1 |

---

## 📊 What to Expect

### ✅ Successful Test Output
```
╔══════════════════════════════════════════╗
║        Owner Role Test Results          ║
╚══════════════════════════════════════════╝

[✓] Test: Login as Owner                PASSED
[✓] Test: Access all navigation items   PASSED
[✓] Test: View dashboard                PASSED
[✓] Test: Manage staff                  PASSED
[✓] Test: Access settings               PASSED
[✓] Test: Check console for errors      PASSED

Summary: 6/6 tests passed ✅
```

---

## 🐛 Quick Troubleshooting

### Problem: "Connection refused"
**Fix:** Make sure backend and frontend are running
```bash
# Check backend
curl http://localhost:3001/api/health

# Check frontend
curl http://localhost:8081
```

### Problem: "Test users not found"
**Fix:** Create test users
```bash
curl -X POST http://localhost:3001/api/seed/all-roles \
  -H "Content-Type: application/json"
```

### Problem: "ChromeDriver not found"
**Fix:** Update webdriver-manager
```bash
pip install --upgrade webdriver-manager
```

---

## 📁 Where to Find Results

```
expojane-python-tests/test-suite/reports/
├── test_results_2025-10-10_12-30-45.txt    # Text report
├── test_results_2025-10-10_12-30-45.json   # JSON report
├── console_logs_2025-10-10_12-30-45.txt    # Browser console
└── screenshots/                             # Test screenshots
```

---

## 📚 More Information

| Document | Purpose |
|----------|---------|
| [TEST_SUITE_QUICK_START.md](TEST_SUITE_QUICK_START.md) | Detailed testing guide |
| [MASTER_README.md](MASTER_README.md) | Complete project overview |
| [expojane-python-tests/README.md](expojane-python-tests/README.md) | Test framework docs |
| [expojane-python-tests/STATUS.md](expojane-python-tests/STATUS.md) | Current status |

---

## 🎯 Recommended First-Time Flow

```bash
# 1. Start services (2 terminals)
cd expo-jane/backend && npm start           # Terminal 1
cd expo-jane && npm start                    # Terminal 2

# 2. Create test users (one time)
curl -X POST http://localhost:3001/api/seed/all-roles -H "Content-Type: application/json"

# 3. Run your first test
python simple_login_test.py

# 4. If that works, try a role test
cd expojane-python-tests/test-suite
python tests/roles/test_owner.py

# 5. If that works, run the full suite
python run_all_tests.py
```

**Total Time:** ~20 minutes for first run

---

**🚀 Ready to start? Run:** `python simple_login_test.py`

**📖 Need more detail? Read:** [TEST_SUITE_QUICK_START.md](TEST_SUITE_QUICK_START.md)
