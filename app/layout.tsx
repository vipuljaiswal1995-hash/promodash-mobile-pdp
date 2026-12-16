import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";

const bricolageGrotesque = localFont({ src: "./fonts/bricolage-grotesque.woff2", weight: "200 800", variable: "--font-bricolage-grotesque" });
const dmSans = localFont({ src: "./fonts/dm-sans.woff2", weight: "100 1000", variable: "--font-dm-sans" });

export const metadata: Metadata = { title: "PromoDash mobile PDP prototype", robots: { index: false, follow: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", interactiveWidget: "overlays-content" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en-US" className={`${bricolageGrotesque.variable} ${dmSans.variable}`}><body>{children}</body></html>;
}
