import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import { LostDetail } from "@/components/LostDetail";
import { Page } from "@/components/Page";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page could not be found.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <Page>
      <section className="intro intro-lost">
        <h1 className="intro-title">This page has gone missing. A small detail, but we noticed.</h1>
        <LostDetail />
        <div className="row intro-row">
          <p className="cell">Page not found</p>
          <p className="cell">The address may have changed, or the page never existed.</p>
          <Link href="/work" className="cell">
            See the work <Arrow />
          </Link>
          <Link href="/" className="cell cell-end">
            Back to the index <Arrow />
          </Link>
        </div>
      </section>
    </Page>
  );
}
