"use client";

import { useState } from "react";
import { SkillItem } from "@/lib/portfolio-data";

const SKILL_CONNECTIONS: Record<string, string[]> = {
  Python: [
    "FastAPI",
    "PostgreSQL",
    "MySQL",
    "Docker",
    "Generative AI",
    "RAG systems",
    "Data structures",
    "AI tooling",
    "Claude",
    "Gemini",
    "Llama",
    "Mistral",
    "Cloud APIs",
  ],
  JavaScript: ["TypeScript", "GraphQL", "Vercel"],
  TypeScript: ["JavaScript", "GraphQL", "Vercel"],
  Java: ["System design", "Data structures", "Kotlin"],
  "C++": ["Data structures", "System design"],
  Kotlin: ["Java"],
  FastAPI: ["Python", "PostgreSQL", "Docker", "Cloud APIs", "Azure", "Render", "CI/CD", "System design"],
  GraphQL: ["JavaScript", "TypeScript", "Cloud APIs"],
  "Ruby on Rails": ["PostgreSQL", "MySQL", "Docker", "Render"],
  MySQL: ["Python", "FastAPI", "Ruby on Rails", "Docker"],
  PostgreSQL: ["Python", "FastAPI", "Ruby on Rails", "Docker", "RAG systems"],
  Qdrant: ["RAG systems", "Generative AI", "Python", "AI tooling"],
  Docker: ["FastAPI", "PostgreSQL", "MySQL", "CI/CD", "Azure", "Render", "System design", "Python"],
  Azure: ["Docker", "CI/CD", "Cloud APIs", "FastAPI"],
  Render: ["Docker", "FastAPI", "Ruby on Rails", "CI/CD"],
  Vercel: ["TypeScript", "JavaScript", "CI/CD"],
  "CI/CD": ["Docker", "Azure", "Render", "Vercel", "Developer workflow"],
  "Cloud APIs": ["FastAPI", "GraphQL", "Azure", "Generative AI", "Python"],
  Claude: ["Generative AI", "RAG systems", "Python", "AI tooling"],
  Gemini: ["Generative AI", "RAG systems", "Python", "AI tooling"],
  Llama: ["Generative AI", "RAG systems", "Python", "AI tooling"],
  Mistral: ["Generative AI", "RAG systems", "Python", "AI tooling"],
  "Generative AI": ["Claude", "Gemini", "Llama", "Mistral", "RAG systems", "Python", "AI tooling", "Cloud APIs"],
  "RAG systems": ["Qdrant", "PostgreSQL", "Generative AI", "Python", "AI tooling", "Claude", "Gemini", "Llama", "Mistral"],
  "System design": ["FastAPI", "Docker", "Data structures", "Developer workflow", "Python"],
  "Data structures": ["Python", "Java", "C++", "System design"],
  "Developer workflow": ["CI/CD", "Docker", "AI tooling", "System design"],
  "AI tooling": ["Claude", "Gemini", "Python", "Generative AI", "Developer workflow", "RAG systems"],
};

interface SkillGridProps {
  skills?: SkillItem[];
  tools?: [string, string, string][];
}

export function SkillGrid({ skills, tools }: SkillGridProps) {
  const [activeSkill, setActiveSkill] = useState<string | null>(null);

  const activeSet = activeSkill
    ? (() => {
        const s = new Set<string>();
        s.add(activeSkill);
        (SKILL_CONNECTIONS[activeSkill] ?? []).forEach((rel) => s.add(rel));
        Object.entries(SKILL_CONNECTIONS).forEach(([name, rels]) => {
          if (rels.includes(activeSkill)) s.add(name);
        });
        return s;
      })()
    : null;

  const list =
    skills ||
    (tools || []).map(([name, category, icon]) => ({
      name,
      category,
      icon,
    }));

  return (
    <div className="skill-grid" onMouseLeave={() => setActiveSkill(null)}>
      {list.map((item) => {
        const name = item.name;
        const category = item.category;
        const iconSrc =
          item.icon.startsWith("data:") || item.icon.startsWith("/") || item.icon.startsWith("http")
            ? item.icon
            : `/skills/${item.icon}`;

        const isRelated = !activeSet || activeSet.has(name);
        const isHovered = activeSkill === name;
        const dataState = activeSet
          ? isHovered
            ? "hovered"
            : isRelated
            ? "related"
            : "dimmed"
          : "idle";

        return (
          <article
            key={(item as any).id || name}
            className="skill-card"
            data-state={dataState}
            onMouseEnter={() => setActiveSkill(name)}
          >
            <img
              src={iconSrc}
              alt={name}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.setAttribute("src", "/skills/fastapi.svg");
              }}
            />
            <div>
              <h3>{name}</h3>
              <p>{category}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
