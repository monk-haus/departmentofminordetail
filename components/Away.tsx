"use client";

import { useRef, useState } from "react";
import { useMountEffect } from "@/hooks/useMountEffect";
import type { Scene } from "@/lib/intro/scene";
import { onAnyKey } from "@/lib/keys";
import { prefersStill } from "@/lib/media";
import { fillTime } from "./Boot";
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
};

export function Away({ rest, glass, onAway, onWake, onFill, onLand, onDone, onRestart }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const halt = useRef(() => {});
  const stage = useRef<"leaving" | "resting" | "returning">("leaving");
  const [flat, setFlat] = useState(prefersStill);

  const clear = () => {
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

  const wake = async () => {
    if (stage.current !== "resting") return finish();
    if (!scene.current || !glass.current) return;
    stage.current = "returning";
    const { start, comeBack } = await import("@/lib/intro/play");
    halt.current();
    if (rest === "sleep") {
      onWake();
      halt.current = comeBack(scene.current, glass.current, finish);
    } else {
      onWake();
      halt.current = start(scene.current, glass.current, { fillTime, atDesk: true, onFill, onLand, onDone: finish });
    }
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
      if (!canvas.current || !glass.current) return;
      const [{ createScene }, { leave }] = await Promise.all([import("@/lib/intro/scene"), import("@/lib/intro/play")]);
      const ready = await createScene(canvas.current, loading.signal);
      clearTimeout(slow);
      if (left || loading.signal.aborted) return ready.stop();
      scene.current = ready;
      canvas.current.dataset.ready = "";
      halt.current = leave(ready, glass.current, {
        lampStays: rest === "sleep",
        onAway: () => {
          stage.current = "resting";
          onAway();
        },
      });
    };

    begin().catch(() => !left && goFlat());
    const resized = () => (stage.current === "returning" ? finish() : goFlat());
    const release = onAnyKey(wake);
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

  return (
    <button type="button" className="intro" onClick={wake} aria-label={rest === "off" ? "Switch on" : "Wake up"}>
      <canvas ref={canvas} className="intro-scene" aria-hidden="true" />
    </button>
  );
}
