import { DashboardShell } from "@/components/layout/dashboard-shell";
import { IngestionTrigger } from "@/components/ingestion/ingestion-trigger";
import { listSignals, listInbox } from "@/services/signal-service";
import { listPatterns } from "@/services/pattern-service";
import { listRituals } from "@/services/ritual-service";
import { buildOrientationSnapshot, buildRitualDraft, formatEnumLabel } from "@/lib/orientation";
import { getIngestionSourceCatalog } from "@/lib/ingestion/rss";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [signals, inbox, patterns, rituals] = await Promise.all([
    listSignals(),
    listInbox(),
    listPatterns(),
    listRituals()
  ]);
  const snapshot = buildOrientationSnapshot(signals);
  const latestRitual = rituals[0];
  const ritualDraft = latestRitual ? buildRitualDraft(latestRitual) : null;
  const sources = getIngestionSourceCatalog();
  const inboxBySource = inbox.reduce<Record<string, number>>((counts, item) => {
    counts[item.sourceName] = (counts[item.sourceName] ?? 0) + 1;
    return counts;
  }, {});

  return (
    <DashboardShell title="Orientation Overview">
      <div className="grid grid-4">
        <div className="stat-card">
          <div className="kicker">Signal Base</div>
          <h2>{snapshot.totalSignals}</h2>
          <p className="muted">Captured across all speeds.</p>
        </div>
        <div className="stat-card">
          <div className="kicker">Pending Inbox</div>
          <h2>{inbox.length}</h2>
          <p className="muted">Unreviewed candidates awaiting triage.</p>
        </div>
        <div className="stat-card">
          <div className="kicker">Tracked Patterns</div>
          <h2>{patterns.length}</h2>
          <p className="muted">Recurring themes under active watch.</p>
        </div>
        <div className="stat-card">
          <div className="kicker">Mean Confidence</div>
          <h2>{snapshot.averageConfidence.toFixed(2)}</h2>
          <p className="muted">Average confidence across captured signals.</p>
        </div>
      </div>
      <div style={{ height: 16 }} />
      <div className="grid grid-3">
        <div className="card">
          <div className="kicker">Orientation Reading</div>
          <h3>Current balance</h3>
          <p>{snapshot.narrative}</p>
          <div className="meta-grid">
            <span className="badge">Tactical {snapshot.bySpeed.tactical.length}</span>
            <span className="badge">Strategic {snapshot.bySpeed.strategic.length}</span>
            <span className="badge">Structural {snapshot.bySpeed.structural.length}</span>
          </div>
          <div className="section-spacer" />
          <div className="kicker">Dominant domains</div>
          <div className="list compact-list">
            {snapshot.topDomains.length ? snapshot.topDomains.map(([domain, count]) => (
              <div key={domain} className="row">
                <strong>{formatEnumLabel(domain)}</strong>
                <span className="muted">{count} signals</span>
              </div>
            )) : <div className="muted">No domain concentration yet.</div>}
          </div>
        </div>
        <div className="card">
          <div className="kicker">Weekly Ritual</div>
          {latestRitual && ritualDraft ? (
            <>
              <h3>{latestRitual.title}</h3>
              <p>{latestRitual.summary}</p>
              <div className="section-spacer" />
              <div className="muted">{ritualDraft.speedMix}</div>
              <p className="inline-note"><strong>Implication:</strong> {ritualDraft.implications}</p>
            </>
          ) : (
            <p className="muted">No ritual yet. Use the ritual page to run a weekly synthesis.</p>
          )}
        </div>
        <div className="card">
          <div className="kicker">Workflow</div>
          <h3>How this desk should be used</h3>
          <div className="list compact-list">
            <div>Review the inbox first for near-term volatility and candidate weak signals.</div>
            <div>Promote durable observations into the signal base with explicit speed and horizon.</div>
            <div>Use the weekly ritual to convert scattered updates into implications and open questions.</div>
            <div>Track only repeated movement as a pattern, then keep updating the evidence base.</div>
          </div>
        </div>
      </div>
      <div style={{ height: 16 }} />
      <div className="grid grid-2">
        <div className="card">
          <div className="kicker">Recent Signals</div>
          <div className="list">
            {signals.slice(0, 6).map((signal) => (
              <div key={signal.id} className="list-item">
                <div className="row">
                  <strong>{signal.title}</strong>
                  <span className="badge">{formatEnumLabel(signal.signalSpeed)}</span>
                </div>
                <div className="muted">{formatEnumLabel(signal.domain)} · {formatEnumLabel(signal.signalType)}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="kicker">Pattern Watchlist</div>
          <div className="list">
            {patterns.slice(0, 5).map((pattern) => (
              <div key={pattern.id} className="list-item">
                <div className="row">
                  <strong>{pattern.name}</strong>
                  <span className="badge">{formatEnumLabel(pattern.status)}</span>
                </div>
                <div className="muted">
                  Conviction {pattern.convictionScore.toFixed(2)} · {pattern.signals.length} supporting signals
                </div>
              </div>
            ))}
            {!patterns.length ? <div className="muted">No patterns tracked yet.</div> : null}
          </div>
        </div>
      </div>
      <div style={{ height: 16 }} />
      <IngestionTrigger />
      <div style={{ height: 16 }} />
      <div className="grid grid-2">
        <div className="card">
          <div className="kicker">Source Radar</div>
          <h3>Adapters ready for scheduled jobs</h3>
          <div className="list">
            {sources.map((source) => (
              <div key={source.id} className="list-item">
                <div className="row">
                  <strong>{source.name}</strong>
                  <div className="meta-grid">
                    <span className="badge">{formatEnumLabel(source.lane)}</span>
                    <span className="badge">{source.transport.toUpperCase()}</span>
                  </div>
                </div>
                <div className="muted">{source.description}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="kicker">Ingestion Funnel</div>
          <h3>What the pipeline can show</h3>
          <div className="list compact-list">
            <div className="row">
              <span>Available source adapters</span>
              <strong>{sources.length}</strong>
            </div>
            <div className="row">
              <span>Items waiting in inbox</span>
              <strong>{inbox.length}</strong>
            </div>
            <div className="row">
              <span>Approved signals</span>
              <strong>{signals.length}</strong>
            </div>
            <div className="row">
              <span>Linked into rituals</span>
              <strong>{rituals.reduce((sum, ritual) => sum + ritual.signals.length, 0)}</strong>
            </div>
            <div className="row">
              <span>Promoted into patterns</span>
              <strong>{patterns.reduce((sum, pattern) => sum + pattern.signals.length, 0)}</strong>
            </div>
          </div>
          <div className="section-spacer" />
          <div className="kicker">Recent inbox sources</div>
          <div className="list compact-list">
            {Object.entries(inboxBySource).slice(0, 5).map(([sourceName, count]) => (
              <div key={sourceName} className="row">
                <span>{sourceName}</span>
                <span className="muted">{count} items</span>
              </div>
            ))}
            {!Object.keys(inboxBySource).length ? <div className="muted">Run ingestion to populate live source counts.</div> : null}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
