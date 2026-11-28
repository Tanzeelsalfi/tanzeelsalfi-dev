"use client";

import { SkillItem } from "@/lib/portfolio-data";

interface SkillGridProps {
  skills?: SkillItem[];
  tools?: [string, string, string][];
}

export function SkillGrid({ skills, tools }: SkillGridProps) {
  const list =
    skills ||
    (tools || []).map(([name, category, icon]) => ({
      name,
      category,
      icon,
    }));

  return (
    <div className="skills-grid-2010">
      {list.map((item) => {
        const name = item.name;
        const category = item.category;
        const iconSrc =
          item.icon.startsWith("data:") || item.icon.startsWith("/") || item.icon.startsWith("http")
            ? item.icon
            : `/skills/${item.icon}`;

        return (
          <div key={(item as SkillItem).id || name} className="skill-tile-2010">
            <img
              src={iconSrc}
              alt={name}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.setAttribute("src", "/skills/fastapi.svg");
              }}
            />
            <div className="skill-tile-text">
              <strong>{name}</strong>
              <span>{category}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
