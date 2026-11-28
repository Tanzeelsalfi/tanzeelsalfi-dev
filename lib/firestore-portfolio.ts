import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  orderBy,
  query,
  writeBatch,
} from "firebase/firestore";
import { getFirebaseDb } from "./firebase";
import {
  PortfolioData,
  ContactLead,
  initialPortfolioData,
  FeaturedProject,
  ArchiveProject,
  SkillItem,
  ExperienceItem,
  EducationInfo,
  ProfileInfo,
  BannerInfo,
} from "./portfolio-data";

interface SiteConfigDoc {
  profile?: Partial<ProfileInfo>;
  banner?: Partial<BannerInfo>;
  experience?: ExperienceItem[];
  education?: EducationInfo;
  updatedAt?: number;
}

interface SiteProjectsDoc {
  featured?: FeaturedProject[];
  projects?: ArchiveProject[];
  updatedAt?: number;
}

interface SiteSkillsDoc {
  items?: SkillItem[];
  updatedAt?: number;
}

export function mergeFirestoreState(
  base: PortfolioData,
  configDoc: SiteConfigDoc | null,
  projectsDoc: SiteProjectsDoc | null,
  skillsDoc: SiteSkillsDoc | null,
  markdownMap: Record<string, string>
): PortfolioData {
  return {
    ...base,
    profile: {
      ...initialPortfolioData.profile,
      ...(configDoc?.profile || {}),
    },
    banner: {
      ...initialPortfolioData.banner,
      ...(configDoc?.banner || {}),
    },
    experience:
      configDoc?.experience && configDoc.experience.length > 0
        ? configDoc.experience
        : initialPortfolioData.experience,
    education: configDoc?.education || initialPortfolioData.education,
    featured:
      projectsDoc?.featured && projectsDoc.featured.length > 0
        ? projectsDoc.featured
        : initialPortfolioData.featured,
    projects:
      projectsDoc?.projects && projectsDoc.projects.length > 0
        ? projectsDoc.projects
        : initialPortfolioData.projects,
    skills:
      skillsDoc?.items && skillsDoc.items.length > 0
        ? skillsDoc.items
        : initialPortfolioData.skills,
    customMarkdown: {
      ...markdownMap,
    },
  };
}

export function subscribeFirestorePortfolio(
  onData: (data: PortfolioData) => void,
  onError?: (err: unknown) => void
): () => void {
  const db = getFirebaseDb();
  if (!db) {
    return () => {};
  }

  let configDoc: SiteConfigDoc | null = null;
  let projectsDoc: SiteProjectsDoc | null = null;
  let skillsDoc: SiteSkillsDoc | null = null;
  let markdownMap: Record<string, string> = {};
  let hasAnyRemoteData = false;

  const emit = () => {
    if (!hasAnyRemoteData) return;
    onData(mergeFirestoreState(initialPortfolioData, configDoc, projectsDoc, skillsDoc, markdownMap));
  };

  const unsubConfig = onSnapshot(
    doc(db, "site", "config"),
    (snap) => {
      if (snap.exists()) {
        configDoc = snap.data() as SiteConfigDoc;
        hasAnyRemoteData = true;
        emit();
      }
    },
    (err) => onError?.(err)
  );

  const unsubProjects = onSnapshot(
    doc(db, "site", "projects"),
    (snap) => {
      if (snap.exists()) {
        projectsDoc = snap.data() as SiteProjectsDoc;
        hasAnyRemoteData = true;
        emit();
      }
    },
    (err) => onError?.(err)
  );

  const unsubSkills = onSnapshot(
    doc(db, "site", "skills"),
    (snap) => {
      if (snap.exists()) {
        skillsDoc = snap.data() as SiteSkillsDoc;
        hasAnyRemoteData = true;
        emit();
      }
    },
    (err) => onError?.(err)
  );

  const unsubMarkdown = onSnapshot(
    collection(db, "projectMarkdown"),
    (snap) => {
      const nextMap: Record<string, string> = {};
      snap.forEach((docSnap) => {
        const d = docSnap.data() as { content?: string };
        if (typeof d.content === "string") {
          nextMap[docSnap.id] = d.content;
        }
      });
      if (snap.size > 0) {
        hasAnyRemoteData = true;
      }
      markdownMap = nextMap;
      emit();
    },
    (err) => onError?.(err)
  );

  return () => {
    unsubConfig();
    unsubProjects();
    unsubSkills();
    unsubMarkdown();
  };
}

export async function fetchFirestorePortfolio(): Promise<PortfolioData | null> {
  const db = getFirebaseDb();
  if (!db) return null;

  const [configSnap, projectsSnap, skillsSnap, mdSnap] = await Promise.all([
    getDoc(doc(db, "site", "config")),
    getDoc(doc(db, "site", "projects")),
    getDoc(doc(db, "site", "skills")),
    getDocs(collection(db, "projectMarkdown")),
  ]);

  if (!configSnap.exists() && !projectsSnap.exists() && !skillsSnap.exists() && mdSnap.empty) {
    return null;
  }

  const markdownMap: Record<string, string> = {};
  mdSnap.forEach((d) => {
    const data = d.data() as { content?: string };
    if (typeof data.content === "string") {
      markdownMap[d.id] = data.content;
    }
  });

  return mergeFirestoreState(
    initialPortfolioData,
    configSnap.exists() ? (configSnap.data() as SiteConfigDoc) : null,
    projectsSnap.exists() ? (projectsSnap.data() as SiteProjectsDoc) : null,
    skillsSnap.exists() ? (skillsSnap.data() as SiteSkillsDoc) : null,
    markdownMap
  );
}

function stripUndefined<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

export async function savePortfolioToFirestore(data: PortfolioData): Promise<void> {
  const db = getFirebaseDb();
  if (!db) {
    throw new Error("Firestore is only available in the browser.");
  }

  const now = Date.now();
  const batch = writeBatch(db);

  batch.set(
    doc(db, "site", "config"),
    stripUndefined({
      profile: data.profile,
      banner: data.banner,
      experience: data.experience,
      education: data.education,
      updatedAt: now,
    })
  );

  batch.set(
    doc(db, "site", "projects"),
    stripUndefined({
      featured: data.featured,
      projects: data.projects,
      updatedAt: now,
    })
  );

  batch.set(
    doc(db, "site", "skills"),
    stripUndefined({
      items: data.skills,
      updatedAt: now,
    })
  );

  await batch.commit();
}

export async function saveProjectMarkdownToFirestore(slug: string, content: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) {
    throw new Error("Firestore is only available in the browser.");
  }
  await setDoc(doc(db, "projectMarkdown", slug), {
    slug,
    content,
    updatedAt: Date.now(),
  });
}

export async function deleteProjectMarkdownFromFirestore(slug: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;
  await deleteDoc(doc(db, "projectMarkdown", slug));
}

export async function seedPortfolioToFirestore(
  data: PortfolioData,
  defaultMarkdownBySlug: Record<string, string>
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) {
    throw new Error("Firestore is only available in the browser.");
  }

  await savePortfolioToFirestore(data);

  const mergedMarkdown: Record<string, string> = {
    ...defaultMarkdownBySlug,
    ...data.customMarkdown,
  };

  const entries = Object.entries(mergedMarkdown);
  if (entries.length > 0) {
    const batch = writeBatch(db);
    for (const [slug, content] of entries) {
      batch.set(doc(db, "projectMarkdown", slug), {
        slug,
        content,
        updatedAt: Date.now(),
      });
    }
    await batch.commit();
  }
}

export async function submitContactLeadToFirestore(lead: {
  name: string;
  email: string;
  message: string;
}): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;

  await addDoc(collection(db, "contactLeads"), {
    name: lead.name.slice(0, 200),
    email: lead.email.slice(0, 200),
    message: lead.message.slice(0, 5000),
    date: new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    read: false,
    createdAt: Date.now(),
  });
}

export function subscribeContactLeads(
  onLeads: (leads: ContactLead[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const db = getFirebaseDb();
  if (!db) return () => {};

  const q = query(collection(db, "contactLeads"), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snap) => {
      const list: ContactLead[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data() as Partial<ContactLead>;
        list.push({
          id: docSnap.id,
          name: d.name || "Unknown",
          email: d.email || "",
          message: d.message || "",
          date: d.date || "",
          read: Boolean(d.read),
        });
      });
      onLeads(list);
    },
    (err) => onError?.(err)
  );
}

export async function toggleContactLeadReadInFirestore(id: string, read: boolean): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;
  await updateDoc(doc(db, "contactLeads", id), { read });
}

export async function deleteContactLeadInFirestore(id: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;
  await deleteDoc(doc(db, "contactLeads", id));
}

export async function compressImageFileToDataUrl(file: File, maxSize = 640): Promise<string> {
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });

  if (file.type === "image/svg+xml" || rawUrl.length <= 120000) {
    return rawUrl;
  }

  return await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(rawUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const output = canvas.toDataURL("image/webp", 0.85);
      resolve(output.length < rawUrl.length ? output : rawUrl);
    };
    img.onerror = () => resolve(rawUrl);
    img.src = rawUrl;
  });
}
