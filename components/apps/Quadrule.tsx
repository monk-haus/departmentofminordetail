import { Suspense, use, useRef, useState, useSyncExternalStore } from "react";
import {
  addToStanding,
  askClue,
  askExam,
  askVerdict,
  clueCost,
  clueLimit,
  cluesTaken,
  countRight,
  describe,
  effortIn,
  forgetPuzzle,
  handIn,
  isFilled,
  knowsHow,
  loadProgress,
  loadStanding,
  passMark,
  puzzleFor,
  rememberHow,
  sample,
  saveProgress,
  shareText,
  squares,
  steps,
  testsIn,
  testsLeft,
  today,
  untilTomorrow,
  withSquare,
  type Progress,
  type Puzzle,
  type Stamp,
  type Verdict,
} from "@/lib/quadrule";
import { isCompact } from "@/lib/media";
import { play } from "@/lib/sound";

type Trouble = "closed" | "offline";

const troubles = {
  closed: "This rule has closed. There is a new one today.",
  offline: "That didn't go through. Check your connection and try again.",
};

const verdictName = (approved: boolean) => (approved ? "Approved" : "Rejected");

function Tile({ pattern }: { pattern: number }) {
  const filled = squares.filter(({ index }) => isFilled(pattern, index));
  return (
    <svg className="quadrule-tile" viewBox="0 0 40 40" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M10 0v40M20 0v40M30 0v40M0 10h40M0 20h40M0 30h40" stroke="#ccc" fill="none" />
      <path d={filled.map(({ row, column }) => `M${column * 10} ${row * 10}h10v10h-10z`).join("")} />
    </svg>
  );
}

function Board({ pattern, onChange }: { pattern: number; onChange: (pattern: number) => void }) {
  const brush = useRef(true);
  const latest = useRef(pattern);

  const paint = (index: number, filled: boolean) => {
    if (isFilled(latest.current, index) === filled) return;
    play("square", Number(filled));
    latest.current = withSquare(latest.current, index, filled);
    onChange(latest.current);
  };

  const flip = (index: number) => {
    latest.current = pattern;
    brush.current = !isFilled(pattern, index);
    paint(index, brush.current);
  };

  return (
    <div className="quadrule-board" role="group" aria-label="Your pattern">
      {squares.map(({ index, row, column }) => (
        <button
          key={index}
          type="button"
          aria-pressed={isFilled(pattern, index)}
          aria-label={`Row ${row + 1}, column ${column + 1}`}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            event.currentTarget.releasePointerCapture(event.pointerId);
            flip(index);
          }}
          onPointerEnter={(event) => event.buttons === 1 && paint(index, brush.current)}
          onClick={(event) => event.detail === 0 && flip(index)}
        />
      ))}
    </div>
  );
}

function Shelf({ approved, known, onPick }: { approved: boolean; known: Verdict[]; onPick?: (pattern: number) => void }) {
  const name = verdictName(approved);
  return (
    <section className="quadrule-shelf">
      <h3>{name}</h3>
      <ul>
        {known
          .filter((verdict) => verdict.approved === approved)
          .map(({ pattern }) => (
            <li key={pattern}>
              {onPick ? (
                <button type="button" aria-label={`Put back on the board: ${describe(pattern)}`} onClick={() => onPick(pattern)}>
                  <Tile pattern={pattern} />
                </button>
              ) : (
                <div role="img" aria-label={describe(pattern)}>
                  <Tile pattern={pattern} />
                </div>
              )}
            </li>
          ))}
      </ul>
    </section>
  );
}

function HowTo({ onStart }: { onStart: () => void }) {
  return (
    <div className="quadrule scroll">
      <ol className="quadrule-steps">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <section>
        <h3>For example, if the rule was: {sample.rule}</h3>
        <ul className="quadrule-sample">
          {[sample.approved, sample.rejected].map((pattern) => (
            <li key={pattern}>
              <div role="img" aria-label={describe(pattern)}>
                <Tile pattern={pattern} />
              </div>
              <span>{verdictName(pattern === sample.approved)}</span>
            </li>
          ))}
        </ul>
      </section>
      <div className="quadrule-foot">
        <button type="button" className="button button-main" onClick={onStart}>
          Play
        </button>
      </div>
    </div>
  );
}

const everyHalfMinute = (notify: () => void) => {
  const timer = setInterval(notify, 30_000);
  return () => clearInterval(timer);
};

function Next({ day, onToday }: { day: string; onToday: () => void }) {
  const current = useSyncExternalStore(everyHalfMinute, today);
  const wait = useSyncExternalStore(everyHalfMinute, untilTomorrow);
  return current === day ? (
    <p>Next rule in {wait}</p>
  ) : (
    <button type="button" className="button" onClick={onToday}>
      Play today&apos;s rule
    </button>
  );
}

function Outcome({ number, progress, onToday }: { number: number; progress: Progress; onToday: () => void }) {
  const [copied, setCopied] = useState(false);
  const standing = loadStanding();
  const right = countRight(progress);
  const { exam, stamps, result } = progress;

  const share = async () => {
    const text = shareText(number, progress);
    try {
      if (isCompact() && "share" in navigator) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setCopied(true);
      }
    } catch {}
  };

  return (
    <div className="quadrule scroll">
      <div className="quadrule-rule" aria-live="polite">
        <p>
          {right} of {exam.length} right, {effortIn(progress)} used. The rule was:
        </p>
        <p className="quadrule-answer">{result?.rule}</p>
      </div>
      <ul className="quadrule-exam">
        {exam.map((pattern, index) => (
          <li key={pattern}>
            <div role="img" aria-label={describe(pattern)}>
              <Tile pattern={pattern} />
            </div>
            <div>
              <p>{verdictName(result?.answers[index] ?? false)}</p>
              <p>{stamps[index] === result?.answers[index] ? "You got it" : "You missed it"}</p>
            </div>
          </li>
        ))}
      </ul>
      <dl className="quadrule-standing">
        <div>
          <dt>Streak</dt>
          <dd>{standing.streak}</dd>
        </div>
        <div>
          <dt>Best streak</dt>
          <dd>{standing.best}</dd>
        </div>
        <div>
          <dt>Days played</dt>
          <dd>{standing.played}</dd>
        </div>
      </dl>
      <div className="quadrule-foot">
        <button type="button" className="button button-main" onClick={share}>
          {copied ? "Copied" : "Share result"}
        </button>
        <Next day={progress.day} onToday={onToday} />
      </div>
    </div>
  );
}

function Round({ day, puzzle, onToday }: { day: string; puzzle: Puzzle; onToday: () => void }) {
  const [progress, setProgress] = useState(() => loadProgress(day));
  const [pattern, setPattern] = useState(() => progress.tests.at(-1)?.pattern ?? 0);
  const [helping, setHelping] = useState(() => !knowsHow());
  const [busy, setBusy] = useState(false);
  const [trouble, setTrouble] = useState<Trouble | null>(null);

  const known = [...puzzle.start, ...progress.tests.filter(({ pattern }) => !puzzle.start.some((example) => example.pattern === pattern))];
  const verdict = known.find((item) => item.pattern === pattern);
  const left = testsLeft(progress);
  const clues = cluesTaken(progress);
  const canAsk = clues < clueLimit && left >= clueCost;
  const stamping = progress.exam.length > 0;

  const keep = (next: Progress) => {
    setProgress(next);
    saveProgress(next);
  };

  const send = async <Answer,>(asked: Promise<{ answer: Answer } | { failed: Trouble }>, then: (answer: Answer) => void) => {
    setBusy(true);
    setTrouble(null);
    const reply = await asked;
    setBusy(false);
    if ("failed" in reply) setTrouble(reply.failed);
    else then(reply.answer);
  };

  const test = () => {
    if (busy || verdict || left === 0) return;
    send(askVerdict(day, pattern), ({ approved }) => {
      play("stamp", Number(approved));
      keep({ ...progress, tests: [...progress.tests, { pattern, approved }] });
    });
  };

  const takeClue = () => {
    if (busy || !canAsk) return;
    send(askClue(day, clues), ({ pattern }) => {
      play("stamp", 1);
      setPattern(pattern);
      keep({ ...progress, tests: [...progress.tests.filter((item) => item.pattern !== pattern), { pattern, approved: true, clue: true }] });
    });
  };

  const begin = () => {
    if (busy) return;
    send(askExam(day), ({ exam }) => keep({ ...progress, exam, stamps: exam.map(() => null) }));
  };

  const stamp = (index: number, approved: Stamp) => {
    play("stamp", Number(approved));
    keep({ ...progress, stamps: progress.stamps.map((current, at) => (at === index ? approved : current)) });
  };

  const finish = () => {
    if (busy || progress.stamps.includes(null)) return;
    send(handIn(day, progress.stamps), (result) => {
      const done = { ...progress, result };
      const passed = countRight(done) >= passMark;
      addToStanding(day, passed);
      play(passed ? "found" : "missed");
      keep(done);
    });
  };

  if (progress.result) return <Outcome number={puzzle.number} progress={progress} onToday={onToday} />;

  if (helping) {
    return (
      <HowTo
        onStart={() => {
          rememberHow();
          setHelping(false);
        }}
      />
    );
  }

  const howTo = (
    <button type="button" className="button quadrule-how" onClick={() => setHelping(true)}>
      How to play
    </button>
  );

  const note = trouble && (
    <p role="alert">
      {troubles[trouble]}{" "}
      {trouble === "closed" && (
        <button type="button" className="button" onClick={onToday}>
          Play today&apos;s rule
        </button>
      )}
    </p>
  );

  if (stamping) {
    return (
      <div className="quadrule scroll">
        <p>Now stamp these six by the same rule. Five right keeps your streak.</p>
        <ul className="quadrule-exam">
          {progress.exam.map((item, index) => (
            <li key={item}>
              <div role="img" aria-label={describe(item)}>
                <Tile pattern={item} />
              </div>
              <div className="quadrule-stamps" role="group" aria-label={`Pattern ${index + 1}`}>
                <button type="button" disabled={busy} aria-pressed={progress.stamps[index] === true} onClick={() => stamp(index, true)}>
                  Approve
                </button>
                <button type="button" disabled={busy} aria-pressed={progress.stamps[index] === false} onClick={() => stamp(index, false)}>
                  Reject
                </button>
              </div>
            </li>
          ))}
        </ul>
        {note}
        <div className="quadrule-foot">
          <button type="button" className="button button-main" disabled={busy || progress.stamps.includes(null)} onClick={finish}>
            Hand them in
          </button>
          {howTo}
        </div>
        <div className="quadrule-shelves quadrule-shelves-small">
          <Shelf approved known={known} />
          <Shelf approved={false} known={known} />
        </div>
      </div>
    );
  }

  return (
    <div className="quadrule scroll">
      <p>One secret rule decides which patterns get approved. Fill in some squares, test your pattern and work out the rule.</p>
      <div className="quadrule-desk">
        <div className="quadrule-draw">
          <Board pattern={pattern} onChange={setPattern} />
          <div className="quadrule-act">
            <p className="quadrule-verdict" aria-live="polite">
              {verdict ? (
                <span key={pattern} className="quadrule-stamp">
                  {verdictName(verdict.approved)}
                </span>
              ) : (
                <span>{busy ? "Checking" : left > 0 ? "Not tested" : "No tests left"}</span>
              )}
            </p>
            <button type="button" className="button button-main" disabled={busy || verdict !== undefined || left === 0} onClick={test}>
              Test it
            </button>
            <p>{testsIn(left)} left</p>
            <button type="button" className="button" disabled={busy || !canAsk} onClick={takeClue}>
              Get a clue
            </button>
            <p>{clues < clueLimit ? `Costs ${testsIn(clueCost)}` : "No clues left"}</p>
          </div>
        </div>
        <div className="quadrule-shelves">
          <p>The first two on each shelf are our examples. Pick any pattern to put it on the board.</p>
          <Shelf approved known={known} onPick={setPattern} />
          <Shelf approved={false} known={known} onPick={setPattern} />
        </div>
      </div>
      {note}
      <div className="quadrule-foot">
        <button type="button" className={left === 0 ? "button button-main" : "button"} disabled={busy} onClick={begin}>
          I know the rule
        </button>
        <p>You can&apos;t test again after this.</p>
        {howTo}
      </div>
    </div>
  );
}

function Day({ day, onToday }: { day: string; onToday: () => void }) {
  const reply = use(puzzleFor(day));
  if ("answer" in reply) return <Round day={day} puzzle={reply.answer} onToday={onToday} />;

  return (
    <div className="quadrule">
      <p role="alert">Today&apos;s rule didn&apos;t load. Check your connection and try again.</p>
      <div className="quadrule-foot">
        <button
          type="button"
          className="button button-main"
          onClick={() => {
            forgetPuzzle(day);
            onToday();
          }}
        >
          Try again
        </button>
      </div>
    </div>
  );
}

export function Quadrule() {
  const [visit, setVisit] = useState(() => ({ day: today(), count: 0 }));
  const startToday = () => setVisit({ day: today(), count: visit.count + 1 });

  return (
    <Suspense fallback={<p className="quadrule">Fetching today&apos;s rule</p>}>
      <Day key={visit.count} day={visit.day} onToday={startToday} />
    </Suspense>
  );
}
