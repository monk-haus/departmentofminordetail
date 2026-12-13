import type { Frame } from "./windows";

const trail = [0, 35, 70];
const duration = 190;

export const boxOf = (element: Element): Frame => {
  const { x, y, width, height } = element.getBoundingClientRect();
  return { x, y, w: width, h: height };
};

const keyframe = ({ x, y, w, h }: Frame): Keyframe => ({ left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });

export const traceOutline = (layer: HTMLElement, from: Frame, to: Frame) =>
  Promise.all(
    trail.map(async (delay) => {
      const outline = document.createElement("div");
      outline.className = "outline";
      layer.append(outline);
      const movement = outline.animate([keyframe(from), keyframe(to)], { duration, delay, fill: "backwards", easing: "steps(8, jump-none)" });
      await movement.finished.catch(() => {});
      outline.remove();
    }),
  );
