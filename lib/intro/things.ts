import type { Vec } from "./matrix";

export type Block = { low: Vec; high: Vec };
export type Thing = Block & { id: string; parts?: Block[] };

export const computer: Block[] = [
  { low: [-1.25, 0, -1.1], high: [1.25, 3.02, 1.1] },
  { low: [-1.45, 0, 1.45], high: [1.21, 0.21, 2.55] },
  { low: [1.51, 0, 1.58], high: [2.05, 0.26, 2.32] },
];

export const things: Thing[] = [
  { id: "work", low: [-2.39, 0, 1.33], high: [-1.57, 0.05, 2.17] },
  { id: "studio", low: [-2.57, 0, -0.6], high: [-1.47, 2.38, 0.57] },
  { id: "readme", low: [-4.76, 0, -0.1], high: [-2.74, 0.25, 2.05] },
  {
    id: "services",
    low: [1.84, 0, -2.71],
    high: [2.76, 1.97, -1.79],
    parts: [
      { low: [1.84, 0, -2.71], high: [2.76, 0.92, -1.79] },
      { low: [2.04, 0.92, -2.57], high: [2.53, 1.97, -2.01] },
    ],
  },
  { id: "contact", low: [2.01, 0, -1.16], high: [3.81, 0.03, 0.29] },
  {
    id: "quadrule",
    low: [2.35, 0, 1.52],
    high: [3.8, 0.17, 2.76],
    parts: [
      { low: [2.35, 0, 1.52], high: [3.17, 0.17, 2.34] },
      { low: [2.97, 0.01, 2.06], high: [3.8, 0.15, 2.76] },
    ],
  },
  { id: "founder", low: [-4.35, 0.25, -1], high: [-2.82, 1.59, -1] },
];
