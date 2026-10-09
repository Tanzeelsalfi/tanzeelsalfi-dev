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
    type: "AI career operating system",
    copy: "Suhaavi AI is an intelligent career platform designed to automate every stage of the modern job search. From discovering the right opportunities to generating tailored resumes, preparing for interviews, tracking applications, and managing your professional growth, Suhaavi AI brings everything together into one seamless AI-powered…",
    stack: ["FastAPI", "LLMs", "PostgreSQL", "Automation"],
    image: "/projects/suhaavi-removebg-preview.png",
    markdown: "suhaavi.md",
  },
  {
    index: "02",
    name: "Lead Tuition",
    slug: "lead-tuition",
    type: "Educational management system",
    copy: "Lead Tuition is an enterprise-grade educational management and lead-conversion platform designed for home tutoring agencies. It digitizes the entire lifecycle of private education—from student lead capture and tutor matching to home visit GPS navigation, digital fee receipt generation with scannable QR verification, and multi-role messaging.",
    stack: ["Python", "Flask", "MongoDB Atlas", "PostgreSQL", "Vercel Serverless"],
    image: "/projects/lead_tuition-removebg-preview.png",
    markdown: "lead_tuition.md",
    href: "https://leadhometuition.com/",
  },
  {
    index: "03",
    name: "PredictX",
    slug: "predictx",
    type: "AI code intelligence",
    copy: "PredictX is an AI-powered code intelligence platform that helps developers write cleaner, faster, and more reliable software directly from the browser. Combining real-time AI coding assistance with machine learning–driven defect prediction, PredictX acts as both an intelligent coding companion and an automated code quality guardian.…",
    stack: ["Python", "XGBoost", "Static analysis", "Gemini API"],
    image: "/projects/predictx-removebg-preview.png",
    markdown: "predictx.md",
  },
  {
    index: "04",
    name: "ZameenIQ JK",
    slug: "zameeniq-jk",
    type: "Land record intelligence",
    copy: "ZameenIQ JK is a modern land record management platform built specifically for the Jamabandi system of Jammu & Kashmir. It automates the entire workflow of downloading, extracting, indexing, and searching Jamabandi records, transforming complex government PDF documents into a fast, structured, and searchable digital database. Instead of…",
    stack: ["PDF extraction", "Search", "Automation", "Data visualization"],
    image: "/projects/jamabandi_search-removebg-preview.png",
    markdown: "jamabandi_serach.md",
  },
];

export const initialArchive: ArchiveProject[] = [
  {
    name: "Elysa Consultants",
    slug: "elysa-consultants",
    kind: "Consultancy platform",
    stack: "React · Node.js · MongoDB",
    text: "A full-stack engineering consultancy platform developed for Elysa Consultants, providing a modern digital presence alongside a custom content management system for seamless business operations. The platform enables the company to showcase projects, engineering services, team members, and career opportunities while allowing administrators…",
    image: "/projects/Elysa_Consultants.png",
    markdown: "Elysa_Consultants.md",
    href: "https://www.elysaconsultants.com/",
  },
  {
    name: "TruckLogs",
    slug: "trucklogs",
    kind: "Construction logistics",
    stack: "Flask · SQLite · Cryptography",
    text: "TruckLogs is an intelligent logistics and load verification platform designed for construction projects, mining operations, infrastructure development, and industrial sites. It digitizes the entire truck entry and material delivery process by securely recording every load delivered while eliminating paperwork, manual errors, and…",
    image: "/projects/truck_logs-removebg-preview.png",
    markdown: "truck_logs.md",
  },
  {
    name: "VeriLens AI",
    slug: "verilens-ai",
    kind: "Image forensics",
    stack: "Computer vision · Batch processing",
    text: "VeriLens AI is an advanced image forensics platform that helps investigators, journalists, researchers, security professionals, and everyday users determine whether an image has been digitally manipulated, AI-enhanced, filtered, or otherwise altered. Using modern forensic analysis techniques, VeriLens AI examines subtle digital artifacts…",
    image: "/projects/verilens-removebg-preview.png",
    markdown: "verilens.md",
  },
  {
    name: "Loki",
    slug: "loki",
    kind: "Streaming platform",
    stack: "Streaming · Network routing",
    text: "Loki is a modern browser-based streaming platform designed to deliver a seamless, high-quality movie and TV viewing experience. Built for speed, reliability, and accessibility, Loki combines an elegant interface with intelligent streaming technology to provide instant access to thousands of movies and television shows from a single…",
    image: "/projects/loki-removebg-preview.png",
    markdown: "loki.md",
  },
  {
    name: "PinDNDL",
    slug: "pindndl",
    kind: "Media utility",
    stack: "Scraping · Concurrent downloads",
    text: "PinDNDL is a high-performance Pinterest media downloader that enables users to archive entire Pinterest profiles, boards, or creators by downloading every publicly available image in bulk. Built for creators, designers, researchers, marketers, and digital archivists, PinDNDL eliminates the need to save images one at a time by automating…",
    image: "/projects/pin_dndl-removebg-preview.png",
    markdown: "pin_dndl.md",
  },
  {
    name: "AuraEdit",
    slug: "auraedit",
    kind: "Image workspace",
    stack: "Image processing · AI",
    text: "AuraEdit is a modern browser-based image processing platform that combines image conversion, intelligent resizing, EXIF metadata editing, and AI-powered background removal into a single, intuitive workspace. Designed for photographers, designers, developers, content creators, and digital professionals, AuraEdit streamlines everyday image…",
    image: "/projects/ChatGPT Image Jul 18, 2026, 02_20_23 PM.png",
    markdown: "aura_edit.md",
  },
  {
    name: "FinTrace JK",
    slug: "fintrace-jk",
    kind: "Financial analytics",
    stack: "Python · Flask · SQLite · Chart.js",
    text: "FinTrace JK is a smart financial analytics platform built specifically for J&K Bank customers, transforming static PDF bank statements into a searchable, interactive dashboard with spending insights and transaction tracking. Instead of manually browsing through months or years of statements, users can upload multiple PDFs and instantly search, filter, and analyze every…",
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
  { id: "12", name: "Qdrant", category: "Vector database", icon: "qdrant-gb6wdekpfmtusvxcvktf.webp" },
  { id: "13", name: "Docker", category: "Infrastructure", icon: "docker.png" },
  { id: "14", name: "Azure", category: "Cloud", icon: "Microsoft_Azure.svg.webp" },
  { id: "15", name: "Render", category: "Deployment", icon: "render-logo-png_seeklogo-532232-removebg-preview.png" },
  { id: "16", name: "Vercel", category: "Deployment", icon: "vercel.png" },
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
      "Building production FastAPI services for AI-powered career workflows.",
      "Designing APIs for resume optimization, job matching, and document generation.",
      "Researching secure Playwright automation and production-ready LLM deployment.",
    ],
  },
  {
    id: "exp-2",
    company: "ENBEE Software",
    role: "Machine Learning Engineer",
    period: "Sep — Dec 2025",
    highlights: [
      "Built predictive pipelines with Scikit-learn and XGBoost.",
      "Progressed from Data Science Intern while contributing to AI healthcare solutions.",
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
  role: "AI / BACKEND ENGINEER",
  heroTitle: "I engineer the intelligence behind useful products.",
  heroBio: "I design secure APIs, agentic AI workflows, and distributed systems—turning complex requirements into software people can trust.",
  profileImage: "/profile/tanzeel-salfi.jpeg",
  availabilityStatus: "Available for ambitious builds",
  location: "Based in Kashmir, India",
  email: "tabish.bsr999@gmail.com",
  githubUrl: "https://github.com/Tanzeelsalfi",
  linkedinUrl: "https://linkedin.com/in/tanzeel-salfi-b93511208",
  resumeUrl: "#contact",
};

export const initialBanner: BannerInfo = {
  enabled: false,
  badgeText: "ANNOUNCEMENT",
  message: "Available for AI systems & Backend Engineering contracts.",
  linkText: "Get in touch →",
  linkUrl: "#contact",
  variant: "gradient",
};

export const initialPortfolioData: PortfolioData = {
  profile: initialProfile,
  banner: initialBanner,
  featured: initialFeatured,
  projects: initialArchive,
  skills: initialSkills,
  experience: initialExperience,
  education: initialEducation,
  contactLeads: [
    {
      id: "lead-demo-1",
      name: "Sarah Connor",
      email: "sarah@techcorp.com",
      message: "Hi Tanzeel! We are interested in your AI backend engineering background for a contract project.",
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      read: false,
    },
  ],
  customMarkdown: {},
};

export const STORAGE_KEY = "ts_portfolio_data_v4";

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
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("ts_portfolio_data_v3");
    if (!raw) return initialPortfolioData;
    const parsed = JSON.parse(raw);

    // Merge featured list ensuring Lead Tuition is included
    let featuredList = initialPortfolioData.featured;
    if (parsed.featured && Array.isArray(parsed.featured) && parsed.featured.length > 0) {
      const hasLead = parsed.featured.some((p: FeaturedProject) => p.slug === "lead-tuition");
      if (hasLead) {
        featuredList = parsed.featured;
      } else {
        // Insert Lead Tuition after Suhaavi AI
        const suhaaviIdx = parsed.featured.findIndex((p: FeaturedProject) => p.slug === "suhaavi-ai");
        const leadItem = initialPortfolioData.featured.find((p) => p.slug === "lead-tuition")!;
        const copyList = [...parsed.featured];
        if (suhaaviIdx !== -1) {
          copyList.splice(suhaaviIdx + 1, 0, leadItem);
        } else {
          copyList.unshift(leadItem);
        }
        featuredList = copyList.map((item, idx) => ({
          ...item,
          index: String(idx + 1).padStart(2, "0"),
        }));
      }
    }

    return {
      ...initialPortfolioData,
      ...parsed,
      profile: { ...initialPortfolioData.profile, ...(parsed.profile || {}) },
      banner: { ...initialPortfolioData.banner, ...(parsed.banner || {}) },
      featured: featuredList,
      projects: parsed.projects && parsed.projects.length > 0 ? parsed.projects : initialPortfolioData.projects,
      skills: parsed.skills && parsed.skills.length > 0 ? parsed.skills : initialPortfolioData.skills,
      experience: parsed.experience && parsed.experience.length > 0 ? parsed.experience : initialPortfolioData.experience,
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
