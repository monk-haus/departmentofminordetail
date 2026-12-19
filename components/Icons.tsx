"use client";

import { useRef, useState } from "react";
import { useMountEffect } from "@/hooks/useMountEffect";
import { loadSpots, type Spot, type Spots } from "@/lib/spots";
import { menuHeight } from "@/lib/windows";
import { appTitle, iconGroups } from "./apps";
import { OpenLink } from "./OpenLink";
import { PixelIcon } from "./PixelIcon";

type Drag = { id: string; pointer: Spot; from: Spot; box: DOMRect; to: Spot; moved: boolean };
type Props = { spots: Spots; onMove: (id: string, spot: Spot) => void };

const threshold = 5;
const home: Spot = { x: 0, y: 0 };

const between = (value: number, low: number, high: number) => Math.round(Math.max(low, Math.min(value, high)));

const translate = ({ x, y }: Spot) => `${x}px ${y}px`;

export function Icons({ spots, onMove }: Props) {
  const list = useRef<HTMLElement>(null);
  const drag = useRef<Drag | null>(null);

  const [strays, setStrays] = useState<string[]>([]);

  const spotOf = (id: string) => (strays.includes(id) ? home : (spots[id] ?? home));

  useMountEffect(() => {
    const findStrays = () => {
      const column = list.current?.getBoundingClientRect();
      if (!column) return;
      const saved = loadSpots();
      const items = [...(list.current?.querySelectorAll<HTMLElement>(".icon-spot") ?? [])];
      const outside = items.filter((item) => {
        const spot = saved[item.dataset.id ?? ""];
        if (!spot) return false;
        const left = column.left + item.offsetLeft + spot.x;
        const top = column.top + item.offsetTop + spot.y;
        return (
          left < -1 ||
          top < menuHeight - 1 ||
          left + item.offsetWidth > window.innerWidth + 1 ||
          top + item.offsetHeight > window.innerHeight + 1
        );
      });
      setStrays(outside.map((item) => item.dataset.id ?? ""));
    };
    findStrays();
    window.addEventListener("resize", findStrays);
    return () => window.removeEventListener("resize", findStrays);
  });

  const start = (event: React.PointerEvent<HTMLElement>, id: string) => {
    drag.current = null;
    const icon = (event.target as Element).closest(".icon");
    if (event.button !== 0 || !icon) return;
    icon.setPointerCapture(event.pointerId);
    const from = spotOf(id);
    drag.current = {
      id,
      from,
      to: from,
      pointer: { x: event.clientX, y: event.clientY },
      box: event.currentTarget.getBoundingClientRect(),
      moved: false,
    };
  };

  const move = (event: React.PointerEvent<HTMLElement>) => {
    const current = drag.current;
    if (!current || event.buttons === 0) return;
    const dx = event.clientX - current.pointer.x;
    const dy = event.clientY - current.pointer.y;
    if (!current.moved && Math.hypot(dx, dy) < threshold) return;
    const item = event.currentTarget;
    if (!current.moved) {
      current.moved = true;
      item.dataset.dragging = "";
    }
    const { box, from } = current;
    current.to = {
      x: from.x + between(dx, -box.left, window.innerWidth - box.right),
      y: from.y + between(dy, menuHeight - box.top, window.innerHeight - box.bottom),
    };
    item.style.translate = translate(current.to);
  };

  const end = (event: React.PointerEvent<HTMLElement>) => {
    const current = drag.current;
    if (!current?.moved) return;
    delete event.currentTarget.dataset.dragging;
    setStrays(strays.filter((id) => id !== current.id));
    onMove(current.id, current.to);
  };

  const cancel = (event: React.PointerEvent<HTMLElement>) => {
    const current = drag.current;
    drag.current = null;
    if (!current?.moved) return;
    delete event.currentTarget.dataset.dragging;
    event.currentTarget.style.translate = translate(current.from);
  };

  const ignoreAfterDrag = (event: React.MouseEvent) => {
    if (!drag.current?.moved) return;
    drag.current = null;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <nav ref={list} className="icons" aria-label="Desktop items">
      {iconGroups.map((group) => (
        <div key={group.name} className="icon-group" data-group={group.name}>
          {group.icons.map((icon) => (
            <div
              key={icon}
              data-id={icon}
              className="icon-spot"
              style={{ translate: translate(spotOf(icon)) }}
              onPointerDown={(event) => start(event, icon)}
              onPointerMove={move}
              onPointerUp={end}
              onPointerCancel={cancel}
              onClickCapture={ignoreAfterDrag}
            >
              <OpenLink id={icon} className="icon">
                <PixelIcon name={icon} />
                <span className="icon-label">{appTitle(icon)}</span>
              </OpenLink>
            </div>
          ))}
        </div>
      ))}
    </nav>
  );
}
