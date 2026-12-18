import { useState } from "react";
import { projects, type Project } from "@/app/content";
import { prefersStill } from "@/lib/media";
import { projectId } from "@/lib/routes";
import { Dithered } from "../Dithered";
import { OpenLink } from "../OpenLink";

const views = ["Pictures", "List"] as const;

export function Work() {
  const [view, setView] = useState<(typeof views)[number]>("Pictures");
  return (
    <div className="pane">
      <div className="toolbar">
        <span>{projects.length} items</span>
        <Switch options={views} value={view} onChange={setView} label="View" />
      </div>
      {view === "Pictures" ? (
        <ul className="pictures scroll">
          {projects.map((project) => (
            <li key={project.slug}>
              <OpenLink id={projectId(project.slug)} className="picture">
                <Cover project={project} />
                <span className="picture-name">{project.name}</span>
              </OpenLink>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="list scroll">
          {projects.map((project) => (
            <li key={project.slug}>
              <OpenLink id={projectId(project.slug)} className="list-row">
                <span>{project.name}</span>
                <span>{project.kind}</span>
                <span className="list-domain">{project.domain}</span>
              </OpenLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Cover({ project }: { project: Project }) {
  const [moving, setMoving] = useState(false);
  const wake = (event: React.PointerEvent) => event.pointerType === "mouse" && !prefersStill() && setMoving(true);
  return (
    <span className="cover" onPointerEnter={wake} onPointerLeave={() => setMoving(false)}>
      <Dithered picture={project.cover} width={192} height={120} sizes="(max-width: 759px) 45vw, 300px">
        {moving && <video src={project.screen.src} muted loop playsInline autoPlay preload="auto" aria-hidden="true" />}
      </Dithered>
    </span>
  );
}

type SwitchProps<T extends string> = { options: readonly T[]; value: T; onChange: (value: T) => void; label: string };

export function Switch<T extends string>({ options, value, onChange, label }: SwitchProps<T>) {
  return (
    <div className="switch" role="group" aria-label={label}>
      {options.map((option) => (
        <button key={option} type="button" aria-pressed={option === value} onClick={() => onChange(option)}>
          {option}
        </button>
      ))}
    </div>
  );
}
