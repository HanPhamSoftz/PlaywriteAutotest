import { Page } from "@playwright/test";

export class TestHelper {
  /**
   * Kiểm tra page context còn valid không
   */
  static isPageValid(page: Page): boolean {
    try {
      return !page.isClosed() && page.context() && !page.context().isClosed();
    } catch {
      return false;
    }
  }

  /**
   * Đợi page load hoàn toàn
   */
  static async waitForPageReady(page: Page, timeout = 30000): Promise<void> {
    try {
      if (!this.isPageValid(page)) {
        throw new Error("Page context is not valid");
      }

      // Đợi network idle
      await page.waitForLoadState("networkidle", { timeout });

      // Đợi DOM content loaded
      await page.waitForLoadState("domcontentloaded", { timeout });
    } catch (error) {
      throw new Error(`Failed to wait for page ready: ${error.message}`);
    }
  }

  /**
   * Retry action với exponential backoff
   */
  static async retryAction<T>(
    action: () => Promise<T>,
    maxRetries = 3,
    baseDelay = 1000
  ): Promise<T> {
    let lastError: Error;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await action();
      } catch (error) {
        lastError = error;

        if (attempt === maxRetries) {
          break;
        }

        // Exponential backoff
        const delay = baseDelay * Math.pow(2, attempt - 1);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }

    throw lastError!;
  }

  /**
   * Safe screenshot với error handling
   */
  static async safeScreenshot(
    page: Page,
    path: string,
    options: any = {}
  ): Promise<string | null> {
    try {
      if (!this.isPageValid(page)) {
        console.warn("Cannot take screenshot: Page context is not valid");
        return null;
      }

      await page.screenshot({
        path,
        fullPage: true,
        ...options,
      });

      return path;
    } catch (error) {
      console.warn(`Screenshot failed: ${error.message}`);
      return null;
    }
  }

  /**
   * Safe navigation với retry
   */
  static async safeNavigate(
    page: Page,
    url: string,
    options: any = {}
  ): Promise<void> {
    return this.retryAction(async () => {
      if (!this.isPageValid(page)) {
        throw new Error("Page context is not valid");
      }

      await page.goto(url, {
        waitUntil: "networkidle",
        timeout: 60000,
        ...options,
      });
    });
  }

  /**
   * Safe element interaction với wait
   */
  static async safeElementAction(
    page: Page,
    selector: string,
    action: (element: any) => Promise<void>,
    timeout = 10000
  ): Promise<void> {
    try {
      if (!this.isPageValid(page)) {
        throw new Error("Page context is not valid");
      }

      // Đợi element xuất hiện
      await page.waitForSelector(selector, {
        state: "visible",
        timeout,
      });

      // Thực hiện action
      await action(page.locator(selector));
    } catch (error) {
      throw new Error(
        `Element action failed for ${selector}: ${error.message}`
      );
    }
  }

  /**
   * Cleanup resources
   */
  static async cleanup(page: Page): Promise<void> {
    try {
      if (this.isPageValid(page)) {
        // Close all dialogs nếu có
        try {
          await page.keyboard.press("Escape");
        } catch {}

        // Clear cookies và storage
        try {
          await page.context().clearCookies();
        } catch {}
      }
    } catch (error) {
      console.warn("Cleanup failed:", error.message);
    }
  }
}
