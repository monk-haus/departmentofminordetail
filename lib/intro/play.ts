import { hush, play } from "@/lib/sound";
import { createWalker, founder } from "./founder";
import { followHand, type Hand } from "./hand";
import type { Plane, Scene, View } from "./scene";

const pause = 250;
const nowhere = 'path("M0 0")';
const flightTime = 1400;
const powerTime = 220;

export type Stage = { scene: Scene; glass: HTMLElement; objects: HTMLElement; computer: HTMLElement };

const ease = (amount: number) => (amount < 0.5 ? 8 * amount ** 4 : 1 - (2 - 2 * amount) ** 4 / 2);

const settle = (amount: number) => 1 - (1 - amount) ** 3;

const share = (time: number, start: number, length: number) => Math.min(1, Math.max(0, (time - start) / length));

const fitGlass = (glass: HTMLElement, { left, top, boxWidth, boxHeight }: Plane) => {
  const sizes = { left, top, width: boxWidth, height: boxHeight };
  for (const [name, value] of Object.entries(sizes)) glass.style.setProperty(`--glass-${name}`, `${value}px`);
};

type Moment = Pick<View, "drift" | "flight" | "glow" | "lamp">;

const openStage = ({ scene, glass, objects, computer }: Stage, step: (passed: number, hand: Hand) => Moment | null) => {
  const hand = followHand(objects);
  const sway = { x: 0, y: 0 };
  const walker = createWalker((strength) => play("step", strength));
  const figure = [...objects.children].findIndex((child) => (child as HTMLElement).dataset.thing === founder.id);
  const light = objects.childElementCount ? Array.from(objects.children, () => 0) : [];
  let last = 0;
  let flown = 0;
  let frame = 0;
  let shown = "";
  fitGlass(glass, scene.plane);

  const tick = (now: number) => {
    const passed = last ? Math.min(now - last, 100) : 0;
    last = now;
    const moment = step(passed, hand);
    if (!moment) return;
    frame = requestAnimationFrame(tick);

    if (flown === 0 && moment.flight > 0) play("forward");
    if (flown === 1 && moment.flight < 1) play("back");
    flown = moment.flight;

    const atDesk = moment.flight < 0.01;
    const follow = 1 - Math.exp(-passed / 160);
    sway.x += (hand.x - sway.x) * follow;
    sway.y += (hand.y - sway.y) * follow;
    light.forEach((value, index) => {
      const wanted = atDesk && index === hand.pointed ? 1 : 0;
      light[index] = value + (wanted - value) * (1 - Math.exp(-passed / 70));
    });

    walker.move(passed, atDesk && figure >= 0 && hand.pointed === figure, [sway.x, sway.y]);

    const view: View = { ...moment, sway: [sway.x, sway.y], light, pose: walker.pose };
    const key = [moment.drift, moment.flight, moment.glow, moment.lamp, sway.x, sway.y, ...light, ...Object.values(walker.pose).flat()].map((value) => value.toFixed(4)).join();
    if (key === shown) return;
    shown = key;
    const { transform, grain, boxes, computer: outline } = scene.draw(view);
    glass.style.transform = transform;
    glass.style.setProperty("--grain", String(grain));
    objects.toggleAttribute("data-near", atDesk);
    computer.style.clipPath = atDesk ? outline : nowhere;
    boxes.forEach(({ left, top, width, height, shape }, index) => {
      const thing = objects.children[index] as HTMLElement;
      const style = thing.style;
      thing.toggleAttribute("data-out", index === figure && walker.pose.out > 0.5);
      style.translate = `${left}px ${top}px`;
      style.width = `${width}px`;
      style.height = `${height}px`;
      style.setProperty("--shape", shape);
    });
  };

  frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    hush("forward");
    hush("back");
    hand.stop();
  };
};

type StartCues = { fillTime: number; atDesk?: boolean; hurried: () => boolean; onFill: () => void; onLand: () => void; onDone: () => void };

export const start = (stage: Stage, { fillTime, atDesk = false, hurried, onFill, onLand, onDone }: StartCues) => {
  const landAt = pause + fillTime + pause;
  const leaveAt = landAt + pause;
  let time = 0;
  let filled = false;
  let landed = false;
  if (atDesk) play("lit");

  return openStage(stage, (passed, hand) => {
    const next = time + passed;
    if (hurried()) time = Math.max(next, landAt);
    else time = hand.holding() && time <= leaveAt ? Math.min(next, leaveAt) : next;
    if (!filled && time >= pause) {
      filled = true;
      onFill();
    }
    if (!landed && time >= landAt) {
      landed = true;
      onLand();
    }
    const flight = share(time, leaveAt, flightTime);
    if (flight === 1) {
      onDone();
      return null;
    }
    const power = atDesk ? share(time, 0, powerTime) : 1;
    return { drift: atDesk ? 1 : settle(share(time, 0, landAt)), flight: ease(flight), glow: power, lamp: power };
  });
};

export const leave = (stage: Stage, { lampStays, onAway }: { lampStays: boolean; onAway: () => void }) => {
  let time = 0;
  let away = false;

  return openStage(stage, (passed) => {
    time += passed;
    const flight = 1 - share(time, 0, flightTime);
    const power = 1 - share(time, flightTime + pause, powerTime);
    if (!away && time >= flightTime + pause) {
      away = true;
      if (!lampStays) play("dark");
      onAway();
    }
    return { drift: 1, flight: ease(flight), glow: power, lamp: lampStays ? 1 : power };
  });
};

export const comeBack = (stage: Stage, onDone: () => void) => {
  let time = 0;
  play("lit");

  return openStage(stage, (passed) => {
    time += passed;
    const flight = share(time, powerTime, flightTime);
    if (flight === 1) {
      onDone();
      return null;
    }
    return { drift: 1, flight: ease(flight), glow: share(time, 0, powerTime), lamp: 1 };
  });
};
