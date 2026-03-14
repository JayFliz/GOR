import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Global Orientation Ritual",
  description: "A personal intelligence desk for tactical, strategic, and structural signals."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
