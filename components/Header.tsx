"use client";

import Link from "next/link";
import { usePortfolioData } from "@/lib/usePortfolioData";

interface HeaderProps {
  activeTab?: "home" | "projects" | "stack" | "experience" | "contact";
}

export function Header({ activeTab = "home" }: HeaderProps) {
  const data = usePortfolioData();
  const { profile, banner } = data;

  return (
    <>
      {banner?.enabled && (
        <div className="top-banner-bar">
          <span className="top-banner-badge">{banner.badgeText || "NOTE"}</span>
          <span>{banner.message}</span>
          {banner.linkUrl && <a href={banner.linkUrl}>{banner.linkText || "More"} &raquo;</a>}
        </div>
      )}

      <header className="topbar-2010" id="top">
        <div className="topbar-inner">
          <div className="topbar-left">
            <Link className="brand-2010" href="/#top">
              <span className="brand-mark-2010">~/ts</span>
              <span>{profile.name}</span>
            </Link>

            <nav className="nav-pills-2010" aria-label="Primary navigation">
              <Link href="/#top" className={`nav-pill-2010 ${activeTab === "home" ? "active" : ""}`}>
                Overview
              </Link>
              <Link href="/#work" className={`nav-pill-2010 ${activeTab === "projects" ? "active" : ""}`}>
                Projects
              </Link>
              <Link href="/#stack" className={`nav-pill-2010 ${activeTab === "stack" ? "active" : ""}`}>
                Stack
              </Link>
              <Link href="/#experience" className={`nav-pill-2010 ${activeTab === "experience" ? "active" : ""}`}>
                Experience
              </Link>
              <Link href="/#contact" className={`nav-pill-2010 ${activeTab === "contact" ? "active" : ""}`}>
                Contact
              </Link>
            </nav>
          </div>

          <div className="topbar-right">
            <span className="status-badge-2010">
              <span className="status-led" aria-hidden="true" />
              <span>{profile.availabilityStatus}</span>
            </span>
            {profile.githubUrl && (
              <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="topbar-ext-link">
                GitHub
              </a>
            )}
            {profile.linkedinUrl && (
              <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="topbar-ext-link">
                LinkedIn
              </a>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
