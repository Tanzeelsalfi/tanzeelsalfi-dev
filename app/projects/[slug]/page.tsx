import fs from "fs";
import path from "path";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { ProjectDetail } from "@/components/ProjectDetail";
import { initialFeatured, initialArchive, findProjectBySlug } from "@/lib/portfolio-data";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const allSlugs = [
    ...initialFeatured.map((p) => ({ slug: p.slug })),
    ...initialArchive.map((p) => ({ slug: p.slug })),
  ];
  return allSlugs;
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = findProjectBySlug(slug);
  if (!project) {
    return {
      title: "Project Not Found",
    };
  }

  return {
    title: `${project.name} — Tanzeel Salfi`,
    description: project.copy,
    openGraph: {
      title: `${project.name} — Tanzeel Salfi`,
      description: project.copy,
      images: [project.image],
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = findProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  let markdownContent = project.copy;
  try {
    const mdPath = path.join(process.cwd(), "content", "projects", project.markdown);
    if (fs.existsSync(mdPath)) {
      markdownContent = fs.readFileSync(mdPath, "utf-8");
    }
  } catch (err) {
    console.error(`Failed to read markdown for ${slug}:`, err);
  }

  return <ProjectDetail slug={slug} initialMarkdown={markdownContent} />;
}
