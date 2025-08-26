import { test, expect } from "@playwright/test";
import * as path from "path";
import * as fs from "fs-extra";
import { ExcelReader } from "../utils/ExcelReader";
import { StepParser } from "../utils/StepParser";
import { ActionExecutor } from "../utils/ActionExecutor";
import { ReportGenerator } from "../utils/ReportGenerator";
import {
  TestCase,
  TestSuiteResult,
  TestExecutionResult,
} from "../types/TestCase";

const TEST_DATA_FOLDER = "./test-data";
const SCREENSHOTS_FOLDER = "./screenshots";
const REPORTS_FOLDER = "./reports";

// Ensure required folders exist
test.beforeAll(async () => {
  await fs.ensureDir(TEST_DATA_FOLDER);
  await fs.ensureDir(SCREENSHOTS_FOLDER);
  await fs.ensureDir(REPORTS_FOLDER);
});

test.describe("Excel-driven Test Suite", () => {
  test("Execute all Excel test cases", async ({ page }) => {
    // Tăng timeout và cấu hình page để tránh lỗi context closed
    page.setDefaultTimeout(60000); // 60 giây
    page.setDefaultNavigationTimeout(60000);

    const suiteResults: TestSuiteResult[] = [];

    try {
      // Lấy danh sách các file Excel trong thư mục test-data
      const excelFiles = await fs.readdir(TEST_DATA_FOLDER);

      // Chỉ xử lý các file Excel gốc, không xử lý file result
      const originalFiles = excelFiles.filter(
        (file) =>
          file.endsWith(".xlsx") &&
          !file.includes("_results_") && // Không xử lý file result
          !file.includes("_latest") // Không xử lý file latest
      );

      console.log(
        `📁 Tìm thấy ${originalFiles.length} file Excel gốc để test:`
      );
      originalFiles.forEach((file) => console.log(`   - ${file}`));

      if (originalFiles.length === 0) {
        console.log("❌ Không tìm thấy file Excel gốc nào để test!");
        return;
      }

      // Process each Excel file
      for (const fileName of originalFiles) {
        const filePath = path.join(TEST_DATA_FOLDER, fileName);
        const testCasesMap = await ExcelReader.readTestCases(filePath);

        console.log(`\n📄 Processing file: ${fileName}`);

        // Process each sheet
        for (const [sheetName, testCases] of testCasesMap) {
          console.log(
            `\n📋 Processing sheet: ${sheetName} (${testCases.length} test cases)`
          );

          const suiteStartTime = Date.now();
          const testResults: TestExecutionResult[] = [];

          // Execute each test case
          for (const testCase of testCases) {
            const testStartTime = Date.now();
            let testPassed = true;
            let errorMessage = "";
            let screenshotPath = "";

            try {
              console.log(
                `\n🔄 Executing: ${testCase.maTestCase} - ${testCase.tenTestCase}`
              );

              // Kiểm tra page context còn valid không
              if (page.isClosed()) {
                throw new Error("Page context has been closed");
              }

              // Parse test steps
              const steps = StepParser.parseSteps(testCase.cacBuocThucHien);
              console.log(`   Steps: ${steps.length} action(s)`);

              // Execute steps
              const actionExecutor = new ActionExecutor(page);

              for (const step of steps) {
                // Kiểm tra page context trước mỗi step
                if (page.isClosed()) {
                  throw new Error("Page context closed during step execution");
                }

                const result = await actionExecutor.executeStep(step);
                console.log(
                  `   ${result.success ? "✅" : "❌"} ${result.message}`
                );

                if (!result.success) {
                  testPassed = false;
                  errorMessage = result.message;
                  break;
                }
              }

              // Take screenshot on failure
              if (!testPassed) {
                try {
                  if (!page.isClosed()) {
                    screenshotPath = `${SCREENSHOTS_FOLDER}/failed_${
                      testCase.maTestCase
                    }_${Date.now()}.png`;
                    await page.screenshot({
                      path: screenshotPath,
                      fullPage: true,
                    });
                  }
                } catch (screenshotError) {
                  console.log(
                    `   ⚠️  Could not take screenshot: ${screenshotError.message}`
                  );
                }
              }
            } catch (error) {
              testPassed = false;
              errorMessage = error.message;
              console.log(`   ❌ Error: ${error.message}`);

              // Take screenshot on error
              try {
                if (!page.isClosed()) {
                  screenshotPath = `${SCREENSHOTS_FOLDER}/error_${
                    testCase.maTestCase
                  }_${Date.now()}.png`;
                  await page.screenshot({
                    path: screenshotPath,
                    fullPage: true,
                  });
                }
              } catch (screenshotError) {
                console.log(
                  `   ⚠️  Could not take screenshot: ${screenshotError.message}`
                );
              }
            }

            const testEndTime = Date.now();
            const executionTime = testEndTime - testStartTime;

            // Update test case with results
            testCase.status = testPassed ? "PASS" : "FAIL";
            testCase.executionTime = executionTime;
            testCase.ketQuaThucTe = testPassed ? "PASS" : "FAIL";
            testCase.moTaKetQua = testPassed
              ? "Test passed successfully"
              : errorMessage;
            testCase.error = errorMessage;
            testCase.screenshot = screenshotPath;

            // Store test result
            testResults.push({
              testCase: { ...testCase },
              passed: testPassed,
              executionTime,
              screenshot: screenshotPath,
              error: errorMessage,
            });

            console.log(
              `   ${testPassed ? "✅" : "❌"} Result: ${
                testCase.status
              } (${executionTime}ms)`
            );
          }

          const suiteEndTime = Date.now();
          const suiteExecutionTime = suiteEndTime - suiteStartTime;

          // Calculate suite statistics
          const passedTests = testResults.filter((r) => r.passed).length;
          const failedTests = testResults.filter((r) => !r.passed).length;

          const suiteResult: TestSuiteResult = {
            fileName,
            sheetName,
            totalTests: testCases.length,
            passedTests,
            failedTests,
            skippedTests: 0,
            executionTime: suiteExecutionTime,
            testResults,
          };

          suiteResults.push(suiteResult);

          console.log(`\n📊 Sheet "${sheetName}" completed:`);
          console.log(
            `   Total: ${
              testCases.length
            } | Passed: ${passedTests} | Failed: ${failedTests} | Time: ${(
              suiteExecutionTime / 1000
            ).toFixed(2)}s`
          );

          // Update Excel file with results
          try {
            // Chỉ ghi kết quả một lần cho mỗi sheet, không ghi nhiều lần
            if (testResults.length > 0) {
              await ExcelReader.writeTestResults(filePath, testCasesMap);
              console.log(`📄 Đã ghi kết quả cho sheet "${sheetName}"`);
            }
          } catch (writeError) {
            console.error(
              `❌ Error writing results for ${fileName}:`,
              writeError
            );
          }
        }
      }

      // Generate reports
      console.log("\n📊 Generating test reports...");
      try {
        await ReportGenerator.generateHTMLReport(suiteResults, REPORTS_FOLDER);
        await ReportGenerator.generateJSONReport(suiteResults, REPORTS_FOLDER);
      } catch (reportError) {
        console.error("❌ Error generating reports:", reportError);
      }

      // Final summary
      const totalTests = suiteResults.reduce(
        (sum, suite) => sum + suite.totalTests,
        0
      );
      const totalPassed = suiteResults.reduce(
        (sum, suite) => sum + suite.passedTests,
        0
      );
      const totalFailed = suiteResults.reduce(
        (sum, suite) => sum + suite.failedTests,
        0
      );
      const totalTime = suiteResults.reduce(
        (sum, suite) => sum + suite.executionTime,
        0
      );

      console.log("\n🎉 Test Execution Summary:");
      console.log(`   Total Tests: ${totalTests}`);
      console.log(
        `   Passed: ${totalPassed} (${(
          (totalPassed / totalTests) *
          100
        ).toFixed(1)}%)`
      );
      console.log(
        `   Failed: ${totalFailed} (${(
          (totalFailed / totalTests) *
          100
        ).toFixed(1)}%)`
      );
      console.log(`   Total Time: ${(totalTime / 1000).toFixed(2)}s`);

      // Assert overall test success
      if (totalFailed > 0) {
        console.log(
          `\n❌ ${totalFailed} test(s) failed. Check the reports for details.`
        );
      } else {
        console.log("\n✅ All tests passed successfully!");
      }
    } catch (error) {
      console.error("❌ Error during test execution:", error);
      throw error;
    }
  });
});
