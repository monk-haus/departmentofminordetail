export type Pattern = { bits: string; ink: string };

const storageKey = "minor-detail-pattern";

export const presets: { name: string; bits: string }[] = [
  { name: "Fine", bits: "1000100000000000001000100000000010001000000000000010001000000000" },
  { name: "Detail", bits: "0000000000000000000000000001100000011000000000000000000000000000" },
  { name: "Grey", bits: "1010101001010101101010100101010110101010010101011010101001010101" },
  { name: "Weave", bits: "1111000011110000111100001111000000001111000011110000111100001111" },
  { name: "Slope", bits: "1000000001000000001000000001000000001000000001000000001000000001" },
  { name: "Grid", bits: "1111111110000000100000001000000010000000100000001000000010000000" },
  { name: "Brick", bits: "1111111110000000100000001000000011111111000010000000100000001000" },
  { name: "Plain", bits: "0".repeat(64) },
];

export const defaultPattern: Pattern = { bits: presets[0].bits, ink: "#000000" };

const cells = (bits: string) =>
  [...bits].map((bit, index) => (bit === "1" ? `M${index % 8} ${Math.floor(index / 8)}h1v1h-1z` : "")).join("");

export const patternImage = ({ bits, ink }: Pattern) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill="${ink}" d="${cells(bits)}"/></svg>`,
  )}")`;

export const savePattern = (pattern: Pattern) => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(pattern));
  } catch {}
};

export const loadPattern = (): Pattern => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (/^[01]{64}$/.test(saved?.bits) && /^#[0-9a-f]{6}$/i.test(saved?.ink)) return { bits: saved.bits, ink: saved.ink };
  } catch {}
  return defaultPattern;
};
