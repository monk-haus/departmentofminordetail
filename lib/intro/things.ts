import type { Vec } from "./matrix";

export type Thing = { id: string; low: Vec; high: Vec };

export const things: Thing[] = [
  { id: "work", low: [-2.39, 0, 1.33], high: [-1.57, 0.05, 2.17] },
  { id: "studio", low: [-2.57, 0, -0.6], high: [-1.47, 2.38, 0.57] },
  { id: "readme", low: [-4.76, 0, -0.1], high: [-2.74, 0.25, 2.05] },
  { id: "services", low: [1.84, 0, -2.71], high: [2.76, 1.97, -1.79] },
  { id: "contact", low: [2.01, 0, -1.16], high: [3.81, 0.03, 0.29] },
  { id: "approved", low: [2.35, 0, 1.52], high: [3.8, 0.17, 2.76] },
  { id: "founder", low: [-4.35, 0.25, -1], high: [-2.82, 1.59, -1] },
];
