import { settings } from "@/app/content";

const order = Array.from({ length: 64 }, (_, index) => (index * 37 + 11) % 64);
const step = 20;

export const fillTime = order.length * step;

export function Boot({ filling }: { filling: boolean }) {
  return (
    <div className="boot">
      {filling && (
        <>
          <span className="boot-mark" aria-hidden="true">
            {order.map((place, index) => (
              <span key={index} className="boot-cell" style={{ animationDelay: `${place * step}ms` }} />
            ))}
          </span>
          <span className="boot-name">{settings.title}</span>
        </>
      )}
    </div>
  );
}
