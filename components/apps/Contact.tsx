import { useState } from "react";
import { contact, settings } from "@/app/content";

export function Contact() {
  const [copied, setCopied] = useState(false);

  const send = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const body = [String(form.get("message") ?? "").trim(), name].filter(Boolean).join("\n\n");
    window.location.href = `mailto:${settings.email}?subject=${encodeURIComponent(String(form.get("about")))}&body=${encodeURIComponent(body)}`;
  };

  const copy = () => navigator.clipboard.writeText(settings.email).then(() => setCopied(true), () => {});

  return (
    <form className="message" onSubmit={send}>
      <div className="field">
        <span>To</span>
        <a href={`mailto:${settings.email}`}>{settings.email}</a>
      </div>
      <label className="field">
        <span>From</span>
        <input name="name" autoComplete="name" placeholder="Your name" />
      </label>
      <label className="field">
        <span>About</span>
        <select name="about" defaultValue={settings.services[0]?.name}>
          {settings.services.map((service) => (
            <option key={service.name}>{service.name}</option>
          ))}
          <option>Something else</option>
        </select>
      </label>
      <textarea name="message" aria-label="Message" placeholder={contact.sections[0]?.text ?? contact.title} required />
      {contact.sections.slice(1).map((section) => (
        <p key={section.heading} className="message-note">
          {section.text}
        </p>
      ))}
      <div className="message-actions">
        <button type="submit" className="button button-main">
          Open in your email
        </button>
        <button type="button" className="button" onClick={copy} aria-live="polite">
          {copied ? "Copied" : "Copy address"}
        </button>
      </div>
    </form>
  );
}
