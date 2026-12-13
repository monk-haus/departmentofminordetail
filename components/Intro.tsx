"use client";

import { useRef } from "react";
import { settings } from "@/app/content";
import { useMountEffect } from "@/hooks/useMountEffect";
import { prefersStill } from "@/lib/media";
import { fillTime } from "./Boot";

const seenKey = "minor-detail-started";
const patience = 4000;
const flatPause = 700;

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

type Props = {
  full: boolean;
  glass: React.RefObject<HTMLDivElement | null>;
  onFill: () => void;
  onLand: () => void;
  onDone: () => void;
};

export function Intro({ full, glass, onFill, onLand, onDone }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);

  const finish = () => {
    rememberStart();
    glass.current?.removeAttribute("style");
    onDone();
  };

  useMountEffect(() => {
    if (prefersStill() || (alreadyStarted() && !full)) {
      const timer = setTimeout(finish, 0);
      return () => clearTimeout(timer);
    }

    const loading = new AbortController();
    const slow = setTimeout(() => loading.abort(), patience);
    let left = false;
    let halt = () => {};

    const begin = async () => {
      if (!canvas.current || !glass.current) return;
      const [{ createScene }, { fitGlass, play }] = await Promise.all([import("@/lib/intro/scene"), import("@/lib/intro/play")]);
      const scene = await createScene(canvas.current, loading.signal);
      clearTimeout(slow);
      if (left || loading.signal.aborted) throw new Error("The intro took too long");
      fitGlass(glass.current, scene.plane);
      canvas.current.dataset.ready = "";
      const cancel = play(scene, glass.current, { fillTime, onFill, onLand, onDone: finish });
      halt = () => {
        cancel();
        scene.stop();
      };
    };

    const beginFlat = () => {
      if (left) return;
      onFill();
      const timer = setTimeout(finish, fillTime + flatPause);
      halt = () => clearTimeout(timer);
    };

    begin().catch(beginFlat);
    window.addEventListener("keydown", finish);
    window.addEventListener("resize", finish);

    return () => {
      left = true;
      clearTimeout(slow);
      loading.abort();
      halt();
      window.removeEventListener("keydown", finish);
      window.removeEventListener("resize", finish);
    };
  });

  return (
    <button type="button" className="intro" onClick={finish} aria-label={`${settings.title} is starting. Skip`}>
      <canvas ref={canvas} className="intro-scene" aria-hidden="true" />
    </button>
  );
}
