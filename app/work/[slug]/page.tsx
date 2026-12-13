import type { Metadata } from "next";
import { Machine } from "@/components/Machine";
import { Plain } from "@/components/Plain";
import { projectId } from "@/lib/routes";
import { notFound } from "next/navigation";
import { StructuredData } from "@/components/StructuredData";
import { findProject, projects, settings } from "../../content";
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
  const project = findProject(slug);
  if (!project) notFound();

  return (
    <>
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
      <Machine start={projectId(slug)}>
        <Plain>
          <h1>{project.name}</h1>
          <p>{project.summary}</p>
          {project.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p>{project.role}.</p>
          <p>
            <a href={project.url}>Visit {project.domain}</a>
          </p>
        </Plain>
      </Machine>
    </>
  );
}
