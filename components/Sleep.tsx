"use client";

import { useMountEffect } from "@/hooks/useMountEffect";

export function Sleep({ onWake }: { onWake: () => void }) {
  useMountEffect(() => {
    window.addEventListener("keydown", onWake);
    return () => window.removeEventListener("keydown", onWake);
  });

  return (
    <button type="button" className="sleep" onClick={onWake} aria-label="Wake up">
      <span className="sleep-across">
        <span className="sleep-down" />
      </span>
    </button>
  );
}
