import type { Plane, Scene } from "./scene";

const pause = 250;
const flightTime = 1400;

const ease = (amount: number) => (amount < 0.5 ? 8 * amount ** 4 : 1 - (2 - 2 * amount) ** 4 / 2);

const settle = (amount: number) => 1 - (1 - amount) ** 3;

export const fitGlass = (glass: HTMLElement, { left, top, boxWidth, boxHeight }: Plane) => {
  const sizes = { left, top, width: boxWidth, height: boxHeight };
  for (const [name, value] of Object.entries(sizes)) glass.style.setProperty(`--glass-${name}`, `${value}px`);
};

type Cues = { fillTime: number; onFill: () => void; onLand: () => void; onDone: () => void };

export const play = (scene: Scene, glass: HTMLElement, { fillTime, onFill, onLand, onDone }: Cues) => {
  const landAt = pause + fillTime + pause;
  let began = 0;
  let filled = false;
  let landed = false;
  let frame = 0;

  const tick = (now: number) => {
    began ||= now;
    const time = now - began;
    if (!filled && time >= pause) {
      filled = true;
      onFill();
    }
    if (!landed && time >= landAt) {
      landed = true;
      onLand();
    }
    const flight = Math.min(1, Math.max(0, (time - landAt - pause) / flightTime));
    if (flight === 1) return onDone();
    const { transform, grain } = scene.draw(settle(Math.min(1, time / landAt)), ease(flight));
    glass.style.transform = transform;
    glass.style.setProperty("--grain", String(grain));
    frame = requestAnimationFrame(tick);
  };

  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
};
