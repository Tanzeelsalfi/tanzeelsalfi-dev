import type { Metadata, Viewport } from "next";
import "./globals.css";
import "@/styles/portfolio.css";

export const viewport: Viewport = {
  themeColor: "#2c353f",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://tanzeelsalfi-dev.web.app"),
  title: "Tanzeel Salfi — AI & Backend Engineer",
  description:
    "Personal site and project index of Tanzeel Salfi, a backend and AI engineer from Kashmir building FastAPI services, automation tools, and web apps.",
  authors: [{ name: "Tanzeel Salfi" }],
  keywords: ["Tanzeel Salfi", "AI engineer", "backend engineer", "FastAPI", "Python", "Kashmir"],
  openGraph: {
    title: "Tanzeel Salfi — AI & Backend Engineer",
    description: "Backend systems, applied AI tools, and shipped web applications.",
    type: "website",
    images: ["/profile/tanzeel-salfi.jpeg"],
  },
  twitter: {
    card: "summary",
    title: "Tanzeel Salfi — AI & Backend Engineer",
    description: "Backend systems, applied AI tools, and shipped web applications.",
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
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
