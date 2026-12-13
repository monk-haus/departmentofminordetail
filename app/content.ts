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
  summary: string;
  body: string[];
  cover: Picture;
  screen: Clip;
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
  services: Service[];
  _updatedAt: string;
};

type Site = {
  settings: Settings;
  home: {
    _updatedAt: string;
    introTitle: string;
  };
  studio: {
    _updatedAt: string;
    introTitle: string;
    introNote: string | null;
    introEnd: string | null;
    howStatement: string | null;
    howParagraphs: string[];
    whoStatement: string | null;
  };
  contact: { _updatedAt: string; title: string; sections: { heading: string; text: string | null }[] };
  projects: Project[];
};

const content = site as Site;

export const siteUrl = "https://departmentofminordetail.com";

export const { settings, home, studio, contact, projects } = content;

export const findProject = (slug: string) => projects.find((project) => project.slug === slug);
