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

      <header className="site-banner" id="top">
        <div className="banner-inner">
          <div className="banner-top">
            <div className="brand-block">
              <Link className="brand-title" href="/#top">
                <span className="brand-prompt">~/tanzeel</span>
                <span>{profile.name}</span>
              </Link>
              <p className="brand-subtitle">
                {profile.role} &mdash; {profile.location}
              </p>
            </div>

            <div className="status-pill" title="Current availability">
              <span className="status-led" aria-hidden="true" />
              <span>{profile.availabilityStatus}</span>
            </div>
          </div>

          <div className="tab-bar">
            <nav className="tab-nav" aria-label="Primary navigation">
              <Link href="/#top" className={`tab-link ${activeTab === "home" ? "tab-active" : ""}`}>
                Overview
              </Link>
              <Link href="/#work" className={`tab-link ${activeTab === "projects" ? "tab-active" : ""}`}>
                Projects
              </Link>
              <Link href="/#stack" className={`tab-link ${activeTab === "stack" ? "tab-active" : ""}`}>
                Stack
              </Link>
              <Link href="/#experience" className={`tab-link ${activeTab === "experience" ? "tab-active" : ""}`}>
                Experience
              </Link>
              <Link href="/#contact" className={`tab-link ${activeTab === "contact" ? "tab-active" : ""}`}>
                Contact
              </Link>
            </nav>

            <div className="tab-meta-links">
              {profile.githubUrl && (
                <a href={profile.githubUrl} target="_blank" rel="noreferrer">
                  GitHub
                </a>
              )}
              {profile.linkedinUrl && (
                <a href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              )}
              {profile.email && <a href={`mailto:${profile.email}`}>Email</a>}
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
