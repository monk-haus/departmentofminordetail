import { findProject, settings } from "@/app/content";

const pages: Record<string, { path: string; title: string | null }> = {
  readme: { path: "/", title: null },
  work: { path: "/work", title: "Work" },
  studio: { path: "/studio", title: "Studio" },
  contact: { path: "/contact", title: "Contact" },
  approved: { path: "/approved", title: "Approved, a daily pattern game" },
};

const projectPrefix = "project:";

export const homeTitle = `${settings.title} | ${settings.strapline ?? "Design and development studio"}`;

export const projectId = (slug: string) => `${projectPrefix}${slug}`;

export const projectOf = (id: string) => (id.startsWith(projectPrefix) ? findProject(id.slice(projectPrefix.length)) : undefined);

export const pathOf = (id: string) => {
  const project = projectOf(id);
  return project ? `/work/${project.slug}` : pages[id]?.path;
};

export const pageTitle = (id: string) => {
  const project = projectOf(id);
  const title = project ? `${project.name}, ${project.kind.toLowerCase()}` : pages[id]?.title;
  return title ? `${title} | ${settings.title}` : homeTitle;
};

export const idAt = (pathname: string) => {
  const path = pathname.replace(/\/$/, "") || "/";
  const page = Object.keys(pages).find((id) => pages[id].path === path);
  if (page) return page;
  const project = findProject(path.replace("/work/", ""));
  return project && projectId(project.slug);
};
