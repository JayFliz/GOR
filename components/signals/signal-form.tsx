"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DOMAIN_VALUES, SIGNAL_SPEED_VALUES, SIGNAL_TYPE_VALUES, TIME_HORIZON_VALUES } from "@/types/domain";

export function SignalForm() {
  const router = useRouter();
  const [message, setMessage] = useState<string>("");
  const [classifierOutput, setClassifierOutput] = useState<string>("");
  const [isClassifying, setIsClassifying] = useState(false);

  async function onSubmit(formData: FormData) {
    setMessage("Saving...");
    const payload = {
      title: formData.get("title"),
      description: formData.get("description"),
      domain: formData.get("domain"),
      signalType: formData.get("signalType"),
      signalSpeed: formData.get("signalSpeed"),
      timeHorizon: formData.get("timeHorizon"),
      confidenceScore: Number(formData.get("confidenceScore") ?? 0.5),
      sourceName: formData.get("sourceName") || null,
      sourceUrl: formData.get("sourceUrl") || null,
      geography: formData.get("geography") || null,
      tags: String(formData.get("tags") ?? "").split(",").map((tag) => tag.trim()).filter(Boolean)
    };

    const response = await fetch("/api/signals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      setMessage("Signal saved.");
      router.refresh();
      return;
    }

    const result = await response.json().catch(() => null);
    setMessage(result?.error ?? "Failed to save.");
  }

  async function classify(formData: FormData) {
    const note = String(formData.get("description") ?? "");
    if (!note.trim()) {
      setClassifierOutput("Add a description first.");
      return;
    }

    setIsClassifying(true);
    setClassifierOutput("Drafting classification...");

    try {
      const response = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note })
      });
      const result = await response.json();
      setClassifierOutput(response.ok ? String(result.raw ?? "No response.") : String(result.error ?? "Classification failed."));
    } finally {
      setIsClassifying(false);
    }
  }

  return (
    <div className="card">
      <div className="kicker">Manual capture</div>
      <h2>Add signal</h2>
      <p className="section-intro">
        Capture the event, classify its speed, and record why it might matter before it gets flattened into a generic note.
      </p>
      <form action={onSubmit}>
        <input name="title" placeholder="Title" required />
        <textarea name="description" placeholder="What changed? Why might it matter?" rows={5} required />
        <div className="grid grid-3">
          <select name="domain" defaultValue="TECHNOLOGY">{DOMAIN_VALUES.map((item) => <option key={item}>{item}</option>)}</select>
          <select name="signalType" defaultValue="WEAK_SIGNAL">{SIGNAL_TYPE_VALUES.map((item) => <option key={item}>{item}</option>)}</select>
          <select name="signalSpeed" defaultValue="TACTICAL">{SIGNAL_SPEED_VALUES.map((item) => <option key={item}>{item}</option>)}</select>
        </div>
        <div className="grid grid-3">
          <select name="timeHorizon" defaultValue="SHORT_TERM">{TIME_HORIZON_VALUES.map((item) => <option key={item}>{item}</option>)}</select>
          <input name="confidenceScore" type="number" min="0" max="1" step="0.01" defaultValue="0.55" />
          <input name="geography" placeholder="Geography" />
        </div>
        <input name="sourceName" placeholder="Source name" />
        <input name="sourceUrl" placeholder="Source URL" />
        <input name="tags" placeholder="Comma-separated tags" />
        <div className="actions-row">
          <button type="submit">Save signal</button>
          <button formAction={classify} type="submit" className="button-secondary" disabled={isClassifying}>
            {isClassifying ? "Classifying..." : "Draft classification"}
          </button>
        </div>
        <div className="muted">{message}</div>
        {classifierOutput ? <pre className="inline-output">{classifierOutput}</pre> : null}
      </form>
    </div>
  );
}
