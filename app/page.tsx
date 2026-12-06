import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import { FillText } from "@/components/FillText";
import { Page } from "@/components/Page";
import { Phones } from "@/components/Phones";
import { Services } from "@/components/Services";
import { WorkCard } from "@/components/WorkCard";
import { home, pick, settings, withPhone } from "./content";
import { pageMetadata } from "./seo";

export const metadata: Metadata = pageMetadata({
  absoluteTitle: `${settings.title} | ${settings.strapline ?? "Design and development studio"}`,
  description: settings.description,
  path: "/",
});

export default function Home() {
  const selected = pick(home.selectedWork);

  return (
    <Page>
      <section className="intro">
        <h1 className="intro-title">{home.introTitle}</h1>
        <div className="row intro-row intro-tags">
          {home.introTags.slice(0, 3).map((tag) => (
            <p key={tag} className="cell">
              {tag}
            </p>
          ))}
          {Array.from({ length: Math.max(0, 3 - home.introTags.length) }, (_, index) => (
            <p key={index} className="cell" />
          ))}
          <Link href="/work" className="cell cell-end">
            See the work<Arrow />
          </Link>
        </div>
      </section>

      {selected.length > 0 && (
        <section className="section" aria-labelledby="work-title">
          <div className="row section-row">
            <h2 id="work-title" className="cell">
              Selected work
            </h2>
            <p className="cell" />
            <p className="cell" />
            <Link href="/work" className="cell cell-end">
              All work<Arrow />
            </Link>
          </div>
          <ol className="reel">
            {selected.map((project) => (
              <li key={project.slug} className="reel-item">
                <WorkCard project={project} focus />
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="section" aria-labelledby="services-title">
        <div className="row section-row">
          <h2 id="services-title" className="cell">
            What we do
          </h2>
        </div>
        <Services services={settings.services} />
      </section>

      <section className="dark" aria-labelledby="browser-title">
        <div className="row section-row">
          <h2 id="browser-title" className="cell">
            How we work
          </h2>
        </div>
        {home.howStatement && <FillText className="dark-statement" text={home.howStatement} />}
        <Phones projects={withPhone(home.phones)} />
        <div className="row dark-row">
          <p className="cell">{home.howNote}</p>
          <p className="cell" />
          <p className="cell" />
          <Link href="/studio" className="cell cell-end">
            About the studio<Arrow />
          </Link>
        </div>
      </section>
    </Page>
  );
}
