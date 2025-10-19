# Test Organization Plan - ExpoJane

## Recommended Test Structure

After analyzing the requirements, the **BEST organization** is a **Hybrid Approach** combining:
1. **Feature/Module** grouping (what is being tested)
2. **Test Type** categorization (how it's being tested)
3. **Priority** levels (execution order)

---

## Optimal Folder Structure

```
clonejane/
├── tests/                          # ROOT TEST DIRECTORY
│   │
│   ├── config/                     # Test configuration
│   │   ├── __init__.py
│   │   ├── settings.py            # URLs, timeouts, credentials
│   │   ├── test_data.py           # Test data fixtures
│   │   └── user_roles.py          # Role definitions
│   │
│   ├── utils/                      # Test utilities
│   │   ├── __init__.py
│   │   ├── base_test.py           # Base test class
│   │   ├── helpers.py             # Helper functions
│   │   ├── api_client.py          # API client
│   │   ├── db_utils.py            # Database utilities
│   │   └── selenium_helpers.py    # Selenium utilities
│   │
│   ├── fixtures/                   # Pytest fixtures
│   │   ├── __init__.py
│   │   ├── auth_fixtures.py       # Auth fixtures
│   │   └── data_fixtures.py       # Data fixtures
│   │
│   ├── 01_authentication/          # CATEGORY 1: Authentication
│   │   ├── __init__.py
│   │   ├── test_login.py          # Login tests
│   │   ├── test_registration.py   # Registration tests
│   │   ├── test_session.py        # Session management
│   │   └── test_password_reset.py # Password reset
│   │
│   ├── 02_authorization/           # CATEGORY 2: Authorization/RBAC
│   │   ├── __init__.py
│   │   ├── test_owner_role.py
│   │   ├── test_full_access_role.py
│   │   ├── test_admin_billing_role.py
│   │   ├── test_admin_scheduling_role.py
│   │   ├── test_admin_reports_role.py
│   │   ├── test_practitioner_frontdesk_role.py
│   │   ├── test_practitioner_limited_role.py
│   │   ├── test_frontdesk_only_role.py
│   │   ├── test_billing_only_role.py
│   │   ├── test_scheduler_only_role.py
│   │   ├── test_support_staff_role.py
│   │   └── test_patient_role.py
│   │
│   ├── 03_modules/                 # CATEGORY 3: Feature Modules
│   │   │
│   │   ├── appointments/
│   │   │   ├── __init__.py
│   │   │   ├── test_create_appointment.py
│   │   │   ├── test_view_appointment.py
│   │   │   ├── test_edit_appointment.py
│   │   │   ├── test_cancel_appointment.py
│   │   │   └── test_appointment_conflicts.py
│   │   │
│   │   ├── patients/
│   │   │   ├── __init__.py
│   │   │   ├── test_create_patient.py
│   │   │   ├── test_view_patient.py
│   │   │   ├── test_edit_patient.py
│   │   │   ├── test_search_patient.py
│   │   │   └── test_patient_privacy.py
│   │   │
│   │   ├── billing/
│   │   │   ├── __init__.py
│   │   │   ├── test_payment_processing.py
│   │   │   ├── test_invoice_management.py
│   │   │   ├── test_insurance_claims.py
│   │   │   └── test_refunds.py
│   │   │
│   │   ├── clinical_notes/
│   │   │   ├── __init__.py
│   │   │   ├── test_create_note.py
│   │   │   ├── test_sign_note.py
│   │   │   ├── test_amend_note.py
│   │   │   └── test_note_templates.py
│   │   │
│   │   ├── schedule/
│   │   │   ├── __init__.py
│   │   │   ├── test_view_schedule.py
│   │   │   ├── test_manage_shifts.py
│   │   │   └── test_block_time.py
│   │   │
│   │   ├── waitlist/
│   │   │   ├── __init__.py
│   │   │   ├── test_add_to_waitlist.py
│   │   │   └── test_book_from_waitlist.py
│   │   │
│   │   ├── reports/
│   │   │   ├── __init__.py
│   │   │   ├── test_generate_reports.py
│   │   │   └── test_export_reports.py
│   │   │
│   │   ├── messaging/
│   │   │   ├── __init__.py
│   │   │   └── test_messaging.py
│   │   │
│   │   ├── tasks/
│   │   │   ├── __init__.py
│   │   │   └── test_tasks.py
│   │   │
│   │   ├── checkin/
│   │   │   ├── __init__.py
│   │   │   └── test_checkin.py
│   │   │
│   │   └── staff/
│   │       ├── __init__.py
│   │       └── test_staff_management.py
│   │
│   ├── 04_ui/                      # CATEGORY 4: UI-specific tests
│   │   ├── __init__.py
│   │   ├── test_navigation.py     # Navigation tests
│   │   ├── test_dashboard.py      # Dashboard tests
│   │   ├── test_forms.py          # Form validation
│   │   └── test_responsive.py     # Responsive design
│   │
│   ├── 05_api/                     # CATEGORY 5: API tests
│   │   ├── __init__.py
│   │   ├── test_api_auth.py       # API authentication
│   │   ├── test_api_endpoints.py  # All endpoints
│   │   ├── test_api_swagger.py    # Swagger documentation
│   │   └── test_api_performance.py # Performance tests
│   │
│   ├── 06_integration/             # CATEGORY 6: Integration tests
│   │   ├── __init__.py
│   │   ├── test_appointment_flow.py
│   │   ├── test_billing_flow.py
│   │   ├── test_checkin_flow.py
│   │   └── test_clinical_workflow.py
│   │
│   ├── 07_security/                # CATEGORY 7: Security tests
│   │   ├── __init__.py
│   │   ├── test_sql_injection.py
│   │   ├── test_xss.py
│   │   ├── test_csrf.py
│   │   └── test_data_privacy.py
│   │
│   ├── 08_performance/             # CATEGORY 8: Performance tests
│   │   ├── __init__.py
│   │   ├── test_load.py
│   │   └── test_stress.py
│   │
│   ├── reports/                    # Test reports
│   │   ├── html/
│   │   ├── json/
│   │   └── screenshots/
│   │
│   ├── conftest.py                 # Pytest configuration
│   ├── pytest.ini                  # Pytest settings
│   ├── requirements.txt            # Python dependencies
│   └── README.md                   # Test documentation
│
├── run_tests.py                    # Main test runner
├── run_smoke_tests.py              # Smoke test runner
└── run_regression_tests.py         # Regression test runner
```

---

## File Naming Conventions

### Test Files
```python
# Pattern: test_<feature>_<action>.py
test_login.py                    # ✅ Good
test_login_valid.py              # ✅ Good
test_login_invalid_credentials.py # ✅ Good

# Pattern: test_<role>_role.py
test_owner_role.py               # ✅ Good
test_admin_billing_role.py       # ✅ Good
```

### Test Classes
```python
# Pattern: Test<Feature><Action>
class TestLogin:                 # ✅ Good
class TestLoginValid:            # ✅ Good
class TestOwnerRole:             # ✅ Good
```

### Test Methods
```python
# Pattern: test_<what>_<expected>
def test_login_with_valid_credentials_succeeds()  # ✅ Good
def test_login_with_invalid_password_fails()      # ✅ Good
def test_owner_can_access_all_features()          # ✅ Good
```

---

## Test Organization Benefits

### 1. By Category (01_authentication/, 02_authorization/, etc.)
**Benefits:**
- ✅ Easy to find related tests
- ✅ Clear test execution order
- ✅ Easy to run specific categories

### 2. By Module (appointments/, patients/, billing/)
**Benefits:**
- ✅ Aligns with application structure
- ✅ Easy for developers to find relevant tests
- ✅ Module-specific test isolation

### 3. By Priority (using markers)
**Benefits:**
- ✅ Run critical tests first
- ✅ Skip low-priority tests in CI
- ✅ Flexible test execution

---

## Test Markers (Pytest)

```python
@pytest.mark.smoke          # Smoke tests (critical path)
@pytest.mark.regression     # Regression tests (full suite)
@pytest.mark.priority_high  # High priority
@pytest.mark.priority_low   # Low priority
@pytest.mark.ui             # UI tests only
@pytest.mark.api            # API tests only
@pytest.mark.slow           # Slow tests (skip in quick runs)
@pytest.mark.integration    # Integration tests
@pytest.mark.security       # Security tests
@pytest.mark.performance    # Performance tests
```

---

## Test Execution Commands

```bash
# Run all tests
pytest tests/

# Run by category
pytest tests/01_authentication/
pytest tests/02_authorization/
pytest tests/03_modules/appointments/

# Run by marker
pytest -m smoke                    # Smoke tests only
pytest -m "smoke or regression"    # Smoke + regression
pytest -m "priority_high"          # High priority only
pytest -m "not slow"               # Skip slow tests

# Run specific role
pytest tests/02_authorization/test_owner_role.py

# Run specific test
pytest tests/01_authentication/test_login.py::TestLogin::test_login_with_valid_credentials_succeeds

# Run with coverage
pytest --cov=tests --cov-report=html

# Run and generate report
pytest --html=reports/html/report.html --self-contained-html

# Run in parallel
pytest -n auto  # Use all CPUs
```

---

## Migration Plan

### Step 1: Create New Structure
```bash
mkdir -p tests/{config,utils,fixtures,01_authentication,02_authorization,03_modules,04_ui,05_api,06_integration,07_security,08_performance,reports}
```

### Step 2: Move Existing Tests
```bash
# Authentication tests
mv expojane-python-tests/tests/test_admin_login*.py tests/01_authentication/

# API tests
mv test_all_171_endpoints.py tests/05_api/test_api_endpoints.py

# Role tests
mv test-suite/tests/roles/test_owner.py tests/02_authorization/test_owner_role.py
```

### Step 3: Refactor Test Files
- Update imports
- Use base classes
- Add markers
- Update documentation

### Step 4: Create Missing Tests
- Fill gaps from master list
- Prioritize P0/P1 tests
- Add integration tests

### Step 5: Setup CI/CD
- Configure pytest
- Add GitHub Actions
- Setup test reporting
- Add coverage tracking

---

## Example Test File Structure

```python
"""
tests/01_authentication/test_login.py
Tests for user login functionality
"""

import pytest
from utils.base_test import BaseTest
from config.settings import TEST_USERS

@pytest.mark.smoke
@pytest.mark.priority_high
class TestLoginValid(BaseTest):
    """Tests for valid login scenarios"""

    def test_login_with_owner_credentials_succeeds(self):
        """
        TC_AUTH_001: Valid login - Owner role

        Given: Owner credentials
        When: User submits login form
        Then: User is authenticated and redirected to dashboard
        """
        user = TEST_USERS['owner']
        result = self.login(user['email'], user['password'])

        assert result['success'] is True
        assert result['role'] == 'owner'
        assert result['redirected_to'] == '/dashboard'

    def test_login_with_full_access_credentials_succeeds(self):
        """TC_AUTH_002: Valid login - Full Access role"""
        user = TEST_USERS['full_access']
        result = self.login(user['email'], user['password'])

        assert result['success'] is True
        assert result['role'] == 'full_access'


@pytest.mark.regression
@pytest.mark.priority_high
class TestLoginInvalid(BaseTest):
    """Tests for invalid login scenarios"""

    def test_login_with_invalid_email_fails(self):
        """TC_AUTH_013: Invalid email format"""
        result = self.login('invalid-email', 'password123')

        assert result['success'] is False
        assert 'invalid email' in result['error'].lower()

    def test_login_with_invalid_password_fails(self):
        """TC_AUTH_014: Invalid password"""
        user = TEST_USERS['owner']
        result = self.login(user['email'], 'wrong-password')

        assert result['success'] is False
        assert 'invalid credentials' in result['error'].lower()


@pytest.mark.security
@pytest.mark.priority_high
class TestLoginSecurity(BaseTest):
    """Security tests for login"""

    def test_login_prevents_sql_injection(self):
        """TC_AUTH_018: SQL injection attempt"""
        result = self.login("admin' OR '1'='1", "password")

        assert result['success'] is False

    def test_login_prevents_xss(self):
        """TC_AUTH_019: XSS attempt in login"""
        result = self.login("<script>alert('xss')</script>", "password")

        assert result['success'] is False
```

---

## Configuration Files

### pytest.ini
```ini
[pytest]
testpaths = tests
python_files = test_*.py
python_classes = Test*
python_functions = test_*

markers =
    smoke: Smoke tests (critical path)
    regression: Regression tests (full suite)
    priority_high: High priority tests
    priority_low: Low priority tests
    ui: UI tests only
    api: API tests only
    slow: Slow running tests
    integration: Integration tests
    security: Security tests
    performance: Performance tests

addopts =
    -v
    --strict-markers
    --tb=short
    --disable-warnings
```

### conftest.py
```python
"""Pytest configuration and fixtures"""

import pytest
from selenium import webdriver

@pytest.fixture(scope="session")
def browser():
    """Browser fixture for UI tests"""
    driver = webdriver.Chrome()
    driver.maximize_window()
    yield driver
    driver.quit()

@pytest.fixture
def api_client():
    """API client fixture"""
    from utils.api_client import APIClient
    return APIClient()

@pytest.fixture
def test_data():
    """Test data fixture"""
    from config.test_data import get_test_data
    return get_test_data()
```

---

## Summary

**Recommended Structure**: Hybrid (Category + Module)
**Total Test Files**: 80+ files
**Organization Levels**: 3 (Category → Module → Test File)
**Execution Strategy**: By marker + by category
**Priority**: Smoke → High → Medium → Low

This structure provides:
- ✅ Clear organization
- ✅ Easy navigation
- ✅ Flexible execution
- ✅ Scalability
- ✅ Maintainability

---

**Created**: 2025-10-10
**Status**: Ready for Implementation
