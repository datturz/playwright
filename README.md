# 🎭 Mile V3 Playwright Tests

## 📋 Overview
E2E test automation for MileApp V3 using Playwright with global authentication.

## ⚙️ Setup

### 1. Install Dependencies
```bash
npm install
npm run install:browsers
```

### 2. Configure Environment
Create `.env` file:
```env
BASE_URL=http://localhost:8080  # Mile V3 UI runs on port 8080
TEST_EMAIL=dayat.tur@paket.id
TEST_PASSWORD=Password1@
CLICKUP_TASK_ID=86czxc4pv
```

## 🔐 Authentication
- **Global Setup**: Login happens once before all tests
- **State Persistence**: Auth state saved to `auth-state.json`
- **Auto-reuse**: All tests use authenticated session

## 🚀 Running Tests

```bash
# Run all tests
npm test

# Run specific suite
npm run test:plugin

# Debug mode
npm run test:debug

# UI mode
npm run test:ui

# Headed mode (see browser)
npm run test:headed
```

## 📊 Reports

```bash
# View HTML report
npm run report

# Allure report
npm run report:allure
```

## 📁 Test Structure

```
tests/
└── settings/
    ├── addons-manager/
    │   └── addons-manager.spec.ts    # Addons Manager tests
    └── addons-list/
        └── addons-list.spec.ts        # Addons List CRUD tests
```

## 🧪 Test Categories
- `@smoke` - Critical path tests
- `@regression` - Full regression suite
- `@critical` - Must-pass tests

## 🛠️ Key Features
- ✅ Global authentication (login once)
- ✅ Sequential execution for stability
- ✅ Automatic retry on failure
- ✅ Screenshots & videos on failure
- ✅ ClickUp integration for reporting
- ✅ Multi-environment support

## 📝 Notes
- Tests run sequentially for stability
- Chrome browser only (MacBook Air M2 optimized)
- Viewport: 1440x900
- Timeouts: 30s action, 60s navigation
- All scenarios in single test for complete flow
- No dependency on other test files

## Running Tests

```bash
# Run all tests
npx playwright test

# Run specific feature
npx playwright test settings/addons-manager
npx playwright test settings/addons-list

# Run with UI (headed mode)
npx playwright test --headed

# Run with debug
npx playwright test --debug

# View report
npx playwright show-report
```

## Test Coverage

### Addons Manager (`/setting/addons-manager`)
1. Navigate to login page
2. Type credentials and login
3. Navigate to Settings > Addons Manager
4. Verify page elements
5. Search functionality
6. Toggle addon status
7. View addon details
8. Apply filters
9. Navigate pagination
10. Capture screenshot

### Addons List (`/setting/addons-list`)
1. Navigate to login page
2. Type credentials and login
3. Navigate to Settings > Addons List
4. Verify page elements
5. CREATE - Open modal and fill form
6. Upload icon and plugin files
7. Submit form
8. READ - Search for addon
9. UPDATE - Edit addon (if available)
10. DELETE - Remove addon (if available)
11. Apply filters
12. Test responsive design
13. Capture screenshot

## Environment Configuration

```bash
# .env file
BASE_URL=http://localhost:8080
TEST_EMAIL=dayat.tur@paket.id
TEST_PASSWORD=Password1@
CLICKUP_TASK_ID=86czxc4pv
```

## ClickUp Integration

Test results are automatically reported to ClickUp task: `86czxc4pv`

## Test Files

Required test files in `test-files/`:
- `test-icon.png` - Icon for upload testing
- `test-plugin.js` - Plugin file for upload testing

These are automatically created if they don't exist.

## Reports

Reports are generated in:
- `reports/html-report/` - HTML report
- `reports/test-results/` - Test artifacts
- `screenshots/` - Test screenshots