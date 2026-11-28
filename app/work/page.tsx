import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { WorkCard } from "@/components/WorkCard";
import { StructuredData } from "@/components/StructuredData";
import { projects, settings, siteUrl } from "../content";
import { breadcrumbs, graph, organizationId } from "../schema";
import { pageMetadata } from "../seo";

const names = projects.slice(0, 3).map((project) => project.name);
const named = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];

export const metadata: Metadata = pageMetadata({
  title: "Work",
  description: `Websites, online stores and portfolios designed and built by ${settings.title}${named ? `, including ${named}` : ""}.`,
  path: "/work",
});

const collection = {
  "@type": "CollectionPage",
  "@id": `${siteUrl}/work#page`,
  url: `${siteUrl}/work`,
  name: `Work by ${settings.title}`,
  isPartOf: { "@id": `${siteUrl}/#website` },
  about: { "@id": organizationId },
  mainEntity: {
    "@type": "ItemList",
    itemListElement: projects.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl}/work/${project.slug}`,
      name: project.name,
    })),
  },
};

export default function WorkPage() {
  return (
    <Page>
      <section className="intro intro-short">
        <h1 className="intro-title">Work</h1>
        <div className="row intro-row">
          <p className="cell">{projects.length} projects</p>
          <p className="cell">Websites, online stores and portfolios we have designed and built.</p>
          <p className="cell" />
          <p className="cell cell-end">
            <span className="for-mouse">Hover a project to see the live site</span>
            <span className="for-touch">Each site plays as you scroll to it</span>
          </p>
        </div>
      </section>
      <StructuredData data={graph(collection, breadcrumbs([{ name: "Index", path: "/" }, { name: "Work", path: "/work" }]))} />
      <section className="section section-tight" aria-label="Projects">
        <ol className="work-grid">
          {projects.map((project) => (
            <li key={project.slug}>
              <WorkCard project={project} />
            </li>
          ))}
        </ol>
      </section>
    </Page>
  );
}
