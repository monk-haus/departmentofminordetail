import type { Matrix, Vec } from "./matrix";
import type { Block } from "./things";

type Point = [number, number];

export const cornersOf = (camera: Matrix, { low, high }: Block) =>
  Array.from({ length: 8 }, (_, corner): Point => {
    const point: Vec = [corner & 1 ? high[0] : low[0], corner & 2 ? high[1] : low[1], corner & 4 ? high[2] : low[2]];
    const [x, y, w] = [0, 1, 3].map((row) => camera[row] * point[0] + camera[row + 4] * point[1] + camera[row + 8] * point[2] + camera[row + 12]);
    return [x / w, y / w];
  });

const turnsLeft = ([ax, ay]: Point, [bx, by]: Point, [cx, cy]: Point) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax) > 0;

const halfAround = (points: Point[]) => {
  const edge: Point[] = [];
  for (const point of points) {
    while (edge.length > 1 && !turnsLeft(edge[edge.length - 2], edge[edge.length - 1], point)) edge.pop();
    edge.push(point);
  }
  return edge.slice(0, -1);
};

const around = (points: Point[]) => {
  const sorted = points.toSorted(([ax, ay], [bx, by]) => ax - bx || ay - by);
  return [...halfAround(sorted), ...halfAround(sorted.toReversed())];
};

export const shapeOf = (camera: Matrix, blocks: Block[], left = 0, top = 0) => {
  const outlines = blocks.map((block) => {
    const edge = around(cornersOf(camera, block));
    return `M${edge.map(([x, y]) => `${(x - left).toFixed(1)} ${(y - top).toFixed(1)}`).join("L")}Z`;
  });
  return `path("${outlines.join("")}")`;
};
