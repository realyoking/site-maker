import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { StudioProvider } from "../src/components/studio-context";

export const metadata: Metadata = {
  title: "Forge Studio — BYOK AI Builder",
  description: "A serious multi-file AI website builder with OpenAI-compatible BYOK."
};

export default function RootLayout({
  children
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <StudioProvider>{children}</StudioProvider>
      </body>
    </html>
  );
}
