import { settings, siteUrl, type Project } from "./content";

export const organizationId = `${siteUrl}/#organization`;

export const organization = {
  "@type": "Organization",
  "@id": organizationId,
  name: settings.title,
  url: siteUrl,
  email: `mailto:${settings.email}`,
  description: settings.description,
  logo: { "@type": "ImageObject", url: `${siteUrl}/apple-touch-icon.png`, width: 180, height: 180 },
  sameAs: settings.instagram ? [settings.instagram] : undefined,
  image: `${siteUrl}/og.png`,
  slogan: "We look after the details.",
  knowsAbout: settings.services.map((service) => service.name),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Services",
    itemListElement: settings.services.map((service) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: service.name, description: service.text ?? undefined },
    })),
  },
};

export const website = {
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  url: siteUrl,
  name: settings.title,
  inLanguage: "en-GB",
  publisher: { "@id": organizationId },
};

export const breadcrumbs = (items: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    item: `${siteUrl}${item.path}`,
  })),
});

export const caseStudy = (project: Project) => ({
  "@type": "CreativeWork",
  "@id": `${siteUrl}/work/${project.slug}#work`,
  name: project.name,
  headline: `${project.name}, ${project.kind.toLowerCase()}`,
  description: project.summary,
  url: `${siteUrl}/work/${project.slug}`,
  image: `${siteUrl}${project.cover.src}`,
  genre: project.kind,
  creator: { "@id": organizationId },
  about: { "@type": "WebSite", name: project.name, url: project.url },
  dateModified: project.updatedAt,
  inLanguage: "en-GB",
});

export const graph = (...nodes: Record<string, unknown>[]) => ({ "@context": "https://schema.org", "@graph": nodes });
