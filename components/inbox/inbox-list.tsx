"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type InboxItem = {
  id: string;
  title: string;
  summary: string;
  sourceName: string;
  signalSpeed: string;
  confidenceScore: number;
  domainGuess?: string | null;
  signalTypeGuess?: string | null;
};

export function InboxList({ items }: { items: InboxItem[] }) {
  const router = useRouter();
  const [message, setMessage] = useState<string>("");
  const [activeId, setActiveId] = useState<string>("");

  async function approve(id: string) {
    setActiveId(id);
    const response = await fetch("/api/inbox/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id })
    });

    if (response.ok) {
      setMessage("Candidate approved and converted into a signal.");
      router.refresh();
    } else {
      const result = await response.json().catch(() => null);
      setMessage(result?.error ?? "Approval failed.");
    }

    setActiveId("");
  }

  return (
    <div className="list">
      {items.map((item) => (
        <div className="card" key={item.id}>
          <div className="row">
            <div>
              <div className="kicker">{item.signalSpeed}</div>
              <h3>{item.title}</h3>
            </div>
            <button onClick={() => approve(item.id)} disabled={activeId === item.id}>
              {activeId === item.id ? "Approving..." : "Approve"}
            </button>
          </div>
          <p>{item.summary}</p>
          <div className="meta-grid">
            <span className="badge">{item.sourceName}</span>
            {item.domainGuess ? <span className="badge">{item.domainGuess}</span> : null}
            {item.signalTypeGuess ? <span className="badge">{item.signalTypeGuess}</span> : null}
            <span className="badge">Confidence {item.confidenceScore.toFixed(2)}</span>
          </div>
        </div>
      ))}
      <div className="muted">{message}</div>
    </div>
  );
}
