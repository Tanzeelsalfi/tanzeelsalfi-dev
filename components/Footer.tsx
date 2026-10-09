"use client";

import { usePortfolioData } from "@/lib/usePortfolioData";

export function Footer() {
  const data = usePortfolioData();

  return (
    <footer className="footer">
      <div className="shell">
        <p>© 2026 {data.profile.name}</p>
        <p>AI systems · Backend engineering · Kashmir</p>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
