import { founder } from "@/lib/intro/founder";
import { things } from "@/lib/intro/things";
import { appTitle } from "./apps";

type Props = {
  canvas: React.Ref<HTMLCanvasElement>;
  objects: React.Ref<HTMLDivElement>;
  computer: React.Ref<HTMLButtonElement>;
  label: string;
  hint?: string;
  onEnter: () => void;
  onPick: (id: string) => void;
};

const meetFounder = (figure: HTMLElement) => {
  if (figure.hasAttribute("data-out")) window.open(founder.url, "_blank", "noopener");
  else figure.focus({ preventScroll: true });
};

export function Desk({ canvas, objects, computer, label, hint, onEnter, onPick }: Props) {
  return (
    <div className="intro">
      <canvas ref={canvas} className="intro-scene" aria-hidden="true" />
      <button ref={computer} type="button" className="intro-enter" onClick={onEnter} aria-label={label} />
      <div ref={objects} className="things">
        {things.map(({ id }) => (
          <button key={id} type="button" className="thing" data-thing={id} aria-label={id === founder.id ? founder.label : undefined} onClick={(event) => (id === founder.id ? meetFounder(event.currentTarget) : onPick(id))}>
            {id !== founder.id && <span className="thing-name">{appTitle(id)}</span>}
          </button>
        ))}
      </div>
      {hint && <p className="intro-hint">{hint}</p>}
    </div>
  );
}
