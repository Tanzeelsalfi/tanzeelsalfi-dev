"use client";

import { usePortfolioData } from "@/lib/usePortfolioData";

export function Footer() {
  const data = usePortfolioData();

  return (
    <footer className="site-footer">
      <p>
        &copy; 2026 {data.profile.name} &middot; {data.profile.location}
      </p>
      <p>
        <a href={`mailto:${data.profile.email}`}>{data.profile.email}</a> &middot;{" "}
        <a href="#top">Back to top &uarr;</a>
      </p>
    </footer>
  );
}
