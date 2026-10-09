"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Layers, ShieldCheck, Cpu } from "lucide-react";
import { notFound } from "next/navigation";
import { findProjectBySlug } from "@/lib/portfolio-data";
import { usePortfolioData } from "@/lib/usePortfolioData";
import { ContactForm } from "@/components/ContactForm";

const TECH_KEYWORDS = [
  "FastAPI",
  "Python",
  "XGBoost",
  "LLMs",
  "LLM",
  "PostgreSQL",
  "SQLite",
  "Flask",
  "React",
  "Node.js",
  "MongoDB",
  "MongoDB Atlas",
  "Cloudinary",
  "Docker",
  "Azure",
  "Vercel",
  "Vercel Serverless",
  "Qdrant",
  "GraphQL",
  "Cryptographic",
  "QR receipt",
  "QR verification",
  "GPS navigation",
  "RBAC",
  "NASA",
  "Jamabandi",
  "J&K Bank",
  "Computer vision",
  "RAG systems",
  "RAG",
  "AI-powered",
  "automation",
  "machine learning",
  "static analysis",
  "Scikit-learn",
  "Chart.js",
  "EXIF",
  "Playwright",
  "Halstead",
  "McCabe",
];

function highlightText(text: string): string {
  let res = text
    .replace(/\*\*(.+?)\*\*/g, '<strong class="case-highlight">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em class="case-em">$1</em>')
    .replace(/`(.+?)`/g, '<code class="case-code">$1</code>');

  TECH_KEYWORDS.forEach((kw) => {
    const reg = new RegExp(`\\b(${kw.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&")})\\b`, "gi");
    res = res.replace(reg, (match) => `<span class="tech-badge">${match}</span>`);
  });

  return res;
}

function formatParagraph(text: string): string {
  const highlighted = highlightText(text);
  const dotIdx = highlighted.indexOf(". ");
  if (dotIdx > 15 && dotIdx < 180 && !highlighted.startsWith("<div") && !highlighted.startsWith("<blockquote")) {
    const firstSent = highlighted.slice(0, dotIdx + 1);
    const rest = highlighted.slice(dotIdx + 1);
    return `<span class="body-lead-sentence">${firstSent}</span>${rest}`;
  }
  return highlighted;
}

function parseMarkdownToHtml(markdown: string): string {
  const lines = markdown.split("\n");
  const htmlParts: string[] = [];
  let inList = false;
  let isFeatureGrid = false;
  let sectionIndex = 1;
  let pIndex = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trimEnd();

    if (line.startsWith("# ")) {
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      if (inList) {
        htmlParts.push(isFeatureGrid ? "</div>" : "</ul>");
        inList = false;
        isFeatureGrid = false;
      }
      htmlParts.push('<hr class="case-divider" />');
      continue;
    }

    const headerMatch = line.match(/^(#{2,4})\s+(.*)/);
    if (headerMatch) {
      if (inList) {
        htmlParts.push(isFeatureGrid ? "</div>" : "</ul>");
        inList = false;
        isFeatureGrid = false;
      }
      const level = headerMatch[1].length;
      let title = highlightText(headerMatch[2]);
      title = title.replace(/<strong[^>]*>(.*?)<\/strong>/g, "$1");
      const titleLower = title.toLowerCase();

      if (
        titleLower.includes("feature") ||
        titleLower.includes("built for") ||
        titleLower.includes("tool") ||
        titleLower.includes("why") ||
        titleLower.includes("verification") ||
        titleLower.includes("key")
      ) {
        isFeatureGrid = true;
      }

      if (level === 2) {
        const numStr = String(sectionIndex++).padStart(2, "0");
        htmlParts.push(`
          <div class="section-header-block">
            <div class="section-meta-tag">
              <span class="section-num">${numStr}</span>
              <span class="section-label">SECTION INDEX</span>
            </div>
            <h2 class="case-h2">${title}</h2>
          </div>
        `);
      } else if (level === 3) {
        htmlParts.push(`<h3 class="case-h3"><span class="h3-accent">✦</span> ${title}</h3>`);
      } else {
        htmlParts.push(`<h4 class="case-h4">${title}</h4>`);
      }
      continue;
    }

    if (
      line.startsWith("**Tagline:**") ||
      (line.startsWith("### **") && line.endsWith("**")) ||
      (line.startsWith("**") && line.endsWith("**") && line.length > 20 && !inList)
    ) {
      if (inList) {
        htmlParts.push(isFeatureGrid ? "</div>" : "</ul>");
        inList = false;
        isFeatureGrid = false;
      }
      const quoteText = line
        .replace(/^###\s*/, "")
        .replace(/^\*\*/, "")
        .replace(/\*\*$/, "")
        .replace(/^Tagline:\s*/, "");
      htmlParts.push(`
        <blockquote class="case-editorial-quote">
          <div class="quote-header">
            <span>CORE ARCHITECTURAL PURPOSE</span>
          </div>
          <p>${quoteText}</p>
        </blockquote>
      `);
      continue;
    }

    const bulletMatch = line.match(/^\s*[\*\-]\s+(.*)/);
    if (bulletMatch) {
      const itemText = highlightText(bulletMatch[1]);
      if (!inList) {
        inList = true;
        htmlParts.push(isFeatureGrid ? '<div class="case-feature-grid">' : '<ul class="case-bullet-list">');
      }
      if (isFeatureGrid) {
        htmlParts.push(`
          <div class="case-feature-card">
            <div class="feature-card-icon"><span>✦</span></div>
            <div class="feature-card-text">${itemText}</div>
          </div>
        `);
      } else {
        htmlParts.push(`<li><span class="bullet-dot"></span><div>${itemText}</div></li>`);
      }
      continue;
    }

    if (line.trim() === "") {
      if (inList) {
        htmlParts.push(isFeatureGrid ? "</div>" : "</ul>");
        inList = false;
        isFeatureGrid = false;
      }
      continue;
    }

    if (inList) {
      htmlParts.push(isFeatureGrid ? "</div>" : "</ul>");
      inList = false;
      isFeatureGrid = false;
    }

    pIndex++;
    if (pIndex === 1) {
      htmlParts.push(`
        <div class="case-executive-summary">
          <div class="summary-badge-bar">
            <span class="summary-badge">SYSTEM OVERVIEW & SUMMARY</span>
            <span class="summary-status">ARCHITECTURAL HIGHLIGHT</span>
          </div>
          <p class="summary-lead-text">${highlightText(line)}</p>
        </div>
      `);
    } else if (line.startsWith("**") && line.includes("**")) {
      htmlParts.push(`<div class="case-callout-card"><p class="case-paragraph lead-paragraph">${formatParagraph(line)}</p></div>`);
    } else {
      htmlParts.push(`<p class="case-paragraph">${formatParagraph(line)}</p>`);
    }
  }

  if (inList) {
    htmlParts.push(isFeatureGrid ? "</div>" : "</ul>");
  }

  return htmlParts.join("\n");
}

interface ProjectDetailProps {
  slug: string;
  initialMarkdown?: string;
}

export function ProjectDetail({ slug, initialMarkdown }: ProjectDetailProps) {
  const portfolio = usePortfolioData();
  const feat = portfolio.featured.find((p) => p.slug === slug);
  const arch = portfolio.projects.find((p) => p.slug === slug);

  const project = feat
    ? {
        name: feat.name,
        type: feat.type,
        stack: feat.stack.join(" · "),
        image: feat.image,
        markdown: feat.markdown,
        copy: feat.copy,
        href: feat.href,
      }
    : arch
    ? {
        name: arch.name,
        type: arch.kind,
        stack: arch.stack,
        image: arch.image,
        markdown: arch.markdown,
        copy: arch.text,
        href: arch.href,
      }
    : findProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const rawMarkdown = portfolio.customMarkdown[slug] || initialMarkdown || project.copy;
  const renderedContent = parseMarkdownToHtml(rawMarkdown);
  const stackPills = project.stack ? project.stack.split(" · ") : [];

  return (
    <main className="case-study-page">
      <nav className="case-nav shell">
        <div className="case-breadcrumbs">
          <Link href="/#work" className="back-link">
            <ArrowLeft className="w-4 h-4" /> Work
          </Link>
          <span className="breadcrumb-sep">/</span>
          <span className="breadcrumb-current">{project.name}</span>
        </div>
        {project.href && (
          <a href={project.href} target="_blank" rel="noreferrer" className="live-link button-dark">
            Visit Live Application <ArrowUpRight className="w-4 h-4" />
          </a>
        )}
      </nav>

      <header className="case-hero shell">
        <div className="case-hero-inner">
          <div className="case-hero-header">
            <div className="case-badge-row">
              <span className="case-type-badge">{project.type}</span>
              <span className="case-status-badge">
                <span className="dot"></span> Production System
              </span>
            </div>
            <h1 className="case-title">{project.name}</h1>
            <p className="case-lead">{project.copy}</p>
          </div>

          <div className="case-showcase-grid">
            <div className="case-image-card">
              <div className="image-wrapper">
                <img src={project.image} alt={`${project.name} system graphic`} />
              </div>
              <span className="image-caption">SYSTEM IDENTITY & VISUAL INTERFACE</span>
            </div>

            <aside className="case-meta-panel">
              <div className="meta-box">
                <span className="meta-label">
                  <Layers className="icon" /> FOCUS AREA
                </span>
                <span className="meta-value">{project.type}</span>
              </div>

              <div className="meta-box">
                <span className="meta-label">
                  <Cpu className="icon" /> TECH STACK & ENGINE
                </span>
                <div className="stack-pill-cloud">
                  {stackPills.map((pill) => (
                    <span key={pill} className="stack-pill">
                      {pill.trim()}
                    </span>
                  ))}
                </div>
              </div>

              <div className="meta-box">
                <span className="meta-label">
                  <ShieldCheck className="icon" /> ARCHITECTURAL GOAL
                </span>
                <p className="meta-desc">High reliability, clear data movement, and optimal operational speed.</p>
              </div>

              {project.href && (
                <a href={project.href} target="_blank" rel="noreferrer" className="meta-action-btn">
                  Launch Live Site <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
            </aside>
          </div>
        </div>
      </header>

      <article className="case-body shell">
        <div className="case-content-wrapper" dangerouslySetInnerHTML={{ __html: renderedContent }} />
      </article>

      <section className="case-cta-section shell">
        <div className="case-cta-card">
          <div className="cta-content">
            <span className="cta-kicker">INTERESTED IN SIMILAR SYSTEMS?</span>
            <h2>Need a tailored backend or AI architecture for your product?</h2>
            <p>Let&apos;s turn complex technical specifications into production-grade software people can trust.</p>
            <div style={{ marginTop: "1.5rem" }}>
              <Link className="text-link-light" href="/#work">
                ← Explore all projects
              </Link>
            </div>
          </div>
          <div className="cta-actions">
            <ContactForm buttonText="Start Conversation" />
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="shell">
          <p>© 2026 {portfolio.profile.name}</p>
          <p>AI systems · Backend engineering · Kashmir</p>
          <Link href="/#work">Back to Portfolio ↑</Link>
        </div>
      </footer>
    </main>
  );
}
