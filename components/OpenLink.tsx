import { pathOf } from "@/lib/routes";
import { useSystem } from "./system";

type Props = { id: string; className: string; children: React.ReactNode };

export function OpenLink({ id, className, children }: Props) {
  const { open } = useSystem();
  const path = pathOf(id);

  const follow = (event: React.MouseEvent<HTMLElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    open(id, event.currentTarget);
  };

  return path ? (
    <a href={path} className={className} onClick={follow} draggable={false}>
      {children}
    </a>
  ) : (
    <button type="button" className={className} onClick={follow}>
      {children}
    </button>
  );
}
