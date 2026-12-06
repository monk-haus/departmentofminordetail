"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, ViewTransition } from "react";
import type { Project } from "@/app/content";
import { Arrow } from "./Arrow";
import { useMountEffect } from "@/hooks/useMountEffect";
import { HeaderTone } from "./HeaderTone";

const links = [
  { href: "/work", label: "Work" },
  { href: "/studio", label: "Studio" },
  { href: "/contact", label: "Contact" },
];

function Marker() {
  return (
    <ViewTransition name="nav-marker" share="nav-marker" default="none">
      <span className="nav-marker" aria-hidden="true" />
    </ViewTransition>
  );
}

type Props = { email: string; instagram: string | null; strapline: string | null; projects: Project[] };

export function Header({ email, instagram, strapline, projects }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const [preview, setPreview] = useState(projects[0]?.slug);
  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  const toggle = (next: boolean) => {
    setOpen(next);
    if (next) window.lenis?.stop();
    else window.lenis?.start();
    document.documentElement.toggleAttribute("data-menu-open", next);
  };

  useMountEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") toggle(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <>
        <header ref={bar} className="header lined" data-open={open ? "" : undefined}>
          <Link href="/" className="header-cell brand" onClick={() => toggle(false)}>
            <span className="brand-mark" aria-hidden="true" />
            Department of Minor Detail
          </Link>
          <p className="header-cell header-note">{strapline}</p>
          <nav className="header-cell header-nav" aria-label="Main">
            {links.map((link) => (
              <Link key={link.href} href={link.href} aria-current={isCurrent(link.href) ? "page" : undefined}>
                {isCurrent(link.href) && <Marker />}
                {link.label}
              </Link>
            ))}
          </nav>
          <a href={`mailto:${email}`} className="header-cell header-cta">
            Start a project
          </a>
          <button
            type="button"
            className="header-menu"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => toggle(!open)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </header>
      <HeaderTone key={pathname} target={bar} />

      <div id="menu" className="menu" data-open={open ? "" : undefined} inert={!open} role="dialog" aria-modal="true" aria-label="Menu">
        <nav className="menu-main" aria-label="Pages">
          {[{ href: "/", label: "Index" }, ...links].map((link, index) => (
            <Link
              key={link.href}
              href={link.href}
              className="menu-link"
              style={{ "--i": index } as React.CSSProperties}
              aria-current={isCurrent(link.href) ? "page" : undefined}
              onClick={() => toggle(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="menu-work">
          <div className="menu-preview" aria-hidden="true">
            {projects.map((project) => (
              <img
                key={project.slug}
                src={project.cover.src}
                srcSet={project.cover.srcSet}
                sizes="(max-width: 899px) 100vw, 50vw"
                alt=""
                width={project.cover.width}
                height={project.cover.height}
                loading="lazy"
                data-active={preview === project.slug ? "" : undefined}
              />
            ))}
          </div>
          <ul className="menu-projects">
            {projects.map((project) => (
              <li key={project.slug}>
                <Link
                  href={`/work/${project.slug}`}
                  className="menu-project"
                  onMouseEnter={() => setPreview(project.slug)}
                  onFocus={() => setPreview(project.slug)}
                  onClick={() => toggle(false)}
                >
                  <span>{project.name}</span>
                  <span className="menu-project-kind">{project.kind}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="menu-foot">
          <a href={`mailto:${email}`}>{email}</a>
          {instagram && (
            <a href={instagram} target="_blank" rel="noopener">
              Instagram<Arrow />
            </a>
          )}
        </div>
      </div>
    </>
  );
}
