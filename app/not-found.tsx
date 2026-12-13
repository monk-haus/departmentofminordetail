import type { Metadata } from "next";
import { Machine } from "@/components/Machine";
import { Plain } from "@/components/Plain";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page could not be found.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <Machine start="missing">
      <Plain>
        <h1>This page has gone missing.</h1>
        <p>The address may have changed, or the page never existed.</p>
      </Plain>
    </Machine>
  );
}
