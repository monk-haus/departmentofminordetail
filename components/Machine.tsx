"use client";

import { useRef, useState } from "react";
import { Boot } from "./Boot";
import { Desktop } from "./Desktop";
import { GlassEdge } from "./GlassEdge";
import { Intro } from "./Intro";
import { Sleep } from "./Sleep";

type Phase = "waiting" | "filling" | "landing" | "on" | "sleep";

export function Machine({ start, children }: { start: string; children: React.ReactNode }) {
  const [phase, setPhase] = useState<Phase>("waiting");
  const [first, setFirst] = useState(start);
  const [restarted, setRestarted] = useState(false);
  const glass = useRef<HTMLDivElement>(null);

  const booting = phase === "waiting" || phase === "filling";
  const starting = booting || phase === "landing";

  const restart = () => {
    setFirst("readme");
    setRestarted(true);
    setPhase("waiting");
  };

  return (
    <>
      {booting && !restarted && children}
      <div ref={glass} className="glass">
        {booting && <Boot filling={phase === "filling"} />}
        {phase === "landing" && <GlassEdge />}
        {!booting && <Desktop start={first} onRestart={restart} onSleep={() => setPhase("sleep")} asleep={phase !== "on"} />}
      </div>
      {starting && (
        <Intro full={restarted} glass={glass} onFill={() => setPhase("filling")} onLand={() => setPhase("landing")} onDone={() => setPhase("on")} />
      )}
      {phase === "sleep" && <Sleep onWake={() => setPhase("on")} />}
    </>
  );
}
