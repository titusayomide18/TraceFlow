import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TraceFlow — Developer Incident Analyzer",
  description: "Turn messy debugging evidence into a structured investigation.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
