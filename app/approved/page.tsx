import type { Metadata } from "next";
import { Machine } from "@/components/Machine";
import { Plain } from "@/components/Plain";
import { pageMetadata } from "../seo";

const description = "A daily game of patterns. One secret rule decides which get approved. You have eight tests to work it out.";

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
        <p>Fill in some squares and test your pattern. It comes back approved or rejected.</p>
        <p>When you think you know the rule, stamp six patterns of ours. Get five right to keep your streak.</p>
        <p>There is a new rule every day. They are easiest on Monday and hardest on Sunday.</p>
      </Plain>
    </Machine>
  );
}
