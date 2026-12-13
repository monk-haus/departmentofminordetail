export type Frame = { x: number; y: number; w: number; h: number };
export type Win = { id: string; frame: Frame; restore: Frame | null; z: number };
export type Area = { w: number; h: number };

export type Action =
  | { type: "open"; id: string; frame: Frame }
  | { type: "close"; id: string }
  | { type: "closeFront" }
  | { type: "closeAll" }
  | { type: "focus"; id: string }
  | { type: "place"; id: string; frame: Frame }
  | { type: "zoom"; id: string; area: Area }
  | { type: "tidy"; area: Area };

export const menuHeight = 34;
export const iconColumn = 132;
const gap = 14;

const topZ = (wins: Win[]) => wins.reduce((top, win) => Math.max(top, win.z), 0);

export const frontOf = (wins: Win[]) => wins.reduce<Win | null>((front, win) => (!front || win.z > front.z ? win : front), null);

const update = (wins: Win[], id: string, change: (win: Win) => Partial<Win>) =>
  wins.map((win) => (win.id === id ? { ...win, ...change(win) } : win));

const tile = (wins: Win[], area: Area) => {
  const columns = Math.ceil(Math.sqrt(wins.length));
  const rows = Math.ceil(wins.length / columns);
  const height = (area.h - menuHeight - gap * (rows + 1)) / rows;
  return wins.map((win, index) => {
    const row = Math.floor(index / columns);
    const inRow = row === rows - 1 ? wins.length - columns * row : columns;
    const width = (area.w - iconColumn - gap * (inRow + 1)) / inRow;
    const frame = {
      x: Math.round(gap + (index % columns) * (width + gap)),
      y: Math.round(menuHeight + gap + row * (height + gap)),
      w: Math.round(width),
      h: Math.round(height),
    };
    return { ...win, frame, restore: null };
  });
};

export function windowsReducer(wins: Win[], action: Action): Win[] {
  switch (action.type) {
    case "open":
      return wins.some((win) => win.id === action.id)
        ? update(wins, action.id, () => ({ z: topZ(wins) + 1 }))
        : [...wins, { id: action.id, frame: action.frame, restore: null, z: topZ(wins) + 1 }];
    case "close":
      return wins.filter((win) => win.id !== action.id);
    case "closeFront":
      return wins.filter((win) => win.id !== frontOf(wins)?.id);
    case "closeAll":
      return [];
    case "focus":
      return frontOf(wins)?.id === action.id ? wins : update(wins, action.id, () => ({ z: topZ(wins) + 1 }));
    case "place":
      return update(wins, action.id, () => ({ frame: action.frame, restore: null }));
    case "zoom":
      return update(wins, action.id, (win) =>
        win.restore
          ? { frame: win.restore, restore: null }
          : {
              restore: win.frame,
              frame: { x: gap, y: menuHeight + gap, w: action.area.w - gap * 2, h: action.area.h - menuHeight - gap * 2 },
            },
      );
    case "tidy":
      return tile(wins, action.area);
  }
}

export const clampFrame = (frame: Frame, area: Area): Frame => ({
  ...frame,
  x: Math.round(Math.min(Math.max(frame.x, 80 - frame.w), area.w - 80)),
  y: Math.round(Math.min(Math.max(frame.y, menuHeight), area.h - 40)),
});
