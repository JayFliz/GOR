"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";

const NAV_ITEMS: Array<{ href: Route; label: string }> = [
  { href: "/", label: "Overview" },
  { href: "/signals", label: "Signals" },
  { href: "/inbox", label: "Inbox" },
  { href: "/rituals", label: "Rituals" },
  { href: "/patterns", label: "Patterns" }
];

export function DashboardShell({ title, children }: { title: string; children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <main>
      <div className="container">
        <div className="hero-panel">
          <div className="hero-copy">
            <div className="kicker">Global Orientation Ritual</div>
            <h1>{title}</h1>
            <p className="muted hero-text">
              Personal intelligence desk for sorting fast tactical noise from slower strategic and structural change.
            </p>
          </div>
          <nav className="nav-pills" aria-label="Primary">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={pathname === item.href ? "nav-pill nav-pill-active" : "nav-pill"}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div style={{ height: 16 }} />
        {children}
      </div>
    </main>
  );
}
