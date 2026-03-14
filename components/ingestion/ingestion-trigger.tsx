"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type SourceResult = {
  source: {
    id: string;
    name: string;
    lane: string;
    transport: string;
    description: string;
  };
  fetched: number;
  error?: string;
};

type IngestionResponse = {
  inserted: number;
  skipped: number;
  fetched: number;
  sources: SourceResult[];
};

export function IngestionTrigger() {
  const router = useRouter();
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<IngestionResponse | null>(null);
  const [error, setError] = useState("");

  async function runIngestion() {
    setIsRunning(true);
    setError("");

    try {
      const response = await fetch("/api/ingestion/rss", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      const payload = (await response.json()) as IngestionResponse | { error?: string };

      if (!response.ok) {
        setResult(null);
        setError("error" in payload ? payload.error ?? "Ingestion failed." : "Ingestion failed.");
        return;
      }

      setResult(payload as IngestionResponse);
      router.refresh();
    } catch (runError) {
      setResult(null);
      setError(runError instanceof Error ? runError.message : "Ingestion failed.");
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <div className="card">
      <div className="row">
        <div>
          <div className="kicker">Manual ingestion</div>
          <h3>Pull live source data now</h3>
        </div>
        <button onClick={runIngestion} disabled={isRunning}>
          {isRunning ? "Running..." : "Run ingestion"}
        </button>
      </div>
      <p className="muted">
        Use this to test the real adapters before scheduled jobs are in place. New items will land in the inbox.
      </p>
      {error ? <div className="inline-output">{error}</div> : null}
      {result ? (
        <div className="list">
          <div className="meta-grid">
            <span className="badge">Fetched {result.fetched}</span>
            <span className="badge">Inserted {result.inserted}</span>
            <span className="badge">Skipped {result.skipped}</span>
          </div>
          <div className="list compact-list">
            {result.sources.map((source) => (
              <div className="row" key={source.source.id}>
                <span>{source.source.name}</span>
                <span className="muted">
                  {source.error ? `Error: ${source.error}` : `Fetched ${source.fetched}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
