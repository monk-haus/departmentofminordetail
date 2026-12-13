"use client";

import { useMountEffect } from "@/hooks/useMountEffect";
import { onAnyKey } from "@/lib/keys";

export function Drifter() {
  return (
    <span className="sleep-across">
      <span className="sleep-down" />
    </span>
  );
}

export function Sleep({ blank, onWake }: { blank: boolean; onWake: () => void }) {
  useMountEffect(() => onAnyKey(onWake));

  return (
    <button type="button" className="sleep" onClick={onWake} aria-label={blank ? "Switch on" : "Wake up"}>
      {!blank && <Drifter />}
    </button>
  );
}
