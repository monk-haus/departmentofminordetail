"use client";

import { useImperativeHandle, useRef, useState } from "react";
import { useMountEffect } from "@/hooks/useMountEffect";
import { projects, settings } from "@/app/content";
import { showAddress } from "@/lib/address";
import { isCompact, prefersStill } from "@/lib/media";
import { boxOf, traceOutline } from "@/lib/outline";
import { loadPattern, patternImage, savePattern, themeFor, type Pattern } from "@/lib/pattern";
import { idAt, pageTitle, projectId } from "@/lib/routes";
import { play } from "@/lib/sound";
import { loadSpots, saveSpots, type Spots } from "@/lib/spots";
import { frontOf, iconColumn, menuHeight, windowsReducer, type Action, type Area, type Frame, type Win } from "@/lib/windows";
import { AppBody, appSize, appTitle } from "./apps";
import { Icons } from "./Icons";
import { MenuBar, type Menu } from "./MenuBar";
import { SystemContext } from "./system";
import { Window } from "./Window";

const area = (): Area => ({ w: window.innerWidth, h: window.innerHeight });

const fit = (id: string, count: number): Frame => {
  const { w, h } = area();
  const size = appSize(id);
  const width = Math.min(size.w, w - 24);
  const height = Math.min(size.h, h - menuHeight - 28);
  const room = { x: Math.max(0, w - iconColumn - width), y: Math.max(0, h - menuHeight - height) };
  const step = (count % 5) * 28;
  return {
    w: width,
    h: height,
    x: Math.round(Math.min(room.x * 0.4 + step, room.x)),
    y: Math.round(menuHeight + Math.min(room.y * 0.3 + step, room.y - 14)),
  };
};

const homeWindows = (): Win[] => {
  const { w, h } = area();
  const readme = { id: "readme", restore: null, z: 2 };
  if (isCompact()) return [{ id: "work", restore: null, z: 1, frame: fit("work", 0) }, { ...readme, frame: fit("readme", 0) }];
  if (w < 1080) return [{ ...readme, frame: fit("readme", 0) }];
  const usable = w - iconColumn;
  const width = Math.min(Math.round(usable * 0.62), 960);
  const left = Math.round((usable - Math.min(usable - 48, 1180)) / 2);
  const right = usable - left;
  const top = menuHeight + Math.round((h - menuHeight) * 0.05);
  return [
    {
      id: "work",
      restore: null,
      z: 1,
      frame: { x: right - width, y: top, w: width, h: Math.round((h - menuHeight) * 0.8) },
    },
    {
      ...readme,
      frame: { x: left, y: Math.round(h * 0.42), w: right - width - left + 14, h: Math.min(300, Math.round(h * 0.42)) },
    },
  ];
};

const openingWindows = (start: string): Win[] => {
  if (start === "readme") return homeWindows();
  const first = { id: start, frame: fit(start, 0), restore: null, z: 3 };
  if (isCompact() || start === "missing") return [first];
  if (start === "work") return homeWindows().map((win) => (win.id === "work" ? { ...win, z: 3 } : win));
  return [{ id: "work", frame: fit("work", 2), restore: null, z: 1 }, first];
};

const iconFor = (id: string) => {
  const icon = document.querySelector(`.icon-spot[data-id="${id.split(":")[0]}"] .icon`) ?? document.querySelector('.icon-spot[data-id="work"] .icon');
  return icon && boxOf(icon);
};

export type Remote = { show: (id: string) => void };

type Props = { start: string; remote: React.Ref<Remote>; onRestart: () => void; onSleep: () => void; onShutDown: () => void; asleep: boolean };

export function Desktop({ start, remote, onRestart, onSleep, onShutDown, asleep }: Props) {
  const [wins, setWins] = useState(() => openingWindows(start));
  const latest = useRef(wins);
  const [pattern, setPatternState] = useState(loadPattern);
  const [spots, setSpots] = useState(loadSpots);
  const latestSpots = useRef(spots);
  const trail = useRef<HTMLDivElement>(null);
  const front = frontOf(wins);

  const change = (action: Action) => {
    const next = windowsReducer(latest.current, action);
    if (next === latest.current) return false;
    latest.current = next;
    setWins(next);
    return true;
  };

  const dispatch = (action: Action) => {
    const known = latest.current.some((win) => "id" in action && win.id === action.id);
    if (change(action)) showAddress(frontOf(latest.current)?.id ?? "readme", action.type === "open" && !known);
  };

  const trace = async (from: Frame | null, to: Frame | null, leaving = false) => {
    if (!trail.current || !from || !to || prefersStill() || isCompact()) return;
    await traceOutline(trail.current, from, to, leaving ? "leaving" : "arriving");
  };

  const close = (win: Win) => {
    const home = iconFor(win.id);
    play("close");
    dispatch({ type: "close", id: win.id });
    trace(win.frame, home, true);
  };

  const closeFront = () => {
    const win = frontOf(latest.current);
    if (win) close(win);
  };

  const closeAll = () => {
    const closing = latest.current;
    play("close");
    dispatch({ type: "closeAll" });
    closing.forEach((win) => trace(win.frame, iconFor(win.id), true));
  };

  const zoom = async (id: string) => {
    const action: Action = { type: "zoom", id, area: area() };
    play("open");
    const frameIn = (wins: Win[]) => wins.find((win) => win.id === id)?.frame ?? null;
    await trace(frameIn(latest.current), frameIn(windowsReducer(latest.current, action)));
    dispatch(action);
  };

  useMountEffect(() => {
    const onBack = () => {
      const id = idAt(window.location.pathname);
      if (!id) return;
      if (isCompact()) change({ type: "closeAll" });
      change({ type: "open", id, frame: fit(id, latest.current.length) });
      document.title = pageTitle(id);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeFront();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onBack);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onBack);
    };
  });

  const placeIcons = (change: (spots: Spots) => Spots) => {
    play("drop");
    latestSpots.current = change(latestSpots.current);
    setSpots(latestSpots.current);
    saveSpots(latestSpots.current);
  };

  const tidy = () => {
    play("drop");
    dispatch({ type: "tidy", area: area() });
  };

  const setPattern = (next: Pattern) => {
    setPatternState(next);
    savePattern(next);
  };

  const open = async (id: string, from?: Element | null) => {
    const shown = latest.current.find((win) => win.id === id);
    const frame = shown?.frame ?? fit(id, latest.current.length);
    if (!shown) play("open");
    if (!shown) await trace(from ? boxOf(from) : iconFor(id), frame);
    dispatch({ type: "open", id, frame });
  };

  useImperativeHandle(remote, () => ({
    show: (id) => dispatch({ type: "open", id, frame: fit(id, latest.current.length) }),
  }));

  const menus: Menu[] = [
    {
      label: settings.title,
      mark: true,
      items: [
        { label: "About the studio", run: () => open("studio") },
        { label: "What we do", run: () => open("services") },
        ...(settings.instagram ? [{ label: "Instagram", run: () => void window.open(settings.instagram ?? "", "_blank", "noopener") }] : []),
        { label: "Quadrule", hint: "Daily", rule: true, run: () => open("quadrule") },
        { label: "Desktop pattern", run: () => open("pattern") },
      ],
    },
    {
      label: "File",
      items: [
        { label: "Contact", run: () => open("contact") },
        { label: "Open work", run: () => open("work") },
        { label: "Close window", hint: "Esc", rule: true, disabled: !front, run: closeFront },
        { label: "Close all", disabled: !front, run: closeAll },
      ],
    },
    {
      label: "Work",
      items: projects.map((project) => ({ label: project.name, run: () => open(projectId(project.slug)) })),
    },
    {
      label: "Special",
      items: [
        { label: "Tidy windows", disabled: !front || isCompact(), run: tidy },
        { label: "Tidy icons", disabled: Object.keys(spots).length === 0, run: () => placeIcons(() => ({})) },
        { label: "Sleep", rule: true, run: onSleep },
        { label: "Restart", run: onRestart },
        { label: "Shut down", run: onShutDown },
      ],
    },
  ];

  return (
    <SystemContext value={{ open, pattern, setPattern }}>
      <div className="desktop" style={{ ...themeFor(pattern.color), backgroundColor: pattern.color, backgroundImage: patternImage(pattern) }} inert={asleep}>
        <h1 className="unseen">{settings.title}</h1>
        <MenuBar menus={menus} onEmail={(from) => open("contact", from)} />
        <main className="surface">
          <Icons spots={spots} onMove={(id, spot) => placeIcons((current) => ({ ...current, [id]: spot }))} />
          {wins.map((win) => (
            <Window
              key={win.id}
              win={win}
              title={appTitle(win.id)}
              front={win.id === front?.id}
              onFocus={() => dispatch({ type: "focus", id: win.id })}
              onClose={() => close(win)}
              onZoom={() => zoom(win.id)}
              onPlace={(frame) => {
                play("drop");
                dispatch({ type: "place", id: win.id, frame });
              }}
            >
              <AppBody id={win.id} active={win.id === front?.id && !asleep} />
            </Window>
          ))}
        </main>
        <div ref={trail} />
      </div>
    </SystemContext>
  );
}
