const patience = 4000;

export type Hand = { x: number; y: number; pointed: number; holding: () => boolean; stop: () => void };

export const followHand = (objects: HTMLElement): Hand => {
  const listening = new AbortController();
  const { signal } = listening;
  let heldUntil = 0;

  const indexOf = (target: EventTarget | null) => [...objects.children].findIndex((child) => child.contains(target as Node | null));

  const hand: Hand = {
    x: 0,
    y: 0,
    pointed: -1,
    holding: () => hand.pointed >= 0 && performance.now() < heldUntil,
    stop: () => listening.abort(),
  };

  const point = (target: EventTarget | null, time: number) => {
    hand.pointed = indexOf(target);
    heldUntil = performance.now() + time;
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;
      hand.x = (event.clientX / window.innerWidth) * 2 - 1;
      hand.y = (event.clientY / window.innerHeight) * 2 - 1;
      point(event.target, patience);
    },
    { signal },
  );
  objects.addEventListener("focusin", (event) => point(event.target, Infinity), { signal });
  objects.addEventListener("focusout", () => point(null, 0), { signal });
  return hand;
};
