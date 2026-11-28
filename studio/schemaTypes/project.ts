import { defineArrayMember, defineField, defineType } from "sanity";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";
import { ProjectsIcon } from "@sanity/icons/Projects";
import { BatchMediaInput } from "../components/BatchMediaInput";
import { imageField, paragraphs, videoField } from "./fields";

export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  icon: ProjectsIcon,
  orderings: [orderRankOrdering],
  groups: [
    { name: "details", title: "Details", default: true },
    { name: "media", title: "Media" },
  ],
  fields: [
    orderRankField({ type: "project" }),
    defineField({ name: "name", title: "Name", type: "string", group: "details", validation: (rule) => rule.required() }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      group: "details",
      options: { source: "name", maxLength: 64 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "kind",
      title: "Type",
      type: "string",
      group: "details",
      options: { list: ["Website", "Online store", "Portfolio"], layout: "radio", direction: "horizontal" },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "url", title: "Live site", type: "url", group: "details", validation: (rule) => rule.required() }),
    defineField({ name: "role", title: "Our part", type: "string", group: "details", initialValue: "Design and development" }),
    defineField({
      name: "color",
      title: "Background colour",
      type: "string",
      group: "details",
      description: "A hex colour from the client's world, used behind the pages on the case study. For example #4a1a1f.",
      validation: (rule) => rule.required().regex(/^#[0-9a-fA-F]{6}$/, { name: "hex colour" }),
    }),
    defineField({
      name: "textOnColor",
      title: "Text on that colour",
      type: "string",
      group: "details",
      options: { list: [{ title: "Light", value: "light" }, { title: "Dark", value: "dark" }], layout: "radio", direction: "horizontal" },
      initialValue: "light",
    }),
    defineField({ name: "summary", title: "Summary", type: "text", rows: 2, group: "details", validation: (rule) => rule.required() }),
    { ...paragraphs("body", "Body"), group: "details" },
    { ...imageField("cover", "Cover image", "A real photograph from the client's site. Shown behind the screen recording."), group: "media", validation: (rule) => rule.required() },
    { ...videoField("screen", "Screen recording", "Desktop recording at 16:10, played in the centre of the cover on hover."), group: "media", validation: (rule) => rule.required() },
    { ...videoField("film", "Film", "The edited film at 16:10 shown on the case study."), group: "media" },
    { ...imageField("filmPoster", "Film poster"), group: "media" },
    { ...videoField("phone", "Phone recording", "Recorded at 390 × 844."), group: "media" },
    { ...imageField("phonePoster", "Phone poster"), group: "media" },
    defineField({
      name: "gallery",
      title: "Gallery",
      type: "array",
      group: "media",
      description: "Pages from the live site. Upload many at once and drag to reorder.",
      of: [
        defineArrayMember({ type: "image", name: "image", title: "Image", options: { hotspot: true } }),
        defineArrayMember({ type: "file", name: "video", title: "Video", options: { accept: "video/*" } }),
      ],
      options: { layout: "grid" },
      components: { input: BatchMediaInput },
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "kind", media: "cover" },
  },
});
