"use client";

import Link from "next/link";
import { useRef } from "react";
import type { Project } from "@/app/content";

type Props = {
  project: Project;
  live?: boolean;
  focus?: boolean;
  linked?: boolean;
};

export function WorkCard({ project, live = false, focus = false, linked = true }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const hovered = useRef(false);
  const centred = useRef(false);

  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const sync = () => {
    const playing = live || hovered.current || centred.current;
    frame.current?.toggleAttribute("data-active", playing);
    if (playing && !reduced()) video.current?.play().catch(() => {});
    else video.current?.pause();
  };

  const watch = (element: HTMLElement | null) => {
    if (!element) return;
    const followsScroll = focus || window.matchMedia("(hover: none)").matches;
    if (!live && !followsScroll) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        centred.current = followsScroll ? entry.isIntersecting : false;
        if (live) {
          if (entry.isIntersecting) sync();
          else video.current?.pause();
          return;
        }
        sync();
      },
      followsScroll && !live ? { rootMargin: "-42% 0px -42% 0px" } : undefined,
    );
    observer.observe(element);
    return () => observer.disconnect();
  };

  const enter = () => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    hovered.current = true;
    sync();
  };

  const leave = () => {
    hovered.current = false;
    sync();
  };

  const card = (
    <div ref={frame} className="card-media" data-active={live ? "" : undefined}>
      <img className="card-image" src={project.cover.src} srcSet={project.cover.srcSet} sizes="(max-width: 899px) 100vw, 75vw" alt={project.cover.alt} width={project.cover.width} height={project.cover.height} loading="lazy" />
      <div className="card-screen">
        <video
          ref={video}
          src={project.screen.src}
          width={1440}
          height={900}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
        />
        <span className="corner corner-tl" aria-hidden="true" />
        <span className="corner corner-tr" aria-hidden="true" />
        <span className="corner corner-bl" aria-hidden="true" />
        <span className="corner corner-br" aria-hidden="true" />
      </div>
    </div>
  );

  if (!linked) {
    return (
      <figure ref={watch} className="card">
        {card}
      </figure>
    );
  }

  return (
    <Link ref={watch} href={`/work/${project.slug}`} className="card" onMouseEnter={enter} onMouseLeave={leave} onFocus={enter} onBlur={leave}>
      {card}
      <span className="card-caption">
        <span className="card-name">{project.name}</span>
        <span className="card-kind">{project.kind}</span>
      </span>
    </Link>
  );
}
