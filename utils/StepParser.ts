export interface TestStep {
  action: string;
  parameters: string[];
}

export class StepParser {
  /**
   * Parse các bước thực hiện từ string thành array of steps
   * Format: ACTION|param1|param2|param3
   */
  static parseSteps(stepsString: string): TestStep[] {
    if (!stepsString) return [];

    const lines = stepsString
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const steps: TestStep[] = [];

    for (const line of lines) {
      const parts = line.split("|").map((part) => part.trim());
      if (parts.length > 0) {
        steps.push({
          action: parts[0].toUpperCase(),
          parameters: parts.slice(1),
        });
      }
    }

    return steps;
  }
}
