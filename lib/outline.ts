import type { Frame } from "./windows";

type Way = "arriving" | "leaving";

const frames = 9;
const ways = {
  arriving: { duration: 210, trail: [0, 40, 80], ease: (t: number) => 1 - (1 - t) ** 3 },
  leaving: { duration: 140, trail: [0, 26, 52], ease: (t: number) => t ** 2 },
};

export const boxOf = (element: Element): Frame => {
  const { x, y, width, height } = element.getBoundingClientRect();
  return { x, y, w: width, h: height };
};

const between = (from: Frame, to: Frame, part: number) => ({
  left: `${from.x + (to.x - from.x) * part}px`,
  top: `${from.y + (to.y - from.y) * part}px`,
  width: `${from.w + (to.w - from.w) * part}px`,
  height: `${from.h + (to.h - from.h) * part}px`,
});

const stepsBetween = (from: Frame, to: Frame, way: Way): Keyframe[] =>
  Array.from({ length: frames }, (_, index) => {
    const offset = index / (frames - 1);
    return { ...between(from, to, ways[way].ease(offset)), offset, easing: "steps(1, end)" };
  });

export const traceOutline = (layer: HTMLElement, from: Frame, to: Frame, way: Way = "arriving") => {
  const { duration, trail } = ways[way];
  const keyframes = stepsBetween(from, to, way);
  return Promise.all(
    trail.map(async (delay) => {
      const outline = document.createElement("div");
      outline.className = "outline";
      layer.append(outline);
      const movement = outline.animate(keyframes, { duration, delay, fill: "backwards" });
      await movement.finished.catch(() => {});
      outline.remove();
    }),
  );
};
