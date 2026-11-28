import { defineArrayMember, defineField } from "sanity";

export const videoField = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    type: "file",
    description,
    options: { accept: "video/*" },
  });

export const imageField = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    type: "image",
    description,
    options: { hotspot: true },
    fields: [defineField({ name: "alt", title: "Alternative text", type: "string" })],
  });

export const projectList = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    type: "array",
    description,
    of: [defineArrayMember({ type: "reference", to: [{ type: "project" }] })],
    validation: (rule) => rule.unique(),
  });

export const paragraphs = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "array",
    of: [defineArrayMember({ type: "text", rows: 3 })],
  });
