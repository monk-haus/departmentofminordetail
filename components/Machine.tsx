"use client";

import { useState } from "react";
import { Boot } from "./Boot";
import { Desktop } from "./Desktop";
import { Sleep } from "./Sleep";

type Phase = "start" | "restart" | "on" | "sleep";

export function Machine({ start, children }: { start: string; children: React.ReactNode }) {
  const [phase, setPhase] = useState<Phase>("start");
  const [first, setFirst] = useState(start);

  if (phase === "start" || phase === "restart") {
    return (
      <>
        {phase === "start" && children}
        <Boot key={phase} full={phase === "restart"} onDone={() => setPhase("on")} />
      </>
    );
  }

  const restart = () => {
    setFirst("readme");
    setPhase("restart");
  };

  return (
    <>
      <Desktop start={first} onRestart={restart} onSleep={() => setPhase("sleep")} asleep={phase === "sleep"} />
      {phase === "sleep" && <Sleep onWake={() => setPhase("on")} />}
    </>
  );
}
