import { Page } from "@playwright/test";
import { TestStep } from "./StepParser";

export class ActionExecutor {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Thực hiện một bước test
   */
  async executeStep(
    step: TestStep
  ): Promise<{ success: boolean; message: string }> {
    try {
      // Kiểm tra page context trước khi thực hiện action
      if (this.page.isClosed()) {
        return {
          success: false,
          message: "Page context has been closed",
        };
      }

      console.log(
        `Executing: ${step.action} with params: ${step.parameters.join(", ")}`
      );

      switch (step.action) {
        case "NAVIGATE":
          try {
            await this.page.goto(step.parameters[0], {
              waitUntil: "networkidle",
              timeout: 30000, // 30 giây timeout
            });
            return {
              success: true,
              message: `Navigated to ${step.parameters[0]}`,
            };
          } catch (error) {
            return {
              success: false,
              message: `Navigation failed: ${error.message}`,
            };
          }

        case "WAIT":
          try {
            const seconds = parseInt(step.parameters[0]) || 1;
            await this.page.waitForTimeout(seconds * 1000);
            return { success: true, message: `Waited ${seconds} seconds` };
          } catch (error) {
            return {
              success: false,
              message: `Wait failed: ${error.message}`,
            };
          }

        case "INPUT":
          try {
            const [selector, value] = step.parameters;
            // Đợi element xuất hiện trước khi input
            await this.page.waitForSelector(selector, {
              state: "visible",
              timeout: 10000,
            });
            await this.page.fill(selector, value);
            return {
              success: true,
              message: `Filled ${selector} with: ${value}`,
            };
          } catch (error) {
            return {
              success: false,
              message: `Input failed: ${error.message}`,
            };
          }

        case "CLICK":
          try {
            const selector = step.parameters[0];
            // Đợi element clickable trước khi click
            await this.page.waitForSelector(selector, {
              state: "visible",
              timeout: 10000,
            });
            await this.page.click(selector);
            return { success: true, message: `Clicked: ${selector}` };
          } catch (error) {
            return {
              success: false,
              message: `Click failed: ${error.message}`,
            };
          }

        case "WAIT_UNTIL":
          try {
            const [waitSelector, condition, timeout] = step.parameters;
            const waitTimeout = parseInt(timeout) * 1000 || 30000;

            if (condition === "visible") {
              await this.page.waitForSelector(waitSelector, {
                state: "visible",
                timeout: waitTimeout,
              });
            } else if (condition === "hidden") {
              await this.page.waitForSelector(waitSelector, {
                state: "hidden",
                timeout: waitTimeout,
              });
            }
            return {
              success: true,
              message: `Waited for ${waitSelector} to be ${condition}`,
            };
          } catch (error) {
            return {
              success: false,
              message: `Wait until failed: ${error.message}`,
            };
          }

        case "ASSERT_TEXT":
          try {
            const [assertSelector, expectedText] = step.parameters;
            // Đợi element xuất hiện trước khi assert
            await this.page.waitForSelector(assertSelector, {
              state: "visible",
              timeout: 10000,
            });
            const actualText = await this.page.textContent(assertSelector);

            if (actualText?.includes(expectedText)) {
              return {
                success: true,
                message: `Text assertion passed: "${expectedText}" found`,
              };
            } else {
              return {
                success: false,
                message: `Text assertion failed. Expected: "${expectedText}", Actual: "${actualText}"`,
              };
            }
          } catch (error) {
            return {
              success: false,
              message: `Text assertion failed: ${error.message}`,
            };
          }

        case "ASSERT_VISIBLE":
          try {
            const selector = step.parameters[0];
            // Đợi element xuất hiện trước khi assert
            await this.page.waitForSelector(selector, {
              state: "visible",
              timeout: 10000,
            });
            const isVisible = await this.page.isVisible(selector);
            if (isVisible) {
              return {
                success: true,
                message: `Element is visible: ${selector}`,
              };
            } else {
              return {
                success: false,
                message: `Element is not visible: ${selector}`,
              };
            }
          } catch (error) {
            return {
              success: false,
              message: `Visibility assertion failed: ${error.message}`,
            };
          }

        case "SCREENSHOT":
          try {
            const screenshotName =
              step.parameters[0] || `screenshot_${Date.now()}.png`;
            await this.page.screenshot({
              path: `./screenshots/${screenshotName}`,
              fullPage: true,
            });
            return {
              success: true,
              message: `Screenshot saved: ${screenshotName}`,
            };
          } catch (error) {
            return {
              success: false,
              message: `Screenshot failed: ${error.message}`,
            };
          }

        default:
          return {
            success: false,
            message: `Unknown action: ${step.action}`,
          };
      }
    } catch (error) {
      // Kiểm tra page context trong catch block
      if (this.page.isClosed()) {
        return {
          success: false,
          message: "Page context closed during action execution",
        };
      }

      return {
        success: false,
        message: `Action execution failed: ${error.message}`,
      };
    }
  }
}
