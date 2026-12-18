"use client";

import { useRef, useState } from "react";
import { prefersStill } from "@/lib/media";
import { Clock } from "./Clock";
import { SoundSwitch } from "./SoundSwitch";

export type MenuItem = { label: string; hint?: string; disabled?: boolean; rule?: boolean; run: () => void };
export type Menu = { label: string; mark?: boolean; items: MenuItem[] };

const blinkTime = 210;

export function MenuBar({ menus, onEmail }: { menus: Menu[]; onEmail: (from: Element) => void }) {
  const [shown, setShown] = useState<number | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);

  const choose = (item: MenuItem) => {
    if (chosen) return;
    const finish = () => {
      setChosen(null);
      setShown(null);
      item.run();
    };
    if (prefersStill()) return finish();
    setChosen(item.label);
    setTimeout(finish, blinkTime);
  };
  const bar = useRef<HTMLDivElement>(null);

  const titles = () => [...(bar.current?.querySelectorAll<HTMLButtonElement>(".menu-title") ?? [])];
  const items = () => [...(bar.current?.querySelectorAll<HTMLButtonElement>(".menu-item:not(:disabled)") ?? [])];

  const moveTo = (index: number) => {
    const next = (index + menus.length) % menus.length;
    titles()[next]?.focus();
    if (shown !== null) setShown(next);
  };

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (event.key === "ArrowRight") moveTo(index + 1);
    else if (event.key === "ArrowLeft") moveTo(index - 1);
    else if (event.key === "Escape" && shown !== null) {
      titles()[index]?.focus();
      setShown(null);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (shown === null) {
        setShown(index);
        requestAnimationFrame(() => items()[0]?.focus());
      } else {
        const list = items();
        const current = list.indexOf(document.activeElement as HTMLButtonElement);
        const next = current === -1 ? 0 : current + (event.key === "ArrowDown" ? 1 : -1);
        list[(next + list.length) % list.length]?.focus();
      }
    } else return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <>
      {shown !== null && <div className="menu-shade" onPointerDown={() => setShown(null)} />}
      <div className="menu-bar" ref={bar} role="menubar" aria-label="Desktop">
        {menus.map((menu, index) => (
          <div key={menu.label} className="menu" onKeyDown={(event) => onKeyDown(event, index)}>
            <button
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded={shown === index}
              aria-label={menu.label}
              className="menu-title"
              onClick={(event) => {
                event.currentTarget.focus();
                setShown(shown === index ? null : index);
              }}
              onPointerEnter={(event) => event.pointerType === "mouse" && shown !== null && moveTo(index)}
            >
              {menu.mark ? <span className="mark" /> : menu.label}
            </button>
            {shown === index && (
              <div className="menu-list" role="menu" aria-label={menu.label}>
                {menu.items.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    role="menuitem"
                    className={item.rule ? "menu-item menu-item-rule" : "menu-item"}
                    disabled={item.disabled}
                    data-chosen={chosen === item.label ? "" : undefined}
                    onClick={() => choose(item)}
                  >
                    <span>{item.label}</span>
                    {item.hint && <span>{item.hint}</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
        <button type="button" role="menuitem" className="menu-title menu-email" onClick={(event) => onEmail(event.currentTarget)}>
          Write to us
        </button>
        <SoundSwitch />
        <Clock />
      </div>
    </>
  );
}
