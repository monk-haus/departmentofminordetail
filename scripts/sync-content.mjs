import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@sanity/client";

const root = path.resolve(import.meta.dirname, "..");
const assetDir = path.join(root, "public", "cms");
const outputFile = path.join(root, "content", "site.json");

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID ?? "gw8t61bx",
  dataset: process.env.SANITY_DATASET ?? "production",
  apiVersion: "2025-08-15",
  useCdn: false,
  token: process.env.SANITY_API_READ_TOKEN,
  perspective: "published",
});

const imageFields = `asset->{_id, url, extension, "width": metadata.dimensions.width, "height": metadata.dimensions.height}, alt`;
const fileFields = `asset->{_id, url, extension, mimeType}`;

const query = `{
  "settings": *[_id == "siteSettings"][0]{title, description, email, strapline, contactPrompt, services[]{name, text}, shareImage{${imageFields}}},
  "home": *[_id == "homePage"][0]{introTitle, introTags, "selectedWork": selectedWork[]->slug.current, selectedWorkNote, howStatement, howNote, "phones": phones[]->slug.current},
  "studio": *[_id == "studioPage"][0]{introTitle, introNote, introEnd, servicesIntro, howStatement, howParagraphs, "phones": phones[]->slug.current, whoStatement},
  "contact": *[_id == "contactPage"][0]{title, sections[]{heading, text}},
  "projects": *[_type == "project" && defined(slug.current)] | order(orderRank){
    name, "slug": slug.current, kind, url, role, color, textOnColor, summary, body,
    cover{${imageFields}}, screen{${fileFields}}, film{${fileFields}}, filmPoster{${imageFields}},
    phone{${fileFields}}, phonePoster{${imageFields}},
    gallery[]{_type, _key, ${imageFields}, "file": ${fileFields}}
  }
}`;

const downloads = new Map();

const fetchTo = async (url, file) => {
  const target = path.join(assetDir, file);
  try {
    await fs.access(target);
    return;
  } catch {}
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Download failed (${response.status}): ${url}`);
  await fs.writeFile(target, Buffer.from(await response.arrayBuffer()));
};

const queue = (url, file) => {
  if (!downloads.has(file)) downloads.set(file, url);
  return `/cms/${file}`;
};

const image = (value, width, crop) => {
  const asset = value?.asset;
  if (!asset) return null;
  const outWidth = Math.min(width, asset.width);
  const outHeight = crop ? Math.round((outWidth * crop[1]) / crop[0]) : Math.round((asset.height * outWidth) / asset.width);
  const params = crop ? `w=${outWidth}&h=${outHeight}&fit=crop` : `w=${outWidth}&fit=max`;
  const id = asset._id.replace(/^image-/, "");
  return {
    src: queue(`${asset.url}?${params}&fm=jpg&q=82`, `${id}-${outWidth}${crop ? "c" : ""}.jpg`),
    width: outWidth,
    height: outHeight,
    alt: value.alt ?? "",
  };
};

const video = (value) => {
  const asset = value?.asset;
  if (!asset) return null;
  return { src: queue(asset.url, `${asset._id.replace(/^file-/, "")}.${asset.extension}`), type: asset.mimeType ?? "video/mp4" };
};

const required = (value, label) => {
  if (!value) throw new Error(`Missing content in Sanity: ${label}`);
  return value;
};

const data = await client.fetch(query);

const site = {
  settings: {
    ...required(data.settings, "Site settings"),
    services: data.settings.services ?? [],
    shareImage: image(data.settings.shareImage, 1200, [1200, 630]),
  },
  home: { introTags: [], selectedWork: [], phones: [], ...required(data.home, "Index page") },
  studio: { howParagraphs: [], phones: [], ...required(data.studio, "Studio page") },
  contact: { sections: [], ...required(data.contact, "Contact page") },
  projects: data.projects.map((project) => ({
    name: project.name,
    slug: project.slug,
    kind: project.kind,
    url: project.url,
    domain: new URL(project.url).hostname.replace(/^www\./, ""),
    role: project.role ?? "Design and development",
    color: project.color,
    onColor: project.textOnColor === "dark" ? "#121212" : "#ffffff",
    summary: project.summary,
    body: project.body ?? [],
    cover: required(image(project.cover, 2400), `${project.name} cover`),
    screen: required(video(project.screen), `${project.name} screen recording`),
    film: video(project.film),
    filmPoster: image(project.filmPoster, 1920),
    phone: video(project.phone),
    phonePoster: image(project.phonePoster, 780),
    gallery: (project.gallery ?? [])
      .map((item) =>
        item._type === "video"
          ? { kind: "video", key: item._key, ...video({ asset: item.file }) }
          : { kind: "image", key: item._key, ...image(item, 2400) },
      )
      .filter((item) => item.src),
  })),
};

await fs.mkdir(assetDir, { recursive: true });
await fs.mkdir(path.dirname(outputFile), { recursive: true });

const entries = [...downloads.entries()];
for (let start = 0; start < entries.length; start += 6) {
  await Promise.all(entries.slice(start, start + 6).map(([file, url]) => fetchTo(url, file)));
}

const keep = new Set(downloads.keys());
for (const file of await fs.readdir(assetDir)) {
  if (!keep.has(file)) await fs.rm(path.join(assetDir, file));
}

await fs.writeFile(outputFile, JSON.stringify(site, null, 2));
console.log(`Synced ${site.projects.length} projects and ${entries.length} assets from Sanity`);
