"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  User as FirebaseUser,
} from "firebase/auth";
import { getFirebaseAuth, ADMIN_EMAIL } from "@/lib/firebase";
import {
  PortfolioData,
  FeaturedProject,
  ArchiveProject,
  SkillItem,
  ExperienceItem,
  ContactLead,
  initialPortfolioData,
  getPortfolioData,
  savePortfolioData,
  resetPortfolioData,
  getProjectHref,
} from "@/lib/portfolio-data";
import {
  fetchFirestorePortfolio,
  savePortfolioToFirestore,
  saveProjectMarkdownToFirestore,
  deleteProjectMarkdownFromFirestore,
  seedPortfolioToFirestore,
  subscribeContactLeads,
  toggleContactLeadReadInFirestore,
  deleteContactLeadInFirestore,
  compressImageFileToDataUrl,
} from "@/lib/firestore-portfolio";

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
  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginInput, setLoginInput] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authInfo, setAuthInfo] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const [portfolio, setPortfolio] = useState<PortfolioData>(initialPortfolioData);
  const [leads, setLeads] = useState<ContactLead[]>([]);
  const [syncStatus, setSyncStatus] = useState<"checking" | "synced" | "unseeded" | "error">("checking");
  const [syncError, setSyncError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [activeTab, setActiveTab] = useState<
    "overview" | "projects" | "skills" | "experience" | "inbox" | "profile" | "banner" | "settings"
  >("overview");
  const [toastMessage, setToastMessage] = useState("");

  const fileInputProfileRef = useRef<HTMLInputElement>(null);
  const fileInputProjectRef = useRef<HTMLInputElement>(null);
  const fileInputSkillRef = useRef<HTMLInputElement>(null);
  const fileInputResumeRef = useRef<HTMLInputElement>(null);
  const fileInputImportJsonRef = useRef<HTMLInputElement>(null);

  const [editingProject, setEditingProject] = useState<EditingProjectState | null>(null);
  const [editingSkill, setEditingSkill] = useState<SkillItem | null>(null);
  const [editingExp, setEditingExp] = useState<ExperienceItem | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  useEffect(() => {
    setPortfolio(getPortfolioData());
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      setAuthLoading(false);
      if (!user) return;

      setSyncStatus("checking");
      try {
        const remote = await fetchFirestorePortfolio();
        if (remote) {
          setPortfolio(remote);
          savePortfolioData(remote);
          setSyncStatus("synced");
        } else {
          const localCurrent = getPortfolioData();
          await seedPortfolioToFirestore(localCurrent, defaultMarkdownBySlug);
          setPortfolio(localCurrent);
          setSyncStatus("synced");
          showToast("Initial portfolio data synced to Cloud Firestore.");
        }
      } catch (err) {
        setSyncStatus("error");
        setSyncError(err instanceof Error ? err.message : "Could not read Firestore.");
      }
    });

    return () => unsubscribe();
  }, [defaultMarkdownBySlug]);

  useEffect(() => {
    if (!authUser) {
      setLeads([]);
      return;
    }
    const unsub = subscribeContactLeads(
      (remoteLeads) => setLeads(remoteLeads),
      () => {
        // Fallback to any locally stored leads if Firestore index/rules fail
        setLeads(getPortfolioData().contactLeads || []);
      }
    );
    return () => unsub();
  }, [authUser]);

  const resolveLoginEmail = (raw: string): string => {
    const trimmed = raw.trim().toLowerCase();
    if (trimmed === "admin" || trimmed === "tanzeel" || trimmed === "tanzeelsalfi") {
      return ADMIN_EMAIL;
    }
    return raw.trim();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthInfo("");
    setIsVerifying(true);

    try {
      const auth = getFirebaseAuth();
      if (!auth) {
        setAuthError("Firebase Auth can only run in the browser.");
        return;
      }

      const email = resolveLoginEmail(loginInput);
      const cred = await signInWithEmailAndPassword(auth, email, password);
      if ((cred.user.email || "").toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        await signOut(auth);
        setAuthError(`Only ${ADMIN_EMAIL} is authorized as admin in Firestore security rules.`);
        return;
      }
      setPassword("");
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";
      if (code === "auth/configuration-not-found" || code === "auth/operation-not-allowed") {
        setAuthError(
          "Firebase Authentication (Email/Password) is not enabled on project tanzeelsalfi-dev yet. Enable Email/Password in Firebase Console and add user " +
            ADMIN_EMAIL +
            "."
        );
      } else if (code === "auth/user-not-found" || code === "auth/invalid-credential" || code === "auth/wrong-password") {
        setAuthError(
          `Invalid credentials for ${resolveLoginEmail(loginInput)}. Check your Firebase Auth password or use "Send Password Reset Email" below.`
        );
      } else if (code === "auth/too-many-requests") {
        setAuthError("Too many failed attempts. Wait a minute or send a password reset email.");
      } else {
        setAuthError((err as { message?: string })?.message || "Login failed.");
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handlePasswordReset = async () => {
    setAuthError("");
    setAuthInfo("");
    try {
      const auth = getFirebaseAuth();
      if (!auth) return;
      const email = resolveLoginEmail(loginInput || ADMIN_EMAIL);
      await sendPasswordResetEmail(auth, email);
      setAuthInfo(`Password reset email sent to ${email}. Check your inbox (and spam folder).`);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";
      if (code === "auth/configuration-not-found" || code === "auth/operation-not-allowed") {
        setAuthError(
          "Enable Authentication → Sign-in method → Email/Password in Firebase Console first."
        );
      } else {
        setAuthError((err as { message?: string })?.message || "Could not send password reset email.");
      }
    }
  };

  const handleLogout = async () => {
    const auth = getFirebaseAuth();
    if (auth) {
      await signOut(auth);
    }
  };

  const persistUpdate = async (updated: PortfolioData, successToast: string) => {
    setPortfolio(updated);
    savePortfolioData(updated);
    setIsSaving(true);
    try {
      await savePortfolioToFirestore(updated);
      setSyncStatus("synced");
      setSyncError("");
      showToast(successToast);
    } catch (err) {
      setSyncStatus("error");
      const msg = err instanceof Error ? err.message : "Failed to save to Firestore.";
      setSyncError(msg);
      showToast(`Saved locally, but Firestore sync failed: ${msg}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProject = async (slug: string, isFeatured: boolean) => {
    if (!confirm(`Delete project "${slug}" permanently from live site?`)) return;
    const feat = isFeatured ? portfolio.featured.filter((p) => p.slug !== slug) : portfolio.featured;
    const proj = !isFeatured ? portfolio.projects.filter((p) => p.slug !== slug) : portfolio.projects;
    const nextMarkdown = { ...portfolio.customMarkdown };
    delete nextMarkdown[slug];
    const updated = { ...portfolio, featured: feat, projects: proj, customMarkdown: nextMarkdown };
    await persistUpdate(updated, `Project "${slug}" deleted from live site.`);
    try {
      await deleteProjectMarkdownFromFirestore(slug);
    } catch {
      // ignore if doc didn't exist
    }
  };

  if (authLoading) {
    return (
      <div className="page-frame">
        <header className="topbar-2010">
          <div className="topbar-inner">
            <div className="topbar-left">
              <Link className="brand-2010" href="/">
                <span className="brand-mark-2010">~/admin</span>
                <span>{portfolio.profile.name}</span>
              </Link>
            </div>
          </div>
        </header>
        <main className="admin-main">
          <p>Checking session...</p>
        </main>
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="page-frame">
        <header className="topbar-2010">
          <div className="topbar-inner">
            <div className="topbar-left">
              <Link className="brand-2010" href="/">
                <span className="brand-mark-2010">~/admin</span>
                <span>{portfolio.profile.name} &mdash; Admin</span>
              </Link>
            </div>
            <div className="topbar-right" style={{ display: "flex" }}>
              <Link href="/" className="btn-2010-dark btn-sm">
                &laquo; Back to Site
              </Link>
            </div>
          </div>
        </header>

        <main className="admin-main">
          <div className="admin-login-wrap">
            <div className="admin-login-head">
              <h1>Admin Login</h1>
            </div>
            <div className="admin-login-body">
              <p className="admin-login-subtitle">
                Sign in with <code>{ADMIN_EMAIL}</code> (or type <code>admin</code>) to edit the live site directly in
                Cloud Firestore.
              </p>

              {authError && (
                <div className="contact-form-error" style={{ marginBottom: "12px" }}>
                  {authError}{" "}
                  <a
                    href="https://console.firebase.google.com/project/tanzeelsalfi-dev/authentication/users"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open Firebase Auth Console &raquo;
                  </a>
                </div>
              )}

              {authInfo && (
                <div className="contact-form-success" style={{ marginBottom: "12px" }}>
                  {authInfo}
                </div>
              )}

              <form onSubmit={handleLogin} className="contact-form">
                <div className="form-group">
                  <label htmlFor="admin-user">Admin Email or Username:</label>
                  <input
                    id="admin-user"
                    type="text"
                    required
                    value={loginInput}
                    onChange={(e) => setLoginInput(e.target.value)}
                    placeholder={ADMIN_EMAIL}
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
                    placeholder="Enter your Firebase Auth password"
                  />
                </div>
                <div className="contact-form-footer">
                  <button type="submit" className="btn-2010-primary" disabled={isVerifying}>
                    {isVerifying ? "Signing in..." : "Sign In"}
                  </button>
                  <button type="button" className="btn-2010-secondary btn-sm" onClick={handlePasswordReset}>
                    Reset Password
                  </button>
                </div>
              </form>
            </div>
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

  const unreadLeadsCount = leads.filter((l) => !l.read).length;

  return (
    <div className="page-frame">
      <input
        type="file"
        ref={fileInputProfileRef}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          const compressed = await compressImageFileToDataUrl(file, 600);
          const updated = {
            ...portfolio,
            profile: { ...portfolio.profile, profileImage: compressed },
          };
          await persistUpdate(updated, "Profile photo updated live.");
        }}
        accept="image/*"
        className="hidden"
      />
      <input
        type="file"
        ref={fileInputResumeRef}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          if (file.size > 650000) {
            alert("PDF/file is over 650 KB for a Firestore document. Host the PDF and paste its URL instead.");
            return;
          }
          const reader = new FileReader();
          reader.onload = async (ev) => {
            const res = ev.target?.result as string;
            if (res) {
              const updated = {
                ...portfolio,
                profile: { ...portfolio.profile, resumeUrl: res },
              };
              await persistUpdate(updated, "Resume saved live.");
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
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file || !editingProject) return;
          const compressed = await compressImageFileToDataUrl(file, 640);
          setEditingProject((prev) => (prev ? { ...prev, image: compressed } : null));
          showToast("Project graphic compressed & ready to save.");
        }}
        accept="image/*"
        className="hidden"
      />
      <input
        type="file"
        ref={fileInputSkillRef}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file || !editingSkill) return;
          const compressed = await compressImageFileToDataUrl(file, 256);
          setEditingSkill((prev) => (prev ? { ...prev, icon: compressed } : null));
          showToast("Skill icon ready to save.");
        }}
        accept="image/*"
        className="hidden"
      />
      <input
        type="file"
        ref={fileInputImportJsonRef}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          const reader = new FileReader();
          reader.onload = async (ev) => {
            try {
              const text = ev.target?.result as string;
              const parsed = JSON.parse(text) as PortfolioData;
              if (!parsed || !parsed.profile || !Array.isArray(parsed.featured)) {
                alert("Invalid portfolio JSON backup file.");
                return;
              }
              await seedPortfolioToFirestore(parsed, defaultMarkdownBySlug);
              setPortfolio(parsed);
              savePortfolioData(parsed);
              setSyncStatus("synced");
              showToast("Backup JSON imported and published to Firestore.");
            } catch {
              alert("Failed to import JSON backup.");
            }
          };
          reader.readAsText(file);
        }}
        accept=".json,application/json"
        className="hidden"
      />

      {toastMessage && <div className="admin-toast">{toastMessage}</div>}

      <header className="topbar-2010">
        <div className="topbar-inner">
          <div className="topbar-left">
            <Link className="brand-2010" href="/admin">
              <span className="brand-mark-2010">~/admin</span>
              <span>Control Panel</span>
            </Link>

            <nav className="nav-pills-2010" aria-label="Admin sections">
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
                  className={`nav-pill-2010 ${activeTab === tab.id ? "active" : ""}`}
                >
                  {tab.label}
                  {tab.badge && tab.badge > 0 ? <span className="admin-badge-count">{tab.badge}</span> : null}
                </button>
              ))}
            </nav>
          </div>

          <div className="topbar-right" style={{ display: "flex" }}>
            <Link href="/" target="_blank" className="btn-2010-dark btn-sm">
              Public Site &raquo;
            </Link>
            <button type="button" onClick={handleLogout} className="admin-btn-danger">
              Log Out
            </button>
          </div>
        </div>
      </header>

      <div className="ribbon-2010">
        <div className="ribbon-inner">
          <div className="ribbon-facts">
            <span>
              <strong>Signed in:</strong> {authUser.email}
            </span>
            <span>
              <strong>Sync:</strong>{" "}
              {isSaving
                ? "Saving to Firestore..."
                : syncStatus === "synced"
                ? "Live Firestore sync active"
                : syncStatus === "error"
                ? "Firestore sync error"
                : "Connecting..."}
            </span>
          </div>
        </div>
      </div>

      <main className="admin-main">
        {syncStatus === "error" && (
          <div className="contact-form-error" style={{ marginBottom: "14px" }}>
            <strong>Firestore sync error:</strong> {syncError}
          </div>
        )}

        <div className="admin-notice">
          <strong>Live Cloud Sync:</strong> Saves write directly to Cloud Firestore (<code>tanzeelsalfi-dev</code>)
          and update the public site immediately for all visitors across all devices.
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
                <span className="admin-stat-value">{leads.length}</span>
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
                  className="btn-2010-primary"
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
                <button type="button" className="btn-2010-secondary btn-sm" onClick={() => setActiveTab("profile")}>
                  Edit Profile &amp; Bio
                </button>
                <button type="button" className="btn-2010-secondary btn-sm" onClick={() => setActiveTab("settings")}>
                  Backup &amp; Firestore Sync
                </button>
              </div>
            </div>

            <div className="admin-panel">
              <div className="admin-panel-head">
                <h3>Recent Contact Form Submissions</h3>
                <button type="button" className="btn-2010-secondary btn-sm" onClick={() => setActiveTab("inbox")}>
                  Open Inbox &raquo;
                </button>
              </div>
              {leads.length === 0 ? (
                <p style={{ margin: 0, color: "#5b6774" }}>No contact submissions yet.</p>
              ) : (
                <div className="table-card-2010">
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
                      {leads.slice(0, 5).map((lead) => (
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
                  className="btn-2010-primary"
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

              <div className="cards-2col-grid">
                {portfolio.featured.map((p) => (
                  <div key={p.slug} className="card-2010">
                    <div className="card-2010-header">
                      <h3>{p.name}</h3>
                      <span className="card-2010-kicker">
                        #{p.index} &middot; <code>{p.slug}</code>
                      </span>
                    </div>
                    <div className="card-2010-body">
                      <div className="project-thumb-2010">
                        <img src={p.image} alt={p.name} />
                      </div>
                      <div className="project-content-2010">
                        <p className="project-copy">{p.copy}</p>
                      </div>
                    </div>
                    <div className="card-2010-footer">
                      <Link href={getProjectHref(p.slug)} target="_blank">
                        Open Writeup &raquo;
                      </Link>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          type="button"
                          className="btn-2010-secondary btn-sm"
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
                  className="btn-2010-secondary btn-sm"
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

              <div className="table-card-2010">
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
                            className="btn-2010-secondary btn-sm"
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
                className="btn-2010-primary"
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
                        className="btn-2010-secondary btn-sm"
                        style={{ padding: "2px 8px", fontSize: "11px" }}
                        onClick={() => setEditingSkill(skill)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn-danger"
                        style={{ padding: "2px 8px", fontSize: "11px" }}
                        onClick={async () => {
                          if (!confirm(`Delete skill "${skill.name}"?`)) return;
                          const updated = {
                            ...portfolio,
                            skills: portfolio.skills.filter((s) => s.id !== skill.id),
                          };
                          await persistUpdate(updated, "Skill deleted from live site.");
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
                  className="btn-2010-primary"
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

              <div className="cards-2col-grid">
                {portfolio.experience.map((exp) => (
                  <div key={exp.id} className="card-2010">
                    <div className="card-2010-header">
                      <h3>{exp.role}</h3>
                      <span className="exp-period">{exp.period}</span>
                    </div>
                    <div className="exp-card-body">
                      <div className="exp-company">{exp.company}</div>
                      <ul className="exp-bullets">
                        {exp.highlights.map((hl, idx) => (
                          <li key={idx}>{hl}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="card-2010-footer">
                      <span style={{ fontSize: "11.5px", color: "#607080" }}>{exp.company}</span>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          type="button"
                          className="btn-2010-secondary btn-sm"
                          onClick={() => setEditingExp(exp)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-btn-danger"
                          onClick={async () => {
                            if (!confirm("Delete this work experience entry?")) return;
                            const updated = {
                              ...portfolio,
                              experience: portfolio.experience.filter((item) => item.id !== exp.id),
                            };
                            await persistUpdate(updated, "Experience entry deleted.");
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form
              className="admin-panel"
              onSubmit={async (e) => {
                e.preventDefault();
                await persistUpdate(portfolio, "Education updated live.");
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
                <button type="submit" className="btn-2010-primary" disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Education"}
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === "inbox" && (
          <div className="admin-panel">
            <div className="admin-panel-head">
              <h2>Contact Inbox ({leads.length})</h2>
            </div>

            {leads.length === 0 ? (
              <p style={{ margin: 0, color: "#5b6774" }}>No messages in inbox.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {leads.map((lead) => (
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
                          className="btn-2010-secondary btn-sm"
                          style={{ padding: "2px 8px", fontSize: "11px" }}
                          onClick={async () => {
                            await toggleContactLeadReadInFirestore(lead.id, !lead.read);
                          }}
                        >
                          {lead.read ? "Mark Unread" : "Mark Read"}
                        </button>
                        <button
                          type="button"
                          className="admin-btn-danger"
                          style={{ padding: "2px 8px", fontSize: "11px" }}
                          onClick={async () => {
                            await deleteContactLeadInFirestore(lead.id);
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
            onSubmit={async (e) => {
              e.preventDefault();
              await persistUpdate(portfolio, "Profile updated live.");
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
                    className="btn-2010-secondary btn-sm"
                    onClick={() => fileInputProfileRef.current?.click()}
                  >
                    Upload Portrait...
                  </button>
                  <button
                    type="button"
                    className="btn-2010-secondary btn-sm"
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
              <button type="submit" className="btn-2010-primary" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </form>
        )}

        {activeTab === "banner" && (
          <form
            className="admin-panel"
            onSubmit={async (e) => {
              e.preventDefault();
              await persistUpdate(portfolio, "Banner updated live.");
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
              <button type="submit" className="btn-2010-primary" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save Banner"}
              </button>
            </div>
          </form>
        )}

        {activeTab === "settings" && (
          <div>
            <div className="admin-panel">
              <div className="admin-panel-head">
                <h2>Firestore Sync &amp; JSON Backups</h2>
              </div>
              <p style={{ margin: "0 0 10px" }}>
                Signed in as <strong>{authUser.email}</strong>. You can force-sync defaults to Firestore, export a JSON
                backup, or import a backup file.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                <button
                  type="button"
                  className="btn-2010-primary"
                  onClick={async () => {
                    await seedPortfolioToFirestore(portfolio, defaultMarkdownBySlug);
                    setSyncStatus("synced");
                    showToast("Synced all data and case studies to Firestore.");
                  }}
                >
                  Sync Current State to Firestore
                </button>
                <button
                  type="button"
                  className="btn-2010-secondary btn-sm"
                  onClick={() => {
                    const blob = new Blob([JSON.stringify({ ...portfolio, contactLeads: leads }, null, 2)], {
                      type: "application/json",
                    });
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
                  className="btn-2010-secondary btn-sm"
                  onClick={() => fileInputImportJsonRef.current?.click()}
                >
                  Import JSON Backup...
                </button>
                <button
                  type="button"
                  className="admin-btn-danger"
                  onClick={async () => {
                    if (confirm("Reset live Firestore & local state back to repository defaults?")) {
                      resetPortfolioData();
                      await seedPortfolioToFirestore(initialPortfolioData, defaultMarkdownBySlug);
                      setPortfolio(initialPortfolioData);
                      showToast("Reset live Firestore to defaults.");
                    }
                  }}
                >
                  Reset Live Site to Defaults
                </button>
              </div>
            </div>

            <div className="admin-panel">
              <div className="admin-panel-head">
                <h2>Account &amp; Password</h2>
              </div>
              <p style={{ margin: "0 0 10px" }}>
                Authentication is managed by Firebase Auth for <code>{authUser.email}</code>.
              </p>
              <button
                type="button"
                className="btn-2010-secondary btn-sm"
                onClick={async () => {
                  const auth = getFirebaseAuth();
                  if (!auth || !authUser.email) return;
                  await sendPasswordResetEmail(auth, authUser.email);
                  showToast(`Password reset email sent to ${authUser.email}.`);
                }}
              >
                Send Password Reset Email
              </button>
            </div>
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
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const slug = editingProject.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-");
                    const customMd = { ...portfolio.customMarkdown };
                    if (!editingProject.isNew && editingProject.originalSlug && editingProject.originalSlug !== slug) {
                      delete customMd[editingProject.originalSlug];
                      try {
                        await deleteProjectMarkdownFromFirestore(editingProject.originalSlug);
                      } catch {
                        // ignore if doc didn't exist
                      }
                    }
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

                    if (editingProject.markdown.trim()) {
                      try {
                        await saveProjectMarkdownToFirestore(slug, editingProject.markdown);
                      } catch {
                        // persistUpdate will report sync state
                      }
                    }

                    await persistUpdate(updated, "Project saved live.");
                    setEditingProject(null);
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
                        className="btn-2010-secondary btn-sm"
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
                    <button type="button" className="btn-2010-secondary btn-sm" onClick={() => setEditingProject(null)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn-2010-primary" disabled={isSaving}>
                      {isSaving ? "Saving..." : "Save Project"}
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
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const exists = portfolio.skills.some((s) => s.id === editingSkill.id);
                    const updatedSkills = exists
                      ? portfolio.skills.map((s) => (s.id === editingSkill.id ? editingSkill : s))
                      : [...portfolio.skills, editingSkill];
                    const updated = { ...portfolio, skills: updatedSkills };
                    await persistUpdate(updated, "Skill saved live.");
                    setEditingSkill(null);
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
                        className="btn-2010-secondary btn-sm"
                        onClick={() => fileInputSkillRef.current?.click()}
                      >
                        Upload...
                      </button>
                    </div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                    <button type="button" className="btn-2010-secondary btn-sm" onClick={() => setEditingSkill(null)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn-2010-primary" disabled={isSaving}>
                      {isSaving ? "Saving..." : "Save Skill"}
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
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const exists = portfolio.experience.some((x) => x.id === editingExp.id);
                    const updatedExp = exists
                      ? portfolio.experience.map((x) => (x.id === editingExp.id ? editingExp : x))
                      : [...portfolio.experience, editingExp];
                    const updated = { ...portfolio, experience: updatedExp };
                    await persistUpdate(updated, "Experience saved live.");
                    setEditingExp(null);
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
                    <button type="button" className="btn-2010-secondary btn-sm" onClick={() => setEditingExp(null)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn-2010-primary" disabled={isSaving}>
                      {isSaving ? "Saving..." : "Save Role"}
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
