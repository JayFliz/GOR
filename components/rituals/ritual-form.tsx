"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function RitualForm({ signalOptions }: { signalOptions: Array<{ id: string; title: string }> }) {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function onSubmit(formData: FormData) {
    const signalIds = formData.getAll("signalIds").map(String);
    const payload = {
      title: formData.get("title"),
      weekStart: formData.get("weekStart"),
      weekEnd: formData.get("weekEnd"),
      summary: formData.get("summary"),
      signalIds
    };

    const response = await fetch("/api/rituals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      setMessage("Ritual saved.");
      router.refresh();
      return;
    }

    const result = await response.json().catch(() => null);
    setMessage(result?.error ?? "Failed to save ritual.");
  }

  return (
    <div className="card">
      <div className="kicker">Weekly orientation</div>
      <h2>Create ritual</h2>
      <p className="section-intro">
        Pull selected signals into one weekly interpretation pass. The ritual is where tactical updates become strategic meaning.
      </p>
      <form action={onSubmit}>
        <input name="title" placeholder="Week of March 16, 2026" required />
        <div className="grid grid-3">
          <input type="date" name="weekStart" required />
          <input type="date" name="weekEnd" required />
          <input disabled value="Confidence added later" />
        </div>
        <textarea name="summary" rows={5} placeholder="What changed this week? What patterns are strengthening?" />
        <div className="card">
          <div className="kicker">Attach signals</div>
          <div className="list">
            {signalOptions.map((signal) => (
              <label key={signal.id} className="checkbox-row">
                <input type="checkbox" name="signalIds" value={signal.id} className="checkbox-input" />
                <span>{signal.title}</span>
              </label>
            ))}
          </div>
        </div>
        <button type="submit">Save ritual</button>
        <div className="muted">{message}</div>
      </form>
    </div>
  );
}
