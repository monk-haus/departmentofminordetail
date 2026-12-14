import { useState } from "react";
import { play } from "@/lib/sound";

const scraps = ["Static mockup", "Hand-off document", "Template"];

export function Trash() {
  const [emptied, setEmptied] = useState(false);
  const empty = () => {
    play("empty");
    setEmptied(true);
  };

  return (
    <div className="pane">
      <ul className="list scroll">
        {!emptied &&
          scraps.map((scrap) => (
            <li key={scrap} className="list-item">
              {scrap}
            </li>
          ))}
      </ul>
      <div className="document trash-note">
        <p>{emptied ? "Nothing in here." : "We build the real thing early, so we never needed these."}</p>
        <div className="actions">
          <button type="button" className="button" disabled={emptied} onClick={empty}>
            Empty trash
          </button>
        </div>
      </div>
    </div>
  );
}
