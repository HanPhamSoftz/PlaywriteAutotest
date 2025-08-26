# 🎭 Playwright Automation Testing Project

Một dự án automation testing sử dụng **Playwright** với giao diện web UI để chạy và quản lý các test case từ file Excel.

## 🚀 **Tính năng chính**

- ✅ **Web UI Interface**: Giao diện web đẹp mắt để chạy test
- ✅ **Excel-driven Testing**: Đọc test case từ file Excel
- ✅ **Real-time Logs**: Hiển thị log test real-time với format đẹp
- ✅ **Multiple Test Modes**: Hỗ trợ nhiều chế độ test (headed, debug, custom)
- ✅ **File Upload**: Upload và quản lý file test
- ✅ **Progress Tracking**: Theo dõi tiến trình test
- ✅ **Report Generation**: Tạo báo cáo test tự động
- ✅ **Responsive Design**: Giao diện responsive cho mọi thiết bị

## 📋 **Yêu cầu hệ thống**

- **Node.js**: Version 16+ 
- **npm**: Version 8+
- **Windows**: 10/11 (đã test)
- **Browser**: Chrome, Firefox, Safari (tự động cài đặt)

## 🛠️ **Cài đặt**

### 1. **Clone repository:**
```bash
git clone <repository-url>
cd posora-autotest-playwrite
```

### 2. **Cài đặt dependencies:**
```bash
npm install
```

### 3. **Cài đặt Playwright browsers:**
```bash
npx playwright install
```

## 🎮 **Các lệnh có sẵn**

### **Test Commands:**
```bash
# Chạy tất cả Excel tests
npm run test:excel

# Chạy với UI mode (debug)
npm run test:debug

# Chạy với browser hiển thị
npm run test:headed

# Chạy test cụ thể
npm run test:custom -- tests/specific-test.spec.ts
```

### **UI Commands:**
```bash
# Khởi động Web UI
npm run ui

# Khởi động Web UI với auto-reload
npm run ui:dev
```

### **Utility Commands:**
```bash
# Dọn dẹp file test results cũ
npm run cleanup

# Liệt kê các file test results
npm run list-results

# Tạo file Excel mẫu
npm run create-sample
```

### **Development Commands:**
```bash
# Build TypeScript
npm run build

# Chạy với ts-node
npm run start:ts

# Kiểm tra linter
npm run lint
```

## 🌐 **Sử dụng Web UI**

### 1. **Khởi động UI:**
```bash
npm run ui
```

### 2. **Mở trình duyệt:**
```
http://localhost:5179
```

### 3. **Các chức năng chính:**

#### **🎮 Test Controls:**
- **Run Excel Tests**: Chạy test từ file Excel
- **Run Debug Mode**: Chạy với chế độ debug
- **Run Headed Mode**: Chạy với browser hiển thị
- **Run Custom**: Chạy test file tùy chỉnh
- **Stop All Tests**: Dừng tất cả test đang chạy

#### **⚙️ Options:**
- **Show Browser Window**: Hiển thị cửa sổ browser
- **Debug Mode**: Bật chế độ debug
- **Retry Failed Tests**: Thử lại test thất bại

#### **📁 Test Files:**
- **Upload Files**: Kéo thả hoặc chọn file test
- **File Management**: Quản lý danh sách file đã chọn

#### **🎯 Target:**
- **Spec File**: Chỉ định file test cụ thể

## 📊 **Cấu trúc thư mục**

```
posora-autotest-playwrite/
├── 📁 tests/                    # Test files
│   ├── excel-tests.spec.ts     # Main Excel test suite
│   └── demo-todo-app.spec.ts   # Demo test
├── 📁 test-data/               # Excel test data
│   ├── login-tests.xlsx        # Login test cases
│   └── navigation-tests.xlsx   # Navigation test cases
├── 📁 test-results/            # Test result files
├── 📁 reports/                 # HTML/JSON reports
├── 📁 screenshots/             # Test screenshots
├── 📁 server/                  # Web UI server
│   ├── ui-server.ts           # Express server
│   └── static/                # Frontend files
│       ├── index.html         # Main UI
│       └── style.css          # CSS styles
├── 📁 utils/                   # Utility functions
│   ├── ActionExecutor.ts      # Execute test actions
│   ├── ExcelReader.ts         # Read/write Excel files
│   ├── ReportGenerator.ts     # Generate test reports
│   └── StepParser.ts          # Parse test steps
├── 📁 types/                   # TypeScript types
│   └── TestCase.ts            # Test case interfaces
├── 📁 scripts/                 # Utility scripts
│   ├── create-sample-excel.ts # Create sample Excel
│   ├── cleanup-results.ts     # Clean old results
│   └── list-results.ts        # List result files
├── package.json                # Dependencies & scripts
├── playwright.config.ts        # Playwright config
└── README.md                   # This file
```

## 📝 **Format Excel Test Case**

### **Cấu trúc sheet:**
| Column | Description | Example |
|--------|-------------|---------|
| `maTestCase` | Test case ID | TC001 |
| `tenTestCase` | Test case name | Login thành công |
| `mucDich` | Test purpose | Verify user can login |
| `cacBuocThucHien` | Test steps | NAVIGATE:https://example.com<br>INPUT:id=username,admin |
| `expectedResult` | Expected result | User logged in successfully |

### **Các action hỗ trợ:**
- **NAVIGATE**: Điều hướng đến URL
- **INPUT**: Nhập text vào element
- **CLICK**: Click vào element
- **WAIT**: Chờ đợi (giây)
- **WAIT_UNTIL**: Chờ element xuất hiện
- **ASSERT_TEXT**: Kiểm tra text
- **ASSERT_VISIBLE**: Kiểm tra element hiển thị
- **SCREENSHOT**: Chụp màn hình

## 🔧 **Cấu hình Playwright**

### **File: `playwright.config.ts`**
```typescript
export default defineConfig({
  timeout: 60000,              // Test timeout: 60s
  expect: { timeout: 10000 },  // Assert timeout: 10s
  actionTimeout: 15000,         // Action timeout: 15s
  navigationTimeout: 30000,     // Navigation timeout: 30s
  
  use: {
    headless: true,             // Chạy ẩn browser
    viewport: { width: 1280, height: 720 },
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
```

## 📱 **Responsive Design**

Web UI được thiết kế responsive với:
- **Desktop**: Grid layout 2 cột
- **Tablet**: Grid layout 1 cột
- **Mobile**: Tối ưu cho màn hình nhỏ

## 🚨 **Xử lý lỗi thường gặp**

### **1. Port đã được sử dụng:**
```bash
# Kiểm tra process đang sử dụng port 5179
netstat -ano | findstr :5179

# Kill process
taskkill /PID <process_id> /F
```

### **2. Playwright browsers chưa cài:**
```bash
npx playwright install
```

### **3. TypeScript compilation error:**
```bash
# Cài đặt ts-node
npm install -g ts-node

# Hoặc sử dụng npx
npx ts-node server/ui-server.ts
```

### **4. File Excel không đọc được:**
- Kiểm tra format file (.xlsx)
- Đảm bảo cấu trúc sheet đúng
- Kiểm tra quyền đọc file

## 🔄 **Workflow sử dụng**

### **1. Chuẩn bị:**
```bash
# Cài đặt dependencies
npm install

# Cài đặt Playwright browsers
npx playwright install
```

### **2. Tạo test data:**
```bash
# Tạo file Excel mẫu
npm run create-sample-excel.ts

# Chỉnh sửa file Excel theo nhu cầu
```

### **3. Chạy test:**
```bash
# Khởi động Web UI
npm run ui

# Mở browser: http://localhost:5179
# Chọn test mode và click Run
```

### **4. Xem kết quả:**
- **Real-time logs**: Trong Web UI
- **HTML Report**: Click "📊 Report" button
- **Excel Results**: Trong thư mục `test-results/`

## 📈 **Performance & Monitoring**

### **Timeout Settings:**
- **Test Timeout**: 10 phút
- **Action Timeout**: 15 giây
- **Navigation Timeout**: 30 giây
- **Assert Timeout**: 10 giây

### **UI Responsiveness:**
- **Heartbeat Check**: Mỗi 2 giây
- **Hanging Detection**: 3 giây không tương tác
- **Auto-cleanup**: Tự động dọn dẹp process

## 🧪 **Testing Examples**

### **Login Test:**
```typescript
test('User login test', async ({ page }) => {
  await page.goto('https://example.com/login');
  await page.fill('#username', 'admin');
  await page.fill('#password', 'password');
  await page.click('#login-btn');
  await expect(page.locator('.dashboard')).toBeVisible();
});
```

### **Excel-driven Test:**
```typescript
test('Excel-driven test suite', async ({ page }) => {
  const testCases = await ExcelReader.readTestCases('test-data/login-tests.xlsx');
  
  for (const testCase of testCases) {
    await executeTestCase(page, testCase);
  }
});
```

### **Documentation:**
- **API Reference**: Xem code trong `server/ui-server.ts`
- **Test Examples**: Xem `tests/` directory
- **Configuration**: Xem `playwright.config.ts`

---

## 🎯 **Quick Start Summary**

```bash
# 1. Cài đặt
npm install
npx playwright install

# 2. Tạo test data excel từ scripts/create-sample-excel.ts
npm run create-sample-excel.ts

# 3. Khởi động UI
npm run ui

# 4. Mở browser: http://localhost:5179
# 5. Chọn test và click Run!
```

**Happy Testing! 🎉✨**