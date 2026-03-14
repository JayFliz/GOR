import { DashboardShell } from "@/components/layout/dashboard-shell";
import { PatternForm } from "@/components/patterns/pattern-form";
import { listPatterns } from "@/services/pattern-service";
import { listSignals } from "@/services/signal-service";
import { buildPatternNarrative, formatEnumLabel } from "@/lib/orientation";

export const dynamic = "force-dynamic";

export default async function PatternsPage() {
  const [patterns, signals] = await Promise.all([listPatterns(), listSignals()]);
  const supportedSignals = signals.filter((signal) => signal.signalType === "EMERGING_PATTERN" || signal.signalType === "TREND");

  return (
    <DashboardShell title="Patterns">
      <div className="grid grid-3">
        <div className="card">
          <div className="kicker">Pattern watch</div>
          <h3>{patterns.length} tracked</h3>
          <p className="muted">Patterns are where repeated signals graduate into a working thesis.</p>
        </div>
        <div className="card">
          <div className="kicker">Signal base</div>
          <h3>{supportedSignals.length} candidate supports</h3>
          <p className="muted">{buildPatternNarrative(supportedSignals)}</p>
        </div>
        <div className="card">
          <div className="kicker">Promotion rule</div>
          <p className="muted">If a signal cannot survive comparison across weeks, it is not yet a pattern.</p>
        </div>
      </div>
      <div style={{ height: 16 }} />
      <div className="grid grid-2">
        <PatternForm signalOptions={signals.map((s) => ({ id: s.id, title: s.title }))} />
        <div className="list">
          {patterns.map((pattern) => (
            <div className="card" key={pattern.id}>
              <div className="row">
                <div>
                  <div className="kicker">{formatEnumLabel(pattern.status)}</div>
                  <h3>{pattern.name}</h3>
                </div>
                <span className="badge">Conviction {pattern.convictionScore.toFixed(2)}</span>
              </div>
              <p>{pattern.description}</p>
              <div className="meta-grid">
                {pattern.signals.map((link) => (
                  <span className="badge" key={link.id}>{link.signal.title}</span>
                ))}
              </div>
            </div>
          ))}
          {!patterns.length ? <div className="card"><p className="muted">No patterns tracked yet.</p></div> : null}
        </div>
      </div>
    </DashboardShell>
  );
}
