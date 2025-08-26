import express from "express";
import { spawn } from "child_process";
import path from "path";
import fs from "fs-extra";

const app = express();
const port = 5179;

// Store active test processes
const activeProcesses = new Map<string, any>();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  "/static",
  express.static(path.join(process.cwd(), "server", "static"))
);

type RunOptions = {
  headed?: boolean;
  spec?: string;
  debug?: boolean;
};

function runPlaywright(
  args: string[],
  onData: (data: string) => void,
  onClose: (code: number | null) => void
) {
  const command = process.platform === "win32" ? "npx.cmd" : "npx";
  const childArgs = ["playwright", "test", ...args];

  console.log(`Running: ${command} ${childArgs.join(" ")}`);

  const child = spawn(command, childArgs, {
    cwd: process.cwd(),
    env: process.env,
    shell: true,
    windowsHide: true,
  });

  child.stdout.on("data", (d) => onData(d.toString()));
  child.stderr.on("data", (d) => onData(d.toString()));
  child.on("error", (err) => {
    console.error("Spawn error:", err);
    onData(`\n[ERROR] Failed to start process: ${err.message}\n`);
    onClose(null);
  });
  child.on("close", (code) => onClose(code));

  // Set timeout to prevent hanging
  const timeout = setTimeout(() => {
    onData(`\n[WARNING] Test timeout after 10 minutes. Stopping...\n`);
    try {
      child.kill("SIGTERM");
      setTimeout(() => {
        if (!child.killed) {
          child.kill("SIGKILL");
        }
      }, 5000);
    } catch (err) {
      console.error("Error killing timeout process:", err);
    }
    onClose(null);
  }, 10 * 60 * 1000); // 10 minutes timeout

  child.on("close", (code) => {
    clearTimeout(timeout);
    onClose(code);
  });

  return { child, timeout };
}

// Hàm làm sạch log từ Playwright
function cleanPlaywrightLog(rawLog: string): string {
  return (
    rawLog
      // Xóa các ký tự điều khiển ANSI
      .replace(/\x1B\[[0-9;]*[a-zA-Z]/g, "")
      // Xóa các ký tự điều khiển cursor
      .replace(/\[1A/g, "")
      .replace(/\[2K/g, "")
      .replace(/\[[0-9]+A/g, "")
      .replace(/\[[0-9]+K/g, "")
      // Xóa các ký tự điều khiển khác
      .replace(/\r/g, "\n")
      .replace(/\n\s*\n/g, "\n")
      // Thêm emoji và format đẹp
      .replace(
        /Running (\d+) test using (\d+) worker/g,
        "🚀 Chạy $1 test với $2 worker"
      )
      .replace(/\[(\d+)\/(\d+)\] \[(\w+)\] › (.+)/g, "📋 [$1/$2] [$3] › $4")
      .replace(/✅/g, "✅")
      .replace(/❌/g, "❌")
      .replace(/⚠️/g, "⚠️")
      .replace(/📄/g, "📄")
      .replace(/📊/g, "📊")
      .replace(/🔄/g, "🔄")
      .replace(/🎯/g, "🎯")
      .replace(/🛑/g, "🛑")
      .replace(/🎉/g, "🎉")
      .replace(/💥/g, "💥")
      .replace(/⏱️/g, "⏱️")
      .replace(/⏰/g, "⏰")
      .replace(/🔧/g, "🔧")
      .replace(/📁/g, "📁")
      .replace(/📋/g, "📋")
      .replace(/🧹/g, "🧹")
      .replace(/🗑️/g, "🗑️")
      .replace(/💡/g, "💡")
  );
}

app.get("/api/run", async (req, res) => {
  const { headed, debug, retry, target } = req.query;

  // Kiểm tra nếu đã có test đang chạy
  if (activeProcesses.size > 0) {
    res.writeHead(400, { "Content-Type": "text/plain" });
    res.write("❌ Test đang chạy. Vui lòng dừng test hiện tại trước.\n");
    res.end();
    return;
  }

  // Set headers for SSE
  res.writeHead(200, {
    "Content-Type": "text/plain",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });

  let command = "npx playwright test";

  if (headed === "true" || headed === "1") {
    command += " --headed";
  }

  if (debug === "true" || debug === "1") {
    command += " --debug";
  }

  if (retry === "true" || retry === "1") {
    command += " --retries 1";
  }

  if (target) {
    command += ` ${target}`;
  } else {
    // Default to excel tests if no target specified
    command += " tests/excel-tests.spec.ts";
  }

  console.log(`🚀 Executing command: ${command}`);

  try {
    // Tách command thành array để spawn đúng cách
    const commandParts = command.split(" ");
    const executable = commandParts[0]; // "npx"
    const args = commandParts.slice(1); // ["playwright", "test", ...]

    console.log(`🔧 Spawning: ${executable} ${args.join(" ")}`);

    // Sửa cách spawn command để tránh lỗi EINVAL
    const child = spawn(executable, args, {
      shell: true,
      windowsHide: true,
      cwd: process.cwd(),
      stdio: ["pipe", "pipe", "pipe"],
    });

    const processId = Date.now().toString();
    activeProcesses.set(processId, child);

    // Gửi thông tin bắt đầu
    if (!res.destroyed && !res.finished) {
      res.write(`🚀 Bắt đầu chạy test: ${command}\n`);
      res.write(`⏱️  Thời gian bắt đầu: ${new Date().toLocaleString()}\n`);
      res.write(`📊 Trạng thái: Đang chạy...\n\n`);
    }

    let hasOutput = false;
    let lastOutputTime = Date.now();
    let testCompleted = false; // Flag để tránh test chạy lại

    child.stdout.on("data", (data) => {
      if (testCompleted) return; // Không xử lý output nếu test đã hoàn thành

      const output = data.toString();
      hasOutput = true;
      lastOutputTime = Date.now();

      if (!res.destroyed && !res.finished) {
        // Làm sạch log trước khi gửi
        const cleanOutput = cleanPlaywrightLog(output);
        res.write(cleanOutput);
      }
    });

    child.stderr.on("data", (data) => {
      if (testCompleted) return; // Không xử lý output nếu test đã hoàn thành

      const error = data.toString();
      hasOutput = true;
      lastOutputTime = Date.now();

      if (!res.destroyed && !res.finished) {
        // Làm sạch log trước khi gửi
        const cleanError = cleanPlaywrightLog(`⚠️  ${error}`);
        res.write(cleanError);
      }
    });

    child.on("close", (code) => {
      if (testCompleted) return; // Tránh xử lý nhiều lần
      testCompleted = true;

      const processId = Array.from(activeProcesses.entries()).find(
        ([_, proc]) => proc === child
      )?.[0];

      if (processId) {
        activeProcesses.delete(processId);
      }

      const executionTime = Date.now() - lastOutputTime;

      if (!res.destroyed && !res.finished) {
        if (code === 0) {
          res.write(`\n✅ Test hoàn thành thành công! (Exit code: ${code})\n`);
          res.write(`⏱️  Thời gian kết thúc: ${new Date().toLocaleString()}\n`);
          res.write(`📊 Trạng thái: Hoàn thành\n`);
        } else {
          res.write(`\n❌ Test thất bại! (Exit code: ${code})\n`);
          res.write(`⏱️  Thời gian kết thúc: ${new Date().toLocaleString()}\n`);
          res.write(`📊 Trạng thái: Thất bại\n`);
        }

        res.write(`\n🎯 Để xem report: npx playwright show-report\n`);
        res.write(`\n🛑 Test đã dừng hoàn toàn. Có thể chạy test mới.\n`);
        res.end();
      }
    });

    child.on("error", (error) => {
      if (testCompleted) return; // Tránh xử lý nhiều lần
      testCompleted = true;

      const processId = Array.from(activeProcesses.entries()).find(
        ([_, proc]) => proc === child
      )?.[0];

      if (processId) {
        activeProcesses.delete(processId);
      }

      if (!res.destroyed && !res.finished) {
        res.write(`\n💥 Lỗi khi chạy test: ${error.message}\n`);
        res.write(`📊 Trạng thái: Lỗi\n`);
        res.end();
      }
    });

    // Timeout để tránh test chạy quá lâu
    const timeout = setTimeout(() => {
      if (activeProcesses.has(processId) && !testCompleted) {
        console.log(`⏰ Timeout reached for process ${processId}, killing...`);
        testCompleted = true;
        child.kill("SIGTERM");

        // Force kill sau 5 giây nữa
        setTimeout(() => {
          if (activeProcesses.has(processId)) {
            child.kill("SIGKILL");
            activeProcesses.delete(processId);
          }
        }, 5000);
      }
    }, 10 * 60 * 1000); // 10 phút

    // Cleanup timeout khi process kết thúc
    child.on("close", () => {
      clearTimeout(timeout);
      if (!testCompleted) {
        testCompleted = true;
      }
    });
    child.on("error", () => {
      clearTimeout(timeout);
      if (!testCompleted) {
        testCompleted = true;
      }
    });

    // Kiểm tra test có bị hang không
    const hangCheckInterval = setInterval(() => {
      if (!activeProcesses.has(processId) || testCompleted) {
        clearInterval(hangCheckInterval);
        return;
      }

      const timeSinceLastOutput = Date.now() - lastOutputTime;
      if (timeSinceLastOutput > 30000 && hasOutput) {
        // 30 giây không có output
        if (!res.destroyed && !res.finished) {
          res.write(
            `\n⚠️  Test có vẻ bị hang (${Math.floor(
              timeSinceLastOutput / 1000
            )}s không có output)\n`
          );
          res.write(`🔄 Đang thử khôi phục...\n`);
        }
      }
    }, 10000); // Kiểm tra mỗi 10 giây

    // Cleanup interval khi process kết thúc
    child.on("close", () => {
      clearInterval(hangCheckInterval);
      if (!testCompleted) {
        testCompleted = true;
      }
    });
    child.on("error", () => {
      clearInterval(hangCheckInterval);
      if (!testCompleted) {
        testCompleted = true;
      }
    });
  } catch (error) {
    if (!res.destroyed && !res.finished) {
      res.write(`💥 Lỗi khi khởi tạo test: ${error.message}\n`);
      res.end();
    }
  }
});

// Endpoint to stop running tests
app.post("/api/stop", (req, res) => {
  const { sessionId } = req.body;

  if (sessionId && activeProcesses.has(sessionId)) {
    const { child, timeout } = activeProcesses.get(sessionId);
    clearTimeout(timeout);
    try {
      child.kill("SIGTERM");
      setTimeout(() => {
        if (!child.killed) {
          child.kill("SIGKILL");
        }
      }, 3000);
    } catch (err) {
      console.error("Error stopping process:", err);
    }
    activeProcesses.delete(sessionId);
    res.json({ success: true, message: "Test stopped" });
  } else {
    // Stop all active processes
    activeProcesses.forEach(({ child, timeout }, id) => {
      clearTimeout(timeout);
      try {
        child.kill("SIGTERM");
        setTimeout(() => {
          if (!child.killed) {
            child.kill("SIGKILL");
          }
        }, 3000);
      } catch (err) {
        console.error("Error stopping process:", err);
      }
    });
    activeProcesses.clear();
    res.json({ success: true, message: "All tests stopped" });
  }
});

// Endpoint to get active processes
app.get("/api/status", (req, res) => {
  res.json({
    activeCount: activeProcesses.size,
    processes: Array.from(activeProcesses.keys()),
  });
});

app.get("/api/report/open", async (_req, res) => {
  try {
    // Kiểm tra xem có report nào không
    const reportDir = path.join(process.cwd(), "playwright-report");
    const exists = await fs.pathExists(reportDir);

    if (!exists) {
      return res.status(404).json({
        success: false,
        message:
          "No Playwright report found. Run tests first to generate reports.",
      });
    }

    // Sửa cách mở report để hoạt động trên Windows
    const reportCommand = process.platform === "win32" ? "npx.cmd" : "npx";
    const child = spawn(reportCommand, ["playwright", "show-report"], {
      cwd: process.cwd(),
      env: process.env,
      shell: true,
      detached: true,
      stdio: "ignore",
      windowsHide: true,
    });

    child.unref();

    // Đợi một chút để đảm bảo process được khởi tạo
    setTimeout(() => {
      if (!child.killed) {
        console.log("📊 Report process started successfully");
      }
    }, 1000);

    res.json({ success: true, message: "Report opened successfully" });
  } catch (error) {
    console.error("Error opening report:", error);
    res.status(500).json({
      success: false,
      error: error.message,
      message: "Failed to open report",
    });
  }
});

app.get("/api/results/latest", async (_req, res) => {
  const resultsDir = path.join(process.cwd(), "test-results");
  await fs.ensureDir(resultsDir);
  const files = (await fs.readdir(resultsDir)).map((f) =>
    path.join(resultsDir, f)
  );
  const stats = await Promise.all(
    files.map(async (f) => ({ f, t: (await fs.stat(f)).mtimeMs }))
  );
  const latest = stats.sort((a, b) => b.t - a.t)[0]?.f;
  res.json({ latest: latest || null });
});

app.get("/", (_req, res) => {
  res.sendFile(path.join(process.cwd(), "server", "static", "index.html"));
});

app.listen(port, () => {
  console.log(`UI server running at http://localhost:${port}`);
});
