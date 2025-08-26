import fs from "fs-extra";
import path from "path";

async function listTestResults() {
  const testDataDir = path.join(process.cwd(), "test-data");
  const testResultsDir = path.join(process.cwd(), "test-results");

  try {
    console.log("📋 Danh sách file test và kết quả:");
    console.log("=".repeat(50));

    // Liệt kê file gốc trong test-data
    if (await fs.pathExists(testDataDir)) {
      const files = await fs.readdir(testDataDir);
      const originalFiles = files.filter(
        (file) => file.endsWith(".xlsx") && !file.includes("_results_")
      );
      const resultFiles = files.filter(
        (file) => file.includes("_results_") && file.endsWith(".xlsx")
      );

      console.log(`📁 Thư mục test-data:`);
      console.log(`   📄 File gốc (${originalFiles.length}):`);
      originalFiles.forEach((file) => console.log(`      - ${file}`));

      if (resultFiles.length > 0) {
        console.log(`   📊 File result (${resultFiles.length}):`);
        resultFiles.forEach((file) => console.log(`      - ${file}`));
      }
    }

    console.log();

    // Liệt kê file result trong test-results
    if (await fs.pathExists(testResultsDir)) {
      const files = await fs.readdir(testResultsDir);
      const resultFiles = files.filter(
        (file) => file.includes("_results_") && file.endsWith(".xlsx")
      );

      console.log(`📁 Thư mục test-results:`);
      if (resultFiles.length > 0) {
        console.log(`   📊 File result (${resultFiles.length}):`);

        // Sắp xếp theo thời gian tạo
        const sortedFiles = resultFiles.sort((a, b) => {
          const aTime = fs
            .statSync(path.join(testResultsDir, a))
            .mtime.getTime();
          const bTime = fs
            .statSync(path.join(testResultsDir, b))
            .mtime.getTime();
          return bTime - aTime;
        });

        sortedFiles.forEach((file, index) => {
          const filePath = path.join(testResultsDir, file);
          const stats = fs.statSync(filePath);
          const size = (stats.size / 1024).toFixed(1);
          const date = stats.mtime.toLocaleString();
          console.log(`      ${index + 1}. ${file} (${size} KB) - ${date}`);
        });
      } else {
        console.log("   📊 Chưa có file result nào");
      }
    } else {
      console.log("📁 Thư mục test-results chưa tồn tại");
    }

    console.log("=".repeat(50));
    console.log("💡 Sử dụng 'npm run cleanup' để dọn dẹp file cũ");
  } catch (error) {
    console.error("❌ Lỗi khi liệt kê file:", error);
  }
}

// Chạy nếu được gọi trực tiếp
if (require.main === module) {
  listTestResults();
}

export { listTestResults };
