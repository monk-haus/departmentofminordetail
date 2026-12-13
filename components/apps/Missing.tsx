import { OpenLink } from "../OpenLink";

export function Missing() {
  return (
    <div className="document readme">
      <p className="lead">This page has gone missing.</p>
      <p>The address may have changed, or the page never existed.</p>
      <div className="actions">
        <OpenLink id="work" className="button button-main">
          See the work
        </OpenLink>
        <OpenLink id="readme" className="button">
          Back to the start
        </OpenLink>
      </div>
    </div>
  );
}
