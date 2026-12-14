import type { Metadata } from "next";
import { Machine } from "@/components/Machine";
import { Plain } from "@/components/Plain";
import { steps } from "@/lib/approved";
import { pageMetadata } from "../seo";

const description = "A daily game of patterns. One secret rule decides which get approved. You have twelve tests to work it out.";

export const metadata: Metadata = pageMetadata({
  title: "Approved, a daily pattern game",
  description,
  path: "/approved",
});

export default function ApprovedPage() {
  return (
    <Machine start="approved">
      <Plain>
        <h1>Approved</h1>
        <p>{description}</p>
        <h2>How to play</h2>
        {steps.map((step) => (
          <p key={step}>{step}</p>
        ))}
      </Plain>
    </Machine>
  );
}
