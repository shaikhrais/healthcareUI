# Test Suite Quick Start Guide

**How to Start Testing ExpoJane - Step by Step**

---

## 🎯 Prerequisites Checklist

Before running any tests, ensure these are ready:

### 1. Backend Running
```bash
cd expo-jane/backend
npm install
npm start
```
**Verify:** Open http://localhost:3001/api-docs/ (should show Swagger UI)

### 2. Frontend Running
```bash
cd expo-jane
npm install
npm start
```
**Verify:** Open http://localhost:8081 (should show ExpoJane login page)

### 3. Test Users Created
```bash
# Run this ONCE to create all 13 test users
curl -X POST http://localhost:3001/api/seed/all-roles \
  -H "Content-Type: application/json"
```
**Verify:** Should return 201 with list of created users

### 4. Python Dependencies Installed
```bash
cd expojane-python-tests
pip install -r requirements.txt
```
**Verify:** No error messages during installation

---

## 🚀 Quick Start - Run Your First Test

### Option 1: Simple Login Test (Recommended for First Time)

```bash
# From project root
python simple_login_test.py
```

**What this does:**
- Opens Chrome browser
- Navigates to login page
- Attempts to login with owner credentials
- Takes screenshots at each step
- Shows you if login works

**Expected Result:**
- Browser opens and you see the login process
- Screenshots saved to current directory
- Console shows step-by-step progress

---

### Option 2: Run Complete Test Suite

```bash
cd expojane-python-tests/test-suite
python run_all_tests.py
```

**What this does:**
- Tests all 7 implemented roles
- Runs 40+ test cases
- Takes ~15 minutes
- Generates detailed report

**Expected Result:**
```
╔══════════════════════════════════════════╗
║    ExpoJane Test Suite - All Tests      ║
╚══════════════════════════════════════════╝

Running Role Tests:
✓ Owner Role Tests: 6/6 passed
✓ Full Access Role Tests: 6/6 passed
✓ Admin Billing Tests: 5/6 passed
...

TOTAL: 36/38 tests passed (94.7%)
```

---

### Option 3: Run with Console Monitoring (Debug Mode)

```bash
cd expojane-python-tests/test-suite
python run_with_devtools.py
```

**What this does:**
- Same as Option 2 but shows browser console errors
- Helps identify frontend JavaScript errors
- Useful for debugging

**Expected Result:**
- See all tests running
- Console logs printed in real-time
- Report saved to `reports/` folder

---

## 📋 Test Suite Organization

### Available Test Categories

```
expojane-python-tests/test-suite/
├── tests/
│   ├── roles/              # Role-based access tests
│   │   ├── test_owner.py                    ← Level 13 (Full access)
│   │   ├── test_full_access.py              ← Level 12
│   │   ├── test_admin_billing.py            ← Level 11
│   │   ├── test_admin_scheduling.py         ← Level 10
│   │   ├── test_practitioner_frontdesk.py   ← Level 6
│   │   ├── test_frontdesk_only.py           ← Level 4
│   │   └── test_patient.py                  ← Level 1
│   └── flows/              # User workflow tests
│       ├── test_login_flow.py               ← Login for all roles
│       ├── test_navigation_flow.py          ← Menu navigation
│       └── test_dashboard_flow.py           ← Dashboard interactions
```

---

## 🎮 How to Run Specific Tests

### Run Single Role Test

```bash
cd expojane-python-tests/test-suite

# Test Owner role only
python tests/roles/test_owner.py

# Test Full Access role only
python tests/roles/test_full_access.py

# Test Patient role only
python tests/roles/test_patient.py
```

### Run Single Flow Test

```bash
cd expojane-python-tests/test-suite

# Test login flow only
python tests/flows/test_login_flow.py

# Test navigation only
python tests/flows/test_navigation_flow.py

# Test dashboard only
python tests/flows/test_dashboard_flow.py
```

### Run Multiple Specific Tests

```bash
cd expojane-python-tests/test-suite

# Run all role tests
for file in tests/roles/*.py; do python "$file"; done

# Run all flow tests
for file in tests/flows/*.py; do python "$file"; done
```

---

## 📊 Test Execution Priority

### Phase 1: Basic Validation (Start Here!)

**Goal:** Verify basic functionality works

```bash
# 1. Test API is responding
curl http://localhost:3001/api/health

# 2. Test login endpoint directly
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"owner@expojane.com","password":"password123"}'

# 3. Run simple login test
python simple_login_test.py
```

**Success Criteria:**
- ✅ API returns 200
- ✅ Login returns JWT token
- ✅ Browser test completes without errors

---

### Phase 2: Role Testing (After Phase 1 Success)

**Goal:** Test each role can login and access their features

```bash
cd expojane-python-tests/test-suite

# Test highest privileges first (easiest to debug)
python tests/roles/test_owner.py           # Level 13
python tests/roles/test_full_access.py     # Level 12

# Then test administrative roles
python tests/roles/test_admin_billing.py   # Level 11
python tests/roles/test_admin_scheduling.py # Level 10

# Then test operational roles
python tests/roles/test_practitioner_frontdesk.py  # Level 6
python tests/roles/test_frontdesk_only.py          # Level 4

# Finally test lowest privilege
python tests/roles/test_patient.py         # Level 1
```

**Success Criteria:**
- ✅ Each role can login
- ✅ Correct navigation items visible
- ✅ Permissions enforced correctly

---

### Phase 3: Workflow Testing (After Phase 2 Success)

**Goal:** Test complete user workflows

```bash
cd expojane-python-tests/test-suite

# Test login process for all roles
python tests/flows/test_login_flow.py

# Test navigation across modules
python tests/flows/test_navigation_flow.py

# Test dashboard interactions
python tests/flows/test_dashboard_flow.py
```

**Success Criteria:**
- ✅ All roles can complete login workflow
- ✅ Navigation works correctly
- ✅ Dashboard loads and displays data

---

### Phase 4: Complete Suite (Final Validation)

**Goal:** Run everything together

```bash
cd expojane-python-tests/test-suite

# Run complete test suite
python run_all_tests.py

# Or with console monitoring for detailed logs
python run_with_devtools.py
```

**Success Criteria:**
- ✅ 36+ tests pass (94%+ pass rate)
- ✅ No unexpected errors
- ✅ Report generated in `reports/` folder

---

## 🔍 Test Reports & Results

### Where to Find Test Results

```
expojane-python-tests/test-suite/reports/
├── test_results_TIMESTAMP.txt          # Text summary
├── test_results_TIMESTAMP.json         # JSON format
├── console_logs_TIMESTAMP.txt          # Browser console logs
└── screenshots/                        # Test screenshots
    ├── step_1_login_page.png
    ├── step_2_after_login.png
    └── ...
```

### Understanding Test Output

#### ✅ Successful Test
```
[✓] Test: Owner can access all features
    Status: PASSED
    Duration: 2.3 seconds
    Details: Navigation validated, all menu items present
```

#### ⚠️ Expected Failure
```
[⚠] Test: Owner can login via UI
    Status: EXPECTED FAILURE
    Duration: 5.1 seconds
    Details: Frontend login endpoint needs Content-Type header fix
    Note: Backend test passed, frontend needs update
```

#### ❌ Unexpected Failure
```
[✗] Test: Owner can view dashboard
    Status: FAILED
    Duration: 1.2 seconds
    Error: Element not found: #dashboard-container
    Screenshot: reports/screenshots/failure_dashboard.png
```

---

## 🐛 Troubleshooting Guide

### Issue 1: "Connection refused" Error

**Problem:** Tests can't connect to backend/frontend

**Solution:**
```bash
# Check if backend is running
curl http://localhost:3001/api/health

# Check if frontend is running
curl http://localhost:8081

# If not running, start them:
# Terminal 1:
cd expo-jane/backend && npm start

# Terminal 2:
cd expo-jane && npm start
```

---

### Issue 2: "Test users not found" Error

**Problem:** Login fails because test users don't exist

**Solution:**
```bash
# Create test users
curl -X POST http://localhost:3001/api/seed/all-roles \
  -H "Content-Type: application/json"

# Verify users created
curl http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"owner@expojane.com","password":"password123"}'
```

---

### Issue 3: "ChromeDriver not found" Error

**Problem:** Selenium can't find Chrome driver

**Solution:**
```bash
# Reinstall webdriver-manager
pip install --upgrade webdriver-manager

# Or install ChromeDriver manually
# Download from: https://chromedriver.chromium.org/
```

---

### Issue 4: Tests Run But All Fail

**Problem:** Tests execute but nothing works

**Checklist:**
1. ✅ Backend running? `curl http://localhost:3001/api/health`
2. ✅ Frontend running? Open http://localhost:8081 in browser
3. ✅ Test users created? Check Issue 2 above
4. ✅ Correct URLs in config? Check `test-suite/config/test_config.py`
5. ✅ Frontend login fix applied? See FINAL_TEST_FINDINGS_AND_FIXES.md

---

### Issue 5: "400 Bad Request" on Login

**Problem:** Known issue with frontend login API format

**Status:** ⚠️ Fix documented, needs to be applied

**Solution:** See [FINAL_TEST_FINDINGS_AND_FIXES.md](FINAL_TEST_FINDINGS_AND_FIXES.md) for complete fix

**Quick Fix:**
```tsx
// In expo-jane/src/screens/LoginScreen.tsx
const response = await fetch('http://localhost:3001/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',  // ← ADD THIS LINE
  },
  body: JSON.stringify({                  // ← USE JSON.stringify
    email: email,
    password: password
  })
});
```

---

## 📈 Test Coverage Status

### Currently Implemented (40+ tests)

| Category | Test Cases | Status |
|----------|-----------|---------|
| Authentication | 7 | ✅ Implemented |
| Role-Based Access (7 roles) | 30 | ✅ Implemented |
| User Flows | 3 | ✅ Implemented |
| **TOTAL** | **40** | **✅ Implemented** |

### Planned (269 total test cases)

| Category | Test Cases | Status |
|----------|-----------|---------|
| Authentication | 38 | ⏳ 7 done, 31 pending |
| Role-Based Access | 78 | ⏳ 30 done, 48 pending |
| Module Tests | 89 | ⏳ Pending |
| UI/UX Tests | 22 | ⏳ 3 done, 19 pending |
| API Tests | 15 | ⏳ Pending |
| Integration Tests | 12 | ⏳ Pending |
| Security Tests | 8 | ⏳ Pending |
| Performance Tests | 7 | ⏳ Pending |
| **TOTAL** | **269** | **⏳ 40 done, 229 pending** |

See [MASTER_TEST_CASE_LIST.md](MASTER_TEST_CASE_LIST.md) for complete breakdown.

---

## 🎯 Recommended Testing Workflow

### For First-Time Setup

```bash
# Step 1: Verify environment (5 minutes)
cd expo-jane/backend && npm start          # Terminal 1
cd expo-jane && npm start                   # Terminal 2
curl -X POST http://localhost:3001/api/seed/all-roles  # Terminal 3

# Step 2: Run simple test (2 minutes)
python simple_login_test.py

# Step 3: If Step 2 succeeds, run one role test (3 minutes)
cd expojane-python-tests/test-suite
python tests/roles/test_owner.py

# Step 4: If Step 3 succeeds, run all tests (15 minutes)
python run_all_tests.py
```

---

### For Daily Development

```bash
# Quick smoke test (run this before committing code)
cd expojane-python-tests/test-suite
python tests/flows/test_login_flow.py      # 2 min
python tests/roles/test_owner.py            # 3 min

# Full regression test (run before PR)
python run_all_tests.py                     # 15 min
```

---

### For Debugging Specific Features

```bash
# Testing a specific module (e.g., billing)
cd expojane-python-tests/test-suite
python tests/roles/test_admin_billing.py

# With console monitoring for detailed logs
python run_with_devtools.py
```

---

## 📞 Getting Help

### Documentation
- [Main README](expojane-python-tests/README.md) - Complete documentation
- [Test Suite Status](expojane-python-tests/STATUS.md) - Current progress
- [Master README](MASTER_README.md) - Project overview
- [Test Organization Plan](TEST_ORGANIZATION_PLAN.md) - Test structure

### Quick Reference
- **Backend URL:** http://localhost:3001
- **Frontend URL:** http://localhost:8081
- **Swagger API Docs:** http://localhost:3001/api-docs/
- **Test Reports:** `expojane-python-tests/test-suite/reports/`

### Test User Credentials
All test users use password: `password123`

```
owner@expojane.com              - Level 13 (Owner)
fullaccess@expojane.com         - Level 12 (Full Access)
adminbilling@expojane.com       - Level 11 (Admin Billing)
adminscheduling@expojane.com    - Level 10 (Admin Scheduling)
pracfd@expojane.com             - Level 6 (Practitioner + Front Desk)
frontdesk@expojane.com          - Level 4 (Front Desk Only)
patient@expojane.com            - Level 1 (Patient Portal)
```

---

## ✅ Success Checklist

Before reporting "tests are working", verify:

- [ ] Backend running on port 3001
- [ ] Frontend running on port 8081
- [ ] Test users created (12 users)
- [ ] Python dependencies installed
- [ ] Simple login test passes
- [ ] At least one role test passes
- [ ] Test reports generated
- [ ] Screenshots captured
- [ ] No unexpected errors in console

---

## 🎉 Next Steps After Tests Pass

1. **Review test results** in `reports/` folder
2. **Fix any failing tests** (check FINAL_TEST_FINDINGS_AND_FIXES.md)
3. **Implement remaining 229 test cases** (see MASTER_TEST_CASE_LIST.md)
4. **Add new features** with corresponding tests
5. **Set up CI/CD** to run tests automatically

---

**Last Updated:** 2025-10-10
**Test Coverage:** 40/269 test cases (14.9%)
**Pass Rate:** 94.7% (36/38 passing)
**Status:** ✅ Ready to start testing!
