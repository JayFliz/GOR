type SignalLike = {
  id: string;
  title: string;
  description: string;
  domain: string;
  signalType: string;
  signalSpeed: string;
  timeHorizon: string;
  confidenceScore: number;
  observedAt?: Date | string;
  tags?: Array<{ tag: string }>;
};

type RitualLike = {
  title: string;
  summary: string | null;
  signals: Array<{ signal: SignalLike }>;
};

export function formatEnumLabel(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function averageScore(values: number[]) {
  if (!values.length) {
    return 0;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function countBy<T extends string>(values: T[]) {
  return values.reduce<Record<T, number>>((counts, value) => {
    counts[value] = (counts[value] ?? 0) + 1;
    return counts;
  }, {} as Record<T, number>);
}

export function groupSignalsBySpeed<T extends SignalLike>(signals: T[]) {
  return {
    tactical: signals.filter((signal) => signal.signalSpeed === "TACTICAL"),
    strategic: signals.filter((signal) => signal.signalSpeed === "STRATEGIC"),
    structural: signals.filter((signal) => signal.signalSpeed === "STRUCTURAL")
  };
}

export function getTopDomains<T extends SignalLike>(signals: T[]) {
  const entries = Object.entries(countBy(signals.map((signal) => signal.domain)));
  return entries.sort((left, right) => right[1] - left[1]).slice(0, 3);
}

export function buildPatternNarrative<T extends SignalLike>(signals: T[]) {
  const grouped = groupSignalsBySpeed(signals);
  const lines = [];

  if (grouped.tactical.length) {
    lines.push(`${grouped.tactical.length} tactical signals are moving in the near term.`);
  }
  if (grouped.strategic.length) {
    lines.push(`${grouped.strategic.length} strategic signals are reshaping medium-term expectations.`);
  }
  if (grouped.structural.length) {
    lines.push(`${grouped.structural.length} structural signals suggest slower regime change.`);
  }

  return lines.join(" ");
}

export function buildRitualDraft(ritual: RitualLike) {
  const linkedSignals = ritual.signals.map((item) => item.signal);
  const grouped = groupSignalsBySpeed(linkedSignals);
  const topDomains = getTopDomains(linkedSignals)
    .map(([domain, count]) => `${formatEnumLabel(domain)} (${count})`)
    .join(", ");
  const contradictionSignals = linkedSignals.filter((signal) => signal.signalType === "CONTRADICTION");
  const questionSignals = linkedSignals.filter((signal) => signal.signalType === "QUESTION");

  return {
    topSignals: linkedSignals.slice(0, 3).map((signal) => signal.title),
    emergingPatterns: buildPatternNarrative(linkedSignals) || "Not enough linked signals to infer a pattern yet.",
    contradictions: contradictionSignals.length
      ? contradictionSignals.map((signal) => signal.title).join("; ")
      : "No explicit contradictions captured in this ritual.",
    implications: topDomains
      ? `Current emphasis is concentrated in ${topDomains}. Review whether tactical activity is merely noise or an early marker of a structural shift.`
      : "Add more linked signals to infer second-order implications.",
    openQuestions: questionSignals.length
      ? questionSignals.map((signal) => signal.title).join("; ")
      : "What would disconfirm the current working thesis?",
    speedMix: [
      `Tactical ${grouped.tactical.length}`,
      `Strategic ${grouped.strategic.length}`,
      `Structural ${grouped.structural.length}`
    ].join(" · ")
  };
}

export function buildOrientationSnapshot<T extends SignalLike>(signals: T[]) {
  const grouped = groupSignalsBySpeed(signals);
  const topDomains = getTopDomains(signals);

  return {
    totalSignals: signals.length,
    averageConfidence: averageScore(signals.map((signal) => signal.confidenceScore)),
    bySpeed: grouped,
    topDomains,
    narrative:
      buildPatternNarrative(signals) ||
      "Capture a few tactical and structural signals to establish an orientation baseline."
  };
}
