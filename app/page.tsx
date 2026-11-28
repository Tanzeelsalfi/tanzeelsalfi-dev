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

  return (
    <div className="page-frame">
      <Header activeTab="home" />

      <div className="content-columns">
        <main className="main-column">
          <section className="intro-note" id="about">
            <h1>{profile.heroTitle}</h1>
            <p>{profile.heroBio}</p>
            <div className="intro-links">
              <a href="#work" className="btn-2008">
                Browse Projects &raquo;
              </a>
              <a href="#contact" className="btn-2008-secondary">
                Get in Touch
              </a>
              {hasCustomResume && (
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-2008-secondary"
                >
                  View R&eacute;sum&eacute;
                </a>
              )}
              {profile.githubUrl && (
                <a href={profile.githubUrl} target="_blank" rel="noreferrer">
                  github.com/Tanzeelsalfi &raquo;
                </a>
              )}
            </div>
          </section>

          <section className="section-block" id="work">
            <div className="section-header-bar">
              <h2>Selected Projects</h2>
              <span className="section-header-meta">{featured.length} featured builds</span>
            </div>

            <div className="project-list">
              {featured.map((item) => {
                const detailHref = getProjectHref(item.slug);
                return (
                  <article key={item.slug} className="project-entry">
                    <Link href={detailHref} className="project-thumb">
                      <img src={item.image} alt={`${item.name} logo`} loading="lazy" />
                    </Link>
                    <div className="project-body">
                      <div className="project-title-row">
                        <h3>
                          <Link href={detailHref}>{item.name}</Link>
                        </h3>
                        <span className="project-kind-tag">
                          #{item.index} &middot; {item.type}
                        </span>
                      </div>
                      <p className="project-copy">{item.copy}</p>
                      <div className="tag-row">
                        {item.stack.map((tech) => (
                          <span key={tech} className="mono-tag">
                            {tech}
                          </span>
                        ))}
                      </div>
                      <div className="project-actions">
                        <Link href={detailHref} className="btn-2008-secondary">
                          Read Writeup &raquo;
                        </Link>
                        {item.href && (
                          <a href={item.href} target="_blank" rel="noreferrer">
                            Live Site &raquo;
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="section-block" id="archive">
            <div className="section-header-bar">
              <h2>More Software &amp; Utilities</h2>
              <span className="section-header-meta">Archive index</span>
            </div>

            <div className="table-wrap">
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
                          <Link href={detailHref} className="table-proj-name">
                            {proj.name}
                          </Link>
                          <div className="table-proj-summary">{proj.text}</div>
                        </td>
                        <td>{proj.kind}</td>
                        <td>{proj.stack}</td>
                        <td className="table-links">
                          <Link href={detailHref}>Notes &raquo;</Link>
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
            <div className="section-header-bar">
              <h2>Tools &amp; Technologies</h2>
              <span className="section-header-meta">{skills.length} items</span>
            </div>
            <SkillGrid skills={skills} />
          </section>

          <section className="section-block" id="experience">
            <div className="section-header-bar">
              <h2>Work Experience &amp; Education</h2>
              <span className="section-header-meta">Timeline</span>
            </div>

            <div className="experience-grid">
              {experience.map((exp) => (
                <article key={exp.id} className="exp-entry">
                  <div className="exp-top">
                    <h3>{exp.role}</h3>
                    <span className="exp-period">{exp.period}</span>
                  </div>
                  <div className="exp-company">{exp.company}</div>
                  <ul className="exp-bullets">
                    {exp.highlights.map((hl, i) => (
                      <li key={i}>{hl}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            <div className="edu-box">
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
            <div className="section-header-bar">
              <h2>Contact</h2>
              <span className="section-header-meta">{profile.email}</span>
            </div>
            <div className="contact-layout">
              <ContactForm recipientEmail={profile.email || "tabish.bsr999@gmail.com"} />
              <div className="contact-info-card">
                <h3>Direct Channels</h3>
                <p style={{ margin: "0 0 10px" }}>
                  Send a message using the form or reach out directly via email or GitHub.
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
                        Tanzeelsalfi
                      </a>
                    </li>
                  )}
                  {profile.linkedinUrl && (
                    <li>
                      <strong>LinkedIn:</strong>{" "}
                      <a href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                        Profile &raquo;
                      </a>
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </section>
        </main>

        <aside className="sidebar-column" aria-label="Sidebar">
          <section className="sidebox">
            <h3 className="sidebox-title">About Me</h3>
            <div className="sidebox-body">
              <div className="sidebar-profile">
                <img src={profile.profileImage} alt={profile.name} className="sidebar-portrait" />
                <div className="sidebar-profile-meta">
                  <strong>{profile.name}</strong>
                  <span>{profile.role}</span>
                  <span>{profile.location}</span>
                </div>
              </div>
              <p style={{ margin: "6px 0 0" }}>
                B.Tech Computer Science graduate (University of Kashmir). Writing Python APIs, web
                apps, and practical AI tooling.
              </p>
            </div>
          </section>

          <section className="sidebox">
            <h3 className="sidebox-title">Elsewhere</h3>
            <div className="sidebox-body">
              <ul className="sidebar-list">
                {profile.githubUrl && (
                  <li>
                    &raquo;{" "}
                    <a href={profile.githubUrl} target="_blank" rel="noreferrer">
                      GitHub (Tanzeelsalfi)
                    </a>
                  </li>
                )}
                {profile.linkedinUrl && (
                  <li>
                    &raquo;{" "}
                    <a href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                      LinkedIn Profile
                    </a>
                  </li>
                )}
                <li>
                  &raquo; <a href={`mailto:${profile.email}`}>{profile.email}</a>
                </li>
                {hasCustomResume && (
                  <li>
                    &raquo;{" "}
                    <a href={profile.resumeUrl} target="_blank" rel="noreferrer">
                      R&eacute;sum&eacute; / CV
                    </a>
                  </li>
                )}
                <li>
                  &raquo;{" "}
                  <a href="https://leadhometuition.com/" target="_blank" rel="noreferrer">
                    leadhometuition.com
                  </a>
                </li>
                <li>
                  &raquo;{" "}
                  <a href="https://www.elysaconsultants.com/" target="_blank" rel="noreferrer">
                    elysaconsultants.com
                  </a>
                </li>
              </ul>
            </div>
          </section>

          <section className="sidebox">
            <h3 className="sidebox-title">On This Page</h3>
            <div className="sidebox-body">
              <ul className="sidebar-list">
                <li>
                  <a href="#about">01. Overview</a>
                </li>
                <li>
                  <a href="#work">02. Selected Projects</a>
                </li>
                <li>
                  <a href="#archive">03. Software Archive</a>
                </li>
                <li>
                  <a href="#stack">04. Tools &amp; Stack</a>
                </li>
                <li>
                  <a href="#experience">05. Experience &amp; Education</a>
                </li>
                <li>
                  <a href="#contact">06. Contact Form</a>
                </li>
              </ul>
            </div>
          </section>

          <section className="sidebox">
            <h3 className="sidebox-title">Colophon</h3>
            <div className="sidebox-body">
              <p style={{ margin: 0 }}>
                Plain HTML/CSS layout inspired by 2008 personal dev sites. Static export, zero
                analytics, no popup bloat.
              </p>
              <div className="badges-2008">
                <span className="badge-88x31 badge-88x31-blue">UTF-8</span>
                <span className="badge-88x31">CSS 2.1/3</span>
                <span className="badge-88x31 badge-88x31-green">NO TRACKING</span>
                <span className="badge-88x31">STATIC HTML</span>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <Footer />
    </div>
  );
}
