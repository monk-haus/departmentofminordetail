"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useMountEffect } from "@/hooks/useMountEffect";

declare global {
  interface Window {
    lenis?: Lenis;
  }
}

function LenisInstance() {
  useMountEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.scrollTo(0, 0);
    const lenis = new Lenis({ autoRaf: true, lerp: 0.12, anchors: true });
    window.lenis = lenis;
    return () => {
      lenis.destroy();
      window.lenis = undefined;
    };
  });

  return null;
}

export function SmoothScroll() {
  const pathname = usePathname();
  return <LenisInstance key={pathname} />;
}
