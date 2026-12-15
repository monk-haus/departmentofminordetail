type Store = { get: (key: string, options: { type: "json"; cacheTtl: number }) => Promise<unknown> };
type Env = { STORE: Store; ANY_DAY?: string };
type Puzzle = { rule: string; start: [number, boolean][]; exam: number[]; clues: number[]; table: string };

const addresses = ["/api/quadrule", "/api/approved"];
const firstDay = Date.UTC(2026, 11, 14);
const count = 371;
const edition = 3;
const dayLength = 86_400_000;
const hour = 3_600_000;
const longestBody = 200;

const reply = (body: object, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store", "x-content-type-options": "nosniff" } });

const refuse = (error: string, status = 400) => reply({ error }, status);

const dayAt = (now: number) => Math.floor((now - firstDay) / dayLength);

const dayFrom = (text: unknown, anyDay: boolean) => {
  if (typeof text !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const day = (Date.parse(text) - firstDay) / dayLength;
  if (!Number.isInteger(day) || day < 0) return null;
  const now = Date.now();
  const open = day >= dayAt(now - 12 * hour) && day <= dayAt(now + 14 * hour);
  return open || anyDay ? day : null;
};

const isApproved = ({ table }: Puzzle, pattern: number) => ((atob(table).charCodeAt(pattern >> 3) >> (pattern & 7)) & 1) === 1;

const isPattern = (value: unknown): value is number => Number.isInteger(value) && Number(value) >= 0 && Number(value) < 65_536;

const isStamps = (value: unknown, length: number): value is boolean[] =>
  Array.isArray(value) && value.length === length && value.every((stamp) => typeof stamp === "boolean");

const readBody = async (request: Request): Promise<Record<string, unknown>> => {
  const text = await request.text();
  if (text.length > longestBody) return {};
  try {
    const body: unknown = JSON.parse(text);
    return typeof body === "object" && body !== null ? { ...body } : {};
  } catch {
    return {};
  }
};

const worker = {
  async fetch(request: Request, env: Env) {
    const { pathname, searchParams } = new URL(request.url);
    if (!addresses.includes(pathname)) return refuse("missing", 404);
    if (request.method !== "GET" && request.method !== "POST") return refuse("method", 405);

    const body = request.method === "POST" ? await readBody(request) : Object.fromEntries(searchParams);
    const day = dayFrom(body.day, env.ANY_DAY === "yes");
    if (day === null) return refuse("closed", 410);

    const puzzle = (await env.STORE.get(`${edition}/${day % count}`, { type: "json", cacheTtl: 3600 })) as Puzzle | null;
    if (!puzzle) return refuse("unavailable", 503);

    if (request.method === "GET") {
      if (body.exam) return reply({ exam: puzzle.exam });
      return reply({ number: day + 1, start: puzzle.start.map(([pattern, approved]) => ({ pattern, approved })) });
    }
    if (body.clue === 0 || body.clue === 1) return reply({ pattern: puzzle.clues[body.clue] });
    if (isPattern(body.pattern)) return reply({ approved: isApproved(puzzle, body.pattern) });
    if (isStamps(body.stamps, puzzle.exam.length)) {
      return reply({ answers: puzzle.exam.map((pattern) => isApproved(puzzle, pattern)), rule: puzzle.rule });
    }
    return refuse("unreadable");
  },
};

export default worker;
