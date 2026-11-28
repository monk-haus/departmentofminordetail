"use client";

import { useRef, useState } from "react";
import { useMountEffect } from "@/hooks/useMountEffect";

type Cell = { x: number; y: number };

const INK = "#121212";
const QUIET = "#cfcdc8";

export function LostDetail() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stray = useRef<HTMLButtonElement>(null);
  const solve = useRef<() => void>(() => {});
  const [solved, setSolved] = useState(false);

  useMountEffect(() => {
    const element = canvas.current;
    const holder = stage.current;
    const piece = stray.current;
    const context = element?.getContext("2d");
    if (!element || !holder || !piece || !context) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let ink: Cell[] = [];
    let quiet: Cell[] = [];
    let slot: Cell = { x: 0, y: 0 };
    let size = 6;
    let pitch = 14;
    let done = false;
    let wave = -1;
    let frame = 0;
    const position = { x: 0, y: 0 };
    const drag = { active: false, offsetX: 0, offsetY: 0 };

    const place = (x: number, y: number) => {
      position.x = x;
      position.y = y;
      piece.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const draw = (now = 0) => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      context.clearRect(0, 0, width, height);
      context.fillStyle = QUIET;
      for (const cell of quiet) context.fillRect(cell.x - size / 2, cell.y - size / 2, size, size);
      context.fillStyle = INK;
      for (const cell of ink) {
        let s = size;
        if (wave >= 0) {
          const distance = Math.hypot(cell.x - slot.x, cell.y - slot.y);
          const front = (now - wave) * 0.9;
          const offset = front - distance;
          if (offset > 0 && offset < 120) s = size * (1 + 0.6 * Math.sin((offset / 120) * Math.PI));
        }
        context.fillRect(cell.x - s / 2, cell.y - s / 2, s, s);
      }
      if (!done) {
        context.strokeStyle = INK;
        context.lineWidth = 1.5;
        context.strokeRect(slot.x - size / 2 + 0.75, slot.y - size / 2 + 0.75, size - 1.5, size - 1.5);
      }
    };

    const animateWave = (now: number) => {
      draw(now);
      if (now - wave < 1800) frame = requestAnimationFrame(animateWave);
      else {
        wave = -1;
        draw();
      }
    };

    const layout = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = element.clientWidth;
      const height = element.clientHeight;
      element.width = width * ratio;
      element.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const narrow = width < 700;
      pitch = narrow ? 10 : 15;
      size = narrow ? 5 : 8;
      const columns = Math.floor(width / pitch);
      const rows = Math.floor(height / pitch);
      const mask = document.createElement("canvas");
      mask.width = columns;
      mask.height = rows;
      const ctx = mask.getContext("2d");
      if (!ctx) return;
      const family = getComputedStyle(document.documentElement).getPropertyValue("--font-host") || "sans-serif";
      let fontSize = rows * 1.1;
      ctx.font = `700 ${fontSize}px ${family}`;
      const measured = ctx.measureText("404").width;
      if (measured > columns * 0.7) fontSize *= (columns * 0.7) / measured;
      ctx.font = `700 ${fontSize}px ${family}`;
      ctx.textBaseline = "middle";
      ctx.fillText("404", (columns - ctx.measureText("404").width) / 2, rows / 2 + fontSize * 0.05);
      const data = ctx.getImageData(0, 0, columns, rows).data;
      const offsetX = (width - (columns - 1) * pitch) / 2;
      const offsetY = (height - (rows - 1) * pitch) / 2;
      ink = [];
      quiet = [];
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const cell = { x: offsetX + column * pitch, y: offsetY + row * pitch };
          if (data[(row * columns + column) * 4 + 3] > 110) ink.push(cell);
          else quiet.push(cell);
        }
      }
      const centre = { x: width * 0.5, y: height * 0.42 };
      const sorted = [...ink].sort((a, b) => Math.hypot(a.x - centre.x, a.y - centre.y) - Math.hypot(b.x - centre.x, b.y - centre.y));
      slot = sorted[Math.floor(sorted.length * 0.12)] ?? sorted[0];
      if (!done) ink = ink.filter((cell) => cell !== slot);
      piece.style.setProperty("--piece", `${size}px`);
      if (done) place(slot.x, slot.y);
      else place(width * (narrow ? 0.82 : 0.86), height * (narrow ? 0.88 : 0.78));
      draw();
    };

    const finish = () => {
      if (done) return;
      done = true;
      piece.setAttribute("data-solved", "");
      piece.tabIndex = -1;
      piece.blur();
      place(slot.x, slot.y);
      ink.push(slot);
      setSolved(true);
      if (still) draw();
      else {
        wave = performance.now();
        frame = requestAnimationFrame(animateWave);
      }
    };
    solve.current = finish;

    const down = (event: PointerEvent) => {
      if (done) return;
      drag.active = true;
      drag.offsetX = event.clientX - position.x;
      drag.offsetY = event.clientY - position.y;
      piece.setPointerCapture(event.pointerId);
      piece.setAttribute("data-dragging", "");
    };

    const move = (event: PointerEvent) => {
      if (!drag.active) return;
      const rect = holder.getBoundingClientRect();
      place(
        Math.min(Math.max(event.clientX - drag.offsetX, 0), rect.width),
        Math.min(Math.max(event.clientY - drag.offsetY, 0), rect.height),
      );
      piece.toggleAttribute("data-near", Math.hypot(position.x - slot.x, position.y - slot.y) < pitch * 2);
    };

    const up = () => {
      if (!drag.active) return;
      drag.active = false;
      piece.removeAttribute("data-dragging");
      piece.removeAttribute("data-near");
      if (Math.hypot(position.x - slot.x, position.y - slot.y) < pitch * 2) finish();
    };

    const resize = new ResizeObserver(layout);
    document.fonts.ready.then(layout);
    resize.observe(element);
    piece.addEventListener("pointerdown", down);
    piece.addEventListener("pointermove", move);
    piece.addEventListener("pointerup", up);
    piece.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      piece.removeEventListener("pointerdown", down);
      piece.removeEventListener("pointermove", move);
      piece.removeEventListener("pointerup", up);
      piece.removeEventListener("pointercancel", up);
    };
  });

  return (
    <div className="lost">
      <div ref={stage} className="lost-stage">
        <canvas ref={canvas} className="lost-canvas" role="img" aria-label="The number 404 drawn in small squares, with one square missing" />
        <button
          ref={stray}
          type="button"
          className="lost-piece"
          aria-label="The missing square. Press Enter to put it back."
          onClick={(event) => {
            if (event.detail === 0) solve.current();
          }}
        >
          <span className="lost-piece-square" aria-hidden="true" />
        </button>
      </div>
      <p className="lost-status" aria-live="polite">
        {solved ? "Everything is in its place." : "One square has wandered off. Drag it back into the gap."}
      </p>
    </div>
  );
}
