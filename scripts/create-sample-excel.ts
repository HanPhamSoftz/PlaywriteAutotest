// Script để tạo sample Excel file - chạy một lần để tạo file mẫu
// File: scripts/create-sample-excel.ts

import * as XLSX from "xlsx";
import * as fs from "fs-extra";
import * as path from "path";

async function createSampleExcelFile() {
  // Ensure test-data directory exists
  await fs.ensureDir("./test-data");

  // Sample test cases data
  const loginTestCases = [
    {
      "Mã Test Case": "TC001",
      "Tên Test Case": "Login thành công",
      "Nhóm Test Case": "Authentication",
      "Mục đích": "Kiểm tra đăng nhập với thông tin hợp lệ",
      "Các bước thực hiện": `NAVIGATE|https://www.saucedemo.com/v1/
WAIT|1
INPUT|id=user-name|standard_user
INPUT|id=password|secret_sauce
CLICK|id=login-button
WAIT_UNTIL|css=.product_label|visible|15
ASSERT_TEXT|css=.product_label|Products
SCREENSHOT|login_success.png`,
      "Kết quả mong muốn":
        "Products page should be displayed after successful login",
      "Kết quả thực tế": "",
      "Mô tả kết quả": "",
    },
    {
      "Mã Test Case": "TC002",
      "Tên Test Case": "Login với username sai",
      "Nhóm Test Case": "Authentication",
      "Mục đích": "Kiểm tra đăng nhập với username không tồn tại",
      "Các bước thực hiện": `NAVIGATE|https://www.saucedemo.com/v1/
WAIT|1
INPUT|id=user-name|invalid_user
INPUT|id=password|secret_sauce
CLICK|id=login-button
WAIT_UNTIL|css=[data-test="error"]|visible|10
ASSERT_TEXT|css=[data-test="error"]|Epic sadface
SCREENSHOT|login_failed.png`,
      "Kết quả mong muốn":
        "Error message should be displayed for invalid username",
      "Kết quả thực tế": "",
      "Mô tả kết quả": "",
    },
    {
      "Mã Test Case": "TC003",
      "Tên Test Case": "Login với password sai",
      "Nhóm Test Case": "Authentication",
      "Mục đích": "Kiểm tra đăng nhập với password không đúng",
      "Các bước thực hiện": `NAVIGATE|https://www.saucedemo.com/v1/
WAIT|1
INPUT|id=user-name|standard_user
INPUT|id=password|wrong_password
CLICK|id=login-button
WAIT_UNTIL|css=[data-test="error"]|visible|10
ASSERT_TEXT|css=[data-test="error"]|Epic sadface
SCREENSHOT|wrong_password.png`,
      "Kết quả mong muốn":
        "Error message should be displayed for wrong password",
      "Kết quả thực tế": "",
      "Mô tả kết quả": "",
    },
  ];

  const navigationTestCases = [
    {
      "Mã Test Case": "TC004",
      "Tên Test Case": "Navigation to Products page",
      "Nhóm Test Case": "Navigation",
      "Mục đích": "Kiểm tra điều hướng đến trang sản phẩm",
      "Các bước thực hiện": `NAVIGATE|https://www.saucedemo.com/v1/
INPUT|id=user-name|standard_user
INPUT|id=password|secret_sauce
CLICK|id=login-button
WAIT_UNTIL|css=.product_label|visible|15
ASSERT_VISIBLE|css=.inventory_list
SCREENSHOT|products_page.png`,
      "Kết quả mong muốn": "Products inventory should be visible",
      "Kết quả thực tế": "",
      "Mô tả kết quả": "",
    },
    {
      "Mã Test Case": "TC005",
      "Tên Test Case": "Add product to cart",
      "Nhóm Test Case": "Shopping Cart",
      "Mục đích": "Kiểm tra thêm sản phẩm vào giỏ hàng",
      "Các bước thực hiện": `NAVIGATE|https://www.saucedemo.com/v1/
INPUT|id=user-name|standard_user
INPUT|id=password|secret_sauce
CLICK|id=login-button
WAIT_UNTIL|css=.inventory_list|visible|15
CLICK|css=[data-test="add-to-cart-sauce-labs-backpack"]
ASSERT_TEXT|css=.shopping_cart_badge|1
SCREENSHOT|cart_with_item.png`,
      "Kết quả mong muốn": "Cart badge should show 1 item",
      "Kết quả thực tế": "",
      "Mô tả kết quả": "",
    },
  ];

  const formTestCases = [
    {
      "Mã Test Case": "TC006",
      "Tên Test Case": "Contact form submission",
      "Nhóm Test Case": "Forms",
      "Mục đích": "Kiểm tra submit form liên hệ",
      "Các bước thực hiện": `NAVIGATE|https://example.com/contact
WAIT|2
INPUT|css=#name|John Doe
INPUT|css=#email|john@example.com
INPUT|css=#message|This is a test message
CLICK|css=#submit-button
WAIT_UNTIL|css=.success-message|visible|10
ASSERT_TEXT|css=.success-message|Thank you
SCREENSHOT|form_success.png`,
      "Kết quả mong muốn":
        "Success message should be displayed after form submission",
      "Kết quả thực tế": "",
      "Mô tả kết quả": "",
    },
  ];

  // Create workbook
  const workbook = XLSX.utils.book_new();

  // Add Login Tests sheet
  const loginSheet = XLSX.utils.json_to_sheet(loginTestCases);
  XLSX.utils.book_append_sheet(workbook, loginSheet, "Login Tests");

  // Add Navigation Tests sheet
  const navigationSheet = XLSX.utils.json_to_sheet(navigationTestCases);
  XLSX.utils.book_append_sheet(workbook, navigationSheet, "Navigation Tests");

  // Add Form Tests sheet
  const formSheet = XLSX.utils.json_to_sheet(formTestCases);
  XLSX.utils.book_append_sheet(workbook, formSheet, "Form Tests");

  // Write file
  const fileName = "sample-test-cases.xlsx";
  const filePath = path.join("./test-data", fileName);
  XLSX.writeFile(workbook, filePath);

  console.log(`✅ Sample Excel file created: ${filePath}`);
  console.log(
    `📋 Created ${
      loginTestCases.length + navigationTestCases.length + formTestCases.length
    } test cases across 3 sheets`
  );
}

// Run if called directly
if (require.main === module) {
  createSampleExcelFile().catch(console.error);
}

export { createSampleExcelFile };

/*
Để chạy script tạo sample file:
1. Save script này vào scripts/create-sample-excel.ts
2. Chạy: npx ts-node scripts/create-sample-excel.ts
3. File sample-test-cases.xlsx sẽ được tạo trong folder test-data/
*/
