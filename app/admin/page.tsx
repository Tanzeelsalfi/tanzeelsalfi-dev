import fs from "fs";
import path from "path";
import { AdminPortal } from "@/components/AdminPortal";
import { initialFeatured, initialArchive } from "@/lib/portfolio-data";

export default function AdminPage() {
  const defaultMarkdownBySlug: Record<string, string> = {};
  const allProjects = [
    ...initialFeatured.map((p) => ({ slug: p.slug, markdown: p.markdown })),
    ...initialArchive.map((p) => ({ slug: p.slug, markdown: p.markdown })),
  ];

  for (const proj of allProjects) {
    try {
      const mdPath = path.join(process.cwd(), "content", "projects", proj.markdown);
      if (fs.existsSync(mdPath)) {
        defaultMarkdownBySlug[proj.slug] = fs.readFileSync(mdPath, "utf-8");
      }
    } catch {
      // skip unreadable markdown files
    }
  }

  return <AdminPortal defaultMarkdownBySlug={defaultMarkdownBySlug} />;
}
