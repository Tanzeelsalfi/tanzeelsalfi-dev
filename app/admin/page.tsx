"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Lock,
  LogOut,
  FolderPlus,
  SquarePen,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Eye,
  Megaphone,
  User,
  ShieldCheck,
  Plus,
  ExternalLink,
  ArrowLeft,
  Upload,
  Database,
  Code,
  Sparkles,
  Wrench,
  Briefcase,
  GraduationCap,
  Inbox,
  FileText,
  Activity,
} from "lucide-react";
import {
  PortfolioData,
  FeaturedProject,
  ArchiveProject,
  SkillItem,
  ExperienceItem,
  getPortfolioData,
  savePortfolioData,
  resetPortfolioData,
} from "@/lib/portfolio-data";

const AUTH_KEY = "ts_portfolio_admin_auth";

async function hashPassword(input: string) {
  const enc = new TextEncoder().encode(input);
  const buf = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [username, setUsername] = useState<string>("admin");
  const [password, setPassword] = useState<string>("");
  const [authError, setAuthError] = useState<string>("");
  const [rememberSession, setRememberSession] = useState<boolean>(true);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  const [portfolio, setPortfolio] = useState<PortfolioData>(getPortfolioData());
  const [activeTab, setActiveTab] = useState<
    "overview" | "projects" | "skills" | "experience" | "inbox" | "profile" | "banner" | "settings"
  >("overview");
  const [toastMessage, setToastMessage] = useState<string>("");

  const fileInputProfileRef = useRef<HTMLInputElement>(null);
  const fileInputProjectRef = useRef<HTMLInputElement>(null);
  const fileInputSkillRef = useRef<HTMLInputElement>(null);
  const fileInputResumeRef = useRef<HTMLInputElement>(null);

  const [editingProject, setEditingProject] = useState<{
    isNew: boolean;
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
  } | null>(null);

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
      // ignore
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
      const hashed = await hashPassword(p);
      const validUser = u === "admin" || u === "tanzeel" || u === "tanzeelsalfi";
      const validPass =
        p === "tabish@33" ||
        hashed === "265f28990a9b3498a2c8ae811dc3f4eaa7640d4b8c6445bab77b028e7d1837da";

      if (validUser && validPass) {
        const session = { authenticated: true, username, expires: Date.now() + 864e5 };
        (rememberSession ? localStorage : sessionStorage).setItem(AUTH_KEY, JSON.stringify(session));
        setIsAuthenticated(true);
        setPortfolio(getPortfolioData());
      } else {
        setAuthError("Invalid username or password");
      }
    } catch {
      setAuthError("Authentication failed. Please try again.");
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
    if (!confirm(`Are you sure you want to delete project "${slug}"?`)) return;
    let feat = [...portfolio.featured];
    let proj = [...portfolio.projects];
    if (isFeatured) {
      feat = feat.filter((p) => p.slug !== slug);
    } else {
      proj = proj.filter((p) => p.slug !== slug);
    }
    const updated = { ...portfolio, featured: feat, projects: proj };
    setPortfolio(updated);
    savePortfolioData(updated);
    showToast(`Project "${slug}" deleted.`);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#111110] text-[#f4f0e8] flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md bg-[#1c1c1a] border border-[#2e2e2a] rounded-2xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex p-3 rounded-full bg-[#e25b42]/10 text-[#e25b42] mb-2 border border-[#e25b42]/20">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Admin Portal</h1>
            <p className="text-sm text-[#9c978e]">Enter credentials to manage your portfolio</p>
          </div>

          {authError && (
            <div className="flex items-center gap-2 p-3 text-xs bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#9c978e] uppercase tracking-wider mb-1.5">
                Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#e25b42] transition-colors"
                placeholder="admin"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#9c978e] uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#e25b42] transition-colors"
                placeholder="••••••••••••"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-[#9c978e]">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberSession}
                  onChange={(e) => setRememberSession(e.target.checked)}
                  className="rounded border-[#2e2e2a] bg-[#111110] text-[#e25b42] focus:ring-0"
                />
                Remember login session
              </label>
            </div>
            <button
              type="submit"
              disabled={isVerifying}
              className="w-full py-3 px-4 bg-[#e25b42] hover:bg-[#c94931] text-white text-sm font-semibold rounded-lg shadow-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4" />
              {isVerifying ? "Verifying credentials..." : "Authenticate & Access Admin"}
            </button>
          </form>

          <div className="pt-4 border-t border-[#2e2e2a] text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-[#9c978e] hover:text-[#f4f0e8] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Return to Portfolio Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const unreadLeadsCount = portfolio.contactLeads.filter((l) => !l.read).length;

  return (
    <div className="min-h-screen bg-[#111110] text-[#f4f0e8] flex flex-col font-sans">
      {/* Hidden file inputs for uploads */}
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
              showToast("Profile picture uploaded!");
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
              showToast("Resume document uploaded!");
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
              showToast("Project graphic uploaded!");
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
              showToast("Skill icon uploaded!");
            }
          };
          reader.readAsDataURL(file);
        }}
        accept="image/*"
        className="hidden"
      />

      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 py-3 px-4 bg-[#e25b42] text-white text-sm font-semibold rounded-xl shadow-2xl animate-bounce">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Admin Header */}
      <header className="border-b border-[#2e2e2a] bg-[#181816] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-lg bg-[#e25b42]/10 text-[#e25b42] border border-[#e25b42]/20">
              <Lock className="w-5 h-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold">Admin Controller</h1>
                <span className="px-2 py-0.5 text-[10px] font-bold tracking-widest bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded uppercase">
                  SECURE SESSION
                </span>
              </div>
              <p className="text-xs text-[#9c978e]">Managing portfolio projects, skills, history & contact leads</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="px-3.5 py-2 rounded-lg bg-[#1c1c1a] border border-[#2e2e2a] hover:border-[#e25b42] text-xs font-semibold text-[#f4f0e8] transition-colors flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4" /> View Site <ExternalLink className="w-3 h-3 opacity-60" />
            </Link>
            <button
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-lg bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-xs font-semibold text-rose-300 transition-colors flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>

        {/* Tab navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 border-t border-[#2e2e2a]/50 text-xs font-semibold overflow-x-auto">
          {[
            { id: "overview", label: "Overview", icon: Activity },
            { id: "projects", label: `Projects (${portfolio.featured.length + portfolio.projects.length})`, icon: FolderPlus },
            { id: "skills", label: `Skills & Tech (${portfolio.skills.length})`, icon: Wrench },
            { id: "experience", label: "History & Education", icon: Briefcase },
            { id: "inbox", label: "Leads Inbox", icon: Inbox, badge: unreadLeadsCount },
            { id: "profile", label: "Profile & Hero", icon: User },
            { id: "banner", label: "Ads Banner", icon: Megaphone },
            { id: "settings", label: "Security & Data", icon: Database },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-3 px-3.5 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap ${
                  isActive ? "border-[#e25b42] text-[#e25b42]" : "border-transparent text-[#9c978e] hover:text-[#f4f0e8]"
                }`}
              >
                <Icon className="w-4 h-4" /> {tab.label}
                {tab.badge && tab.badge > 0 ? (
                  <span className="px-1.5 py-0.2 bg-[#e25b42] text-white text-[10px] rounded-full font-bold">
                    {tab.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full">
        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="space-y-8">
            <div className="bg-[#181816] p-6 rounded-2xl border border-[#2e2e2a] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold">Welcome back, {portfolio.profile.name} 👋</h2>
                <p className="text-xs text-[#9c978e]">
                  Status: <span className="text-emerald-400 font-semibold">{portfolio.profile.availabilityStatus}</span> · {portfolio.profile.location}
                </p>
              </div>
              <button
                onClick={() => setActiveTab("projects")}
                className="py-2.5 px-4 bg-[#e25b42] hover:bg-[#c94931] text-white text-xs font-bold rounded-xl shadow transition-colors flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> New Project
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div
                onClick={() => setActiveTab("projects")}
                className="bg-[#181816] border border-[#2e2e2a] hover:border-[#e25b42]/50 p-5 rounded-2xl cursor-pointer transition-all space-y-2"
              >
                <div className="flex items-center justify-between text-[#9c978e]">
                  <span className="text-xs font-semibold uppercase tracking-wider">Total Projects</span>
                  <FolderPlus className="w-5 h-5 text-[#e25b42]" />
                </div>
                <div className="text-3xl font-extrabold">{portfolio.featured.length + portfolio.projects.length}</div>
                <p className="text-[11px] text-[#9c978e]">
                  {portfolio.featured.length} featured · {portfolio.projects.length} archive
                </p>
              </div>

              <div
                onClick={() => setActiveTab("skills")}
                className="bg-[#181816] border border-[#2e2e2a] hover:border-[#e25b42]/50 p-5 rounded-2xl cursor-pointer transition-all space-y-2"
              >
                <div className="flex items-center justify-between text-[#9c978e]">
                  <span className="text-xs font-semibold uppercase tracking-wider">Skills &amp; Tools</span>
                  <Wrench className="w-5 h-5 text-amber-400" />
                </div>
                <div className="text-3xl font-extrabold">{portfolio.skills.length}</div>
                <p className="text-[11px] text-[#9c978e]">Active tech stack skills</p>
              </div>

              <div
                onClick={() => setActiveTab("inbox")}
                className="bg-[#181816] border border-[#2e2e2a] hover:border-[#e25b42]/50 p-5 rounded-2xl cursor-pointer transition-all space-y-2"
              >
                <div className="flex items-center justify-between text-[#9c978e]">
                  <span className="text-xs font-semibold uppercase tracking-wider">Contact Leads</span>
                  <Inbox className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="text-3xl font-extrabold">{portfolio.contactLeads.length}</div>
                <p className="text-[11px] text-[#9c978e]">
                  {unreadLeadsCount > 0 ? `${unreadLeadsCount} unread message(s)` : "All caught up"}
                </p>
              </div>

              <div
                onClick={() => setActiveTab("banner")}
                className="bg-[#181816] border border-[#2e2e2a] hover:border-[#e25b42]/50 p-5 rounded-2xl cursor-pointer transition-all space-y-2"
              >
                <div className="flex items-center justify-between text-[#9c978e]">
                  <span className="text-xs font-semibold uppercase tracking-wider">Ads Banner</span>
                  <Megaphone className="w-5 h-5 text-sky-400" />
                </div>
                <div className="text-xl font-extrabold">
                  {portfolio.banner.enabled ? (
                    <span className="text-emerald-400">ACTIVE</span>
                  ) : (
                    <span className="text-[#9c978e]">DISABLED</span>
                  )}
                </div>
                <p className="text-[11px] text-[#9c978e]">Top site promo callout</p>
              </div>
            </div>

            {/* Recent Leads */}
            <div className="bg-[#181816] border border-[#2e2e2a] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold flex items-center gap-2">
                  <Inbox className="w-4 h-4 text-[#e25b42]" /> Recent Contact Form Leads
                </h3>
                <button onClick={() => setActiveTab("inbox")} className="text-xs text-[#e25b42] hover:underline font-semibold">
                  View all in Inbox →
                </button>
              </div>
              {portfolio.contactLeads.length === 0 ? (
                <p className="text-xs text-[#9c978e] py-4">No contact messages received yet.</p>
              ) : (
                <div className="divide-y divide-[#2e2e2a]">
                  {portfolio.contactLeads.slice(0, 3).map((lead) => (
                    <div key={lead.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-bold text-[#f4f0e8]">{lead.name}</span>{" "}
                        <span className="text-[#9c978e]">({lead.email})</span>
                        <p className="text-[#9c978e] line-clamp-1 mt-0.5">{lead.message}</p>
                      </div>
                      <span className="text-[11px] text-[#9c978e] shrink-0">{lead.date}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* PROJECTS TAB */}
        {activeTab === "projects" && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#181816] p-6 rounded-2xl border border-[#2e2e2a]">
              <div>
                <h2 className="text-xl font-bold">Projects Management</h2>
                <p className="text-xs text-[#9c978e] mt-1">
                  Add, edit, or remove featured case studies, upload project graphics, edit links, and write markdown articles.
                </p>
              </div>
              <button
                onClick={() =>
                  setEditingProject({
                    isNew: true,
                    type: "projects",
                    name: "",
                    slug: "",
                    kindOrType: "AI backend service",
                    copyOrText: "",
                    stack: "FastAPI · Python · PostgreSQL",
                    image: "/projects/predictx-removebg-preview.png",
                    href: "",
                    markdown: "",
                  })
                }
                className="py-2.5 px-4 bg-[#e25b42] hover:bg-[#c94931] text-white text-xs font-bold rounded-xl shadow-lg transition-colors flex items-center gap-2 self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" /> Add New Project
              </button>
            </div>

            {/* Featured Showcase */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#9c978e] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#e25b42]" /> Featured Showcase Projects ({portfolio.featured.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {portfolio.featured.map((p) => (
                  <div
                    key={p.slug}
                    className="bg-[#181816] border border-[#2e2e2a] rounded-xl p-5 space-y-4 flex flex-col justify-between hover:border-[#e25b42]/40 transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono px-2 py-0.5 bg-[#e25b42]/10 text-[#e25b42] rounded font-bold">
                          FEATURED {p.index}
                        </span>
                        <span className="text-xs text-[#9c978e] truncate max-w-[150px]">{p.type}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-12 h-12 rounded-lg object-cover bg-[#111110] border border-[#2e2e2a]"
                        />
                        <div>
                          <h4 className="text-lg font-bold">{p.name}</h4>
                          <span className="text-[11px] text-[#9c978e] font-mono">/{p.slug}</span>
                        </div>
                      </div>
                      <p className="text-xs text-[#9c978e] line-clamp-2">{p.copy}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {p.stack.map((s) => (
                          <span
                            key={s}
                            className="text-[10px] px-2 py-0.5 bg-[#111110] border border-[#2e2e2a] rounded text-[#f4f0e8]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="pt-3 border-t border-[#2e2e2a] flex items-center justify-between">
                      <Link
                        href={`/projects/${p.slug}`}
                        target="_blank"
                        className="text-xs text-[#9c978e] hover:text-[#f4f0e8] inline-flex items-center gap-1"
                      >
                        View case study <ExternalLink className="w-3 h-3" />
                      </Link>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setEditingProject({
                              isNew: false,
                              type: "featured",
                              index: p.index,
                              name: p.name,
                              slug: p.slug,
                              kindOrType: p.type,
                              copyOrText: p.copy,
                              stack: p.stack.join(" · "),
                              image: p.image,
                              href: p.href || "",
                              markdown: portfolio.customMarkdown[p.slug] || p.copy,
                            })
                          }
                          className="p-2 rounded-lg bg-[#111110] border border-[#2e2e2a] hover:border-[#e25b42] text-xs font-medium transition-colors flex items-center gap-1"
                        >
                          <SquarePen className="w-3.5 h-3.5 text-[#e25b42]" /> Edit
                        </button>
                        <button
                          onClick={() => handleDeleteProject(p.slug, true)}
                          className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-300 text-xs font-medium transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* General Archive Index */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#9c978e] flex items-center gap-2">
                <Code className="w-4 h-4 text-[#9c978e]" /> General Project Index ({portfolio.projects.length})
              </h3>
              <div className="bg-[#181816] border border-[#2e2e2a] rounded-xl overflow-hidden">
                <div className="divide-y divide-[#2e2e2a]">
                  {portfolio.projects.map((p) => (
                    <div
                      key={p.slug}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#111110]/50 transition-colors"
                    >
                      <div className="flex items-start gap-3 max-w-xl">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-10 h-10 rounded-lg object-cover bg-[#111110] border border-[#2e2e2a] shrink-0 mt-0.5"
                        />
                        <div className="space-y-1">
                          <div className="flex items-center gap-3">
                            <h4 className="font-bold text-base">{p.name}</h4>
                            <span className="text-xs px-2 py-0.5 bg-[#111110] border border-[#2e2e2a] rounded text-[#9c978e]">
                              {p.kind}
                            </span>
                          </div>
                          <p className="text-xs text-[#9c978e] line-clamp-1">{p.text}</p>
                          <p className="text-[11px] text-[#e25b42]">{p.stack}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 self-end sm:self-center">
                        {p.href && (
                          <a
                            href={p.href}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-lg bg-[#111110] border border-[#2e2e2a] hover:border-[#e25b42] text-xs font-medium transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          onClick={() =>
                            setEditingProject({
                              isNew: false,
                              type: "projects",
                              name: p.name,
                              slug: p.slug,
                              kindOrType: p.kind,
                              copyOrText: p.text,
                              stack: p.stack,
                              image: p.image,
                              href: p.href || "",
                              markdown: portfolio.customMarkdown[p.slug] || p.text,
                            })
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#111110] border border-[#2e2e2a] hover:border-[#e25b42] text-xs font-semibold transition-colors flex items-center gap-1.5"
                        >
                          <SquarePen className="w-3.5 h-3.5 text-[#e25b42]" /> Edit Project
                        </button>
                        <button
                          onClick={() => handleDeleteProject(p.slug, false)}
                          className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-300 text-xs font-medium transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SKILLS TAB */}
        {activeTab === "skills" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#181816] p-6 rounded-2xl border border-[#2e2e2a]">
              <div>
                <h2 className="text-xl font-bold">Tools &amp; Skills Stack Manager</h2>
                <p className="text-xs text-[#9c978e] mt-1">
                  Add new technologies, change skill categories, or upload custom icons for your interactive grid.
                </p>
              </div>
              <button
                onClick={() =>
                  setEditingSkill({
                    id: `skill-${Date.now()}`,
                    name: "",
                    category: "AI & Backend",
                    icon: "fastapi.svg",
                  })
                }
                className="py-2.5 px-4 bg-[#e25b42] hover:bg-[#c94931] text-white text-xs font-bold rounded-xl shadow-lg transition-colors flex items-center gap-2 self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" /> Add New Skill
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {portfolio.skills.map((skill) => (
                <div
                  key={skill.id}
                  className="bg-[#181816] border border-[#2e2e2a] rounded-xl p-3 space-y-3 flex flex-col justify-between hover:border-[#e25b42]/40 transition-colors"
                >
                  <div className="space-y-2 text-center">
                    <img
                      src={
                        skill.icon.startsWith("data:") || skill.icon.startsWith("/") || skill.icon.startsWith("http")
                          ? skill.icon
                          : `/skills/${skill.icon}`
                      }
                      alt={skill.name}
                      className="w-10 h-10 mx-auto object-contain"
                    />
                    <div>
                      <h4 className="font-bold text-xs truncate">{skill.name}</h4>
                      <span className="text-[10px] text-[#9c978e]">{skill.category}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-1 pt-2 border-t border-[#2e2e2a]">
                    <button
                      onClick={() => setEditingSkill(skill)}
                      className="p-1.5 rounded hover:bg-[#2e2e2a] text-xs text-[#9c978e] hover:text-[#f4f0e8]"
                    >
                      <SquarePen className="w-3 h-3 text-[#e25b42]" />
                    </button>
                    <button
                      onClick={() => {
                        if (!confirm("Are you sure you want to delete this skill?")) return;
                        const updated = {
                          ...portfolio,
                          skills: portfolio.skills.filter((s) => s.id !== skill.id),
                        };
                        setPortfolio(updated);
                        savePortfolioData(updated);
                        showToast("Skill deleted.");
                      }}
                      className="p-1.5 rounded hover:bg-rose-500/20 text-xs text-rose-300"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* EXPERIENCE TAB */}
        {activeTab === "experience" && (
          <div className="space-y-8 max-w-4xl">
            <div className="bg-[#181816] p-6 rounded-2xl border border-[#2e2e2a] flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">Work Experience Timeline</h2>
                <p className="text-xs text-[#9c978e] mt-1">Manage job roles, companies, dates, and bullet highlights.</p>
              </div>
              <button
                onClick={() =>
                  setEditingExp({
                    id: `exp-${Date.now()}`,
                    company: "",
                    role: "",
                    period: "2026 — Present",
                    highlights: ["Added key feature", "Improved system reliability"],
                  })
                }
                className="py-2.5 px-4 bg-[#e25b42] hover:bg-[#c94931] text-white text-xs font-bold rounded-xl shadow transition-colors flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Role
              </button>
            </div>

            <div className="space-y-4">
              {portfolio.experience.map((exp) => (
                <div key={exp.id} className="bg-[#181816] border border-[#2e2e2a] rounded-xl p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#2e2e2a] pb-3">
                    <div>
                      <span className="text-xs text-[#e25b42] font-semibold">{exp.period}</span>
                      <h3 className="text-base font-bold">{exp.role}</h3>
                      <p className="text-xs text-[#9c978e]">{exp.company}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditingExp(exp)}
                        className="py-1.5 px-3 rounded-lg bg-[#111110] border border-[#2e2e2a] hover:border-[#e25b42] text-xs font-semibold flex items-center gap-1"
                      >
                        <SquarePen className="w-3.5 h-3.5 text-[#e25b42]" /> Edit
                      </button>
                      <button
                        onClick={() => {
                          if (!confirm("Delete this work experience entry?")) return;
                          const updated = {
                            ...portfolio,
                            experience: portfolio.experience.filter((e) => e.id !== exp.id),
                          };
                          setPortfolio(updated);
                          savePortfolioData(updated);
                          showToast("Experience entry deleted.");
                        }}
                        className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#9c978e]">
                    {exp.highlights.map((hl, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#e25b42] font-bold">•</span>
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Education section */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                savePortfolioData(portfolio);
                showToast("Education details updated!");
              }}
              className="bg-[#181816] p-6 rounded-2xl border border-[#2e2e2a] space-y-4"
            >
              <h3 className="text-lg font-bold flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#e25b42]" /> Education Credential
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">Degree Title</label>
                  <input
                    type="text"
                    required
                    value={portfolio.education.degree}
                    onChange={(e) =>
                      setPortfolio({ ...portfolio, education: { ...portfolio.education, degree: e.target.value } })
                    }
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">University / Institute</label>
                  <input
                    type="text"
                    required
                    value={portfolio.education.school}
                    onChange={(e) =>
                      setPortfolio({ ...portfolio, education: { ...portfolio.education, school: e.target.value } })
                    }
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">Years / Period</label>
                  <input
                    type="text"
                    required
                    value={portfolio.education.period}
                    onChange={(e) =>
                      setPortfolio({ ...portfolio, education: { ...portfolio.education, period: e.target.value } })
                    }
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">Badge Mark / Initials</label>
                  <input
                    type="text"
                    required
                    value={portfolio.education.mark}
                    onChange={(e) =>
                      setPortfolio({ ...portfolio, education: { ...portfolio.education, mark: e.target.value } })
                    }
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                    placeholder="CS"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="py-2.5 px-4 bg-[#e25b42] hover:bg-[#c94931] text-white text-xs font-bold rounded-xl shadow transition-colors flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" /> Save Education
                </button>
              </div>
            </form>
          </div>
        )}

        {/* INBOX TAB */}
        {activeTab === "inbox" && (
          <div className="space-y-6 max-w-4xl">
            <div className="bg-[#181816] p-6 rounded-2xl border border-[#2e2e2a] flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Contact Inbox Leads ({portfolio.contactLeads.length})</h2>
                <p className="text-xs text-[#9c978e] mt-1">
                  Messages submitted by recruiters and clients through your portfolio contact form.
                </p>
              </div>
            </div>

            {portfolio.contactLeads.length === 0 ? (
              <div className="bg-[#181816] border border-[#2e2e2a] rounded-2xl p-12 text-center text-[#9c978e]">
                <Inbox className="w-10 h-10 mx-auto text-[#2e2e2a] mb-2" />
                <p>Your inbox is empty. Contact form submissions will appear here!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {portfolio.contactLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className={`bg-[#181816] border rounded-xl p-5 space-y-3 transition-colors ${
                      lead.read ? "border-[#2e2e2a] opacity-80" : "border-[#e25b42]/50 bg-[#1c1a18]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-sm">{lead.name}</h3>
                          <a href={`mailto:${lead.email}`} className="text-xs text-[#e25b42] hover:underline font-mono">
                            {lead.email}
                          </a>
                        </div>
                        <span className="text-[11px] text-[#9c978e]">{lead.date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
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
                          className="py-1 px-2.5 rounded bg-[#111110] border border-[#2e2e2a] text-[11px] text-[#9c978e] hover:text-[#f4f0e8]"
                        >
                          {lead.read ? "Mark Unread" : "Mark Read"}
                        </button>
                        <button
                          onClick={() => {
                            const updated = {
                              ...portfolio,
                              contactLeads: portfolio.contactLeads.filter((l) => l.id !== lead.id),
                            };
                            setPortfolio(updated);
                            savePortfolioData(updated);
                            showToast("Message deleted.");
                          }}
                          className="p-1.5 rounded bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-[#f4f0e8] bg-[#111110] p-3 rounded-lg border border-[#2e2e2a]/50 whitespace-pre-wrap">
                      {lead.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROFILE TAB */}
        {activeTab === "profile" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              savePortfolioData(portfolio);
              showToast("Profile & Hero details saved successfully!");
            }}
            className="space-y-6 max-w-4xl"
          >
            <div className="bg-[#181816] p-6 rounded-2xl border border-[#2e2e2a] space-y-6">
              <div>
                <h2 className="text-xl font-bold">Profile, Hero &amp; Résumé Details</h2>
                <p className="text-xs text-[#9c978e] mt-1">
                  Update your availability status, profile picture, hero text, résumé link, and social links.
                </p>
              </div>

              {/* Profile Photo */}
              <div className="p-4 bg-[#111110] border border-[#2e2e2a] rounded-xl space-y-3">
                <label className="block text-xs font-semibold text-[#9c978e] uppercase tracking-wider">
                  Profile Picture Upload
                </label>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <img
                    src={portfolio.profile.profileImage}
                    alt="Profile preview"
                    className="w-20 h-20 rounded-2xl object-cover border-2 border-[#e25b42]/30 shadow-md shrink-0 bg-[#181816]"
                  />
                  <div className="space-y-2 flex-1 w-full">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputProfileRef.current?.click()}
                        className="py-2 px-3 bg-[#e25b42] hover:bg-[#c94931] text-white text-xs font-semibold rounded-lg shadow transition-colors flex items-center gap-1.5"
                      >
                        <Upload className="w-3.5 h-3.5" /> Upload Photo from Computer
                      </button>
                      <span className="text-xs text-[#9c978e]">or enter path below</span>
                    </div>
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
                      className="w-full bg-[#181816] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                      placeholder="/profile/tanzeel-salfi.jpeg"
                    />
                  </div>
                </div>
              </div>

              {/* Resume */}
              <div className="p-4 bg-[#111110] border border-[#2e2e2a] rounded-xl space-y-3">
                <label className="block text-xs font-semibold text-[#9c978e] uppercase tracking-wider">
                  Résumé Document (PDF / File)
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputResumeRef.current?.click()}
                    className="py-2 px-3 bg-[#181816] border border-[#2e2e2a] hover:border-[#e25b42] text-xs font-semibold rounded-lg text-[#f4f0e8] transition-colors flex items-center gap-1.5 shrink-0"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#e25b42]" /> Upload Résumé File
                  </button>
                  <input
                    type="text"
                    value={portfolio.profile.resumeUrl}
                    onChange={(e) =>
                      setPortfolio({
                        ...portfolio,
                        profile: { ...portfolio.profile, resumeUrl: e.target.value },
                      })
                    }
                    className="flex-1 bg-[#181816] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                    placeholder="#contact or https://.../resume.pdf"
                  />
                </div>
              </div>

              {/* Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase tracking-wider mb-2">
                    Availability Status Message
                  </label>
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
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#e25b42]"
                    placeholder="Available for ambitious builds"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase tracking-wider mb-2">
                    Location Label
                  </label>
                  <input
                    type="text"
                    required
                    value={portfolio.profile.location}
                    onChange={(e) =>
                      setPortfolio({
                        ...portfolio,
                        profile: { ...portfolio.profile, location: e.target.value },
                      })
                    }
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#e25b42]"
                    placeholder="Based in Kashmir, India"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase tracking-wider mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={portfolio.profile.name}
                    onChange={(e) =>
                      setPortfolio({
                        ...portfolio,
                        profile: { ...portfolio.profile, name: e.target.value },
                      })
                    }
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#e25b42]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase tracking-wider mb-2">
                    Role Tagline
                  </label>
                  <input
                    type="text"
                    required
                    value={portfolio.profile.role}
                    onChange={(e) =>
                      setPortfolio({
                        ...portfolio,
                        profile: { ...portfolio.profile, role: e.target.value },
                      })
                    }
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#e25b42]"
                    placeholder="AI / BACKEND ENGINEER"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#9c978e] uppercase tracking-wider mb-2">
                  Hero Title / Headline
                </label>
                <textarea
                  rows={2}
                  required
                  value={portfolio.profile.heroTitle}
                  onChange={(e) =>
                    setPortfolio({
                      ...portfolio,
                      profile: { ...portfolio.profile, heroTitle: e.target.value },
                    })
                  }
                  className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#e25b42]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#9c978e] uppercase tracking-wider mb-2">
                  Hero Biography Summary
                </label>
                <textarea
                  rows={3}
                  required
                  value={portfolio.profile.heroBio}
                  onChange={(e) =>
                    setPortfolio({
                      ...portfolio,
                      profile: { ...portfolio.profile, heroBio: e.target.value },
                    })
                  }
                  className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#e25b42]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-[#2e2e2a]">
                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase tracking-wider mb-2">
                    Contact / Recipient Email
                  </label>
                  <input
                    type="email"
                    value={portfolio.profile.email || ""}
                    onChange={(e) =>
                      setPortfolio({
                        ...portfolio,
                        profile: { ...portfolio.profile, email: e.target.value },
                      })
                    }
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#e25b42]"
                    placeholder="tabish.bsr999@gmail.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase tracking-wider mb-2">
                    GitHub Profile Link
                  </label>
                  <input
                    type="text"
                    value={portfolio.profile.githubUrl}
                    onChange={(e) =>
                      setPortfolio({
                        ...portfolio,
                        profile: { ...portfolio.profile, githubUrl: e.target.value },
                      })
                    }
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#e25b42]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase tracking-wider mb-2">
                    LinkedIn Profile Link
                  </label>
                  <input
                    type="text"
                    value={portfolio.profile.linkedinUrl}
                    onChange={(e) =>
                      setPortfolio({
                        ...portfolio,
                        profile: { ...portfolio.profile, linkedinUrl: e.target.value },
                      })
                    }
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#e25b42]"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  className="py-3 px-6 bg-[#e25b42] hover:bg-[#c94931] text-white text-xs font-bold rounded-xl shadow-lg transition-colors flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" /> Save Profile Details
                </button>
              </div>
            </div>
          </form>
        )}

        {/* BANNER TAB */}
        {activeTab === "banner" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              savePortfolioData(portfolio);
              showToast("Announcement & Ad banner updated!");
            }}
            className="space-y-6 max-w-4xl"
          >
            <div className="bg-[#181816] p-6 rounded-2xl border border-[#2e2e2a] space-y-6">
              <div>
                <h2 className="text-xl font-bold">Ads &amp; Announcement Banner</h2>
                <p className="text-xs text-[#9c978e] mt-1">
                  Configure top-of-page announcement or ad banners for promotions, availability, or sponsored items.
                </p>
              </div>

              <div className="p-4 bg-[#111110] border border-[#2e2e2a] rounded-xl flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-sm font-bold">Enable Top Announcement / Ad Banner</span>
                  <p className="text-xs text-[#9c978e]">Displays a prominent callout bar above the site navigation.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={portfolio.banner.enabled}
                    onChange={(e) =>
                      setPortfolio({
                        ...portfolio,
                        banner: { ...portfolio.banner, enabled: e.target.checked },
                      })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-[#2e2e2a] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#e25b42]"></div>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">Badge Text</label>
                  <input
                    type="text"
                    value={portfolio.banner.badgeText}
                    onChange={(e) =>
                      setPortfolio({
                        ...portfolio,
                        banner: { ...portfolio.banner, badgeText: e.target.value },
                      })
                    }
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                    placeholder="ANNOUNCEMENT"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">Message Text</label>
                  <input
                    type="text"
                    value={portfolio.banner.message}
                    onChange={(e) =>
                      setPortfolio({
                        ...portfolio,
                        banner: { ...portfolio.banner, message: e.target.value },
                      })
                    }
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">Link Label</label>
                  <input
                    type="text"
                    value={portfolio.banner.linkText}
                    onChange={(e) =>
                      setPortfolio({
                        ...portfolio,
                        banner: { ...portfolio.banner, linkText: e.target.value },
                      })
                    }
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">Link URL</label>
                  <input
                    type="text"
                    value={portfolio.banner.linkUrl}
                    onChange={(e) =>
                      setPortfolio({
                        ...portfolio,
                        banner: { ...portfolio.banner, linkUrl: e.target.value },
                      })
                    }
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="py-2.5 px-4 bg-[#e25b42] hover:bg-[#c94931] text-white text-xs font-bold rounded-xl shadow transition-colors flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" /> Save Banner Settings
                </button>
              </div>
            </div>
          </form>
        )}

        {/* SETTINGS TAB */}
        {activeTab === "settings" && (
          <div className="space-y-6 max-w-4xl">
            <div className="bg-[#181816] p-6 rounded-2xl border border-[#2e2e2a] space-y-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Database className="w-5 h-5 text-[#e25b42]" /> Portfolio Storage &amp; Security
              </h2>
              <p className="text-xs text-[#9c978e]">
                All edits made in this controller are persisted to your browser storage. You can restore default portfolio data or export it anytime.
              </p>

              <div className="pt-4 border-t border-[#2e2e2a] flex flex-wrap gap-4">
                <button
                  onClick={() => {
                    if (confirm("Reset portfolio to original default data? Any custom edits will be lost.")) {
                      resetPortfolioData();
                      setPortfolio(getPortfolioData());
                      showToast("Portfolio reset to defaults.");
                    }
                  }}
                  className="py-2.5 px-4 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-300 text-xs font-bold rounded-xl transition-colors"
                >
                  Reset Portfolio to Defaults
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: EDIT PROJECT */}
        {editingProject && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#181816] border border-[#2e2e2a] rounded-2xl max-w-2xl w-full p-6 space-y-4 my-8">
              <div className="flex items-center justify-between border-b border-[#2e2e2a] pb-3">
                <h3 className="text-lg font-bold">
                  {editingProject.isNew ? "Add New Project" : `Edit Project: ${editingProject.name}`}
                </h3>
                <button
                  onClick={() => setEditingProject(null)}
                  className="text-[#9c978e] hover:text-[#f4f0e8] text-sm"
                >
                  ✕
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const slug = editingProject.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-");
                  const customMd = { ...portfolio.customMarkdown };
                  if (editingProject.markdown) {
                    customMd[slug] = editingProject.markdown;
                  }

                  if (editingProject.type === "featured") {
                    const stackArr = editingProject.stack
                      .split("·")
                      .map((s) => s.trim())
                      .filter(Boolean);
                    const newFeat: FeaturedProject = {
                      index: editingProject.index || `0${portfolio.featured.length + 1}`,
                      name: editingProject.name,
                      slug,
                      type: editingProject.kindOrType,
                      copy: editingProject.copyOrText,
                      stack: stackArr.length > 0 ? stackArr : ["AI", "Backend"],
                      image: editingProject.image,
                      markdown: `${slug}.md`,
                      href: editingProject.href || undefined,
                    };
                    const updated = {
                      ...portfolio,
                      featured: editingProject.isNew
                        ? [...portfolio.featured, newFeat]
                        : portfolio.featured.map((p) => (p.slug === editingProject.slug ? newFeat : p)),
                      customMarkdown: customMd,
                    };
                    setPortfolio(updated);
                    savePortfolioData(updated);
                  } else {
                    const newProj: ArchiveProject = {
                      name: editingProject.name,
                      slug,
                      kind: editingProject.kindOrType,
                      stack: editingProject.stack,
                      text: editingProject.copyOrText,
                      image: editingProject.image,
                      markdown: `${slug}.md`,
                      href: editingProject.href || undefined,
                    };
                    const updated = {
                      ...portfolio,
                      projects: editingProject.isNew
                        ? [...portfolio.projects, newProj]
                        : portfolio.projects.map((p) => (p.slug === editingProject.slug ? newProj : p)),
                      customMarkdown: customMd,
                    };
                    setPortfolio(updated);
                    savePortfolioData(updated);
                  }

                  setEditingProject(null);
                  showToast("Project saved successfully!");
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">Project Name</label>
                    <input
                      type="text"
                      required
                      value={editingProject.name}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          name: e.target.value,
                          slug: editingProject.isNew
                            ? e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-")
                            : editingProject.slug,
                        })
                      }
                      className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">URL Slug</label>
                    <input
                      type="text"
                      required
                      value={editingProject.slug}
                      onChange={(e) => setEditingProject({ ...editingProject, slug: e.target.value })}
                      className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:border-[#e25b42]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">
                      Category / Subtitle
                    </label>
                    <input
                      type="text"
                      required
                      value={editingProject.kindOrType}
                      onChange={(e) => setEditingProject({ ...editingProject, kindOrType: e.target.value })}
                      className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">
                      Tech Stack (dot-separated)
                    </label>
                    <input
                      type="text"
                      required
                      value={editingProject.stack}
                      onChange={(e) => setEditingProject({ ...editingProject, stack: e.target.value })}
                      className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                      placeholder="FastAPI · Python · PostgreSQL"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">
                    Short Description / Summary
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={editingProject.copyOrText}
                    onChange={(e) => setEditingProject({ ...editingProject, copyOrText: e.target.value })}
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">
                    Graphic / Image (Upload or URL)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      value={editingProject.image}
                      onChange={(e) => setEditingProject({ ...editingProject, image: e.target.value })}
                      className="flex-1 bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputProjectRef.current?.click()}
                      className="py-2 px-3 bg-[#2e2e2a] hover:bg-[#3e3e38] text-xs font-semibold rounded-lg flex items-center gap-1"
                    >
                      <Upload className="w-3.5 h-3.5" /> Upload
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">
                    Live Project Link (optional)
                  </label>
                  <input
                    type="text"
                    value={editingProject.href}
                    onChange={(e) => setEditingProject({ ...editingProject, href: e.target.value })}
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">
                    Custom Markdown Case Study (Optional)
                  </label>
                  <textarea
                    rows={6}
                    value={editingProject.markdown}
                    onChange={(e) => setEditingProject({ ...editingProject, markdown: e.target.value })}
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg p-3 text-xs font-mono focus:outline-none focus:border-[#e25b42]"
                    placeholder="# Project Case Study&#10;&#10;Detailed architecture overview..."
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#2e2e2a]">
                  <button
                    type="button"
                    onClick={() => setEditingProject(null)}
                    className="py-2 px-4 rounded-xl border border-[#2e2e2a] text-xs font-medium hover:bg-[#2e2e2a]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="py-2 px-4 bg-[#e25b42] hover:bg-[#c94931] text-white text-xs font-bold rounded-xl shadow transition-colors"
                  >
                    Save Project
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: EDIT SKILL */}
        {editingSkill && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-[#181816] border border-[#2e2e2a] rounded-2xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#2e2e2a] pb-3">
                <h3 className="text-lg font-bold">Edit Skill</h3>
                <button onClick={() => setEditingSkill(null)} className="text-[#9c978e] hover:text-[#f4f0e8] text-sm">
                  ✕
                </button>
              </div>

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
                  showToast("Skill saved successfully!");
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">Skill Name</label>
                  <input
                    type="text"
                    required
                    value={editingSkill.name}
                    onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })}
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">Category</label>
                  <input
                    type="text"
                    required
                    value={editingSkill.category}
                    onChange={(e) => setEditingSkill({ ...editingSkill, category: e.target.value })}
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                    placeholder="Language / Backend / AI model / Database"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">
                    Icon (File name or Upload)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      value={editingSkill.icon}
                      onChange={(e) => setEditingSkill({ ...editingSkill, icon: e.target.value })}
                      className="flex-1 bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputSkillRef.current?.click()}
                      className="py-2 px-3 bg-[#2e2e2a] hover:bg-[#3e3e38] text-xs font-semibold rounded-lg flex items-center gap-1"
                    >
                      <Upload className="w-3.5 h-3.5" /> Upload
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#2e2e2a]">
                  <button
                    type="button"
                    onClick={() => setEditingSkill(null)}
                    className="py-2 px-4 rounded-xl border border-[#2e2e2a] text-xs font-medium hover:bg-[#2e2e2a]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="py-2 px-4 bg-[#e25b42] hover:bg-[#c94931] text-white text-xs font-bold rounded-xl shadow transition-colors"
                  >
                    Save Skill
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: EDIT EXPERIENCE */}
        {editingExp && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-[#181816] border border-[#2e2e2a] rounded-2xl max-w-lg w-full p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#2e2e2a] pb-3">
                <h3 className="text-lg font-bold">Edit Experience Role</h3>
                <button onClick={() => setEditingExp(null)} className="text-[#9c978e] hover:text-[#f4f0e8] text-sm">
                  ✕
                </button>
              </div>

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
                  showToast("Experience saved!");
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">Company</label>
                    <input
                      type="text"
                      required
                      value={editingExp.company}
                      onChange={(e) => setEditingExp({ ...editingExp, company: e.target.value })}
                      className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">Period</label>
                    <input
                      type="text"
                      required
                      value={editingExp.period}
                      onChange={(e) => setEditingExp({ ...editingExp, period: e.target.value })}
                      className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">Job Role</label>
                  <input
                    type="text"
                    required
                    value={editingExp.role}
                    onChange={(e) => setEditingExp({ ...editingExp, role: e.target.value })}
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#e25b42]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#9c978e] uppercase mb-1">
                    Bullet Highlights (one per line)
                  </label>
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
                    className="w-full bg-[#111110] border border-[#2e2e2a] rounded-lg p-3 text-xs focus:outline-none focus:border-[#e25b42]"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#2e2e2a]">
                  <button
                    type="button"
                    onClick={() => setEditingExp(null)}
                    className="py-2 px-4 rounded-xl border border-[#2e2e2a] text-xs font-medium hover:bg-[#2e2e2a]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="py-2 px-4 bg-[#e25b42] hover:bg-[#c94931] text-white text-xs font-bold rounded-xl shadow transition-colors"
                  >
                    Save Role
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
