export const onAnyKey = (run: () => void) => {
  const take = (event: KeyboardEvent) => {
    event.stopImmediatePropagation();
    run();
  };
  window.addEventListener("keydown", take, true);
  return () => window.removeEventListener("keydown", take, true);
};
