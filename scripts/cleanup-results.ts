import fs from "fs-extra";
import path from "path";

async function cleanupOldResults() {
  const testDataDir = path.join(process.cwd(), "test-data");
  const testResultsDir = path.join(process.cwd(), "test-results");

  try {
    console.log("🧹 Bắt đầu dọn dẹp file result cũ...");

    // Dọn dẹp thư mục test-data (chỉ giữ file gốc)
    if (await fs.pathExists(testDataDir)) {
      const files = await fs.readdir(testDataDir);
      const resultFiles = files.filter(
        (file) => file.includes("_results_") && file.endsWith(".xlsx")
      );

      if (resultFiles.length > 0) {
        console.log(
          `📁 Tìm thấy ${resultFiles.length} file result cũ trong test-data:`
        );
        resultFiles.forEach((file) => console.log(`   - ${file}`));

        for (const file of resultFiles) {
          const filePath = path.join(testDataDir, file);
          await fs.remove(filePath);
          console.log(`🗑️  Đã xóa: ${file}`);
        }
        console.log(
          `✅ Đã dọn dẹp ${resultFiles.length} file result cũ trong test-data`
        );
      } else {
        console.log("✅ Thư mục test-data đã sạch");
      }
    }

    // Dọn dẹp thư mục test-results (giữ lại 5 file mới nhất)
    if (await fs.pathExists(testResultsDir)) {
      const files = await fs.readdir(testResultsDir);
      const resultFiles = files.filter(
        (file) => file.includes("_results_") && file.endsWith(".xlsx")
      );

      if (resultFiles.length > 5) {
        console.log(
          `📁 Tìm thấy ${resultFiles.length} file result trong test-results (giữ lại 5 file mới nhất)`
        );

        // Sắp xếp theo thời gian tạo, giữ lại 5 file mới nhất
        const sortedFiles = resultFiles.sort((a, b) => {
          const aTime = fs
            .statSync(path.join(testResultsDir, a))
            .mtime.getTime();
          const bTime = fs
            .statSync(path.join(testResultsDir, b))
            .mtime.getTime();
          return bTime - aTime;
        });

        const filesToDelete = sortedFiles.slice(5);
        console.log(`🗑️  Sẽ xóa ${filesToDelete.length} file cũ:`);
        filesToDelete.forEach((file) => console.log(`   - ${file}`));

        for (const file of filesToDelete) {
          const filePath = path.join(testResultsDir, file);
          await fs.remove(filePath);
          console.log(`🗑️  Đã xóa: ${file}`);
        }
        console.log(
          `✅ Đã dọn dẹp ${filesToDelete.length} file result cũ trong test-results`
        );
      } else {
        console.log(
          `✅ Thư mục test-results có ${resultFiles.length} file (không cần dọn dẹp)`
        );
      }
    } else {
      console.log("📁 Thư mục test-results chưa tồn tại");
    }
  } catch (error) {
    console.error("❌ Lỗi khi dọn dẹp:", error);
  }
}

// Chạy cleanup nếu được gọi trực tiếp
if (require.main === module) {
  cleanupOldResults();
}

export { cleanupOldResults };
