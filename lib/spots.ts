export type Spot = { x: number; y: number };
export type Spots = Record<string, Spot>;

const storageKey = "minor-detail-icons";

const isSpot = (value: unknown): value is Spot =>
  typeof value === "object" && value !== null && "x" in value && "y" in value && Number.isFinite(value.x) && Number.isFinite(value.y);

export const loadSpots = (): Spots => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    return Object.fromEntries(Object.entries(saved ?? {}).filter((entry): entry is [string, Spot] => isSpot(entry[1])));
  } catch {
    return {};
  }
};

export const saveSpots = (spots: Spots) => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(spots));
  } catch {}
};
