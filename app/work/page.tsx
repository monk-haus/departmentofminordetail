import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { WorkCard } from "@/components/WorkCard";
import { projects } from "../content";

export const metadata: Metadata = {
  title: "Work",
  description: "Websites, online stores and portfolios designed and built by Department of Minor Detail.",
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
          <p className="cell cell-end">Hover a project to see the live site</p>
        </div>
      </section>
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
