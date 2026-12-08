import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "PracticeOS", template: "%s · PracticeOS" },
  description: "Practice management for CA firms and tax practitioners.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#0369a1", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
