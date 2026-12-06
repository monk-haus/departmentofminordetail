import type { Metadata } from "next";
import { FillText } from "@/components/FillText";
import { Page } from "@/components/Page";
import { Phones } from "@/components/Phones";
import { Services } from "@/components/Services";
import { settings, studio, withPhone } from "../content";
import { pageMetadata } from "../seo";

export const metadata: Metadata = pageMetadata({
  title: "Studio",
  description: studio.introTitle,
  path: "/studio",
});

export default function StudioPage() {
  const notes = [...studio.howParagraphs.slice(0, 4)];

  return (
    <Page>
      <section className="intro">
        <h1 className="intro-title">{studio.introTitle}</h1>
        <div className="row intro-row">
          <p className="cell">Studio</p>
          <p className="cell">{studio.introNote}</p>
          <p className="cell" />
          <p className="cell cell-end">{studio.introEnd}</p>
        </div>
      </section>

      <section className="section" aria-labelledby="services-title">
        <div className="row section-row">
          <h2 id="services-title" className="cell">
            What we do
          </h2>
          <p className="cell">{studio.servicesIntro}</p>
        </div>
        <Services services={settings.services} />
      </section>

      <section className="dark" aria-labelledby="how-title">
        <div className="row section-row">
          <h2 id="how-title" className="cell">
            How we work
          </h2>
        </div>
        {studio.howStatement && <FillText className="dark-statement" text={studio.howStatement} />}
        <Phones projects={withPhone(studio.phones)} />
        {notes.length > 0 && (
          <div className="row dark-row">
            {notes.map((note) => (
              <p key={note} className="cell">
                {note}
              </p>
            ))}
          </div>
        )}
      </section>

      {studio.whoStatement && (
        <section className="section" aria-labelledby="who-title">
          <div className="row section-row">
            <h2 id="who-title" className="cell">
              Who we work with
            </h2>
          </div>
          <FillText className="statement" text={studio.whoStatement} />
        </section>
      )}
    </Page>
  );
}
