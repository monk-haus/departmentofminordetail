import { things } from "@/lib/intro/things";
import { appTitle } from "./apps";

type Props = {
  canvas: React.Ref<HTMLCanvasElement>;
  objects: React.Ref<HTMLDivElement>;
  label: string;
  hint?: string;
  onEnter: () => void;
  onPick: (id: string) => void;
};

export function Desk({ canvas, objects, label, hint, onEnter, onPick }: Props) {
  return (
    <div className="intro">
      <canvas ref={canvas} className="intro-scene" aria-hidden="true" />
      <button type="button" className="intro-enter" onClick={onEnter} aria-label={label} />
      <div ref={objects} className="things">
        {things.map(({ id }) => (
          <button key={id} type="button" className="thing" data-thing={id} onClick={() => onPick(id)}>
            <span className="thing-name">{appTitle(id)}</span>
          </button>
        ))}
      </div>
      {hint && <p className="intro-hint">{hint}</p>}
    </div>
  );
}
