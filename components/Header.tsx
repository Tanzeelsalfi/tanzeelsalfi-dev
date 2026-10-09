"use client";

import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";
import { usePortfolioData } from "@/lib/usePortfolioData";

export function Header() {
  const data = usePortfolioData();
  const banner = data.banner;

  return (
    <>
      {banner?.enabled && (
        <div className="top-banner-bar bg-gradient-to-r from-orange-600 via-amber-600 to-rose-600 text-white text-xs font-semibold py-2 px-4 flex items-center justify-center gap-2 text-center">
          <span className="bg-white/20 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider">
            {banner.badgeText || "ANNOUNCEMENT"}
          </span>
          <span>{banner.message}</span>
          {banner.linkUrl && (
            <a href={banner.linkUrl} className="underline underline-offset-4 hover:opacity-80">
              {banner.linkText || "Learn more →"}
            </a>
          )}
        </div>
      )}
      <header className="site-header">
        <Link className="wordmark" href="/#top" aria-label="Tanzeel Salfi, home">
          <span className="brand-badge">./</span>
          <b>{data.profile.name}</b>
        </Link>
        <nav className="desktop-nav" aria-label="Primary navigation">
          <Link href="/#work">Work</Link>
          <Link href="/#about">About</Link>
          <Link href="/#experience">Experience</Link>
        </nav>
        <div className="header-right-actions">
          <ThemeToggle />
        </div>
        <details className="mobile-nav">
          <summary>Menu</summary>
          <nav aria-label="Mobile navigation">
            <Link href="/#work">Work</Link>
            <Link href="/#about">About</Link>
            <Link href="/#experience">Experience</Link>
            <Link href="/#contact">Contact</Link>
          </nav>
        </details>
      </header>
    </>
  );
}
