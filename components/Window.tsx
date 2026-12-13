"use client";

import { useCallback, useRef } from "react";
import { clampFrame, type Frame, type Win } from "@/lib/windows";

type Props = {
  win: Win;
  title: string;
  front: boolean;
  onFocus: () => void;
  onClose: () => void;
  onZoom: () => void;
  onPlace: (frame: Frame) => void;
  children: React.ReactNode;
};

type Drag = { mode: "move" | "size"; startX: number; startY: number; frame: Frame };

const smallest = { w: 280, h: 200 };

const keepTextUnselected = (event: React.MouseEvent<HTMLElement>) => {
  if ((event.target as Element).closest("button")) return;
  event.preventDefault();
  event.currentTarget.closest<HTMLElement>(".window")?.focus({ preventScroll: true });
};

export function Window({ win, title, front, onFocus, onClose, onZoom, onPlace, children }: Props) {
  const outline = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const focusOnOpen = useCallback((element: HTMLElement | null) => element?.focus({ preventScroll: true }), []);

  const draw = (frame: Frame | null) => {
    const element = outline.current;
    if (!element) return;
    element.hidden = !frame;
    if (!frame) return;
    element.style.translate = `${frame.x}px ${frame.y}px`;
    element.style.width = `${frame.w}px`;
    element.style.height = `${frame.h}px`;
  };

  const start = (mode: Drag["mode"], event: React.PointerEvent) => {
    if (event.button !== 0 || (event.target as Element).closest("button")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { mode, startX: event.clientX, startY: event.clientY, frame: win.frame };
  };

  const move = (event: React.PointerEvent) => {
    const current = drag.current;
    if (!current) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    if (Math.abs(dx) + Math.abs(dy) < 3 && current.frame === win.frame) return;
    const area = { w: window.innerWidth, h: window.innerHeight };
    current.frame =
      current.mode === "move"
        ? clampFrame({ ...win.frame, x: win.frame.x + dx, y: win.frame.y + dy }, area)
        : { ...win.frame, w: Math.max(smallest.w, win.frame.w + dx), h: Math.max(smallest.h, win.frame.h + dy) };
    draw(current.frame);
  };

  const end = () => {
    const current = drag.current;
    drag.current = null;
    draw(null);
    if (current && current.frame !== win.frame) onPlace(current.frame);
  };

  const cancel = () => {
    drag.current = null;
    draw(null);
  };

  return (
    <>
      <section
        ref={focusOnOpen}
        tabIndex={-1}
        className="window"
        data-front={front ? "" : undefined}
        data-app={win.id.split(":")[0]}
        aria-label={title}
        style={{ left: win.frame.x, top: win.frame.y, width: win.frame.w, height: win.frame.h, zIndex: win.z }}
        onPointerDownCapture={onFocus}
        onFocusCapture={onFocus}
      >
        <header
          className="title-bar"
          onMouseDown={keepTextUnselected}
          onPointerDown={(event) => start("move", event)}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={cancel}
          onDoubleClick={(event) => !(event.target as Element).closest("button") && onZoom()}
        >
          <button type="button" className="title-button title-close" onClick={onClose} aria-label={`Close ${title}`} />
          <h2 className="title-text">{title}</h2>
          <button type="button" className="title-button title-zoom" onClick={onZoom} aria-label={`Resize ${title}`} />
        </header>
        <div className="window-body">{children}</div>
        <div
          className="grip"
          onMouseDown={keepTextUnselected}
          onPointerDown={(event) => start("size", event)}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={cancel}
          aria-hidden="true"
        />
      </section>
      <div ref={outline} className="outline" hidden />
    </>
  );
}
