import { getAiProvider } from "@/lib/ai/provider";

const provider = getAiProvider();

export async function classifySignal(note: string) {
  const prompt = `Classify this signal note into domain, signal speed, signal type, time horizon, and provide a concise summary.\n\nSignal note:\n${note}`;
  return provider.generateText("classify_signal", prompt);
}

export async function clusterSignals(items: Array<{ id: string; title: string; description: string }>) {
  const prompt = `Cluster the following signals into 2-5 meaningful patterns. Return concise markdown.\n\n${JSON.stringify(items, null, 2)}`;
  return provider.generateText("cluster_signals", prompt);
}

export async function draftWeeklyMemo(input: {
  title: string;
  signals: Array<{ title: string; description: string; signalSpeed: string }>;
}) {
  const prompt = `Draft a weekly orientation memo with sections: top signals, emerging patterns, contradictions, second-order implications, open questions.\n\n${JSON.stringify(input, null, 2)}`;
  return provider.generateText("draft_weekly_memo", prompt);
}
