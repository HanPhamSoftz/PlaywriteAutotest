export interface TestCase {
  maTestCase: string;
  tenTestCase: string;
  nhomTestCase: string;
  mucDich: string;
  cacBuocThucHien: string;
  ketQuaMongMuon: string;
  ketQuaThucTe?: string;
  moTaKetQua?: string;
  status?: "PASS" | "FAIL" | "SKIP";
  executionTime?: number;
  screenshot?: string;
  error?: string;
}

export interface TestExecutionResult {
  testCase: TestCase;
  passed: boolean;
  executionTime: number;
  screenshot?: string;
  error?: string;
}

export interface TestSuiteResult {
  fileName: string;
  sheetName: string;
  totalTests: number;
  passedTests: number;
  failedTests: number;
  skippedTests: number;
  executionTime: number;
  testResults: TestExecutionResult[];
}
