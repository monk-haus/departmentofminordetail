import { settings, studio } from "@/app/content";
import { OpenLink } from "../OpenLink";

export function Studio() {
  return (
    <div className="document scroll">
      <p className="lead">{studio.introTitle}</p>
      <p>{studio.introNote}</p>
      <h3>How we work</h3>
      <p>{studio.howStatement}</p>
      {studio.howParagraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <h3>Who we work with</h3>
      <p>{studio.whoStatement}</p>
      <p>{studio.introEnd}</p>
      <div className="actions">
        <OpenLink id="contact" className="button button-main">
          Write to us
        </OpenLink>
        {settings.instagram && (
          <a className="button" href={settings.instagram} target="_blank" rel="noopener">
            Instagram
          </a>
        )}
      </div>
    </div>
  );
}
