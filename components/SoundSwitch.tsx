"use client";

import { useSyncExternalStore } from "react";
import { onSoundChange, setSound, soundIsOn } from "@/lib/sound";

const speaker = "M0 3h2v2H0zM2 2h1v4H2zM3 1h2v6H3z";
const waves = "M6 3h1v2H6zM8 1h1v6H8z";
const cross = "M6 2h1v1H6zM8 2h1v1H8zM7 3h1v2H7zM6 5h1v1H6zM8 5h1v1H8z";

export function SoundSwitch() {
  const on = useSyncExternalStore(onSoundChange, soundIsOn, () => false);

  return (
    <button
      type="button"
      role="menuitemcheckbox"
      aria-checked={on}
      aria-label="Sound"
      title={on ? "Turn sound off" : "Turn sound on"}
      className="menu-title sound-switch"
      onClick={() => setSound(!on)}
    >
      <svg viewBox="0 0 9 8" width="18" height="16" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
        <path d={speaker} />
        <path d={on ? waves : cross} />
      </svg>
    </button>
  );
}
