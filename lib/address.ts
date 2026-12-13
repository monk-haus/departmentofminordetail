import { pageTitle, pathOf } from "./routes";

export const showAddress = (id: string, added: boolean) => {
  if (id === "missing") return;
  const path = pathOf(id) ?? "/";
  if (path !== window.location.pathname) window.history[added ? "pushState" : "replaceState"](null, "", path);
  document.title = pageTitle(id);
};
