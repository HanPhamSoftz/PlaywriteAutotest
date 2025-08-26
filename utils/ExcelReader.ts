import * as XLSX from "xlsx";
import * as fs from "fs-extra";
import * as path from "path";
import { TestCase } from "../types/TestCase";

export class ExcelReader {
  /**
   * Lấy tất cả file Excel từ thư mục
   */
  static async getExcelFiles(folderPath: string): Promise<string[]> {
    try {
      await fs.ensureDir(folderPath);
      const files = await fs.readdir(folderPath);
      return files.filter(
        (file) =>
          file.toLowerCase().endsWith(".xlsx") ||
          file.toLowerCase().endsWith(".xls")
      );
    } catch (error) {
      console.error(`Error reading folder ${folderPath}:`, error);
      return [];
    }
  }

  /**
   * Đọc tất cả test cases từ file Excel
   */
  static async readTestCases(
    filePath: string
  ): Promise<Map<string, TestCase[]>> {
    const testCasesMap = new Map<string, TestCase[]>();

    try {
      const workbook = XLSX.readFile(filePath);

      for (const sheetName of workbook.SheetNames) {
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { raw: false });

        const testCases: TestCase[] = jsonData
          .map((row: any) => ({
            maTestCase: row["Mã Test Case"] || row["maTestCase"] || "",
            tenTestCase: row["Tên Test Case"] || row["tenTestCase"] || "",
            nhomTestCase: row["Nhóm Test Case"] || row["nhomTestCase"] || "",
            mucDich: row["Mục đích"] || row["mucDich"] || "",
            cacBuocThucHien:
              row["Các bước thực hiện"] || row["cacBuocThucHien"] || "",
            ketQuaMongMuon:
              row["Kết quả mong muốn"] || row["ketQuaMongMuon"] || "",
            ketQuaThucTe: "",
            moTaKetQua: "",
            status: "SKIP" as const,
          }))
          .filter((tc) => tc.maTestCase && tc.tenTestCase);

        if (testCases.length > 0) {
          testCasesMap.set(sheetName, testCases);
        }
      }
    } catch (error) {
      console.error(`Error reading Excel file ${filePath}:`, error);
    }

    return testCasesMap;
  }

  /**
   * Ghi kết quả test trở lại Excel file
   */
  static async writeTestResults(
    originalFilePath: string,
    testCasesMap: Map<string, TestCase[]>
  ): Promise<string> {
    try {
      const workbook = XLSX.utils.book_new();

      // Xử lý từng sheet
      for (const [sheetName, testCases] of testCasesMap) {
        // Tạo worksheet mới với kết quả
        const worksheetData = testCases.map((testCase) => ({
          "Test Case ID": testCase.maTestCase,
          "Test Case Name": testCase.tenTestCase,
          Description: testCase.mucDich,
          Steps: testCase.cacBuocThucHien.split("\n").length,
          Status: testCase.status || "UNKNOWN",
          "Execution Time (ms)": testCase.executionTime || 0,
          "Error Message": testCase.error || "",
          Screenshot: testCase.screenshot || "",
        }));

        const worksheet = XLSX.utils.json_to_sheet(worksheetData);
        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
      }

      // Tạo tên file result đơn giản và duy nhất
      const baseName = path.basename(
        originalFilePath,
        path.extname(originalFilePath)
      );
      const timestamp = new Date()
        .toISOString()
        .slice(0, 19)
        .replace(/[:]/g, "-");

      // Lưu file result vào thư mục test-results riêng biệt
      const testResultsDir = path.join(process.cwd(), "test-results");
      await fs.ensureDir(testResultsDir);

      const outputPath = path.join(
        testResultsDir,
        `${baseName}_results_${timestamp}.xlsx`
      );

      XLSX.writeFile(workbook, outputPath);

      console.log(`📄 Đã ghi kết quả test vào: ${path.basename(outputPath)}`);
      return outputPath;
    } catch (error) {
      console.error("❌ Lỗi khi ghi kết quả test:", error);
      throw error;
    }
  }
}
