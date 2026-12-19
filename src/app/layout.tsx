import type { Metadata, Viewport } from "next";
import { asset } from '@/lib/asset';
import { BRAND } from "@/lib/brand";
import { LanguageProvider } from "@/lib/i18n";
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
  description: "发现喜欢的积木模型，旋转查看零件，跟随分步动画完成拼搭。支持彩色与线稿模式、零件检索和进度保存。",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#f3cc32", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN" className={`${noto.variable} ${display.variable}`}><body><div id="fast-layer"/><div id="brick-app" style={{display:"contents"}}><LanguageProvider>{children}</LanguageProvider></div></body></html>;
}
