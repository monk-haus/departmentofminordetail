"use client";

import { useRef, useState } from "react";
import { useMountEffect } from "@/hooks/useMountEffect";

type Cell = {
  x: number;
  y: number;
  on: boolean;
  drawn: boolean;
  angle: number;
  dx: number;
  dy: number;
  va: number;
  vx: number;
  vy: number;
};

type Mode = "nudge" | "draw";

type Api = {
  setText: (text: string) => void;
  setFine: (fine: boolean) => void;
  tidy: () => void;
};

const INK = "#121212";
const QUIET = "#cfcdc8";
const DEFAULT_TEXT = "Minor Detail";

export function Playground() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const api = useRef<Api | null>(null);
  const modeRef = useRef<Mode>("nudge");
  const [mode, setMode] = useState<Mode>("nudge");
  const [fine, setFine] = useState(true);
  const [text, setText] = useState(DEFAULT_TEXT);

  useMountEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cells: Cell[] = [];
    let columns = 0;
    let rows = 0;
    let size = 0;
    let pitch = 0;
    let word = DEFAULT_TEXT;
    let fineGrid = true;
    let frame = 0;
    let visible = false;
    let ripples: { x: number; y: number; start: number }[] = [];
    const pointer = { x: -9999, y: -9999, active: false, down: false };

    const maskFor = (value: string) => {
      const mask = document.createElement("canvas");
      mask.width = columns;
      mask.height = rows;
      const ink = mask.getContext("2d");
      if (!ink) return new Uint8ClampedArray(columns * rows * 4);
      const family = getComputedStyle(document.documentElement).getPropertyValue("--font-host") || "sans-serif";
      const label = value.trim() || " ";
      const words = label.split(/\s+/);
      const layouts = [[label]];
      if (words.length > 1) {
        let best: string[] = [label];
        let widest = Infinity;
        for (let cut = 1; cut < words.length; cut++) {
          const lines = [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
          ink.font = `700 100px ${family}`;
          const width = Math.max(...lines.map((line) => ink.measureText(line).width));
          if (width < widest) {
            widest = width;
            best = lines;
          }
        }
        layouts.push(best);
      }
      const sizeFor = (lines: string[]) => {
        ink.font = `700 100px ${family}`;
        const width = Math.max(...lines.map((line) => ink.measureText(line).width));
        return Math.min((rows * 0.86) / lines.length, (100 * columns * 0.92) / width);
      };
      const lines = layouts.reduce((current, next) => (sizeFor(next) > sizeFor(current) * 1.15 ? next : current));
      const fontSize = sizeFor(lines);
      ink.font = `700 ${fontSize}px ${family}`;
      ink.textBaseline = "middle";
      ink.fillStyle = "#000";
      lines.forEach((line, index) => {
        const y = rows / 2 + (index - (lines.length - 1) / 2) * fontSize * 0.98 + fontSize * 0.04;
        ink.fillText(line, (columns - ink.measureText(line).width) / 2, y);
      });
      return ink.getImageData(0, 0, columns, rows).data;
    };

    const applyText = (spin: boolean) => {
      const data = maskFor(word);
      cells.forEach((cell, index) => {
        const on = data[index * 4 + 3] > 110;
        if (spin && on !== cell.on) cell.va += 0.5 + Math.random() * 0.3;
        cell.on = on;
      });
    };

    const layout = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = element.clientWidth;
      const height = element.clientHeight;
      element.width = width * ratio;
      element.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const narrow = width < 700;
      const medium = width < 1000;
      const dense = fineGrid || width < 900;
      pitch = dense ? (narrow ? 7 : medium ? 8.5 : 11) : medium ? 14 : 18;
      size = dense ? (narrow ? 3.6 : medium ? 4 : 5) : medium ? 7.5 : 9;
      columns = Math.floor(width / pitch);
      rows = Math.floor(height / pitch);
      const offsetX = (width - (columns - 1) * pitch) / 2;
      const offsetY = (height - (rows - 1) * pitch) / 2;
      cells = [];
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          cells.push({ x: offsetX + column * pitch, y: offsetY + row * pitch, on: false, drawn: false, angle: 0, dx: 0, dy: 0, va: 0, vx: 0, vy: 0 });
        }
      }
      applyText(false);
      draw();
    };

    const draw = () => {
      context.clearRect(0, 0, element.clientWidth, element.clientHeight);
      for (const cell of cells) {
        context.fillStyle = cell.on || cell.drawn ? INK : QUIET;
        if (cell.angle === 0 && cell.dx === 0 && cell.dy === 0) {
          context.fillRect(cell.x - size / 2, cell.y - size / 2, size, size);
          continue;
        }
        context.save();
        context.translate(cell.x + cell.dx, cell.y + cell.dy);
        context.rotate(cell.angle);
        context.fillRect(-size / 2, -size / 2, size, size);
        context.restore();
      }
    };

    const paint = () => {
      const reach = pitch * 1.6;
      for (const cell of cells) {
        if (Math.hypot(cell.x - pointer.x, cell.y - pointer.y) < reach && !cell.drawn) {
          cell.drawn = true;
          cell.va += 0.4;
        }
      }
    };

    const step = (now: number) => {
      frame = 0;
      let moving = false;
      const radius = pitch * 9;
      ripples = ripples.filter((ripple) => now - ripple.start < 1600);
      for (const cell of cells) {
        if (pointer.active && modeRef.current === "nudge") {
          const ox = cell.x - pointer.x;
          const oy = cell.y - pointer.y;
          const distance = Math.hypot(ox, oy);
          if (distance < radius) {
            const force = 1 - distance / radius;
            cell.va += force * 0.09;
            cell.vx += (ox / (distance || 1)) * force * 0.9;
            cell.vy += (oy / (distance || 1)) * force * 0.9;
          }
        }
        for (const ripple of ripples) {
          const front = ((now - ripple.start) / 1000) * 900;
          const distance = Math.hypot(cell.x - ripple.x, cell.y - ripple.y);
          if (Math.abs(distance - front) < pitch * 1.2) {
            const fade = 1 - (now - ripple.start) / 1600;
            cell.va += 0.12 * fade;
            cell.vy -= 0.6 * fade;
          }
        }
        cell.va += -cell.angle * 0.035;
        cell.vx += -cell.dx * 0.05;
        cell.vy += -cell.dy * 0.05;
        cell.va *= 0.86;
        cell.vx *= 0.82;
        cell.vy *= 0.82;
        cell.angle += cell.va;
        cell.dx += cell.vx;
        cell.dy += cell.vy;
        if (Math.abs(cell.angle) < 0.002 && Math.abs(cell.va) < 0.002) {
          cell.angle = 0;
          cell.va = 0;
        } else moving = true;
        if (Math.abs(cell.dx) < 0.05 && Math.abs(cell.vx) < 0.05) {
          cell.dx = 0;
          cell.vx = 0;
        } else moving = true;
        if (Math.abs(cell.dy) < 0.05 && Math.abs(cell.vy) < 0.05) {
          cell.dy = 0;
          cell.vy = 0;
        } else moving = true;
      }
      draw();
      if ((moving || pointer.active || ripples.length) && visible) frame = requestAnimationFrame(step);
    };

    const wake = () => {
      if (still) {
        draw();
        return;
      }
      if (!frame && visible) frame = requestAnimationFrame(step);
    };

    const locate = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };

    const move = (event: PointerEvent) => {
      locate(event);
      pointer.active = true;
      if (pointer.down && modeRef.current === "draw") paint();
      wake();
    };

    const press = (event: PointerEvent) => {
      locate(event);
      pointer.down = true;
      if (modeRef.current === "draw") paint();
      else ripples.push({ x: pointer.x, y: pointer.y, start: performance.now() });
      wake();
    };

    const release = () => {
      pointer.down = false;
    };

    const leave = () => {
      pointer.active = false;
      pointer.down = false;
      wake();
    };

    api.current = {
      setText: (value) => {
        word = value;
        applyText(true);
        wake();
      },
      setFine: (value) => {
        fineGrid = value;
        layout();
      },
      tidy: () => {
        for (const cell of cells) {
          if (cell.drawn) cell.va += 0.4;
          cell.drawn = false;
        }
        word = DEFAULT_TEXT;
        applyText(true);
        wake();
      },
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    const resize = new ResizeObserver(layout);

    document.fonts.ready.then(layout);
    resize.observe(element);
    observer.observe(element);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerdown", press);
    element.addEventListener("pointerup", release);
    element.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerdown", press);
      element.removeEventListener("pointerup", release);
      element.removeEventListener("pointerleave", leave);
      api.current = null;
    };
  });

  const chooseMode = (next: Mode) => {
    modeRef.current = next;
    setMode(next);
  };

  return (
    <div className="playground">
      <canvas ref={canvas} className="playground-canvas" data-mode={mode} role="img" aria-label={text || DEFAULT_TEXT} />
      <div className="row playground-controls">
        <label className="playground-field">
          <span className="playground-label">Type</span>
          <input
            type="text"
            value={text}
            maxLength={16}
            spellCheck={false}
            aria-label="Text drawn in squares"
            onChange={(event) => {
              setText(event.target.value);
              api.current?.setText(event.target.value);
            }}
          />
        </label>
        <div className="playground-group" role="group" aria-label="Pointer">
          <button type="button" aria-pressed={mode === "nudge"} onClick={() => chooseMode("nudge")}>
            Nudge
          </button>
          <button type="button" aria-pressed={mode === "draw"} onClick={() => chooseMode("draw")}>
            Draw
          </button>
        </div>
        <div className="playground-group" role="group" aria-label="Grid">
          <button
            type="button"
            aria-pressed={fine}
            onClick={() => {
              setFine(true);
              api.current?.setFine(true);
            }}
          >
            Fine
          </button>
          <button
            type="button"
            aria-pressed={!fine}
            onClick={() => {
              setFine(false);
              api.current?.setFine(false);
            }}
          >
            Coarse
          </button>
        </div>
        <button
          type="button"
          className="playground-tidy"
          onClick={() => {
            setText(DEFAULT_TEXT);
            api.current?.tidy();
          }}
        >
          Tidy up
        </button>
      </div>
    </div>
  );
}
