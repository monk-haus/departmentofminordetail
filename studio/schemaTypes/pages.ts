import { defineArrayMember, defineField, defineType } from "sanity";
import { CogIcon } from "@sanity/icons/Cog";
import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { HomeIcon } from "@sanity/icons/Home";
import { UsersIcon } from "@sanity/icons/Users";
import { imageField, paragraphs, projectList } from "./fields";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site",
  type: "document",
  icon: CogIcon,
  fields: [
    defineField({ name: "title", title: "Site title", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "description", title: "Description", type: "text", rows: 2, validation: (rule) => rule.required() }),
    defineField({ name: "email", title: "Email", type: "string", validation: (rule) => rule.required().email() }),
    defineField({ name: "strapline", title: "Strapline", type: "string", description: "Shown in the header and footer." }),
    defineField({ name: "contactPrompt", title: "Contact prompt", type: "string", description: "Shown above the email in the footer." }),
    defineField({
      name: "services",
      title: "Services",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "service",
          fields: [
            defineField({ name: "name", title: "Name", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "text", title: "Description", type: "string" }),
          ],
          preview: { select: { title: "name", subtitle: "text" } },
        }),
      ],
    }),
    imageField("shareImage", "Share image", "1200 × 630. Shown when a link to the site is shared."),
  ],
  preview: { prepare: () => ({ title: "Site" }) },
});

export const homePage = defineType({
  name: "homePage",
  title: "Index",
  type: "document",
  icon: HomeIcon,
  fields: [
    defineField({ name: "introTitle", title: "Intro", type: "text", rows: 3, validation: (rule) => rule.required() }),
    defineField({ name: "introTags", title: "Intro tags", type: "array", of: [defineArrayMember({ type: "string" })] }),
    projectList("selectedWork", "Selected work", "Drag to reorder."),
    defineField({ name: "selectedWorkNote", title: "Selected work note", type: "string" }),
    defineField({ name: "howStatement", title: "How we work", type: "text", rows: 3 }),
    defineField({ name: "howNote", title: "How we work note", type: "text", rows: 2 }),
    projectList("phones", "Phone recordings", "Three projects whose phone recordings are shown. Drag to reorder."),
  ],
  preview: { prepare: () => ({ title: "Index" }) },
});

export const studioPage = defineType({
  name: "studioPage",
  title: "Studio",
  type: "document",
  icon: UsersIcon,
  fields: [
    defineField({ name: "introTitle", title: "Intro", type: "text", rows: 3, validation: (rule) => rule.required() }),
    defineField({ name: "introNote", title: "Intro note", type: "string" }),
    defineField({ name: "introEnd", title: "Intro end note", type: "string" }),
    defineField({ name: "servicesIntro", title: "Services intro", type: "text", rows: 2 }),
    defineField({ name: "howStatement", title: "How we work", type: "text", rows: 3 }),
    paragraphs("howParagraphs", "How we work notes"),
    projectList("phones", "Phone recordings", "Drag to reorder."),
    defineField({ name: "whoStatement", title: "Who we work with", type: "text", rows: 4 }),
  ],
  preview: { prepare: () => ({ title: "Studio" }) },
});

export const contactPage = defineType({
  name: "contactPage",
  title: "Contact",
  type: "document",
  icon: EnvelopeIcon,
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "sections",
      title: "Sections",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "section",
          fields: [
            defineField({ name: "heading", title: "Heading", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "text", title: "Text", type: "text", rows: 3 }),
          ],
          preview: { select: { title: "heading", subtitle: "text" } },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Contact" }) },
});
