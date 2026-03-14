import { DashboardShell } from "@/components/layout/dashboard-shell";
import { SignalForm } from "@/components/signals/signal-form";
import { listSignals } from "@/services/signal-service";
import { buildOrientationSnapshot, formatEnumLabel } from "@/lib/orientation";

export const dynamic = "force-dynamic";

export default async function SignalsPage() {
  const signals = await listSignals();
  const snapshot = buildOrientationSnapshot(signals);

  return (
    <DashboardShell title="Signals">
      <div className="grid grid-3">
        <div className="card">
          <div className="kicker">Signal Doctrine</div>
          <h3>Capture with interpretation</h3>
          <p>
            The point is not to log events. The point is to preserve why an event might matter, what speed it moves at,
            and what horizon it could disturb.
          </p>
        </div>
        <div className="card">
          <div className="kicker">Speed Mix</div>
          <div className="meta-grid">
            <span className="badge">Tactical {snapshot.bySpeed.tactical.length}</span>
            <span className="badge">Strategic {snapshot.bySpeed.strategic.length}</span>
            <span className="badge">Structural {snapshot.bySpeed.structural.length}</span>
          </div>
          <p className="muted">{snapshot.narrative}</p>
        </div>
        <div className="card">
          <div className="kicker">Quality</div>
          <h3>{snapshot.averageConfidence.toFixed(2)}</h3>
          <p className="muted">Average confidence. Low-confidence entries are fine if uncertainty is explicit.</p>
        </div>
      </div>
      <div style={{ height: 16 }} />
      <div className="grid grid-2">
        <SignalForm />
        <div className="card">
          <div className="kicker">Recent captured signals</div>
          <div className="list">
            {signals.map((signal) => (
              <div className="list-item" key={signal.id}>
                <div className="row">
                  <div>
                    <div className="kicker">
                      {formatEnumLabel(signal.signalSpeed)} · {formatEnumLabel(signal.domain)}
                    </div>
                    <h3>{signal.title}</h3>
                  </div>
                  <div className="muted">{signal.confidenceScore.toFixed(2)}</div>
                </div>
                <p>{signal.description}</p>
                <div className="meta-grid">
                  <span className="badge">{formatEnumLabel(signal.signalType)}</span>
                  <span className="badge">{formatEnumLabel(signal.timeHorizon)}</span>
                  {signal.tags.map((tag) => (
                    <span className="badge" key={tag.id}>{tag.tag}</span>
                  ))}
                </div>
              </div>
            ))}
            {!signals.length ? <div className="muted">No signals captured yet.</div> : null}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
