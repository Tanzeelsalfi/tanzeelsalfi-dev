"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  PortfolioData,
  FeaturedProject,
  ArchiveProject,
  SkillItem,
  ExperienceItem,
  initialPortfolioData,
  getPortfolioData,
  savePortfolioData,
  resetPortfolioData,
  getProjectHref,
} from "@/lib/portfolio-data";

const AUTH_KEY = "ts_portfolio_admin_auth";
const CUSTOM_PASS_KEY = "ts_portfolio_admin_pass_v1";
const DEFAULT_PASS_HASH = "265f28990a9b3498a2c8ae811dc3f4eaa7640d4b8c6445bab77b028e7d1837da";

async function sha256Hex(input: string): Promise<string | null> {
  try {
    if (typeof window === "undefined" || !window.crypto || !window.crypto.subtle) {
      return null;
    }
    const enc = new TextEncoder().encode(input);
    const buf = await window.crypto.subtle.digest("SHA-256", enc);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    return null;
  }
}

interface AdminPortalProps {
  defaultMarkdownBySlug: Record<string, string>;
}

interface EditingProjectState {
  isNew: boolean;
  originalType: "featured" | "projects";
  originalSlug: string;
  type: "featured" | "projects";
  index?: string;
  name: string;
  slug: string;
  kindOrType: string;
  copyOrText: string;
  stack: string;
  image: string;
  href: string;
  markdown: string;
}

export function AdminPortal({ defaultMarkdownBySlug }: AdminPortalProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [rememberSession, setRememberSession] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);

  const [portfolio, setPortfolio] = useState<PortfolioData>(initialPortfolioData);
  const [activeTab, setActiveTab] = useState<
    "overview" | "projects" | "skills" | "experience" | "inbox" | "profile" | "banner" | "settings"
  >("overview");
  const [toastMessage, setToastMessage] = useState("");
  const [newPasswordInput, setNewPasswordInput] = useState("");

  const fileInputProfileRef = useRef<HTMLInputElement>(null);
  const fileInputProjectRef = useRef<HTMLInputElement>(null);
  const fileInputSkillRef = useRef<HTMLInputElement>(null);
  const fileInputResumeRef = useRef<HTMLInputElement>(null);
  const fileInputImportJsonRef = useRef<HTMLInputElement>(null);

  const [editingProject, setEditingProject] = useState<EditingProjectState | null>(null);
  const [editingSkill, setEditingSkill] = useState<SkillItem | null>(null);
  const [editingExp, setEditingExp] = useState<ExperienceItem | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(AUTH_KEY) || sessionStorage.getItem(AUTH_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.authenticated && parsed.expires > Date.now()) {
          setIsAuthenticated(true);
        }
      }
    } catch {
      // ignore invalid session storage
    }
    setPortfolio(getPortfolioData());
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setIsVerifying(true);
    try {
      const u = (username || "").trim().toLowerCase();
      const p = (password || "").trim();
      const validUser = u === "admin" || u === "tanzeel" || u === "tanzeelsalfi";

      const customPass = localStorage.getItem(CUSTOM_PASS_KEY);
      let validPass = false;

      if (customPass) {
        validPass = p === customPass;
      } else {
        const hashed = await sha256Hex(p);
        validPass = p === "tabish@33" || hashed === DEFAULT_PASS_HASH;
      }

      if (validUser && validPass) {
        const session = { authenticated: true, username: u, expires: Date.now() + 864e5 };
        (rememberSession ? localStorage : sessionStorage).setItem(AUTH_KEY, JSON.stringify(session));
        setIsAuthenticated(true);
        setPassword("");
        setPortfolio(getPortfolioData());
      } else {
        setAuthError("Invalid username or password.");
      }
    } catch {
      setAuthError("Could not complete login. Check browser storage permissions.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem(AUTH_KEY);
    setIsAuthenticated(false);
  };

  const handleDeleteProject = (slug: string, isFeatured: boolean) => {
    if (!confirm(`Delete project "${slug}"?`)) return;
    const feat = isFeatured ? portfolio.featured.filter((p) => p.slug !== slug) : portfolio.featured;
    const proj = !isFeatured ? portfolio.projects.filter((p) => p.slug !== slug) : portfolio.projects;
    const updated = { ...portfolio, featured: feat, projects: proj };
    setPortfolio(updated);
    savePortfolioData(updated);
    showToast(`Project "${slug}" deleted.`);
  };

  if (!isAuthenticated) {
    return (
      <div className="page-frame">
        <header className="site-banner">
          <div className="banner-inner">
            <div className="banner-top">
              <div className="brand-block">
                <Link className="brand-title" href="/">
                  <span className="brand-prompt">~/admin</span>
                  <span>{portfolio.profile.name}</span>
                </Link>
                <p className="brand-subtitle">Control Panel &mdash; Authentication Required</p>
              </div>
              <Link href="/" className="btn-2008-secondary">
                &laquo; Back to Site
              </Link>
            </div>
          </div>
        </header>

        <main className="admin-main">
          <div className="admin-login-wrap">
            <h1>Admin Login</h1>
            <p className="admin-login-subtitle">
              Sign in with username <code>admin</code> (or <code>tanzeel</code>) and your admin password.
            </p>

            {authError && (
              <div className="contact-form-error" style={{ marginBottom: "10px" }}>
                {authError}
              </div>
            )}

            <form onSubmit={handleLogin} className="contact-form">
              <div className="form-group">
                <label htmlFor="admin-user">Username:</label>
                <input
                  id="admin-user"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                />
              </div>
              <div className="form-group">
                <label htmlFor="admin-pass">Password:</label>
                <input
                  id="admin-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                />
              </div>
              <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={rememberSession}
                  onChange={(e) => setRememberSession(e.target.checked)}
                />
                Keep me logged in for 24 hours
              </label>
              <div className="contact-form-footer">
                <button type="submit" className="btn-2008" disabled={isVerifying}>
                  {isVerifying ? "Checking..." : "Log In"}
                </button>
                <Link href="/">Return to homepage</Link>
              </div>
            </form>
          </div>
        </main>

        <footer className="site-footer">
          <div className="footer-inner">
            <p>&copy; 2026 {portfolio.profile.name} &middot; Admin Panel</p>
            <p>
              <Link href="/">Public Site</Link>
            </p>
          </div>
        </footer>
      </div>
    );
  }

  const unreadLeadsCount = portfolio.contactLeads.filter((l) => !l.read).length;

  return (
    <div className="page-frame">
      <input
        type="file"
        ref={fileInputProfileRef}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = (ev) => {
            const res = ev.target?.result as string;
            if (res) {
              const updated = {
                ...portfolio,
                profile: { ...portfolio.profile, profileImage: res },
              };
              setPortfolio(updated);
              savePortfolioData(updated);
              showToast("Profile picture updated.");
            }
          };
          reader.readAsDataURL(file);
        }}
        accept="image/*"
        className="hidden"
      />
      <input
        type="file"
        ref={fileInputResumeRef}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = (ev) => {
            const res = ev.target?.result as string;
            if (res) {
              const updated = {
                ...portfolio,
                profile: { ...portfolio.profile, resumeUrl: res },
              };
              setPortfolio(updated);
              savePortfolioData(updated);
              showToast("Resume file saved.");
            }
          };
          reader.readAsDataURL(file);
        }}
        accept=".pdf,image/*"
        className="hidden"
      />
      <input
        type="file"
        ref={fileInputProjectRef}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file || !editingProject) return;
          const reader = new FileReader();
          reader.onload = (ev) => {
            const res = ev.target?.result as string;
            if (res) {
              setEditingProject((prev) => (prev ? { ...prev, image: res } : null));
              showToast("Project image loaded.");
            }
          };
          reader.readAsDataURL(file);
        }}
        accept="image/*"
        className="hidden"
      />
      <input
        type="file"
        ref={fileInputSkillRef}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file || !editingSkill) return;
          const reader = new FileReader();
          reader.onload = (ev) => {
            const res = ev.target?.result as string;
            if (res) {
              setEditingSkill((prev) => (prev ? { ...prev, icon: res } : null));
              showToast("Skill icon loaded.");
            }
          };
          reader.readAsDataURL(file);
        }}
        accept="image/*"
        className="hidden"
      />
      <input
        type="file"
        ref={fileInputImportJsonRef}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = (ev) => {
            try {
              const text = ev.target?.result as string;
              const parsed = JSON.parse(text) as PortfolioData;
              if (!parsed || !parsed.profile || !Array.isArray(parsed.featured)) {
                alert("Invalid portfolio JSON backup file.");
                return;
              }
              setPortfolio(parsed);
              savePortfolioData(parsed);
              showToast("Backup JSON imported.");
            } catch {
              alert("Failed to parse JSON file.");
            }
          };
          reader.readAsText(file);
        }}
        accept=".json,application/json"
        className="hidden"
      />

      {toastMessage && <div className="admin-toast">{toastMessage}</div>}

      <header className="site-banner">
        <div className="banner-inner">
          <div className="banner-top">
            <div className="brand-block">
              <Link className="brand-title" href="/admin">
                <span className="brand-prompt">~/admin</span>
                <span>{portfolio.profile.name} &mdash; Control Panel</span>
              </Link>
              <p className="brand-subtitle">Manage projects, stack, work history, profile, and contact leads</p>
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <Link href="/" target="_blank" className="btn-2008-secondary">
                View Public Site &raquo;
              </Link>
              <button type="button" onClick={handleLogout} className="admin-btn-danger">
                Log Out
              </button>
            </div>
          </div>

          <div className="tab-bar">
            <nav className="tab-nav" aria-label="Admin sections">
              {(
                [
                  { id: "overview", label: "Overview" },
                  { id: "projects", label: `Projects (${portfolio.featured.length + portfolio.projects.length})` },
                  { id: "skills", label: `Stack (${portfolio.skills.length})` },
                  { id: "experience", label: "Experience" },
                  { id: "inbox", label: "Inbox", badge: unreadLeadsCount },
                  { id: "profile", label: "Profile" },
                  { id: "banner", label: "Banner" },
                  { id: "settings", label: "Data & Auth" },
                ] as Array<{
                  id: "overview" | "projects" | "skills" | "experience" | "inbox" | "profile" | "banner" | "settings";
                  label: string;
                  badge?: number;
                }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`tab-link ${activeTab === tab.id ? "tab-active" : ""}`}
                  style={{ cursor: "pointer" }}
                >
                  {tab.label}
                  {tab.badge && tab.badge > 0 ? <span className="admin-badge-count">{tab.badge}</span> : null}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="admin-main">
        <div className="admin-notice">
          <strong>Note:</strong> Edits save immediately to this browser&apos;s <code>localStorage</code> for instant
          testing. Because this site is statically exported to Firebase Hosting, use <strong>Data &amp; Auth &rarr; Export
          JSON</strong> when you want to commit permanent changes to the repository.
        </div>

        {activeTab === "overview" && (
          <div>
            <div className="admin-stats-grid">
              <button type="button" className="admin-stat-box" onClick={() => setActiveTab("projects")}>
                <span className="admin-stat-label">Projects</span>
                <span className="admin-stat-value">{portfolio.featured.length + portfolio.projects.length}</span>
                <span className="admin-stat-note">
                  {portfolio.featured.length} featured / {portfolio.projects.length} archive
                </span>
              </button>
              <button type="button" className="admin-stat-box" onClick={() => setActiveTab("skills")}>
                <span className="admin-stat-label">Skills &amp; Tools</span>
                <span className="admin-stat-value">{portfolio.skills.length}</span>
                <span className="admin-stat-note">Active stack badges</span>
              </button>
              <button type="button" className="admin-stat-box" onClick={() => setActiveTab("inbox")}>
                <span className="admin-stat-label">Contact Leads</span>
                <span className="admin-stat-value">{portfolio.contactLeads.length}</span>
                <span className="admin-stat-note">
                  {unreadLeadsCount > 0 ? `${unreadLeadsCount} unread` : "None unread"}
                </span>
              </button>
              <button type="button" className="admin-stat-box" onClick={() => setActiveTab("banner")}>
                <span className="admin-stat-label">Top Banner</span>
                <span className="admin-stat-value">{portfolio.banner.enabled ? "ON" : "OFF"}</span>
                <span className="admin-stat-note">Announcement strip</span>
              </button>
            </div>

            <div className="admin-panel">
              <div className="admin-panel-head">
                <h3>Quick Actions</h3>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                <button
                  type="button"
                  className="btn-2008"
                  onClick={() => {
                    setActiveTab("projects");
                    setEditingProject({
                      isNew: true,
                      originalType: "projects",
                      originalSlug: "",
                      type: "projects",
                      name: "",
                      slug: "",
                      kindOrType: "Backend / Web Tool",
                      copyOrText: "",
                      stack: "Python · FastAPI · PostgreSQL",
                      image: "/projects/predictx-removebg-preview.png",
                      href: "",
                      markdown: "",
                    });
                  }}
                >
                  + Add New Project
                </button>
                <button type="button" className="btn-2008-secondary" onClick={() => setActiveTab("profile")}>
                  Edit Profile &amp; Bio
                </button>
                <button type="button" className="btn-2008-secondary" onClick={() => setActiveTab("settings")}>
                  Export / Reset Data
                </button>
              </div>
            </div>

            <div className="admin-panel">
              <div className="admin-panel-head">
                <h3>Recent Contact Form Submissions</h3>
                <button type="button" className="btn-2008-secondary" onClick={() => setActiveTab("inbox")}>
                  Open Inbox &raquo;
                </button>
              </div>
              {portfolio.contactLeads.length === 0 ? (
                <p style={{ margin: 0, color: "#5b6774" }}>No contact submissions stored in this browser yet.</p>
              ) : (
                <div className="table-wrap">
                  <table className="archive-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Message</th>
                      </tr>
                    </thead>
                    <tbody>
                      {portfolio.contactLeads.slice(0, 5).map((lead) => (
                        <tr key={lead.id}>
                          <td style={{ whiteSpace: "nowrap" }}>{lead.date}</td>
                          <td>
                            <strong>{lead.name}</strong>
                          </td>
                          <td>
                            <a href={`mailto:${lead.email}`}>{lead.email}</a>
                          </td>
                          <td>{lead.message}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "projects" && (
          <div>
            <div className="admin-panel">
              <div className="admin-panel-head">
                <h2>Featured Projects ({portfolio.featured.length})</h2>
                <button
                  type="button"
                  className="btn-2008"
                  onClick={() =>
                    setEditingProject({
                      isNew: true,
                      originalType: "featured",
                      originalSlug: "",
                      type: "featured",
                      index: String(portfolio.featured.length + 1).padStart(2, "0"),
                      name: "",
                      slug: "",
                      kindOrType: "Backend / AI Tool",
                      copyOrText: "",
                      stack: "FastAPI · Python · PostgreSQL",
                      image: "/projects/predictx-removebg-preview.png",
                      href: "",
                      markdown: "",
                    })
                  }
                >
                  + Add Project
                </button>
              </div>

              <div className="project-list">
                {portfolio.featured.map((p) => (
                  <div key={p.slug} className="project-entry">
                    <div className="project-thumb">
                      <img src={p.image} alt={p.name} />
                    </div>
                    <div className="project-body">
                      <div className="project-title-row">
                        <h3>{p.name}</h3>
                        <span className="project-kind-tag">
                          #{p.index} &middot; {p.type} &middot; <code>{p.slug}</code>
                        </span>
                      </div>
                      <p className="project-copy">{p.copy}</p>
                      <div className="project-actions">
                        <Link href={getProjectHref(p.slug)} target="_blank">
                          Open Writeup &raquo;
                        </Link>
                        <button
                          type="button"
                          className="btn-2008-secondary"
                          onClick={() =>
                            setEditingProject({
                              isNew: false,
                              originalType: "featured",
                              originalSlug: p.slug,
                              type: "featured",
                              index: p.index,
                              name: p.name,
                              slug: p.slug,
                              kindOrType: p.type,
                              copyOrText: p.copy,
                              stack: p.stack.join(" · "),
                              image: p.image,
                              href: p.href || "",
                              markdown: portfolio.customMarkdown[p.slug] || defaultMarkdownBySlug[p.slug] || p.copy,
                            })
                          }
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-btn-danger"
                          onClick={() => handleDeleteProject(p.slug, true)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="admin-panel">
              <div className="admin-panel-head">
                <h2>Archive Table Projects ({portfolio.projects.length})</h2>
                <button
                  type="button"
                  className="btn-2008-secondary"
                  onClick={() =>
                    setEditingProject({
                      isNew: true,
                      originalType: "projects",
                      originalSlug: "",
                      type: "projects",
                      name: "",
                      slug: "",
                      kindOrType: "Web utility",
                      copyOrText: "",
                      stack: "Python · Flask",
                      image: "/projects/predictx-removebg-preview.png",
                      href: "",
                      markdown: "",
                    })
                  }
                >
                  + Add Archive Item
                </button>
              </div>

              <div className="table-wrap">
                <table className="archive-table">
                  <thead>
                    <tr>
                      <th>Project</th>
                      <th>Type</th>
                      <th>Stack</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {portfolio.projects.map((p) => (
                      <tr key={p.slug}>
                        <td>
                          <strong>{p.name}</strong>
                          <div className="table-proj-summary">{p.text}</div>
                        </td>
                        <td>{p.kind}</td>
                        <td>{p.stack}</td>
                        <td className="table-links">
                          <Link href={getProjectHref(p.slug)} target="_blank">
                            View
                          </Link>
                          <button
                            type="button"
                            className="btn-2008-secondary"
                            style={{ marginRight: "6px", padding: "2px 8px" }}
                            onClick={() =>
                              setEditingProject({
                                isNew: false,
                                originalType: "projects",
                                originalSlug: p.slug,
                                type: "projects",
                                name: p.name,
                                slug: p.slug,
                                kindOrType: p.kind,
                                copyOrText: p.text,
                                stack: p.stack,
                                image: p.image,
                                href: p.href || "",
                                markdown: portfolio.customMarkdown[p.slug] || defaultMarkdownBySlug[p.slug] || p.text,
                              })
                            }
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="admin-btn-danger"
                            style={{ padding: "2px 8px" }}
                            onClick={() => handleDeleteProject(p.slug, false)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "skills" && (
          <div className="admin-panel">
            <div className="admin-panel-head">
              <h2>Tools &amp; Stack ({portfolio.skills.length})</h2>
              <button
                type="button"
                className="btn-2008"
                onClick={() =>
                  setEditingSkill({
                    id: `skill-${Date.now()}`,
                    name: "",
                    category: "Backend",
                    icon: "fastapi.svg",
                  })
                }
              >
                + Add Skill
              </button>
            </div>

            <div className="admin-skills-grid">
              {portfolio.skills.map((skill) => {
                const iconSrc =
                  skill.icon.startsWith("data:") || skill.icon.startsWith("/") || skill.icon.startsWith("http")
                    ? skill.icon
                    : `/skills/${skill.icon}`;
                return (
                  <div key={skill.id} className="admin-skill-card">
                    <div className="admin-skill-top">
                      <img src={iconSrc} alt={skill.name} />
                      <div>
                        <strong style={{ display: "block", fontSize: "12px" }}>{skill.name}</strong>
                        <span style={{ fontSize: "11px", color: "#5b6774" }}>{skill.category}</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button
                        type="button"
                        className="btn-2008-secondary"
                        style={{ padding: "2px 8px", fontSize: "11px" }}
                        onClick={() => setEditingSkill(skill)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn-danger"
                        style={{ padding: "2px 8px", fontSize: "11px" }}
                        onClick={() => {
                          if (!confirm(`Delete skill "${skill.name}"?`)) return;
                          const updated = {
                            ...portfolio,
                            skills: portfolio.skills.filter((s) => s.id !== skill.id),
                          };
                          setPortfolio(updated);
                          savePortfolioData(updated);
                          showToast("Skill deleted.");
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "experience" && (
          <div>
            <div className="admin-panel">
              <div className="admin-panel-head">
                <h2>Work Experience ({portfolio.experience.length})</h2>
                <button
                  type="button"
                  className="btn-2008"
                  onClick={() =>
                    setEditingExp({
                      id: `exp-${Date.now()}`,
                      company: "",
                      role: "",
                      period: "2026 — Present",
                      highlights: ["Built backend services"],
                    })
                  }
                >
                  + Add Role
                </button>
              </div>

              {portfolio.experience.map((exp) => (
                <div key={exp.id} className="exp-entry">
                  <div className="exp-top">
                    <h3>
                      {exp.role} &mdash; {exp.company}
                    </h3>
                    <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                      <span className="exp-period">{exp.period}</span>
                      <button
                        type="button"
                        className="btn-2008-secondary"
                        style={{ padding: "2px 8px", fontSize: "11px" }}
                        onClick={() => setEditingExp(exp)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn-danger"
                        style={{ padding: "2px 8px", fontSize: "11px" }}
                        onClick={() => {
                          if (!confirm("Delete this work experience entry?")) return;
                          const updated = {
                            ...portfolio,
                            experience: portfolio.experience.filter((item) => item.id !== exp.id),
                          };
                          setPortfolio(updated);
                          savePortfolioData(updated);
                          showToast("Experience entry deleted.");
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <ul className="exp-bullets">
                    {exp.highlights.map((hl, idx) => (
                      <li key={idx}>{hl}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <form
              className="admin-panel"
              onSubmit={(e) => {
                e.preventDefault();
                savePortfolioData(portfolio);
                showToast("Education saved.");
              }}
            >
              <div className="admin-panel-head">
                <h2>Education</h2>
              </div>
              <div className="admin-form-grid">
                <div className="form-group">
                  <label>Degree:</label>
                  <input
                    type="text"
                    required
                    value={portfolio.education.degree}
                    onChange={(e) =>
                      setPortfolio({ ...portfolio, education: { ...portfolio.education, degree: e.target.value } })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>School / University:</label>
                  <input
                    type="text"
                    required
                    value={portfolio.education.school}
                    onChange={(e) =>
                      setPortfolio({ ...portfolio, education: { ...portfolio.education, school: e.target.value } })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Period:</label>
                  <input
                    type="text"
                    required
                    value={portfolio.education.period}
                    onChange={(e) =>
                      setPortfolio({ ...portfolio, education: { ...portfolio.education, period: e.target.value } })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Badge Mark:</label>
                  <input
                    type="text"
                    required
                    value={portfolio.education.mark}
                    onChange={(e) =>
                      setPortfolio({ ...portfolio, education: { ...portfolio.education, mark: e.target.value } })
                    }
                  />
                </div>
              </div>
              <div style={{ marginTop: "12px" }}>
                <button type="submit" className="btn-2008">
                  Save Education
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === "inbox" && (
          <div className="admin-panel">
            <div className="admin-panel-head">
              <h2>Contact Inbox ({portfolio.contactLeads.length})</h2>
            </div>

            {portfolio.contactLeads.length === 0 ? (
              <p style={{ margin: 0, color: "#5b6774" }}>No messages in inbox.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {portfolio.contactLeads.map((lead) => (
                  <div
                    key={lead.id}
                    style={{
                      background: lead.read ? "#ffffff" : "#ffffea",
                      border: "1px solid #c6d0db",
                      padding: "10px 12px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        gap: "8px",
                        marginBottom: "6px",
                      }}
                    >
                      <div>
                        <strong>{lead.name}</strong> &lt;<a href={`mailto:${lead.email}`}>{lead.email}</a>&gt; &middot;{" "}
                        <span style={{ fontSize: "11px", color: "#5c6875" }}>{lead.date}</span>
                      </div>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          type="button"
                          className="btn-2008-secondary"
                          style={{ padding: "2px 8px", fontSize: "11px" }}
                          onClick={() => {
                            const updated = {
                              ...portfolio,
                              contactLeads: portfolio.contactLeads.map((l) =>
                                l.id === lead.id ? { ...l, read: !l.read } : l
                              ),
                            };
                            setPortfolio(updated);
                            savePortfolioData(updated);
                          }}
                        >
                          {lead.read ? "Mark Unread" : "Mark Read"}
                        </button>
                        <button
                          type="button"
                          className="admin-btn-danger"
                          style={{ padding: "2px 8px", fontSize: "11px" }}
                          onClick={() => {
                            const updated = {
                              ...portfolio,
                              contactLeads: portfolio.contactLeads.filter((l) => l.id !== lead.id),
                            };
                            setPortfolio(updated);
                            savePortfolioData(updated);
                            showToast("Message deleted.");
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{lead.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "profile" && (
          <form
            className="admin-panel"
            onSubmit={(e) => {
              e.preventDefault();
              savePortfolioData(portfolio);
              showToast("Profile details saved.");
            }}
          >
            <div className="admin-panel-head">
              <h2>Profile &amp; Homepage Intro</h2>
            </div>

            <div className="sidebar-profile" style={{ marginBottom: "14px" }}>
              <img src={portfolio.profile.profileImage} alt="Profile" className="sidebar-portrait" />
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "6px" }}>
                  <button
                    type="button"
                    className="btn-2008-secondary"
                    onClick={() => fileInputProfileRef.current?.click()}
                  >
                    Upload Portrait...
                  </button>
                  <button
                    type="button"
                    className="btn-2008-secondary"
                    onClick={() => fileInputResumeRef.current?.click()}
                  >
                    Upload R&eacute;sum&eacute; PDF...
                  </button>
                </div>
                <div className="form-group">
                  <label>Profile Image Path / Data URL:</label>
                  <input
                    type="text"
                    required
                    value={portfolio.profile.profileImage}
                    onChange={(e) =>
                      setPortfolio({
                        ...portfolio,
                        profile: { ...portfolio.profile, profileImage: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="admin-form-grid">
              <div className="form-group">
                <label>Name:</label>
                <input
                  type="text"
                  required
                  value={portfolio.profile.name}
                  onChange={(e) =>
                    setPortfolio({ ...portfolio, profile: { ...portfolio.profile, name: e.target.value } })
                  }
                />
              </div>
              <div className="form-group">
                <label>Role:</label>
                <input
                  type="text"
                  required
                  value={portfolio.profile.role}
                  onChange={(e) =>
                    setPortfolio({ ...portfolio, profile: { ...portfolio.profile, role: e.target.value } })
                  }
                />
              </div>
              <div className="form-group">
                <label>Availability Status:</label>
                <input
                  type="text"
                  required
                  value={portfolio.profile.availabilityStatus}
                  onChange={(e) =>
                    setPortfolio({
                      ...portfolio,
                      profile: { ...portfolio.profile, availabilityStatus: e.target.value },
                    })
                  }
                />
              </div>
              <div className="form-group">
                <label>Location:</label>
                <input
                  type="text"
                  required
                  value={portfolio.profile.location}
                  onChange={(e) =>
                    setPortfolio({ ...portfolio, profile: { ...portfolio.profile, location: e.target.value } })
                  }
                />
              </div>
              <div className="form-group">
                <label>Email:</label>
                <input
                  type="email"
                  required
                  value={portfolio.profile.email}
                  onChange={(e) =>
                    setPortfolio({ ...portfolio, profile: { ...portfolio.profile, email: e.target.value } })
                  }
                />
              </div>
              <div className="form-group">
                <label>R&eacute;sum&eacute; URL:</label>
                <input
                  type="text"
                  value={portfolio.profile.resumeUrl}
                  onChange={(e) =>
                    setPortfolio({ ...portfolio, profile: { ...portfolio.profile, resumeUrl: e.target.value } })
                  }
                />
              </div>
              <div className="form-group">
                <label>GitHub URL:</label>
                <input
                  type="text"
                  value={portfolio.profile.githubUrl}
                  onChange={(e) =>
                    setPortfolio({ ...portfolio, profile: { ...portfolio.profile, githubUrl: e.target.value } })
                  }
                />
              </div>
              <div className="form-group">
                <label>LinkedIn URL:</label>
                <input
                  type="text"
                  value={portfolio.profile.linkedinUrl}
                  onChange={(e) =>
                    setPortfolio({ ...portfolio, profile: { ...portfolio.profile, linkedinUrl: e.target.value } })
                  }
                />
              </div>
            </div>

            <div className="form-group" style={{ marginTop: "10px" }}>
              <label>Intro Heading:</label>
              <input
                type="text"
                required
                value={portfolio.profile.heroTitle}
                onChange={(e) =>
                  setPortfolio({ ...portfolio, profile: { ...portfolio.profile, heroTitle: e.target.value } })
                }
              />
            </div>

            <div className="form-group" style={{ marginTop: "10px" }}>
              <label>Intro Bio:</label>
              <textarea
                rows={3}
                required
                value={portfolio.profile.heroBio}
                onChange={(e) =>
                  setPortfolio({ ...portfolio, profile: { ...portfolio.profile, heroBio: e.target.value } })
                }
              />
            </div>

            <div style={{ marginTop: "12px" }}>
              <button type="submit" className="btn-2008">
                Save Profile
              </button>
            </div>
          </form>
        )}

        {activeTab === "banner" && (
          <form
            className="admin-panel"
            onSubmit={(e) => {
              e.preventDefault();
              savePortfolioData(portfolio);
              showToast("Banner settings saved.");
            }}
          >
            <div className="admin-panel-head">
              <h2>Top Announcement Bar</h2>
            </div>

            <label style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={portfolio.banner.enabled}
                onChange={(e) =>
                  setPortfolio({
                    ...portfolio,
                    banner: { ...portfolio.banner, enabled: e.target.checked },
                  })
                }
              />
              <strong>Show top announcement strip above header</strong>
            </label>

            <div className="admin-form-grid">
              <div className="form-group">
                <label>Badge Label:</label>
                <input
                  type="text"
                  value={portfolio.banner.badgeText}
                  onChange={(e) =>
                    setPortfolio({ ...portfolio, banner: { ...portfolio.banner, badgeText: e.target.value } })
                  }
                />
              </div>
              <div className="form-group">
                <label>Message:</label>
                <input
                  type="text"
                  value={portfolio.banner.message}
                  onChange={(e) =>
                    setPortfolio({ ...portfolio, banner: { ...portfolio.banner, message: e.target.value } })
                  }
                />
              </div>
              <div className="form-group">
                <label>Link Label:</label>
                <input
                  type="text"
                  value={portfolio.banner.linkText}
                  onChange={(e) =>
                    setPortfolio({ ...portfolio, banner: { ...portfolio.banner, linkText: e.target.value } })
                  }
                />
              </div>
              <div className="form-group">
                <label>Link URL:</label>
                <input
                  type="text"
                  value={portfolio.banner.linkUrl}
                  onChange={(e) =>
                    setPortfolio({ ...portfolio, banner: { ...portfolio.banner, linkUrl: e.target.value } })
                  }
                />
              </div>
            </div>

            <div style={{ marginTop: "12px" }}>
              <button type="submit" className="btn-2008">
                Save Banner
              </button>
            </div>
          </form>
        )}

        {activeTab === "settings" && (
          <div>
            <div className="admin-panel">
              <div className="admin-panel-head">
                <h2>Backup &amp; Restore Data</h2>
              </div>
              <p style={{ margin: "0 0 10px" }}>
                Export your current portfolio edits to JSON or import a previously saved backup.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                <button
                  type="button"
                  className="btn-2008"
                  onClick={() => {
                    const blob = new Blob([JSON.stringify(portfolio, null, 2)], { type: "application/json" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "tanzeelsalfi-portfolio-data.json";
                    a.click();
                    URL.revokeObjectURL(url);
                    showToast("JSON backup downloaded.");
                  }}
                >
                  Export JSON Backup
                </button>
                <button
                  type="button"
                  className="btn-2008-secondary"
                  onClick={() => fileInputImportJsonRef.current?.click()}
                >
                  Import JSON Backup...
                </button>
                <button
                  type="button"
                  className="admin-btn-danger"
                  onClick={() => {
                    if (confirm("Reset all browser-saved edits back to default repository data?")) {
                      resetPortfolioData();
                      setPortfolio(getPortfolioData());
                      showToast("Reset to default data.");
                    }
                  }}
                >
                  Reset to Defaults
                </button>
              </div>
            </div>

            <form
              className="admin-panel"
              onSubmit={(e) => {
                e.preventDefault();
                if (newPasswordInput.trim().length < 4) {
                  alert("Password must be at least 4 characters.");
                  return;
                }
                localStorage.setItem(CUSTOM_PASS_KEY, newPasswordInput.trim());
                setNewPasswordInput("");
                showToast("Local admin password updated for this browser.");
              }}
            >
              <div className="admin-panel-head">
                <h2>Browser Admin Password Override</h2>
              </div>
              <p style={{ margin: "0 0 10px", fontSize: "12px", color: "#5b6774" }}>
                Default credentials are username <code>admin</code> (or <code>tanzeel</code>) and password{" "}
                <code>tabish@33</code>. You can set a browser-local override below or clear it back to default.
              </p>
              <div className="admin-form-grid">
                <div className="form-group">
                  <label>New Browser Password:</label>
                  <input
                    type="password"
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    placeholder="Minimum 4 characters"
                  />
                </div>
              </div>
              <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
                <button type="submit" className="btn-2008">
                  Save Password Override
                </button>
                <button
                  type="button"
                  className="btn-2008-secondary"
                  onClick={() => {
                    localStorage.removeItem(CUSTOM_PASS_KEY);
                    showToast("Reverted to default password.");
                  }}
                >
                  Revert to Default
                </button>
              </div>
            </form>
          </div>
        )}

        {editingProject && (
          <div className="admin-modal-backdrop">
            <div className="admin-modal">
              <div className="admin-modal-bar">
                <span>{editingProject.isNew ? "Add Project" : `Edit Project: ${editingProject.name}`}</span>
                <button type="button" className="admin-modal-close" onClick={() => setEditingProject(null)}>
                  &times;
                </button>
              </div>

              <div className="admin-modal-body">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const slug = editingProject.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-");
                    const customMd = { ...portfolio.customMarkdown };
                    if (editingProject.markdown.trim()) {
                      customMd[slug] = editingProject.markdown;
                    }

                    let updatedFeatured = [...portfolio.featured];
                    let updatedProjects = [...portfolio.projects];

                    if (!editingProject.isNew) {
                      updatedFeatured = updatedFeatured.filter(
                        (p) => !(editingProject.originalType === "featured" && p.slug === editingProject.originalSlug)
                      );
                      updatedProjects = updatedProjects.filter(
                        (p) => !(editingProject.originalType === "projects" && p.slug === editingProject.originalSlug)
                      );
                    }

                    if (editingProject.type === "featured") {
                      const stackArr = editingProject.stack
                        .split("·")
                        .map((s) => s.trim())
                        .filter(Boolean);
                      const newFeat: FeaturedProject = {
                        index: editingProject.index || String(updatedFeatured.length + 1).padStart(2, "0"),
                        name: editingProject.name,
                        slug,
                        type: editingProject.kindOrType,
                        copy: editingProject.copyOrText,
                        stack: stackArr.length > 0 ? stackArr : ["Python", "Backend"],
                        image: editingProject.image,
                        markdown: `${slug}.md`,
                        href: editingProject.href.trim() || undefined,
                      };

                      if (!editingProject.isNew && editingProject.originalType === "featured") {
                        const oldIdx = portfolio.featured.findIndex((p) => p.slug === editingProject.originalSlug);
                        if (oldIdx >= 0) {
                          updatedFeatured.splice(oldIdx, 0, newFeat);
                        } else {
                          updatedFeatured.push(newFeat);
                        }
                      } else {
                        updatedFeatured.push(newFeat);
                      }
                    } else {
                      const newProj: ArchiveProject = {
                        name: editingProject.name,
                        slug,
                        kind: editingProject.kindOrType,
                        stack: editingProject.stack,
                        text: editingProject.copyOrText,
                        image: editingProject.image,
                        markdown: `${slug}.md`,
                        href: editingProject.href.trim() || undefined,
                      };

                      if (!editingProject.isNew && editingProject.originalType === "projects") {
                        const oldIdx = portfolio.projects.findIndex((p) => p.slug === editingProject.originalSlug);
                        if (oldIdx >= 0) {
                          updatedProjects.splice(oldIdx, 0, newProj);
                        } else {
                          updatedProjects.push(newProj);
                        }
                      } else {
                        updatedProjects.push(newProj);
                      }
                    }

                    const updated: PortfolioData = {
                      ...portfolio,
                      featured: updatedFeatured,
                      projects: updatedProjects,
                      customMarkdown: customMd,
                    };
                    setPortfolio(updated);
                    savePortfolioData(updated);
                    setEditingProject(null);
                    showToast("Project saved.");
                  }}
                  className="contact-form"
                >
                  <div className="admin-form-grid">
                    <div className="form-group">
                      <label>Section:</label>
                      <select
                        value={editingProject.type}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            type: e.target.value as "featured" | "projects",
                          })
                        }
                        style={{
                          padding: "6px 8px",
                          border: "1px solid #96a3b1",
                          borderRadius: "2px",
                          background: "#fff",
                        }}
                      >
                        <option value="featured">Featured Projects</option>
                        <option value="projects">Archive Table</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Name:</label>
                      <input
                        type="text"
                        required
                        value={editingProject.name}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            name: e.target.value,
                            slug: editingProject.isNew
                              ? e.target.value
                                  .toLowerCase()
                                  .replace(/[^a-z0-9]+/g, "-")
                                  .replace(/^-|-$/g, "")
                              : editingProject.slug,
                          })
                        }
                      />
                    </div>
                    <div className="form-group">
                      <label>Slug:</label>
                      <input
                        type="text"
                        required
                        value={editingProject.slug}
                        onChange={(e) => setEditingProject({ ...editingProject, slug: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Category:</label>
                      <input
                        type="text"
                        required
                        value={editingProject.kindOrType}
                        onChange={(e) => setEditingProject({ ...editingProject, kindOrType: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Stack (use · separator):</label>
                      <input
                        type="text"
                        required
                        value={editingProject.stack}
                        onChange={(e) => setEditingProject({ ...editingProject, stack: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Live URL (optional):</label>
                      <input
                        type="text"
                        value={editingProject.href}
                        onChange={(e) => setEditingProject({ ...editingProject, href: e.target.value })}
                        placeholder="https://..."
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Image Path / Data URL:</label>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <input
                        type="text"
                        required
                        value={editingProject.image}
                        onChange={(e) => setEditingProject({ ...editingProject, image: e.target.value })}
                      />
                      <button
                        type="button"
                        className="btn-2008-secondary"
                        onClick={() => fileInputProjectRef.current?.click()}
                      >
                        Upload...
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Summary:</label>
                    <textarea
                      rows={3}
                      required
                      value={editingProject.copyOrText}
                      onChange={(e) => setEditingProject({ ...editingProject, copyOrText: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Writeup Markdown:</label>
                    <textarea
                      rows={7}
                      value={editingProject.markdown}
                      onChange={(e) => setEditingProject({ ...editingProject, markdown: e.target.value })}
                      style={{ fontFamily: 'Monaco, Consolas, "Courier New", monospace', fontSize: "12px" }}
                    />
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                    <button type="button" className="btn-2008-secondary" onClick={() => setEditingProject(null)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn-2008">
                      Save Project
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {editingSkill && (
          <div className="admin-modal-backdrop">
            <div className="admin-modal" style={{ maxWidth: "460px" }}>
              <div className="admin-modal-bar">
                <span>Edit Skill</span>
                <button type="button" className="admin-modal-close" onClick={() => setEditingSkill(null)}>
                  &times;
                </button>
              </div>
              <div className="admin-modal-body">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const exists = portfolio.skills.some((s) => s.id === editingSkill.id);
                    const updatedSkills = exists
                      ? portfolio.skills.map((s) => (s.id === editingSkill.id ? editingSkill : s))
                      : [...portfolio.skills, editingSkill];
                    const updated = { ...portfolio, skills: updatedSkills };
                    setPortfolio(updated);
                    savePortfolioData(updated);
                    setEditingSkill(null);
                    showToast("Skill saved.");
                  }}
                  className="contact-form"
                >
                  <div className="form-group">
                    <label>Skill Name:</label>
                    <input
                      type="text"
                      required
                      value={editingSkill.name}
                      onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Category:</label>
                    <input
                      type="text"
                      required
                      value={editingSkill.category}
                      onChange={(e) => setEditingSkill({ ...editingSkill, category: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Icon filename or upload:</label>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <input
                        type="text"
                        required
                        value={editingSkill.icon}
                        onChange={(e) => setEditingSkill({ ...editingSkill, icon: e.target.value })}
                      />
                      <button
                        type="button"
                        className="btn-2008-secondary"
                        onClick={() => fileInputSkillRef.current?.click()}
                      >
                        Upload...
                      </button>
                    </div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                    <button type="button" className="btn-2008-secondary" onClick={() => setEditingSkill(null)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn-2008">
                      Save Skill
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {editingExp && (
          <div className="admin-modal-backdrop">
            <div className="admin-modal" style={{ maxWidth: "520px" }}>
              <div className="admin-modal-bar">
                <span>Edit Work Role</span>
                <button type="button" className="admin-modal-close" onClick={() => setEditingExp(null)}>
                  &times;
                </button>
              </div>
              <div className="admin-modal-body">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const exists = portfolio.experience.some((x) => x.id === editingExp.id);
                    const updatedExp = exists
                      ? portfolio.experience.map((x) => (x.id === editingExp.id ? editingExp : x))
                      : [...portfolio.experience, editingExp];
                    const updated = { ...portfolio, experience: updatedExp };
                    setPortfolio(updated);
                    savePortfolioData(updated);
                    setEditingExp(null);
                    showToast("Experience saved.");
                  }}
                  className="contact-form"
                >
                  <div className="admin-form-grid">
                    <div className="form-group">
                      <label>Company:</label>
                      <input
                        type="text"
                        required
                        value={editingExp.company}
                        onChange={(e) => setEditingExp({ ...editingExp, company: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Period:</label>
                      <input
                        type="text"
                        required
                        value={editingExp.period}
                        onChange={(e) => setEditingExp({ ...editingExp, period: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Role:</label>
                    <input
                      type="text"
                      required
                      value={editingExp.role}
                      onChange={(e) => setEditingExp({ ...editingExp, role: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Bullet points (one per line):</label>
                    <textarea
                      rows={4}
                      required
                      value={editingExp.highlights.join("\n")}
                      onChange={(e) =>
                        setEditingExp({
                          ...editingExp,
                          highlights: e.target.value.split("\n").filter((l) => l.trim().length > 0),
                        })
                      }
                    />
                  </div>
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                    <button type="button" className="btn-2008-secondary" onClick={() => setEditingExp(null)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn-2008">
                      Save Role
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <p>&copy; 2026 {portfolio.profile.name} &middot; Admin Panel</p>
          <p>
            <Link href="/">Back to Public Site</Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
