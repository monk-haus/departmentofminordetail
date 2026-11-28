"use client";

import { useMountEffect } from "@/hooks/useMountEffect";

export function HeaderTone({ target }: { target: React.RefObject<HTMLElement | null> }) {
  useMountEffect(() => {
    const header = target.current;
    if (!header) return;
    const dark = [...document.querySelectorAll<HTMLElement>(".dark")];
    if (!dark.length) {
      header.removeAttribute("data-tone");
      return;
    }
    const under = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) under.add(entry.target);
          else under.delete(entry.target);
        }
        header.toggleAttribute("data-tone", under.size > 0);
      },
      { rootMargin: "0px 0px -94% 0px" },
    );
    dark.forEach((section) => observer.observe(section));
    return () => {
      observer.disconnect();
      header.removeAttribute("data-tone");
    };
  });

  return null;
}
