import * as fs from "fs-extra";
import * as path from "path";
import dayjs from "dayjs";
import { TestSuiteResult, TestExecutionResult } from "../types/TestCase";

export class ReportGenerator {
  /**
   * Tạo HTML report
   */
  static async generateHTMLReport(
    suiteResults: TestSuiteResult[],
    outputDir: string = "reports"
  ): Promise<string> {
    await fs.ensureDir(outputDir);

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

    const html = `
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Playwright Excel Test Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; text-align: center; }
        .header h1 { font-size: 2.5em; margin-bottom: 10px; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .summary-card { background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); text-align: center; }
        .summary-card h3 { color: #333; margin-bottom: 10px; }
        .summary-card .number { font-size: 2em; font-weight: bold; }
        .passed { color: #28a745; }
        .failed { color: #dc3545; }
        .total { color: #6c757d; }
        .time { color: #17a2b8; }
        .suite { background: white; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); margin-bottom: 20px; overflow: hidden; }
        .suite-header { background: #f8f9fa; padding: 20px; border-bottom: 1px solid #dee2e6; }
        .suite-title { font-size: 1.5em; color: #333; margin-bottom: 10px; }
        .suite-stats { display: flex; gap: 20px; font-size: 0.9em; }
        .test-results { padding: 20px; }
        .test-case { border: 1px solid #dee2e6; border-radius: 8px; margin-bottom: 15px; overflow: hidden; }
        .test-header { padding: 15px; cursor: pointer; transition: background-color 0.3s; }
        .test-header:hover { background-color: #f8f9fa; }
        .test-header.passed { background-color: #d4edda; border-left: 4px solid #28a745; }
        .test-header.failed { background-color: #f8d7da; border-left: 4px solid #dc3545; }
        .test-title { font-weight: bold; margin-bottom: 5px; }
        .test-meta { font-size: 0.9em; color: #6c757d; display: flex; gap: 20px; }
        .test-details { padding: 15px; background-color: #f8f9fa; border-top: 1px solid #dee2e6; display: none; }
        .test-details.show { display: block; }
        .test-steps { margin-top: 10px; }
        .error-message { background-color: #f8d7da; color: #721c24; padding: 10px; border-radius: 5px; margin-top: 10px; }
        .screenshot { margin-top: 10px; }
        .screenshot img { max-width: 100%; border-radius: 5px; box-shadow: 0 2px 8px rgba(0,0,0,0.2); }
        .toggle-btn { background: none; border: none; font-size: 1.2em; color: #6c757d; cursor: pointer; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎭 Playwright Excel Test Report</h1>
            <p>Generated on ${dayjs().format("DD/MM/YYYY HH:mm:ss")}</p>
        </div>
        
        <div class="summary">
            <div class="summary-card">
                <h3>Total Tests</h3>
                <div class="number total">${totalTests}</div>
            </div>
            <div class="summary-card">
                <h3>Passed</h3>
                <div class="number passed">${totalPassed}</div>
            </div>
            <div class="summary-card">
                <h3>Failed</h3>
                <div class="number failed">${totalFailed}</div>
            </div>
            <div class="summary-card">
                <h3>Execution Time</h3>
                <div class="number time">${(totalTime / 1000).toFixed(2)}s</div>
            </div>
        </div>
        
        ${suiteResults
          .map(
            (suite) => `
        <div class="suite">
            <div class="suite-header">
                <div class="suite-title">📁 ${suite.fileName} - ${
              suite.sheetName
            }</div>
                <div class="suite-stats">
                    <span>Total: ${suite.totalTests}</span>
                    <span class="passed">Passed: ${suite.passedTests}</span>
                    <span class="failed">Failed: ${suite.failedTests}</span>
                    <span>Time: ${(suite.executionTime / 1000).toFixed(
                      2
                    )}s</span>
                </div>
            </div>
            <div class="test-results">
                ${suite.testResults
                  .map(
                    (result, index) => `
                <div class="test-case">
                    <div class="test-header ${
                      result.passed ? "passed" : "failed"
                    }" onclick="toggleDetails(${suite.fileName.replace(
                      /\W/g,
                      ""
                    )}_${index})">
                        <div class="test-title">
                            ${result.passed ? "✅" : "❌"} ${
                      result.testCase.maTestCase
                    }: ${result.testCase.tenTestCase}
                            <button class="toggle-btn">▼</button>
                        </div>
                        <div class="test-meta">
                            <span>Group: ${result.testCase.nhomTestCase}</span>
                            <span>Time: ${(result.executionTime / 1000).toFixed(
                              2
                            )}s</span>
                        </div>
                    </div>
                    <div class="test-details" id="${suite.fileName.replace(
                      /\W/g,
                      ""
                    )}_${index}">
                        <p><strong>Mục đích:</strong> ${
                          result.testCase.mucDich
                        }</p>
                        <p><strong>Kết quả mong muốn:</strong> ${
                          result.testCase.ketQuaMongMuon
                        }</p>
                        <div class="test-steps">
                            <strong>Các bước thực hiện:</strong>
                            <pre>${result.testCase.cacBuocThucHien}</pre>
                        </div>
                        ${
                          result.error
                            ? `<div class="error-message"><strong>Error:</strong> ${result.error}</div>`
                            : ""
                        }
                        ${
                          result.screenshot
                            ? `<div class="screenshot"><img src="${result.screenshot}" alt="Screenshot"></div>`
                            : ""
                        }
                    </div>
                </div>
                `
                  )
                  .join("")}
            </div>
        </div>
        `
          )
          .join("")}
    </div>
    
    <script>
        function toggleDetails(id) {
            const details = document.getElementById(id);
            const button = details.previousElementSibling.querySelector('.toggle-btn');
            
            if (details.classList.contains('show')) {
                details.classList.remove('show');
                button.textContent = '▼';
            } else {
                details.classList.add('show');
                button.textContent = '▲';
            }
        }
    </script>
</body>
</html>`;

    const reportPath = path.join(
      outputDir,
      `test-report-${dayjs().format("YYYY-MM-DD_HH-mm-ss")}.html`
    );
    await fs.writeFile(reportPath, html, "utf8");

    console.log(`📊 HTML Report generated: ${reportPath}`);
    return reportPath;
  }

  /**
   * Tạo JSON report
   */
  static async generateJSONReport(
    suiteResults: TestSuiteResult[],
    outputDir: string = "reports"
  ): Promise<string> {
    await fs.ensureDir(outputDir);

    const jsonReport = {
      generatedAt: dayjs().toISOString(),
      summary: {
        totalSuites: suiteResults.length,
        totalTests: suiteResults.reduce(
          (sum, suite) => sum + suite.totalTests,
          0
        ),
        totalPassed: suiteResults.reduce(
          (sum, suite) => sum + suite.passedTests,
          0
        ),
        totalFailed: suiteResults.reduce(
          (sum, suite) => sum + suite.failedTests,
          0
        ),
        totalTime: suiteResults.reduce(
          (sum, suite) => sum + suite.executionTime,
          0
        ),
      },
      suites: suiteResults,
    };

    const reportPath = path.join(
      outputDir,
      `test-report-${dayjs().format("YYYY-MM-DD_HH-mm-ss")}.json`
    );
    await fs.writeFile(reportPath, JSON.stringify(jsonReport, null, 2), "utf8");

    console.log(`📄 JSON Report generated: ${reportPath}`);
    return reportPath;
  }
}
