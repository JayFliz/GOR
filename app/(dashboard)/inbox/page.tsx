import { DashboardShell } from "@/components/layout/dashboard-shell";
import { InboxList } from "@/components/inbox/inbox-list";
import { listInbox } from "@/services/signal-service";
import { formatEnumLabel } from "@/lib/orientation";

export const dynamic = "force-dynamic";

export default async function InboxPage() {
  const items = await listInbox();
  const tacticalCount = items.filter((item) => item.signalSpeed === "TACTICAL").length;
  const strategicCount = items.filter((item) => item.signalSpeed === "STRATEGIC").length;
  const structuralCount = items.filter((item) => item.signalSpeed === "STRUCTURAL").length;

  return (
    <DashboardShell title="Signal Inbox">
      <div className="grid grid-3">
        <div className="card">
          <div className="kicker">Auto capture</div>
          <h3>{items.length} pending</h3>
          <p className="muted">Use this queue for fast tactical signals and candidate weak signals extracted from feeds.</p>
        </div>
        <div className="card">
          <div className="kicker">Speed Split</div>
          <div className="meta-grid">
            <span className="badge">Tactical {tacticalCount}</span>
            <span className="badge">Strategic {strategicCount}</span>
            <span className="badge">Structural {structuralCount}</span>
          </div>
          <p className="muted">Tactical candidates should be processed quickly so the ritual is not cluttered with stale volatility.</p>
        </div>
        <div className="card">
          <div className="kicker">Review Rule</div>
          <p className="muted">
            Approve only if the item can be restated as a durable signal with a clear domain, speed, and decision relevance.
          </p>
        </div>
      </div>
      <div style={{ height: 16 }} />
      {items.length ? (
        <InboxList items={items} />
      ) : (
        <div className="card">
          <div className="kicker">Inbox clear</div>
          <h3>No pending candidates</h3>
          <p className="muted">
            The next captured feed item will appear here with guessed labels such as {formatEnumLabel("WEAK_SIGNAL")} or{" "}
            {formatEnumLabel("TACTICAL")}.
          </p>
        </div>
      )}
    </DashboardShell>
  );
}
