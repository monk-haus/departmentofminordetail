const quiet = ["Tab", "Shift", "Control", "Alt", "Meta"];

const pressesThing = (event: KeyboardEvent) => ["Enter", " "].includes(event.key) && event.target instanceof Element && event.target.closest(".thing") !== null;

export const onAnyKey = (run: () => void) => {
  const take = (event: KeyboardEvent) => {
    event.stopImmediatePropagation();
    if (!quiet.includes(event.key) && !pressesThing(event)) run();
  };
  window.addEventListener("keydown", take, true);
  return () => window.removeEventListener("keydown", take, true);
};
