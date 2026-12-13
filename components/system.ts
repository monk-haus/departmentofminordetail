import { createContext, use } from "react";
import type { Pattern } from "@/lib/pattern";

type System = {
  open: (id: string, from?: Element | null) => void;
  pattern: Pattern;
  setPattern: (pattern: Pattern) => void;
};

export const SystemContext = createContext<System | null>(null);

export function useSystem() {
  const system = use(SystemContext);
  if (!system) throw new Error("useSystem needs a SystemContext");
  return system;
}
