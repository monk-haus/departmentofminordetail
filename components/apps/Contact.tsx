import { useState } from "react";
import { contact, settings } from "@/app/content";

export function Contact() {
  const [copied, setCopied] = useState(false);
  const address = `mailto:${settings.email}`;

  const copy = () => navigator.clipboard.writeText(settings.email).then(() => setCopied(true), () => {});

  return (
    <div className="document scroll">
      <p className="lead">{contact.title}</p>
      <a className="address" href={address}>
        {settings.email}
      </a>
      <div className="actions">
        <a className="button button-main" href={address}>
          Write an email
        </a>
        <button type="button" className="button" onClick={copy} aria-live="polite">
          {copied ? "Copied" : "Copy address"}
        </button>
      </div>
      {contact.sections.map((section) => (
        <section key={section.heading}>
          <h3>{section.heading}</h3>
          <p>{section.text}</p>
        </section>
      ))}
      {settings.instagram && (
        <section>
          <h3>Instagram</h3>
          <p>
            <a href={settings.instagram} target="_blank" rel="noopener">
              @{new URL(settings.instagram).pathname.replaceAll("/", "")}
            </a>
          </p>
        </section>
      )}
    </div>
  );
}
