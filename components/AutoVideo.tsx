"use client";

import { useCallback, useRef, useState } from "react";

type Props = {
  src: string;
  poster?: string;
  label: string;
  width: number;
  height: number;
  className?: string;
};

export function AutoVideo({ src, poster, label, width, height, className }: Props) {
  const video = useRef<HTMLVideoElement | null>(null);
  const visible = useRef(false);
  const held = useRef(false);
  const [paused, setPaused] = useState(false);

  const sync = () => {
    const element = video.current;
    if (!element) return;
    if (visible.current && !held.current) element.play().catch(() => {});
    else element.pause();
  };

  const attach = useCallback((element: HTMLVideoElement | null) => {
    video.current = element;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      held.current = true;
      setPaused(true);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.isIntersecting;
        sync();
      },
      { threshold: 0.15 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    held.current = !held.current;
    setPaused(held.current);
    sync();
  };

  return (
    <div className={className ? `media ${className}` : "media"} data-paused={paused ? "" : undefined}>
      <video
        ref={attach}
        src={src}
        poster={poster}
        width={width}
        height={height}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
        onClick={toggle}
      />
      <button type="button" className="media-toggle" onClick={toggle}>
        {paused ? "Play" : "Pause"}
      </button>
    </div>
  );
}
