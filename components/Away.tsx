"use client";

import { useRef, useState } from "react";
import { useMountEffect } from "@/hooks/useMountEffect";
import type { Scene } from "@/lib/intro/scene";
import { onAnyKey } from "@/lib/keys";
import { prefersStill } from "@/lib/media";
import { fillTime } from "./Boot";
import { Desk } from "./Desk";
import { Sleep } from "./Sleep";

const patience = 2500;

export type Rest = "sleep" | "off";

type Props = {
  rest: Rest;
  glass: React.RefObject<HTMLDivElement | null>;
  onAway: () => void;
  onWake: () => void;
  onFill: () => void;
  onLand: () => void;
  onDone: () => void;
  onRestart: () => void;
  onPick: (id: string) => void;
};

export function Away({ rest, glass, onAway, onWake, onFill, onLand, onDone, onRestart, onPick }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const objects = useRef<HTMLDivElement>(null);
  const computer = useRef<HTMLButtonElement>(null);
  const scene = useRef<Scene | null>(null);
  const halt = useRef(() => {});
  const over = useRef(false);
  const stage = useRef<"leaving" | "resting" | "returning">("leaving");
  const [resting, setResting] = useState(false);
  const [flat, setFlat] = useState(prefersStill);

  const clear = () => {
    over.current = true;
    halt.current();
    glass.current?.removeAttribute("style");
  };

  const finish = () => {
    clear();
    onDone();
  };

  const goFlat = () => {
    clear();
    onAway();
    setFlat(true);
  };

  const wake = async (id?: string) => {
    if (stage.current !== "resting") return finish();
    if (!scene.current || !glass.current || !objects.current || !computer.current) return;
    stage.current = "returning";
    setResting(false);
    const set = { scene: scene.current, glass: glass.current, objects: objects.current, computer: computer.current };
    const { start, comeBack } = await import("@/lib/intro/play");
    if (over.current) return;
    halt.current();
    onWake();
    if (id) onPick(id);
    halt.current =
      rest === "sleep"
        ? comeBack(set, finish)
        : start(set, { fillTime, atDesk: true, hurried: () => false, onFill, onLand, onDone: finish });
  };

  useMountEffect(() => {
    if (flat) {
      onAway();
      return;
    }
    const loading = new AbortController();
    const slow = setTimeout(() => loading.abort(), patience);
    let left = false;

    const begin = async () => {
      if (!canvas.current || !glass.current || !objects.current || !computer.current) return;
      const [{ createScene }, { leave }] = await Promise.all([import("@/lib/intro/scene"), import("@/lib/intro/play")]);
      const ready = await createScene(canvas.current, loading.signal);
      clearTimeout(slow);
      if (left || over.current) return ready.stop();
      if (loading.signal.aborted) {
        ready.stop();
        return goFlat();
      }
      scene.current = ready;
      canvas.current.dataset.ready = "";
      canvas.current.addEventListener("webglcontextlost", resized, { signal: loading.signal });
      halt.current = leave({ scene: ready, glass: glass.current, objects: objects.current, computer: computer.current }, {
        lampStays: rest === "sleep",
        onAway: () => {
          stage.current = "resting";
          setResting(true);
          onAway();
        },
      });
    };

    const resized = () => {
      if (over.current) return;
      if (stage.current === "returning") finish();
      else goFlat();
    };
    begin().catch(() => !left && !over.current && goFlat());
    const release = onAnyKey(() => wake());
    window.addEventListener("resize", resized);

    return () => {
      left = true;
      clearTimeout(slow);
      loading.abort();
      halt.current();
      scene.current?.stop();
      release();
      window.removeEventListener("resize", resized);
    };
  });

  if (flat) return <Sleep blank={rest === "off"} onWake={rest === "off" ? onRestart : onDone} />;

  const off = rest === "off";

  return (
    <Desk
      canvas={canvas}
      objects={objects}
      computer={computer}
      label={off ? "Switch on" : "Wake up"}
      hint={resting ? `Choose something on the desk, or the computer to ${off ? "switch it on" : "go back in"}.` : undefined}
      onEnter={() => wake()}
      onPick={wake}
    />
  );
}
