"use client";

import Link from "next/link";
import { usePortfolioData } from "@/lib/usePortfolioData";

export function Footer() {
  const data = usePortfolioData();

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <p>
          &copy; 2026 {data.profile.name} &middot; {data.profile.location}
        </p>
        <p>
          <a href={`mailto:${data.profile.email}`}>{data.profile.email}</a> &middot;{" "}
          <Link href="/admin">Admin</Link> &middot; <a href="#top">Back to top &uarr;</a>
        </p>
      </div>
    </footer>
  );
}
