import { home } from "@/app/content";
import { OpenLink } from "../OpenLink";

export function ReadMe() {
  return (
    <div className="document readme">
      <span className="mark mark-large" />
      <p className="lead">{home.introTitle}</p>
      <div className="actions">
        <OpenLink id="work" className="button button-main">
          See the work
        </OpenLink>
        <OpenLink id="contact" className="button">
          Write to us
        </OpenLink>
      </div>
    </div>
  );
}
