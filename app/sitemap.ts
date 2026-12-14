import type { MetadataRoute } from "next";
import { contact, home, projects, settings, siteUrl, studio } from "./content";

export const dynamic = "force-static";

const latest = (...dates: string[]) => new Date(Math.max(...dates.map((date) => Date.parse(date))));

export default function sitemap(): MetadataRoute.Sitemap {
  const projectDates = projects.map((project) => project.updatedAt);

  return [
    { url: siteUrl, lastModified: latest(home._updatedAt, settings._updatedAt, ...projectDates), changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/work`, lastModified: latest(...projectDates, settings._updatedAt), changeFrequency: "monthly", priority: 0.9 },
    ...projects.map((project) => ({
      url: `${siteUrl}/work/${project.slug}`,
      lastModified: new Date(project.updatedAt),
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
    { url: `${siteUrl}/studio`, lastModified: latest(studio._updatedAt, settings._updatedAt), changeFrequency: "yearly", priority: 0.7 },
    { url: `${siteUrl}/contact`, lastModified: latest(contact._updatedAt, settings._updatedAt), changeFrequency: "yearly", priority: 0.6 },
    { url: `${siteUrl}/approved`, changeFrequency: "daily", priority: 0.5 },
  ];
}
