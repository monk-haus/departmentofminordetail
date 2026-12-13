import type { Metadata } from "next";
import { Machine } from "@/components/Machine";
import { Plain, PlainWork } from "@/components/Plain";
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
    <>
      <StructuredData data={graph(collection, breadcrumbs([{ name: "Index", path: "/" }, { name: "Work", path: "/work" }]))} />
      <Machine start="work">
        <Plain>
          <h1>Work</h1>
          <PlainWork />
        </Plain>
      </Machine>
    </>
  );
}
