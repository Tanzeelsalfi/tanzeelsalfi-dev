import type { Metadata, Viewport } from "next";
import { Manrope, Newsreader } from "next/font/google";
import "./globals.css";
import "@/styles/portfolio.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
  style: ["normal", "italic"],
});

export const viewport: Viewport = {
  themeColor: "#f3f0e9",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Tanzeel Salfi — AI & Backend Engineer",
  description:
    "AI and backend engineer building secure APIs, agentic workflows, distributed systems, and production-ready intelligent products.",
  authors: [{ name: "Tanzeel Salfi" }],
  keywords: ["AI engineer", "backend engineer", "FastAPI", "LLM applications", "agentic AI", "Python"],
  openGraph: {
    title: "Tanzeel Salfi — AI & Backend Engineer",
    description: "Engineering the intelligence behind useful products.",
    type: "website",
    images: ["/profile/tanzeel-salfi.jpeg"],
  },
  twitter: {
    card: "summary",
    title: "Tanzeel Salfi — AI & Backend Engineer",
    description: "Engineering the intelligence behind useful products.",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/android-chrome-192x192.png", sizes: "192x192" },
      { url: "/android-chrome-512x512.png", sizes: "512x512" },
    ],
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" className="bg-background">
      <body className={`${manrope.variable} ${newsreader.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
