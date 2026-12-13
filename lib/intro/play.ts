import type { Plane, Scene } from "./scene";

const pause = 250;
const flightTime = 1400;
const powerTime = 220;

const ease = (amount: number) => (amount < 0.5 ? 8 * amount ** 4 : 1 - (2 - 2 * amount) ** 4 / 2);

const settle = (amount: number) => 1 - (1 - amount) ** 3;

const share = (time: number, start: number, length: number) => Math.min(1, Math.max(0, (time - start) / length));

const fitGlass = (glass: HTMLElement, { left, top, boxWidth, boxHeight }: Plane) => {
  const sizes = { left, top, width: boxWidth, height: boxHeight };
  for (const [name, value] of Object.entries(sizes)) glass.style.setProperty(`--glass-${name}`, `${value}px`);
};

const show = (scene: Scene, glass: HTMLElement, view: Parameters<Scene["draw"]>[0]) => {
  const { transform, grain } = scene.draw(view);
  glass.style.transform = transform;
  glass.style.setProperty("--grain", String(grain));
};

const everyFrame = (step: (time: number) => boolean) => {
  let began = 0;
  let frame = 0;
  const tick = (now: number) => {
    began ||= now;
    if (step(now - began)) frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
};

type StartCues = { fillTime: number; atDesk?: boolean; onFill: () => void; onLand: () => void; onDone: () => void };

export const start = (scene: Scene, glass: HTMLElement, { fillTime, atDesk = false, onFill, onLand, onDone }: StartCues) => {
  const landAt = pause + fillTime + pause;
  let filled = false;
  let landed = false;
  fitGlass(glass, scene.plane);

  return everyFrame((time) => {
    if (!filled && time >= pause) {
      filled = true;
      onFill();
    }
    if (!landed && time >= landAt) {
      landed = true;
      onLand();
    }
    const flight = share(time, landAt + pause, flightTime);
    if (flight === 1) {
      onDone();
      return false;
    }
    const power = atDesk ? share(time, 0, powerTime) : 1;
    show(scene, glass, { drift: atDesk ? 1 : settle(share(time, 0, landAt)), flight: ease(flight), glow: power, lamp: power });
    return true;
  });
};

export const leave = (scene: Scene, glass: HTMLElement, { lampStays, onAway }: { lampStays: boolean; onAway: () => void }) => {
  let away = false;
  fitGlass(glass, scene.plane);

  return everyFrame((time) => {
    const flight = 1 - share(time, 0, flightTime);
    const power = 1 - share(time, flightTime + pause, powerTime);
    if (!away && time >= flightTime + pause) {
      away = true;
      onAway();
    }
    show(scene, glass, { drift: 1, flight: ease(flight), glow: power, lamp: lampStays ? 1 : power });
    return power > 0;
  });
};

export const comeBack = (scene: Scene, glass: HTMLElement, onDone: () => void) =>
  everyFrame((time) => {
    const flight = share(time, powerTime, flightTime);
    if (flight === 1) {
      onDone();
      return false;
    }
    show(scene, glass, { drift: 1, flight: ease(flight), glow: share(time, 0, powerTime), lamp: 1 });
    return true;
  });
