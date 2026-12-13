import { useState } from "react";
import { projects } from "@/app/content";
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
                <Dithered picture={project.cover} width={192} height={120} />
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
