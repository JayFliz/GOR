import { DashboardShell } from "@/components/layout/dashboard-shell";
import { RitualForm } from "@/components/rituals/ritual-form";
import { listRituals } from "@/services/ritual-service";
import { listSignals } from "@/services/signal-service";
import { buildRitualDraft, formatEnumLabel } from "@/lib/orientation";

export const dynamic = "force-dynamic";

export default async function RitualsPage() {
  const [rituals, signals] = await Promise.all([listRituals(), listSignals()]);
  const latestRitual = rituals[0];
  const latestDraft = latestRitual ? buildRitualDraft(latestRitual) : null;

  return (
    <DashboardShell title="Weekly Rituals">
      <div className="grid grid-2">
        <RitualForm signalOptions={signals.map((s) => ({ id: s.id, title: s.title }))} />
        <div className="card">
          <div className="kicker">Ritual output</div>
          {latestRitual && latestDraft ? (
            <div className="list">
              <div>
                <h3>{latestRitual.title}</h3>
                <p>{latestRitual.summary}</p>
              </div>
              <div>
                <div className="kicker">Top signals</div>
                <div className="list compact-list">
                  {latestDraft.topSignals.map((item) => <div key={item}>{item}</div>)}
                </div>
              </div>
              <div>
                <div className="kicker">Emerging patterns</div>
                <p>{latestDraft.emergingPatterns}</p>
              </div>
              <div>
                <div className="kicker">Contradictions</div>
                <p>{latestDraft.contradictions}</p>
              </div>
              <div>
                <div className="kicker">Open questions</div>
                <p>{latestDraft.openQuestions}</p>
              </div>
            </div>
          ) : (
            <p className="muted">No ritual has been run yet. Start with this week’s most decision-relevant signals.</p>
          )}
        </div>
      </div>
      <div style={{ height: 16 }} />
      <div className="list">
        {rituals.map((ritual) => (
          <div className="card" key={ritual.id}>
            <div className="row">
              <div>
                <div className="kicker">
                  {ritual.weekStart.toISOString().slice(0, 10)} to {ritual.weekEnd.toISOString().slice(0, 10)}
                </div>
                <h3>{ritual.title}</h3>
              </div>
              <span className="badge">{ritual.signals.length} linked signals</span>
            </div>
            <p>{ritual.summary}</p>
            <div className="meta-grid">
              {ritual.signals.slice(0, 4).map((entry) => (
                <span className="badge" key={entry.signal.id}>
                  {formatEnumLabel(entry.signal.signalSpeed)}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
