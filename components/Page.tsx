import { ViewTransition } from "react";

export function Page({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div className="page lined">{children}</div>
    </ViewTransition>
  );
}
