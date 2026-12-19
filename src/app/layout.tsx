import type { Metadata, Viewport } from "next";
import { asset } from '@/lib/asset';
import { BRAND } from "@/lib/brand";
import { defaultLocale, LanguageProvider } from "@/lib/i18n";
import localFont from "next/font/local";
import "./globals.css";
import "./brickly-theme.css";
import "./home.css";
import "./guide.css";
import "./brickly.css";
import "./brickly-home.css";
import "./brickly-guide.css";

// These Noto Sans and Noto Sans Display files are already bundled by Bygga.
const noto = localFont({ src: [
  { path: "../lib/og/sans-500-ui.woff", weight: "400 600", style: "normal" },
  { path: "../lib/og/sans-700-ui.woff", weight: "700 800", style: "normal" },
], variable: "--font-noto", display: "swap" });
const display = localFont({ src: "../lib/og/display-800-ui.woff", weight: "600 800", variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  icons: { icon: asset('/icon-192.png') },
  title: BRAND.title,
  applicationName: BRAND.latin,
  description: "Explore brick models, inspect parts in 3D, and follow interactive building guides with color and line-art views.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#f3cc32", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang={defaultLocale} className={`${noto.variable} ${display.variable}`}><body><div id="fast-layer"/><div id="brick-app" style={{display:"contents"}}><LanguageProvider>{children}</LanguageProvider></div></body></html>;
}
