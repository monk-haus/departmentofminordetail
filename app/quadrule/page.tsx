import type { Metadata } from "next";
import { Machine } from "@/components/Machine";
import { Plain } from "@/components/Plain";
import { steps } from "@/lib/quadrule";
import { pageMetadata } from "../seo";

const description = "A daily game of patterns. One secret rule decides which get approved. You have twelve tests to work it out.";

export const metadata: Metadata = pageMetadata({
  title: "Quadrule, a daily pattern game",
  description,
  path: "/quadrule",
});

export default function QuadrulePage() {
  return (
    <Machine start="quadrule">
      <Plain>
        <h1>Quadrule</h1>
        <p>{description}</p>
        <h2>How to play</h2>
        {steps.map((step) => (
          <p key={step}>{step}</p>
        ))}
      </Plain>
    </Machine>
  );
}
