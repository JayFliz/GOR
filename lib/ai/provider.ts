export type AiTask =
  | "classify_signal"
  | "extract_signal"
  | "cluster_signals"
  | "draft_weekly_memo"
  | "red_team"
  | "second_order_effects";

export type AiResult = {
  model: string;
  raw: string;
  structured?: unknown;
};

export interface AiProvider {
  generateText(task: AiTask, prompt: string): Promise<AiResult>;
}

export class MockAiProvider implements AiProvider {
  async generateText(task: AiTask, prompt: string): Promise<AiResult> {
    return {
      model: "mock-provider",
      raw: `Mock response for ${task}\n\n${prompt.slice(0, 400)}`
    };
  }
}

export function getAiProvider(): AiProvider {
  return new MockAiProvider();
}
