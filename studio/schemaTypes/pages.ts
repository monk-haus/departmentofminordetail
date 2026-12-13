import { defineArrayMember, defineField, defineType } from "sanity";
import { CogIcon } from "@sanity/icons/Cog";
import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { HomeIcon } from "@sanity/icons/Home";
import { UsersIcon } from "@sanity/icons/Users";
import { paragraphs, projectList } from "./fields";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site",
  type: "document",
  icon: CogIcon,
  fields: [
    defineField({ name: "title", title: "Site title", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "description", title: "Description", type: "text", rows: 2, validation: (rule) => rule.required() }),
    defineField({ name: "email", title: "Email", type: "string", validation: (rule) => rule.required().email() }),
    defineField({
      name: "instagram",
      title: "Instagram",
      type: "url",
      validation: (rule) => rule.uri({ scheme: ["https"] }),
    }),
    defineField({ name: "strapline", title: "Strapline", type: "string", description: "Shown in the home page title in browser tabs and search results." }),
    defineField({ name: "contactPrompt", title: "Contact prompt", type: "string", hidden: true }),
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
  ],
  preview: { prepare: () => ({ title: "Site" }) },
});

export const homePage = defineType({
  name: "homePage",
  title: "Index",
  type: "document",
  icon: HomeIcon,
  fields: [
    defineField({ name: "introTitle", title: "Read me", type: "text", rows: 3, description: "The text in the Read me window.", validation: (rule) => rule.required() }),
    defineField({ name: "introTags", title: "Intro tags", type: "array", of: [defineArrayMember({ type: "string" })], hidden: true }),
    { ...projectList("selectedWork", "Selected work"), hidden: true },
    defineField({ name: "howStatement", title: "How we work", type: "text", rows: 3, hidden: true }),
    defineField({ name: "howNote", title: "How we work note", type: "text", rows: 2, hidden: true }),
    { ...projectList("phones", "Phone recordings"), hidden: true },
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
    defineField({ name: "servicesIntro", title: "Services intro", type: "text", rows: 2, hidden: true }),
    defineField({ name: "howStatement", title: "How we work", type: "text", rows: 3 }),
    paragraphs("howParagraphs", "How we work notes"),
    { ...projectList("phones", "Phone recordings"), hidden: true },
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
      description: "The first section's text is the hint inside an empty message. The others appear below the message.",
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
