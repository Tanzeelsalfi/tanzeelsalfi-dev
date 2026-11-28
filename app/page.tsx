"use client";

import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SkillGrid } from "@/components/SkillGrid";
import { ContactForm } from "@/components/ContactForm";
import { usePortfolioData } from "@/lib/usePortfolioData";
import { getProjectHref } from "@/lib/portfolio-data";

export default function HomePage() {
  const data = usePortfolioData();
  const { profile, featured, projects, skills, experience, education } = data;
  const hasCustomResume = Boolean(profile.resumeUrl && profile.resumeUrl !== "#contact");
  const latestRole = experience[0];

  return (
    <div className="page-frame">
      <Header activeTab="home" />

      <section className="hero-2010" id="about">
        <div className="hero-2010-grid">
          <div>
            <span className="hero-kicker-2010">
              {profile.role} &middot; {profile.location}
            </span>
            <h1>{profile.heroTitle}</h1>
            <p className="hero-bio-2010">{profile.heroBio}</p>
            <div className="hero-actions-2010">
              <a href="#work" className="btn-2010-primary">
                Explore Projects &raquo;
              </a>
              <a href="#contact" className="btn-2010-dark">
                Contact Me
              </a>
              {hasCustomResume && (
                <a href={profile.resumeUrl} target="_blank" rel="noreferrer" className="btn-2010-secondary">
                  View R&eacute;sum&eacute;
                </a>
              )}
            </div>
          </div>

          <div className="hero-portrait-card">
            <img src={profile.profileImage} alt={profile.name} />
            <div className="hero-portrait-caption">
              <strong>{profile.name}</strong>
              <span>{profile.location}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="ribbon-2010">
        <div className="ribbon-inner">
          <div className="ribbon-facts">
            {latestRole && (
              <span>
                <strong>Current:</strong> {latestRole.role} @ {latestRole.company}
              </span>
            )}
            <span>
              <strong>Education:</strong> {education.degree}, {education.school} ({education.period})
            </span>
          </div>
          <div className="ribbon-links">
            {profile.githubUrl && (
              <a href={profile.githubUrl} target="_blank" rel="noreferrer">
                GitHub &raquo;
              </a>
            )}
            {profile.linkedinUrl && (
              <a href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                LinkedIn &raquo;
              </a>
            )}
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </div>
        </div>
      </div>

      <main className="main-workspace">
        <section className="section-block" id="work">
          <div className="section-heading-2010">
            <h2>Selected Projects</h2>
            <span className="section-heading-meta">{featured.length} featured builds</span>
          </div>

          <div className="cards-2col-grid">
            {featured.map((item) => {
              const detailHref = getProjectHref(item.slug);
              return (
                <article key={item.slug} className="card-2010">
                  <div className="card-2010-header">
                    <h3>
                      <Link href={detailHref}>{item.name}</Link>
                    </h3>
                    <span className="card-2010-kicker">
                      #{item.index} &middot; {item.type}
                    </span>
                  </div>

                  <div className="card-2010-body">
                    <Link href={detailHref} className="project-thumb-2010">
                      <img src={item.image} alt={`${item.name} logo`} loading="lazy" />
                    </Link>
                    <div className="project-content-2010">
                      <p className="project-copy">{item.copy}</p>
                      <div className="tag-row">
                        {item.stack.map((tech) => (
                          <span key={tech} className="pill-tag-2010">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="card-2010-footer">
                    <Link href={detailHref} className="btn-2010-secondary btn-sm">
                      Read Case Study &raquo;
                    </Link>
                    {item.href ? (
                      <a href={item.href} target="_blank" rel="noreferrer" style={{ fontWeight: 600, fontSize: "12.5px" }}>
                        Visit Live Site &raquo;
                      </a>
                    ) : (
                      <span style={{ fontSize: "11.5px", color: "#6a7b8c" }}>Writeup available</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="section-block" id="archive">
          <div className="section-heading-2010">
            <h2>More Software &amp; Utilities</h2>
            <span className="section-heading-meta">{projects.length} additional projects</span>
          </div>

          <div className="table-card-2010">
            <table className="archive-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Project</th>
                  <th>Category</th>
                  <th>Stack</th>
                  <th>Links</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((proj, idx) => {
                  const rowNum = String(idx + featured.length + 1).padStart(2, "0");
                  const detailHref = getProjectHref(proj.slug);
                  return (
                    <tr key={proj.slug}>
                      <td>
                        <code>{rowNum}</code>
                      </td>
                      <td>
                        <div className="table-proj-cell">
                          <img src={proj.image} alt="" className="table-proj-icon" loading="lazy" />
                          <div>
                            <Link href={detailHref} className="table-proj-name">
                              {proj.name}
                            </Link>
                            <div className="table-proj-summary">{proj.text}</div>
                          </div>
                        </div>
                      </td>
                      <td>{proj.kind}</td>
                      <td>{proj.stack}</td>
                      <td className="table-links">
                        <Link href={detailHref}>Writeup &raquo;</Link>
                        {proj.href && (
                          <a href={proj.href} target="_blank" rel="noreferrer">
                            Live &raquo;
                          </a>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="section-block" id="stack">
          <div className="section-heading-2010">
            <h2>Tools &amp; Technologies</h2>
            <span className="section-heading-meta">{skills.length} items</span>
          </div>
          <SkillGrid skills={skills} />
        </section>

        <section className="section-block" id="experience">
          <div className="section-heading-2010">
            <h2>Experience &amp; Education</h2>
            <span className="section-heading-meta">Timeline</span>
          </div>

          <div className="cards-2col-grid">
            {experience.map((exp) => (
              <article key={exp.id} className="card-2010">
                <div className="card-2010-header">
                  <h3>{exp.role}</h3>
                  <span className="exp-period">{exp.period}</span>
                </div>
                <div className="exp-card-body">
                  <div className="exp-company">{exp.company}</div>
                  <ul className="exp-bullets">
                    {exp.highlights.map((hl, i) => (
                      <li key={i}>{hl}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>

          <div className="edu-card-2010">
            <div>
              <strong>{education.degree}</strong>
              <span>
                {education.school} &middot; {education.period}
              </span>
            </div>
            <div className="edu-stamp">{education.mark}</div>
          </div>
        </section>

        <section className="section-block" id="contact">
          <div className="section-heading-2010">
            <h2>Get in Touch</h2>
            <span className="section-heading-meta">{profile.email}</span>
          </div>

          <div className="contact-layout">
            <ContactForm recipientEmail={profile.email || "tabish.bsr999@gmail.com"} />

            <div className="card-2010">
              <div className="card-2010-header">
                <h3>Direct Channels</h3>
                <span className="card-2010-kicker">{profile.location}</span>
              </div>
              <div style={{ padding: "16px" }}>
                <p style={{ margin: "0 0 12px", fontSize: "13.5px", color: "#36424e" }}>
                  Reach out about backend engineering, FastAPI services, applied AI systems, or consulting work.
                </p>
                <ul className="sidebar-list">
                  <li>
                    <strong>Email:</strong> <a href={`mailto:${profile.email}`}>{profile.email}</a>
                  </li>
                  <li>
                    <strong>Location:</strong> {profile.location}
                  </li>
                  {profile.githubUrl && (
                    <li>
                      <strong>GitHub:</strong>{" "}
                      <a href={profile.githubUrl} target="_blank" rel="noreferrer">
                        github.com/Tanzeelsalfi &raquo;
                      </a>
                    </li>
                  )}
                  {profile.linkedinUrl && (
                    <li>
                      <strong>LinkedIn:</strong>{" "}
                      <a href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                        Tanzeel Salfi &raquo;
                      </a>
                    </li>
                  )}
                  {hasCustomResume && (
                    <li>
                      <strong>R&eacute;sum&eacute;:</strong>{" "}
                      <a href={profile.resumeUrl} target="_blank" rel="noreferrer">
                        Open Document &raquo;
                      </a>
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
