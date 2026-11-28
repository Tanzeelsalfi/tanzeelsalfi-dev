"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findProjectBySlug } from "@/lib/portfolio-data";
import { usePortfolioData } from "@/lib/usePortfolioData";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ContactForm } from "@/components/ContactForm";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatInline(raw: string): string {
  let res = escapeHtml(raw);
  res = res.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
  res = res.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  res = res.replace(/\*(.+?)\*/g, "<em>$1</em>");
  res = res.replace(/`(.+?)`/g, "<code>$1</code>");
  return res;
}

function parseMarkdownToHtml(markdown: string): string {
  const lines = markdown.split("\n");
  const htmlParts: string[] = [];
  let inList = false;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i].trimEnd();
    const trimmed = rawLine.trim();

    if (trimmed === "" || trimmed.startsWith("```")) {
      if (inList) {
        htmlParts.push("</ul>");
        inList = false;
      }
      continue;
    }

    if (trimmed.startsWith("# ")) {
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      if (inList) {
        htmlParts.push("</ul>");
        inList = false;
      }
      htmlParts.push("<hr />");
      continue;
    }

    const headerMatch = trimmed.match(/^(#{2,4})\s+(.*)/);
    if (headerMatch) {
      if (inList) {
        htmlParts.push("</ul>");
        inList = false;
      }
      const level = headerMatch[1].length;
      const title = formatInline(headerMatch[2].replace(/^\*\*(.*)\*\*$/, "$1"));
      htmlParts.push(`<h${level}>${title}</h${level}>`);
      continue;
    }

    if (trimmed.startsWith("> ")) {
      if (inList) {
        htmlParts.push("</ul>");
        inList = false;
      }
      htmlParts.push(`<blockquote>${formatInline(trimmed.slice(2))}</blockquote>`);
      continue;
    }

    const bulletMatch = rawLine.match(/^\s*[\*\-]\s+(.*)/);
    if (bulletMatch) {
      if (!inList) {
        inList = true;
        htmlParts.push("<ul>");
      }
      htmlParts.push(`<li>${formatInline(bulletMatch[1])}</li>`);
      continue;
    }

    if (inList) {
      htmlParts.push("</ul>");
      inList = false;
    }

    htmlParts.push(`<p>${formatInline(trimmed)}</p>`);
  }

  if (inList) {
    htmlParts.push("</ul>");
  }

  return htmlParts.join("\n");
}

interface ProjectDetailProps {
  slug: string;
  initialMarkdown?: string;
}

export function ProjectDetail({ slug, initialMarkdown }: ProjectDetailProps) {
  const [hydrated, setHydrated] = useState(false);
  const portfolio = usePortfolioData();

  useEffect(() => {
    setHydrated(true);
  }, []);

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
    if (!hydrated) {
      return (
        <div className="page-frame">
          <Header activeTab="projects" />
          <main className="main-workspace">
            <p>Loading project...</p>
          </main>
          <Footer />
        </div>
      );
    }
    notFound();
  }

  const rawMarkdown = portfolio.customMarkdown[slug] || initialMarkdown || project.copy;
  const renderedContent = parseMarkdownToHtml(rawMarkdown);
  const stackItems = project.stack ? project.stack.split("·").map((s) => s.trim()) : [];

  return (
    <div className="page-frame">
      <Header activeTab="projects" />

      <section className="hero-2010">
        <div className="inner-container">
          <div className="breadcrumbs-2010">
            <div>
              <Link href="/">Home</Link> &raquo; <Link href="/#work">Projects</Link> &raquo;{" "}
              <strong>{project.name}</strong>
            </div>
            <Link href="/#work">&larr; All Projects</Link>
          </div>

          <div className="hero-2010-grid hero-case-grid">
            <div>
              <span className="hero-kicker-2010">{project.type}</span>
              <h1>{project.name}</h1>
              <p className="hero-bio-2010" style={{ marginBottom: "14px" }}>
                {project.copy}
              </p>
              <div className="hero-actions-2010">
                {project.href && (
                  <a href={project.href} target="_blank" rel="noreferrer" className="btn-2010-primary">
                    Visit Live Application &raquo;
                  </a>
                )}
                <Link href="/#work" className="btn-2010-dark">
                  Back to Projects
                </Link>
              </div>
            </div>

            <div className="hero-portrait-card" style={{ padding: "10px" }}>
              <img
                src={project.image}
                alt={`${project.name} icon`}
                style={{ objectFit: "contain", background: "#f7f9fc", padding: "6px" }}
              />
            </div>
          </div>
        </div>
      </section>

      <main className="main-workspace">
        <div className="case-grid-2col">
          <article className="case-markdown" dangerouslySetInnerHTML={{ __html: renderedContent }} />

          <aside style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <section className="card-2010">
              <div className="card-2010-header">
                <h3>Project Details</h3>
              </div>
              <div style={{ padding: "14px 16px" }}>
                <ul className="sidebar-list">
                  <li>
                    <strong>Name:</strong> {project.name}
                  </li>
                  <li>
                    <strong>Category:</strong> {project.type}
                  </li>
                  <li>
                    <strong>Stack:</strong>
                    <div className="tag-row" style={{ marginTop: "7px", marginBottom: 0 }}>
                      {stackItems.map((tech) => (
                        <span key={tech} className="pill-tag-2010">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </li>
                  {project.href && (
                    <li>
                      <a href={project.href} target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>
                        Open Live Application &raquo;
                      </a>
                    </li>
                  )}
                </ul>
              </div>
            </section>

            <section className="card-2010">
              <div className="card-2010-header">
                <h3>Questions or Feedback?</h3>
              </div>
              <ContactForm
                recipientEmail={portfolio.profile.email || "tabish.bsr999@gmail.com"}
                className="contact-box-flat"
                buttonText="Send Message"
              />
            </section>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
