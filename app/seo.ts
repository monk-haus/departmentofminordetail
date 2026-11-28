import type { Metadata } from "next";
import { settings } from "./content";

export const shareImage = { url: "/og.png", width: 1200, height: 630, alt: settings.title, type: "image/png" };

type Page = { title?: string; absoluteTitle?: string; description: string; path: string };

export const pageMetadata = ({ title, absoluteTitle, description, path }: Page): Metadata => {
  const fullTitle = absoluteTitle ?? `${title} | ${settings.title}`;
  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_GB",
      siteName: settings.title,
      url: path,
      title: fullTitle,
      description,
      images: [shareImage],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [shareImage.url] },
  };
};
