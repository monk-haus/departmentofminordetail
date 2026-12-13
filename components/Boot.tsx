"use client";

import { useMountEffect } from "@/hooks/useMountEffect";
import { settings } from "@/app/content";
import { prefersStill } from "@/lib/media";

const order = Array.from({ length: 64 }, (_, index) => (index * 37 + 11) % 64);
const step = 16;
const lastCell = 63;

const seenKey = "minor-detail-started";

const alreadyStarted = () => {
  try {
    const seen = sessionStorage.getItem(seenKey) !== null;
    sessionStorage.setItem(seenKey, "");
    return seen;
  } catch {
    return false;
  }
};

export function Boot({ full, onDone }: { full: boolean; onDone: () => void }) {
  useMountEffect(() => {
    const skip = prefersStill() || (alreadyStarted() && !full);
    const timer = setTimeout(onDone, skip ? 0 : 2000);
    return () => clearTimeout(timer);
  });

  return (
    <button type="button" className="boot" onClick={onDone} aria-label={`${settings.title} is starting. Skip`}>
      <span className="boot-mark" aria-hidden="true">
        {order.map((place, index) => (
          <span
            key={index}
            className={index === lastCell ? "boot-cell boot-cell-last" : "boot-cell"}
            style={{ animationDelay: `${index === lastCell ? 1080 : place * step}ms` }}
          />
        ))}
      </span>
      <span className="boot-name">{settings.title}</span>
    </button>
  );
}
