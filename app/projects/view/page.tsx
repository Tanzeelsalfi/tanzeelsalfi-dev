"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ProjectDetail } from "@/components/ProjectDetail";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

function DynamicProjectViewer() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug") || "";

  if (!slug) {
    return (
      <div className="page-frame">
        <Header activeTab="projects" />
        <main className="case-content">
          <div className="intro-note" style={{ marginBottom: 0 }}>
            <h1>Project Not Specified</h1>
            <p>Select a project from the homepage index to view its writeup.</p>
            <p>
              <Link href="/#work" className="btn-2008">
                &laquo; Back to Projects
              </Link>
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return <ProjectDetail slug={slug} />;
}

export default function DynamicProjectPage() {
  return (
    <Suspense
      fallback={
        <div className="page-frame">
          <Header activeTab="projects" />
          <main className="case-content">
            <p>Loading project...</p>
          </main>
          <Footer />
        </div>
      }
    >
      <DynamicProjectViewer />
    </Suspense>
  );
}
