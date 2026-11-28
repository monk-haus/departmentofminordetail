import type { Metadata } from "next";
import { Arrow } from "@/components/Arrow";
import { Page } from "@/components/Page";
import { contact, settings } from "../content";
import { pageMetadata } from "../seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: `${contact.title} Email ${settings.title} at ${settings.email} and we will reply with questions or a short outline of how we would approach it.`,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <Page>
      <section className="intro">
        <h1 className="intro-title">{contact.title}</h1>
        <a href={`mailto:${settings.email}`} className="contact-email">
          {settings.email}
        </a>
        {settings.instagram && (
          <a href={settings.instagram} className="social-link" target="_blank" rel="noopener">
            Instagram<Arrow />
          </a>
        )}
      </section>
      {contact.sections.length > 0 && (
        <section className="section" aria-label="How to start">
          <div className="row contact-row">
            {contact.sections.map((section) => (
              <div key={section.heading} className="contact-item">
                <h2>{section.heading}</h2>
                <p>{section.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </Page>
  );
}
