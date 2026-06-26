import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  title: "Caliber — AI résumé & job-application optimizer",
  description:
    "Paste your résumé and Caliber scores its ATS compatibility, fixes weak bullet points, surfaces missing keywords, and writes a tailored cover letter — powered by Claude.",
  metadataBase: new URL("https://caliber.app"),
  openGraph: {
    title: "Caliber — AI résumé optimizer",
    description:
      "ATS score, bullet rewrites, missing keywords, and tailored cover letters — powered by Claude.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
