export type Verdict = { pattern: number; approved: boolean; clue?: true };
export type Puzzle = { number: number; start: Verdict[] };
export type Stamp = boolean | null;
export type Result = { answers: boolean[]; rule: string };
export type Progress = { day: string; tests: Verdict[]; exam: number[]; stamps: Stamp[]; result: Result | null };
export type Standing = { played: number; streak: number; best: number; last: string };
export type Reply<Answer> = { answer: Answer } | { failed: "closed" | "offline" };

export const side = 4;
export const testLimit = 12;
export const clueLimit = 2;
export const clueCost = 3;
export const passMark = 5;

export const steps = [
  "One secret rule decides which patterns get approved. It could be about rows, corners, how many squares are filled or how they are arranged.",
  "You start with two approved and two rejected patterns to compare.",
  "Fill in some squares and test your own pattern. It comes back approved or rejected. You have twelve tests.",
  "If you get stuck, a clue shows you another approved pattern and costs three tests. You can have two a day.",
  "When you think you know the rule, stamp six patterns of ours. Get five right to keep your streak.",
  "There is a new rule every day, easiest on Monday and hardest on Sunday.",
];

export const sample = { rule: "The top left square is empty.", approved: 40_800, rejected: 40_801 };

const address = "/api/quadrule";
const progressKey = "minor-detail-approved";
const standingKey = "minor-detail-approved-record";
const howKey = "minor-detail-approved-how";
const patience = 10_000;

const twoDigits = (value: number) => String(value).padStart(2, "0");

const dayOf = (date: Date) => `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;

const dayInAddress = () => (process.env.NODE_ENV === "development" ? new URLSearchParams(window.location.search).get("day") : null);

export const today = () => dayInAddress() ?? dayOf(new Date());

const dayBefore = (day: string) => {
  const [year, month, date] = day.split("-").map(Number);
  return dayOf(new Date(year, month - 1, date - 1));
};

export const untilTomorrow = () => {
  const now = new Date();
  const minutes = Math.ceil((new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime()) / 60_000);
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
};

const ask = async <Answer>(query: string, body?: object): Promise<Reply<Answer>> => {
  try {
    const response = await fetch(address + query, {
      cache: "no-store",
      signal: AbortSignal.timeout(patience),
      ...(body && { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }),
    });
    if (response.status === 410) return { failed: "closed" };
    return response.ok ? { answer: await response.json() } : { failed: "offline" };
  } catch {
    return { failed: "offline" };
  }
};

const puzzles = new Map<string, Promise<Reply<Puzzle>>>();

export const puzzleFor = (day: string) => {
  const known = puzzles.get(day);
  if (known) return known;
  const asked = ask<Puzzle>(`?day=${day}`);
  puzzles.set(day, asked);
  return asked;
};

export const forgetPuzzle = (day: string) => void puzzles.delete(day);

export const askVerdict = (day: string, pattern: number) => ask<{ approved: boolean }>("", { day, pattern });

export const askClue = (day: string, clue: number) => ask<{ pattern: number }>("", { day, clue });

export const askExam = (day: string) => ask<{ exam: number[] }>(`?day=${day}&exam=yes`);

export const handIn = (day: string, stamps: Stamp[]) => ask<Result>("", { day, stamps });

const read = (key: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
};

const write = (key: string, value: object | boolean) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

const freshProgress = (day: string): Progress => ({ day, tests: [], exam: [], stamps: [], result: null });

const isProgress = (value: unknown): value is Progress =>
  typeof value === "object" &&
  value !== null &&
  "day" in value &&
  ["tests", "exam", "stamps"].every((key) => Array.isArray((value as { [key: string]: unknown })[key])) &&
  "result" in value;

export const loadProgress = (day: string): Progress => {
  const saved = read(progressKey);
  return isProgress(saved) && saved.day === day ? saved : freshProgress(day);
};

export const saveProgress = (progress: Progress) => write(progressKey, progress);

const blankStanding: Standing = { played: 0, streak: 0, best: 0, last: "" };

export const loadStanding = (): Standing => ({ ...blankStanding, ...(read(standingKey) as Partial<Standing> | null) });

export const addToStanding = (day: string, passed: boolean): Standing => {
  const standing = loadStanding();
  if (standing.last === day) return standing;
  const kept = standing.last === dayBefore(day) ? standing.streak : 0;
  const streak = passed ? kept + 1 : 0;
  const next = { played: standing.played + 1, streak, best: Math.max(standing.best, streak), last: day };
  write(standingKey, next);
  return next;
};

export const knowsHow = () => read(howKey) === true;

export const rememberHow = () => write(howKey, true);

export const countRight = ({ stamps, result }: Progress) => stamps.filter((stamp, index) => stamp === result?.answers[index]).length;

export const isFilled = (pattern: number, index: number) => ((pattern >> index) & 1) === 1;

export const withSquare = (pattern: number, index: number, filled: boolean) => (filled ? pattern | (1 << index) : pattern & ~(1 << index));

export const squares = Array.from({ length: side * side }, (_, index) => ({ index, row: Math.floor(index / side), column: index % side }));

export const describe = (pattern: number) => {
  const filled = squares.filter(({ index }) => isFilled(pattern, index));
  if (filled.length === 0) return "all empty";
  if (filled.length === squares.length) return "all filled";
  return Array.from({ length: side }, (_, row) => filled.filter((square) => square.row === row))
    .filter((row) => row.length > 0)
    .map((row) => `row ${row[0].row + 1} column ${row.map(({ column }) => column + 1).join(" and ")}`)
    .join(", ");
};

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

export const testsIn = (count: number) => plural(count, "test");

export const cluesTaken = ({ tests }: Progress) => tests.filter(({ clue }) => clue).length;

export const testsLeft = (progress: Progress) => {
  const clues = cluesTaken(progress);
  return testLimit - (progress.tests.length - clues) - clues * clueCost;
};

const effort = (progress: Progress, join: string) => {
  const clues = cluesTaken(progress);
  return [testsIn(progress.tests.length - clues), ...(clues > 0 ? [plural(clues, "clue")] : [])].join(join);
};

export const effortIn = (progress: Progress) => effort(progress, " and ");

export const shareText = (number: number, progress: Progress) => {
  const marks = progress.stamps.map((stamp, index) => (stamp === progress.result?.answers[index] ? "⬛" : "⬜")).join("");
  return `Quadrule ${number}\n${marks} ${countRight(progress)} of ${progress.stamps.length}, ${effort(progress, ", ")}\n${window.location.origin}/quadrule`;
};
