import { projectOf } from "@/lib/routes";
import type { IconName } from "../PixelIcon";
import { Contact } from "./Contact";
import { Missing } from "./Missing";
import { PatternEditor } from "./PatternEditor";
import { Project } from "./Project";
import { Quadrule } from "./Quadrule";
import { ReadMe } from "./ReadMe";
import { Services } from "./Services";
import { Studio } from "./Studio";
import { Trash } from "./Trash";
import { Work } from "./Work";

export const iconGroups: { name: string; icons: IconName[] }[] = [
  { name: "main", icons: ["work", "readme", "studio", "services", "contact"] },
  { name: "extras", icons: ["pattern", "quadrule", "trash"] },
];

const apps: Record<IconName | "missing", { title: string; w: number; h: number; Body: React.ComponentType }> = {
  readme: { title: "Read me", w: 520, h: 430, Body: ReadMe },
  work: { title: "Work", w: 780, h: 620, Body: Work },
  studio: { title: "Studio", w: 560, h: 560, Body: Studio },
  services: { title: "What we do", w: 520, h: 440, Body: Services },
  contact: { title: "Contact", w: 540, h: 640, Body: Contact },
  pattern: { title: "Pattern", w: 500, h: 470, Body: PatternEditor },
  quadrule: { title: "Quadrule", w: 640, h: 600, Body: Quadrule },
  missing: { title: "Page not found", w: 460, h: 320, Body: Missing },
  trash: { title: "Trash", w: 420, h: 330, Body: Trash },
};

export const appTitle = (id: string) => projectOf(id)?.name ?? apps[id as keyof typeof apps].title;

export const appSize = (id: string) => (projectOf(id) ? { w: 820, h: 760 } : apps[id as keyof typeof apps]);

export function AppBody({ id, active }: { id: string; active: boolean }) {
  const project = projectOf(id);
  if (project) return <Project project={project} active={active} />;
  const { Body } = apps[id as keyof typeof apps];
  return <Body />;
}
