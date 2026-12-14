import type { SoundName, createSpeaker } from "./recipes";

const storageKey = "minor-detail-sound";
const gestures = ["pointerdown", "pointerup", "keydown", "click"];
const tooSoon = 24;

const listeners = new Set<() => void>();
const lastPlayed = new Map<SoundName, number>();
const voices = new Map<SoundName, GainNode>();
let on: boolean | null = null;
let context: AudioContext | null = null;
let speaker: ReturnType<typeof createSpeaker> | null = null;

const remembered = () => {
  try {
    return localStorage.getItem(storageKey) === "on";
  } catch {
    return false;
  }
};

export const soundIsOn = () => (on ??= remembered());

export const onSoundChange = (notify: () => void) => {
  listeners.add(notify);
  return () => void listeners.delete(notify);
};

const prepare = async () => {
  context ??= new AudioContext({ latencyHint: "interactive" });
  const resumed = context.resume();
  const { createSpeaker } = await import("./recipes");
  speaker ??= createSpeaker(context);
  await resumed;
};

export const play = (name: SoundName, strength?: number) => {
  if (!soundIsOn() || !speaker || context?.state !== "running") return;
  const now = performance.now();
  if (now - (lastPlayed.get(name) ?? -Infinity) < tooSoon) return;
  lastPlayed.set(name, now);
  voices.set(name, speaker(name, strength));
};

export const hush = (name: SoundName) => {
  if (context) voices.get(name)?.gain.setTargetAtTime(0, context.currentTime, 0.02);
  voices.delete(name);
};

export const setSound = (next: boolean) => {
  on = next;
  try {
    localStorage.setItem(storageKey, next ? "on" : "off");
  } catch {}
  listeners.forEach((notify) => notify());
  if (next) prepare().then(() => play("chime"), () => {});
  else [...voices.keys()].forEach(hush);
};

const ownSound = ".pattern-grid, .approved-board, .game-board, .sound-switch";

const pressed = ({ target }: Event) => target instanceof Element && target.closest("button, a") !== null && target.closest(ownSound) === null;

export const listenForHands = () => {
  const listening = new AbortController();
  const options = { capture: true, passive: true, signal: listening.signal };
  const wake = () => {
    if (soundIsOn() && context?.state !== "running") prepare().catch(() => {});
  };
  gestures.forEach((gesture) => window.addEventListener(gesture, wake, options));
  let byMouse = true;
  const down = (event: PointerEvent) => {
    byMouse = event.pointerType === "mouse";
    if (byMouse && pressed(event)) play("press");
  };
  const up = (event: PointerEvent) => {
    if (byMouse && pressed(event)) play("release");
  };
  const tap = (event: MouseEvent) => {
    if (!byMouse && event.detail > 0 && pressed(event)) play("press");
  };
  window.addEventListener("pointerdown", down, options);
  window.addEventListener("pointerup", up, options);
  window.addEventListener("click", tap, options);
  window.addEventListener("keydown", (event) => !event.repeat && play("key"), options);
  return () => listening.abort();
};
