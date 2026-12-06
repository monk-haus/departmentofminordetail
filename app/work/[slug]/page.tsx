import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow } from "@/components/Arrow";
import { AutoVideo } from "@/components/AutoVideo";
import { Page } from "@/components/Page";
import { StructuredData } from "@/components/StructuredData";
import { WorkCard } from "@/components/WorkCard";
import { projects, settings } from "../../content";
import { breadcrumbs, caseStudy, graph } from "../../schema";
import { pageMetadata } from "../../seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((entry) => entry.slug === slug);
  if (!project) return {};
  return pageMetadata({
    title: `${project.name}, ${project.kind.toLowerCase()}`,
    description: `${project.summary} ${project.role} by ${settings.title}.`,
    path: `/work/${project.slug}`,
  });
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const index = projects.findIndex((entry) => entry.slug === slug);
  if (index === -1) notFound();
  const project = projects[index];
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : null;
  const tone = { "--project": project.color, "--on-project": project.onColor } as React.CSSProperties;

  return (
    <Page>
      <StructuredData
        data={graph(
          caseStudy(project),
          breadcrumbs([
            { name: "Index", path: "/" },
            { name: "Work", path: "/work" },
            { name: project.name, path: `/work/${project.slug}` },
          ]),
        )}
      />
      <article style={tone}>
        <header className="intro intro-short">
          <h1 className="intro-title">{project.name}</h1>
          <dl className="row intro-row case-meta">
            <div className="cell">
              <dt>Type</dt>
              <dd>{project.kind}</dd>
            </div>
            <div className="cell">
              <dt>Our part</dt>
              <dd>{project.role}</dd>
            </div>
            <div className="cell">
              <dt>Live site</dt>
              <dd>
                <a href={project.url} target="_blank" rel="noopener">
                  {project.domain}<Arrow />
                </a>
              </dd>
            </div>
          </dl>
        </header>

        <div className="case-card">
          <WorkCard project={project} live linked={false} />
        </div>

        <section className="row case-intro">
          <h2 className="cell">Overview</h2>
          <div className="case-text">
            <p className="case-summary">{project.summary}</p>
            {project.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>

        {project.film && (
          <AutoVideo
            className="case-film"
            src={project.film.src}
            poster={project.filmPoster?.src}
            width={1920}
            height={1200}
            label={`${project.name} website, a short film of the live site`}
          />
        )}

        {project.gallery.length > 0 && (
          <section className="field" aria-label="Pages">
            {project.gallery.map((item) =>
              item.kind === "image" ? (
                <img
                  key={item.key}
                  className="field-page"
                  src={item.src}
                  srcSet={item.srcSet}
                  sizes="(max-width: 899px) 100vw, 84vw"
                  alt={item.alt || `A page from ${project.domain}`}
                  width={item.width}
                  height={item.height}
                  loading="lazy"
                />
              ) : (
                <AutoVideo
                  key={item.key}
                  className="field-page"
                  src={item.src}
                  width={1600}
                  height={1000}
                  label={`A recording from ${project.domain}`}
                />
              ),
            )}
          </section>
        )}

        {next && (
        <section className="section next" aria-labelledby="next-title">
          <div className="row section-row">
            <h2 id="next-title" className="cell">
              Next project
            </h2>
            <p className="cell" />
            <p className="cell" />
            <Link href="/work" className="cell cell-end">
              All work<Arrow />
            </Link>
          </div>
          <Link href={`/work/${next.slug}`} className="next-name">
            {next.name}
          </Link>
          <div className="next-card">
            <WorkCard project={next} />
          </div>
        </section>
        )}
      </article>
    </Page>
  );
}
