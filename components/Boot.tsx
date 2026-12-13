"use client";

import { useMountEffect } from "@/hooks/useMountEffect";
import { settings } from "@/app/content";
import { prefersStill } from "@/lib/media";

const order = Array.from({ length: 64 }, (_, index) => (index * 37 + 11) % 64);
const step = 20;

const seenKey = "minor-detail-started";

const alreadyStarted = () => {
  try {
    return sessionStorage.getItem(seenKey) !== null;
  } catch {
    return false;
  }
};

const rememberStart = () => {
  try {
    sessionStorage.setItem(seenKey, "");
  } catch {}
};

export function Boot({ full, onDone }: { full: boolean; onDone: () => void }) {
  const finish = () => {
    rememberStart();
    onDone();
  };

  useMountEffect(() => {
    const skip = prefersStill() || (alreadyStarted() && !full);
    const timer = setTimeout(finish, skip ? 0 : 2000);
    return () => clearTimeout(timer);
  });

  return (
    <button type="button" className="boot" onClick={finish} aria-label={`${settings.title} is starting. Skip`}>
      <span className="boot-mark" aria-hidden="true">
        {order.map((place, index) => (
          <span key={index} className="boot-cell" style={{ animationDelay: `${place * step}ms` }} />
        ))}
      </span>
      <span className="boot-name">{settings.title}</span>
    </button>
  );
}
