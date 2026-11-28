export interface FeaturedProject {
  index: string;
  name: string;
  slug: string;
  type: string;
  copy: string;
  stack: string[];
  image: string;
  markdown: string;
  href?: string;
}

export interface ArchiveProject {
  name: string;
  slug: string;
  kind: string;
  stack: string;
  text: string;
  image: string;
  markdown: string;
  href?: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  icon: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  highlights: string[];
}

export interface EducationInfo {
  degree: string;
  school: string;
  period: string;
  mark: string;
}

export interface ContactLead {
  id: string;
  name: string;
  email: string;
  message: string;
  date: string;
  read?: boolean;
}

export interface ProfileInfo {
  name: string;
  role: string;
  heroTitle: string;
  heroBio: string;
  profileImage: string;
  availabilityStatus: string;
  location: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  resumeUrl: string;
}

export interface BannerInfo {
  enabled: boolean;
  badgeText: string;
  message: string;
  linkText: string;
  linkUrl: string;
  variant: string;
}

export interface PortfolioData {
  profile: ProfileInfo;
  banner: BannerInfo;
  featured: FeaturedProject[];
  projects: ArchiveProject[];
  skills: SkillItem[];
  experience: ExperienceItem[];
  education: EducationInfo;
  contactLeads: ContactLead[];
  customMarkdown: Record<string, string>;
}

export const initialFeatured: FeaturedProject[] = [
  {
    index: "01",
    name: "Suhaavi AI",
    slug: "suhaavi-ai",
    type: "Job search & career tooling",
    copy: "A web platform for job seekers that keeps resume tailoring, job matching, interview practice, and application tracking in one workspace backed by FastAPI and PostgreSQL.",
    stack: ["FastAPI", "LLMs", "PostgreSQL", "Automation"],
    image: "/projects/suhaavi-removebg-preview.png",
    markdown: "suhaavi.md",
  },
  {
    index: "02",
    name: "Lead Tuition",
    slug: "lead-tuition",
    type: "Tutoring operations platform",
    copy: "Full-cycle web app built for a home tutoring agency. Handles parent inquiries, tutor matching, GPS visit directions, role-based messaging, and QR-verified digital fee receipts.",
    stack: ["Python", "Flask", "MongoDB Atlas", "PostgreSQL", "Vercel Serverless"],
    image: "/projects/lead_tuition-removebg-preview.png",
    markdown: "lead_tuition.md",
    href: "https://leadhometuition.com/",
  },
  {
    index: "03",
    name: "PredictX",
    slug: "predictx",
    type: "Code quality & bug prediction",
    copy: "Browser-based Python code analysis tool pairing Gemini API assistance with an XGBoost defect predictor trained on NASA CM1 and KC1 metrics (Halstead, McCabe, and LOC features).",
    stack: ["Python", "XGBoost", "Static analysis", "Gemini API"],
    image: "/projects/predictx-removebg-preview.png",
    markdown: "predictx.md",
  },
  {
    index: "04",
    name: "ZameenIQ JK",
    slug: "zameeniq-jk",
    type: "Jamabandi record search",
    copy: "Automates downloading, extracting, and indexing Jammu & Kashmir Jamabandi PDFs so records can be searched by owner name, Khasra, Khata, Khewat, or cultivator.",
    stack: ["PDF extraction", "Search", "Automation", "Data visualization"],
    image: "/projects/jamabandi_search-removebg-preview.png",
    markdown: "jamabandi_serach.md",
  },
];

export const initialArchive: ArchiveProject[] = [
  {
    name: "Elysa Consultants",
    slug: "elysa-consultants",
    kind: "Consultancy site & CMS",
    stack: "React · Node.js · MongoDB",
    text: "Company website and custom admin dashboard for Elysa Consultants to manage projects, services, team bios, blog posts, careers, and incoming inquiries.",
    image: "/projects/Elysa_Consultants.png",
    markdown: "Elysa_Consultants.md",
    href: "https://www.elysaconsultants.com/",
  },
  {
    name: "TruckLogs",
    slug: "trucklogs",
    kind: "Site delivery & load logs",
    stack: "Flask · SQLite · Cryptography",
    text: "Tracks truck entries and material deliveries at construction and industrial sites, issuing single-use cryptographic QR receipts to prevent duplicate claims.",
    image: "/projects/truck_logs-removebg-preview.png",
    markdown: "truck_logs.md",
  },
  {
    name: "VeriLens AI",
    slug: "verilens-ai",
    kind: "Image forensics utility",
    stack: "Computer vision · Batch processing",
    text: "Inspects uploaded photos for signs of cloning, retouching, filter passes, metadata tampering, or synthetic edits, with batch processing and temporary storage.",
    image: "/projects/verilens-removebg-preview.png",
    markdown: "verilens.md",
  },
  {
    name: "Loki",
    slug: "loki",
    kind: "Browser media player",
    stack: "Streaming · Network routing",
    text: "Web-based movie and series player with category filtering, multi-format stream switching, proxy failover routing, and resumable downloads.",
    image: "/projects/loki-removebg-preview.png",
    markdown: "loki.md",
  },
  {
    name: "PinDNDL",
    slug: "pindndl",
    kind: "Pinterest bulk archiver",
    stack: "Scraping · Concurrent downloads",
    text: "Fetches public images from a Pinterest profile or URL in parallel, sorts files into account folders, tracks progress, and exports a ZIP archive.",
    image: "/projects/pin_dndl-removebg-preview.png",
    markdown: "pin_dndl.md",
  },
  {
    name: "AuraEdit",
    slug: "auraedit",
    kind: "Browser image toolkit",
    stack: "Image processing · AI",
    text: "Web utility for format conversion (JPEG, PNG, WebP, BMP, TIFF), resizing, EXIF metadata editing/GPS removal, and background cutout.",
    image: "/projects/ChatGPT Image Jul 18, 2026, 02_20_23 PM.png",
    markdown: "aura_edit.md",
  },
  {
    name: "FinTrace JK",
    slug: "fintrace-jk",
    kind: "Bank statement parser",
    stack: "Python · Flask · SQLite · Chart.js",
    text: "Parses J&K Bank PDF statements into an SQLite database with full-text search, category filters, monthly spending charts, payment grouping, and CSV export.",
    image: "/projects/FinTrace_JK.png",
    markdown: "FinTrace_JK.md",
  },
];

export const initialSkills: SkillItem[] = [
  { id: "1", name: "Python", category: "Language", icon: "Python-logo-notext.svg.webp" },
  { id: "2", name: "JavaScript", category: "Language", icon: "JavaScript_logo_2.svg.webp" },
  { id: "3", name: "TypeScript", category: "Language", icon: "Typescript.svg.webp" },
  { id: "4", name: "Java", category: "Language", icon: "Java_programming_language_logo.svg" },
  { id: "5", name: "C++", category: "Language", icon: "ISO_C++_Logo.svg.webp" },
  { id: "6", name: "Kotlin", category: "Language", icon: "kotlin.png" },
  { id: "7", name: "FastAPI", category: "Backend", icon: "fastapi.svg" },
  { id: "8", name: "GraphQL", category: "Backend", icon: "graphql-1732132118455.png" },
  { id: "9", name: "Ruby on Rails", category: "Backend", icon: "Ruby_on_Rails-Logo.wine.png" },
  { id: "10", name: "MySQL", category: "Database", icon: "mysql.png" },
  { id: "11", name: "PostgreSQL", category: "Database", icon: "postgress.png" },
  { id: "12", name: "Qdrant", category: "Vector DB", icon: "qdrant-gb6wdekpfmtusvxcvktf.webp" },
  { id: "13", name: "Docker", category: "Infra", icon: "docker.png" },
  { id: "14", name: "Azure", category: "Cloud", icon: "Microsoft_Azure.svg.webp" },
  { id: "15", name: "Render", category: "Hosting", icon: "render-logo-png_seeklogo-532232-removebg-preview.png" },
  { id: "16", name: "Vercel", category: "Hosting", icon: "vercel.png" },
  { id: "17", name: "CI/CD", category: "Automation", icon: "cidi pipeline.png" },
  { id: "18", name: "Cloud APIs", category: "Integration", icon: "cloud-api.png" },
  { id: "19", name: "Claude", category: "AI model", icon: "Claude_AI_symbol.svg.webp" },
  { id: "20", name: "Gemini", category: "AI model", icon: "Google_Gemini_icon_2025.svg.webp" },
  { id: "21", name: "Llama", category: "AI model", icon: "llama llm.jpeg" },
  { id: "22", name: "Mistral", category: "AI model", icon: "mistral.jpeg" },
  { id: "23", name: "Generative AI", category: "AI systems", icon: "ai generative.png" },
  { id: "24", name: "RAG systems", category: "AI systems", icon: "rag systems.jpeg" },
];

export const initialExperience: ExperienceItem[] = [
  {
    id: "exp-1",
    company: "employHER",
    role: "Artificial Intelligence Engineer",
    period: "Apr 2026 — Present",
    highlights: [
      "Building FastAPI services for career and job-search workflows.",
      "Writing APIs for resume parsing, job matching, and document export.",
      "Working on Playwright browser automation and LLM service deployment.",
    ],
  },
  {
    id: "exp-2",
    company: "ENBEE Software",
    role: "Machine Learning Engineer",
    period: "Sep — Dec 2025",
    highlights: [
      "Built predictive models and data pipelines using Scikit-learn and XGBoost.",
      "Started as a Data Science Intern before moving to healthcare ML work.",
    ],
  },
];

export const initialEducation: EducationInfo = {
  degree: "B.Tech in Computer Science Engineering",
  school: "University of Kashmir",
  period: "2022 — 2025",
  mark: "CS",
};

export const initialProfile: ProfileInfo = {
  name: "Tanzeel Salfi",
  role: "AI & Backend Engineer",
  heroTitle: "Hi, I'm Tanzeel Salfi.",
  heroBio:
    "I write backend services, Python automation, and applied AI tools from Kashmir, India. Below is an index of projects I've shipped, technologies I work with, and how to reach me.",
  profileImage: "/profile/tanzeel-salfi.jpeg",
  availabilityStatus: "Open to backend & AI work",
  location: "Kashmir, India",
  email: "tabish.bsr999@gmail.com",
  githubUrl: "https://github.com/Tanzeelsalfi",
  linkedinUrl: "https://linkedin.com/in/tanzeel-salfi-b93511208",
  resumeUrl: "#contact",
};

export const initialBanner: BannerInfo = {
  enabled: false,
  badgeText: "NOTE",
  message: "Open for backend & AI engineering work.",
  linkText: "Contact me",
  linkUrl: "#contact",
  variant: "classic",
};

export const initialPortfolioData: PortfolioData = {
  profile: initialProfile,
  banner: initialBanner,
  featured: initialFeatured,
  projects: initialArchive,
  skills: initialSkills,
  experience: initialExperience,
  education: initialEducation,
  contactLeads: [],
  customMarkdown: {},
};

export const STORAGE_KEY = "ts_portfolio_data_v5";

let listeners: Array<() => void> = [];

export function notifyPortfolioListeners() {
  listeners.forEach((listener) => listener());
}

export function subscribePortfolio(listener: () => void) {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
}

export function getPortfolioData(): PortfolioData {
  if (typeof window === "undefined") {
    return initialPortfolioData;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialPortfolioData;
    const parsed = JSON.parse(raw);

    return {
      ...initialPortfolioData,
      ...parsed,
      profile: { ...initialPortfolioData.profile, ...(parsed.profile || {}) },
      banner: { ...initialPortfolioData.banner, ...(parsed.banner || {}) },
      featured: parsed.featured && parsed.featured.length > 0 ? parsed.featured : initialPortfolioData.featured,
      projects: parsed.projects && parsed.projects.length > 0 ? parsed.projects : initialPortfolioData.projects,
      skills: parsed.skills && parsed.skills.length > 0 ? parsed.skills : initialPortfolioData.skills,
      experience:
        parsed.experience && parsed.experience.length > 0 ? parsed.experience : initialPortfolioData.experience,
      education: parsed.education || initialPortfolioData.education,
      contactLeads: parsed.contactLeads || initialPortfolioData.contactLeads,
      customMarkdown: parsed.customMarkdown || {},
    };
  } catch {
    return initialPortfolioData;
  }
}

export function savePortfolioData(data: PortfolioData): void {
  try {
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      notifyPortfolioListeners();
    }
  } catch (err) {
    console.error("Failed to save portfolio data:", err);
  }
}

export function resetPortfolioData(): void {
  try {
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEY);
      notifyPortfolioListeners();
    }
  } catch (err) {
    console.error("Failed to reset portfolio data:", err);
  }
}

export function addContactLead(lead: { name: string; email: string; message: string }): void {
  const current = getPortfolioData();
  const newLead: ContactLead = {
    ...lead,
    id: `lead-${Date.now()}`,
    date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    read: false,
  };
  savePortfolioData({
    ...current,
    contactLeads: [newLead, ...(current.contactLeads || [])],
  });
}

export function findProjectBySlug(slug: string) {
  const feat = initialFeatured.find((p) => p.slug === slug);
  if (feat) {
    return {
      name: feat.name,
      type: feat.type,
      stack: feat.stack.join(" · "),
      image: feat.image,
      markdown: feat.markdown,
      copy: feat.copy,
      href: feat.href,
    };
  }
  const arch = initialArchive.find((p) => p.slug === slug);
  if (arch) {
    return {
      name: arch.name,
      type: arch.kind,
      stack: arch.stack,
      image: arch.image,
      markdown: arch.markdown,
      copy: arch.text,
      href: arch.href,
    };
  }
  return null;
}

export const STATIC_PROJECT_SLUGS = new Set<string>([
  ...initialFeatured.map((p) => p.slug),
  ...initialArchive.map((p) => p.slug),
]);

export function getProjectHref(slug: string): string {
  if (STATIC_PROJECT_SLUGS.has(slug)) {
    return `/projects/${slug}`;
  }
  return `/projects/view?slug=${encodeURIComponent(slug)}`;
}
