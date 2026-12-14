"use client";

import { useRef, useState } from "react";
import { useMountEffect } from "@/hooks/useMountEffect";
import { showAddress } from "@/lib/address";
import { hush, listenForHands, play } from "@/lib/sound";
import { Away, type Rest } from "./Away";
import { Boot } from "./Boot";
import { Desktop, type Remote } from "./Desktop";
import { GlassEdge } from "./GlassEdge";
import { Intro } from "./Intro";
import { Drifter } from "./Sleep";

type Phase = "waiting" | "filling" | "landing" | "on" | "leaving" | "resting" | "waking";

export function Machine({ start, children }: { start: string; children: React.ReactNode }) {
  const [phase, setPhase] = useState<Phase>("waiting");
  const [first, setFirst] = useState(start);
  const [restarted, setRestarted] = useState(false);
  const [rest, setRest] = useState<Rest | null>(null);
  const glass = useRef<HTMLDivElement>(null);
  const remote = useRef<Remote>(null);

  useMountEffect(listenForHands);

  const booting = phase === "waiting" || phase === "filling";
  const starting = booting || phase === "landing";
  const switchedOff = phase === "resting" && rest === "off";

  const startAgain = () => {
    setFirst("readme");
    setRestarted(true);
    setPhase("waiting");
  };

  const restart = () => {
    setRest(null);
    startAgain();
  };

  const goAway = (next: Rest) => {
    setRest(next);
    setPhase("leaving");
  };

  const fill = () => {
    play("fill");
    setPhase("filling");
  };

  const land = () => {
    hush("fill");
    play("chime");
    setPhase("landing");
  };

  const arrive = () => {
    hush("fill");
    setRest(null);
    setPhase("on");
  };

  const pick = (id: string) => {
    if (remote.current && rest !== "off") return remote.current.show(id);
    setFirst(id);
    showAddress(id, true);
  };

  const cues = { onPick: pick, onFill: fill, onLand: land, onDone: arrive };

  return (
    <>
      {booting && !restarted && children}
      <div ref={glass} className="glass">
        {booting && <Boot filling={phase === "filling"} />}
        {!booting && phase !== "on" && <GlassEdge />}
        {!booting && !switchedOff && (
          <Desktop remote={remote} start={first} onRestart={restart} onSleep={() => goAway("sleep")} onShutDown={() => goAway("off")} asleep={phase !== "on"} />
        )}
        {phase === "resting" && (
          <div className="saver" data-off={switchedOff ? "" : undefined}>
            {!switchedOff && <Drifter />}
          </div>
        )}
      </div>
      {starting && !rest && <Intro full={restarted} glass={glass} {...cues} />}
      {rest && (
        <Away
          rest={rest}
          glass={glass}
          onAway={() => setPhase("resting")}
          onWake={rest === "off" ? startAgain : () => setPhase("waking")}
          onRestart={restart}
          {...cues}
        />
      )}
    </>
  );
}
