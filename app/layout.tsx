import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./planning.css";
import "./workspace.css";

export const metadata: Metadata = {
  title: "TenderMate: Procurement & Material Intelligence",
  description: "Platform procurement konstruksi dan material intelligence dengan Proactive AI Agent",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
