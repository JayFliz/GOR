"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function PatternForm({ signalOptions }: { signalOptions: Array<{ id: string; title: string }> }) {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function onSubmit(formData: FormData) {
    const signalIds = formData.getAll("signalIds").map(String);
    const payload = {
      name: formData.get("name"),
      description: formData.get("description"),
      convictionScore: Number(formData.get("convictionScore") ?? 0.5),
      signalIds
    };

    const response = await fetch("/api/patterns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      setMessage("Pattern saved.");
      router.refresh();
      return;
    }

    const result = await response.json().catch(() => null);
    setMessage(result?.error ?? "Failed to save pattern.");
  }

  return (
    <div className="card">
      <div className="kicker">Pattern tracking</div>
      <h2>Create pattern</h2>
      <p className="section-intro">
        Track recurring movement only after there is enough evidence to treat it as more than a one-off event.
      </p>
      <form action={onSubmit}>
        <input name="name" placeholder="AI compressing junior knowledge work" required />
        <textarea name="description" rows={5} required placeholder="What recurring theme are you tracking?" />
        <input name="convictionScore" type="number" min="0" max="1" step="0.01" defaultValue="0.65" />
        <div className="card">
          <div className="kicker">Supporting signals</div>
          <div className="list">
            {signalOptions.map((signal) => (
              <label key={signal.id} className="checkbox-row">
                <input type="checkbox" name="signalIds" value={signal.id} className="checkbox-input" />
                <span>{signal.title}</span>
              </label>
            ))}
          </div>
        </div>
        <button type="submit">Save pattern</button>
        <div className="muted">{message}</div>
      </form>
    </div>
  );
}
