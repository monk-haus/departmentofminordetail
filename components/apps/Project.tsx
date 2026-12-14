import { useCallback, useState } from "react";
import { projects, type Clip, type Picture, type Project as ProjectType } from "@/app/content";
import { drawDithered, loadImage, prefersStill, smallest } from "@/lib/media";
import { projectId } from "@/lib/routes";
import { hush, play } from "@/lib/sound";
import { OpenLink } from "../OpenLink";
import { Switch } from "./Work";

const stages = [20, 40, 80, 160, 320];
const stageTime = 110;

function Developing({ picture, onDone }: { picture: Picture; onDone: () => void }) {
  const develop = useCallback(
    (canvas: HTMLCanvasElement | null) => {
      if (!canvas) return;
      const timers: ReturnType<typeof setTimeout>[] = [];
      let gone = false;
      loadImage(smallest(picture)).then((image) => {
        if (gone) return;
        play("drive");
        stages.forEach((width, index) =>
          timers.push(setTimeout(() => drawDithered(canvas, image, width, Math.round(width * 0.625)), index * stageTime)),
        );
        timers.push(setTimeout(onDone, stages.length * stageTime + 120));
      }, onDone);
      return () => {
        gone = true;
        hush("drive");
        timers.forEach(clearTimeout);
      };
    },
    [picture, onDone],
  );
  return <canvas ref={develop} className="developing" aria-hidden="true" />;
}

type VideoProps = { clip: Clip; poster?: string; playing: boolean; label: string };

function Video({ clip, poster, playing, label }: VideoProps) {
  const run = useCallback(
    (video: HTMLVideoElement | null) => {
      if (!video || !playing) return;
      video.play().catch(() => {});
      return () => video.pause();
    },
    [playing],
  );
  return <video ref={run} src={clip.src} poster={poster} muted loop playsInline preload="metadata" aria-label={label} />;
}

type View = "Desktop" | "Phone" | "Pages";

export function Project({ project, active }: { project: ProjectType; active: boolean }) {
  const [view, setView] = useState<View>("Desktop");
  const [held, setHeld] = useState(prefersStill);
  const [developed, setDeveloped] = useState(prefersStill);
  const finish = useCallback(() => setDeveloped(true), []);
  const views: View[] = ["Desktop", ...(project.phone ? (["Phone"] as const) : []), ...(project.gallery.length ? (["Pages"] as const) : [])];
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const playing = active && !held && developed;

  return (
    <div className="pane">
      <div className="toolbar">
        <Switch options={views} value={view} onChange={setView} label="View" />
        {view !== "Pages" && (
          <button type="button" className="button" onClick={() => setHeld(!held)}>
            {held ? "Play" : "Pause"}
          </button>
        )}
      </div>
      <div className="scroll">
        <div className="stage" data-view={view}>
          {view === "Desktop" && (
            <Video clip={project.screen} poster={project.cover.src} playing={playing} label={`${project.name} on a desktop screen`} />
          )}
          {view === "Phone" && project.phone && (
            <Video clip={project.phone} poster={project.phonePoster?.src} playing={playing} label={`${project.name} on a phone`} />
          )}
          {view === "Pages" &&
            project.gallery.map((item) =>
              item.kind === "image" ? (
                <img key={item.key} src={item.src} srcSet={item.srcSet} sizes="820px" width={item.width} height={item.height} alt={item.alt} loading="lazy" />
              ) : (
                <Video key={item.key} clip={item} playing={active && !held} label={project.name} />
              ),
            )}
          {!developed && <Developing picture={project.cover} onDone={finish} />}
        </div>
        <div className="document">
          <p className="lead">{project.summary}</p>
          {project.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p>{project.role}.</p>
          <div className="actions">
            <a className="button button-main" href={project.url} target="_blank" rel="noopener">
              Visit {project.domain}
            </a>
            <OpenLink id={projectId(next.slug)} className="button">
              Next: {next.name}
            </OpenLink>
          </div>
        </div>
      </div>
    </div>
  );
}
