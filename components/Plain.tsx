import Link from "next/link";
import { projects, settings } from "@/app/content";

export function Plain({ children }: { children: React.ReactNode }) {
  return (
    <div className="plain document">
      <nav aria-label="Pages">
        <Link href="/" prefetch={false}>{settings.title}</Link>
        <Link href="/work" prefetch={false}>Work</Link>
        <Link href="/studio" prefetch={false}>Studio</Link>
        <Link href="/contact" prefetch={false}>Contact</Link>
        <Link href="/quadrule" prefetch={false}>Quadrule</Link>
      </nav>
      <main className="document">{children}</main>
      <footer>
        <a href={`mailto:${settings.email}`}>{settings.email}</a>
        {settings.instagram && <a href={settings.instagram}>Instagram</a>}
      </footer>
    </div>
  );
}

export function PlainWork() {
  return (
    <ul>
      {projects.map((project) => (
        <li key={project.slug}>
          <Link href={`/work/${project.slug}`} prefetch={false}>{project.name}</Link>
          <p>{project.summary}</p>
        </li>
      ))}
    </ul>
  );
}

export function PlainServices() {
  return (
    <ul>
      {settings.services.map((service) => (
        <li key={service.name}>
          <h3>{service.name}</h3>
          <p>{service.text}</p>
        </li>
      ))}
    </ul>
  );
}
