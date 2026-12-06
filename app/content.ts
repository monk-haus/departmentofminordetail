import site from "@/content/site.json";

export type Picture = { src: string; srcSet: string; width: number; height: number; alt: string };
export type Clip = { src: string; type: string };
export type GalleryItem = ({ kind: "image" } & Picture & { key: string }) | ({ kind: "video" } & Clip & { key: string });
export type Service = { name: string; text: string | null };

export type Project = {
  updatedAt: string;
  name: string;
  slug: string;
  kind: string;
  url: string;
  domain: string;
  role: string;
  color: string;
  onColor: string;
  summary: string;
  body: string[];
  cover: Picture;
  screen: Clip;
  film: Clip | null;
  filmPoster: Picture | null;
  phone: Clip | null;
  phonePoster: Picture | null;
  gallery: GalleryItem[];
};

export type Settings = {
  title: string;
  description: string;
  email: string;
  instagram: string | null;
  strapline: string | null;
  contactPrompt: string | null;
  services: Service[];
  _updatedAt: string;
};

type Site = {
  settings: Settings;
  home: {
    _updatedAt: string;
    introTitle: string;
    introTags: string[];
    selectedWork: string[];
    howStatement: string | null;
    howNote: string | null;
    phones: string[];
  };
  studio: {
    _updatedAt: string;
    introTitle: string;
    introNote: string | null;
    introEnd: string | null;
    servicesIntro: string | null;
    howStatement: string | null;
    howParagraphs: string[];
    phones: string[];
    whoStatement: string | null;
  };
  contact: { _updatedAt: string; title: string; sections: { heading: string; text: string | null }[] };
  projects: Project[];
};

const content = site as Site;

export const siteUrl = "https://departmentofminordetail.com";

export const { settings, home, studio, contact, projects } = content;

export const findProject = (slug: string) => projects.find((project) => project.slug === slug);

export const pick = (slugs: string[]) => slugs.map(findProject).filter((project): project is Project => Boolean(project));

export const withPhone = (slugs: string[]) => pick(slugs).filter((project) => project.phone);
