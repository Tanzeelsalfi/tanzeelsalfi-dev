"use client";

import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Check, MapPin, CodeXml, Link as LinkIcon, Mail } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SkillGrid } from "@/components/SkillGrid";
import { ContactForm } from "@/components/ContactForm";
import { usePortfolioData } from "@/lib/usePortfolioData";

export default function HomePage() {
  const data = usePortfolioData();
  const { profile, featured, projects, skills, experience, education } = data;

  return (
    <main className="site-wrapper">
      <Header />

      <section className="hero shell" id="top">
        <div className="hero-kicker">
          <span className="status-dot"></span> {profile.availabilityStatus}{" "}
          <span>{profile.location}</span>
        </div>
        <div className="hero-grid">
          <h1>
            I engineer the <em>intelligence</em> behind useful products.
          </h1>
          <aside className="portrait-placeholder">
            <img src={profile.profileImage} alt={`${profile.name}, AI and backend engineer`} />
            <small className="portrait-tag">
              AI / BACKEND
              <br />
              ENGINEER
            </small>
          </aside>
        </div>
        <div className="hero-bottom">
          <p>{profile.heroBio}</p>
          <div className="hero-actions">
            <a className="button button-dark" href="#work">
              Explore selected work <ArrowDownRight className="icon-arrow" />
            </a>
            <a className="text-link" href="#contact">
              Start a conversation
            </a>
          </div>
        </div>
      </section>

      <section className="statement" id="about">
        <div className="shell statement-grid">
          <p className="section-index">01 / Profile</p>
          <div>
            <p className="statement-lead">I work where dependable backend engineering meets applied AI.</p>
            <p className="statement-copy">
              The goal is never AI for its own sake. It is clear architecture, careful data movement, useful
              automation, and an experience that feels effortless on the other side.
            </p>
          </div>
          <div className="principles">
            <span>Built for production</span>
            <span>Designed for people</span>
            <span>Measured by outcomes</span>
          </div>
        </div>
      </section>

      <section className="work shell section-pad" id="work">
        <div className="section-heading">
          <p>02 / Selected work</p>
          <h2>Systems with a point of view.</h2>
        </div>
        <div className="featured-list">
          {featured.map((item) => (
            <article key={item.slug} className="featured-card">
              <Link className="featured-card-image" href={`/projects/${item.slug}`}>
                <span className="image-label">Case study / {item.name}</span>
                <img src={item.image} alt={`${item.name} project identity`} loading="lazy" />
              </Link>
              <div className="featured-card-content">
                <span className="card-index">{item.index}</span>
                <h3>
                  <Link href={`/projects/${item.slug}`}>{item.name}</Link>
                </h3>
                <p className="card-type">{item.type}</p>
                <p className="card-copy">{item.copy}</p>
                <ul className="featured-card-stack">
                  {item.stack.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
                <div style={{ display: "flex", gap: "1.25rem", alignItems: "center", flexWrap: "wrap" }}>
                  <Link className="card-link" href={`/projects/${item.slug}`}>
                    Read case study <ArrowUpRight className="icon-arrow" />
                  </Link>
                  {item.href && (
                    <a className="card-link" href={item.href} target="_blank" rel="noreferrer">
                      Visit live project <ArrowUpRight className="icon-arrow" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="archive shell section-pad">
        <div className="section-heading">
          <p>03 / Project index</p>
          <h2>More things I&apos;ve made.</h2>
        </div>
        <div className="project-index">
          {projects.map((proj, idx) => {
            const rowNum = String(idx + featured.length + 1).padStart(2, "0");
            return (
              <details key={proj.slug} className="project-row" open>
                <summary>
                  <span className="row-number">{rowNum}</span>
                  <strong>{proj.name}</strong>
                  <span>{proj.kind}</span>
                  <ArrowDownRight className="icon-arrow" />
                </summary>
                <div className="project-detail">
                  <img src={proj.image} alt={`${proj.name} logo`} loading="lazy" />
                  <div>
                    <p>{proj.text}</p>
                    <span>{proj.stack}</span>
                  </div>
                  <div className="project-links">
                    <Link href={`/projects/${proj.slug}`}>
                      Read case study <ArrowUpRight className="icon-arrow" />
                    </Link>
                    {proj.href && (
                      <a href={proj.href} target="_blank" rel="noreferrer">
                        Visit live project <ArrowUpRight className="icon-arrow" />
                      </a>
                    )}
                  </div>
                </div>
              </details>
            );
          })}
        </div>
      </section>

      <section className="capabilities section-pad">
        <div className="shell">
          <div className="section-heading">
            <p>04 / Tools &amp; skills</p>
            <h2>The stack I build with.</h2>
          </div>
          <SkillGrid skills={skills} />
        </div>
      </section>

      <section className="experience shell section-pad" id="experience">
        <div className="section-heading">
          <p>05 / Experience</p>
          <h2>Learning by shipping.</h2>
        </div>
        <div className="timeline">
          {experience.map((exp) => (
            <article key={exp.id}>
              <div>
                <span>{exp.period}</span>
                <h3>{exp.role}</h3>
                <p>{exp.company}</p>
              </div>
              <ul>
                {exp.highlights.map((hl, i) => (
                  <li key={i}>
                    <Check className="check-icon" />
                    {hl}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <div className="education-card">
          <div>
            <span>Education</span>
            <h3>{education.degree}</h3>
            <p>
              {education.school} · {education.period}
            </p>
          </div>
          <div className="credential-mark">
            {education.mark}
            <small>
              Computer
              <br />
              Science
            </small>
          </div>
        </div>
      </section>

      <section className="resume shell">
        <div>
          <p className="section-index">06 / Résumé</p>
          <h2>Production-minded AI and backend engineering.</h2>
        </div>
        <div className="resume-highlights">
          <span>FastAPI &amp; distributed services</span>
          <span>LLM applications &amp; agentic AI</span>
          <span>Machine learning pipelines</span>
          <span>Browser automation</span>
        </div>
        <a className="button button-dark" href={profile.resumeUrl || "#contact"}>
          Request résumé <ArrowUpRight className="icon-arrow" />
        </a>
      </section>

      <section className="contact" id="contact">
        <div className="shell contact-grid">
          <div className="contact-meta-column">
            <p className="section-index">07 / Contact</p>
            <h2>
              Have a hard problem?
              <br />
              <em>Let&apos;s make it useful.</em>
            </h2>
            <div className="contact-details-list">
              {profile.email && (
                <a href={`mailto:${profile.email}`} className="contact-email-link">
                  <Mail className="contact-icon" /> {profile.email}
                </a>
              )}
              <p className="contact-location">
                <MapPin className="contact-icon" /> {profile.location}
              </p>
              <div className="contact-socials">
                {profile.githubUrl && (
                  <a href={profile.githubUrl} target="_blank" rel="noreferrer">
                    <CodeXml className="contact-icon" /> GitHub
                  </a>
                )}
                {profile.linkedinUrl && (
                  <a href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                    <LinkIcon className="contact-icon" /> LinkedIn
                  </a>
                )}
              </div>
            </div>
          </div>
          <div className="contact-form-column">
            <ContactForm recipientEmail={profile.email || "tabish.bsr999@gmail.com"} />
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
