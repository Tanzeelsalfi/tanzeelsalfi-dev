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
        <main className="main-workspace">
          <div className="card-2010" style={{ maxWidth: "560px", margin: "24px auto" }}>
            <div className="card-2010-header">
              <h3>Project Not Specified</h3>
            </div>
            <div style={{ padding: "18px" }}>
              <p style={{ margin: "0 0 14px" }}>Select a project from the homepage index to view its writeup.</p>
              <Link href="/#work" className="btn-2010-primary">
                &laquo; Back to Projects
              </Link>
            </div>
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
          <main className="main-workspace">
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
