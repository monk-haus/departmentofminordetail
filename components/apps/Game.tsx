import { useState } from "react";
import { play } from "@/lib/sound";

type Round = { level: number; side: number; odd: number; x: number; y: number };

const chances = 3;
const randomSign = () => (Math.random() < 0.5 ? -1 : 1);

const roundFor = (level: number): Round => {
  const side = Math.min(4 + Math.floor(level / 2), 9);
  const shift = Math.max(22 - level * 2, 5);
  const sideways = Math.random() < 0.5;
  return {
    level,
    side,
    odd: Math.floor(Math.random() * side * side),
    x: sideways ? shift * randomSign() : 0,
    y: sideways ? 0 : shift * randomSign(),
  };
};

export function Game() {
  const [round, setRound] = useState(() => roundFor(0));
  const [misses, setMisses] = useState(0);
  const over = misses === chances;

  const choose = (index: number) => {
    if (over) return;
    play(index === round.odd ? "found" : "missed");
    if (index === round.odd) setRound(roundFor(round.level + 1));
    else setMisses(misses + 1);
  };

  const restart = () => {
    setRound(roundFor(0));
    setMisses(0);
  };

  return (
    <div className="game">
      <p>One square is out of place. Find it.</p>
      <div className="game-area">
        <div className="game-board" data-over={over ? "" : undefined} style={{ gridTemplateColumns: `repeat(${round.side}, 1fr)` }}>
        {Array.from({ length: round.side ** 2 }, (_, index) => (
          <button
            key={`${round.level}-${index}`}
            type="button"
            aria-label={`Row ${Math.floor(index / round.side) + 1}, column ${(index % round.side) + 1}`}
            data-odd={over && index === round.odd ? "" : undefined}
            onClick={() => choose(index)}
          >
            <span style={index === round.odd ? { translate: `${round.x}% ${round.y}%` } : undefined} />
          </button>
        ))}
        </div>
      </div>
      <div className="game-foot" aria-live="polite">
        <span>
          Found {round.level}
        </span>
        {over ? (
          <button type="button" className="button button-main" onClick={restart}>
            Look again
          </button>
        ) : (
          <span>
            {chances - misses} {chances - misses === 1 ? "chance" : "chances"} left
          </span>
        )}
      </div>
    </div>
  );
}
