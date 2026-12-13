import type { Metadata } from "next";
import { Machine } from "@/components/Machine";
import { Plain, PlainServices } from "@/components/Plain";
import { studio } from "../content";
import { pageMetadata } from "../seo";

export const metadata: Metadata = pageMetadata({
  title: "Studio",
  description: studio.introTitle,
  path: "/studio",
});

export default function StudioPage() {
  return (
    <Machine start="studio">
      <Plain>
        <h1>{studio.introTitle}</h1>
        <p>{studio.introNote}</p>
        <h2>What we do</h2>
        <PlainServices />
        <h2>How we work</h2>
        <p>{studio.howStatement}</p>
        {studio.howParagraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <h2>Who we work with</h2>
        <p>{studio.whoStatement}</p>
        <p>{studio.introEnd}</p>
      </Plain>
    </Machine>
  );
}
