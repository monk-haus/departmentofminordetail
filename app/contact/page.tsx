import type { Metadata } from "next";
import { Machine } from "@/components/Machine";
import { Plain } from "@/components/Plain";
import { contact, settings } from "../content";
import { pageMetadata } from "../seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: `${contact.title} Email ${settings.title} at ${settings.email} and we will reply with questions or a short outline of how we would approach it.`,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <Machine start="contact">
      <Plain>
        <h1>{contact.title}</h1>
        {contact.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            <p>{section.text}</p>
          </section>
        ))}
      </Plain>
    </Machine>
  );
}
