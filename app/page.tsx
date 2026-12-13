import type { Metadata } from "next";
import { Machine } from "@/components/Machine";
import { Plain, PlainServices, PlainWork } from "@/components/Plain";
import { homeTitle } from "@/lib/routes";
import { home, settings } from "./content";
import { pageMetadata } from "./seo";

export const metadata: Metadata = pageMetadata({
  absoluteTitle: homeTitle,
  description: settings.description,
  path: "/",
});

export default function Home() {
  return (
    <Machine start="readme">
      <Plain>
        <h1>{home.introTitle}</h1>
        <h2>Work</h2>
        <PlainWork />
        <h2>What we do</h2>
        <PlainServices />
      </Plain>
    </Machine>
  );
}
