"use client";

import { useRef } from "react";
import { settings } from "@/app/content";
import { useMountEffect } from "@/hooks/useMountEffect";
import { onAnyKey } from "@/lib/keys";
import { prefersStill } from "@/lib/media";
import { fillTime } from "./Boot";
import { Desk } from "./Desk";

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
  onPick: (id: string) => void;
};

export function Intro({ full, glass, onFill, onLand, onDone, onPick }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const objects = useRef<HTMLDivElement>(null);
  const computer = useRef<HTMLButtonElement>(null);
  const hurried = useRef(false);
  const halt = useRef(() => {});
  const over = useRef(false);

  const pick = (id: string) => {
    hurried.current = true;
    onPick(id);
  };

  const finish = () => {
    if (over.current) return;
    over.current = true;
    halt.current();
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

    const begin = async () => {
      if (!canvas.current || !glass.current || !objects.current || !computer.current) return;
      const [{ createScene }, { start }] = await Promise.all([import("@/lib/intro/scene"), import("@/lib/intro/play")]);
      const scene = await createScene(canvas.current, loading.signal);
      clearTimeout(slow);
      if (left || over.current || loading.signal.aborted) {
        scene.stop();
        throw new Error("The intro took too long");
      }
      canvas.current.dataset.ready = "";
      const cancel = start({ scene, glass: glass.current, objects: objects.current, computer: computer.current }, { fillTime, hurried: () => hurried.current, onFill, onLand, onDone: finish });
      canvas.current.addEventListener("webglcontextlost", finish, { signal: loading.signal });
      halt.current = () => {
        cancel();
        scene.stop();
      };
    };

    const beginFlat = () => {
      if (left || over.current) return;
      onFill();
      const timer = setTimeout(finish, fillTime + flatPause);
      halt.current = () => clearTimeout(timer);
    };

    begin().catch(beginFlat);
    const release = onAnyKey(finish);
    window.addEventListener("resize", finish);

    return () => {
      left = true;
      clearTimeout(slow);
      loading.abort();
      halt.current();
      release();
      window.removeEventListener("resize", finish);
    };
  });

  return <Desk canvas={canvas} objects={objects} computer={computer} label={`${settings.title} is starting. Skip`} onEnter={finish} onPick={pick} />;
}
