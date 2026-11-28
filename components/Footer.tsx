"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Arrow } from "./Arrow";
import { Playground } from "./Playground";

type Props = {
  title: string;
  email: string;
  instagram: string | null;
  strapline: string | null;
  contactPrompt: string | null;
  year: number;
};

export function Footer({ title, email, instagram, strapline, contactPrompt, year }: Props) {
  const pathname = usePathname();

  return (
    <footer className="footer lined">
      {pathname !== "/contact" && (
        <div className="footer-contact">
          {contactPrompt && <p className="footer-label">{contactPrompt}</p>}
          <a href={`mailto:${email}`} className="footer-email">
            {email}
          </a>
          {instagram && (
            <a href={instagram} className="social-link" target="_blank" rel="noopener">
              Instagram<Arrow />
            </a>
          )}
        </div>
      )}
      <div className="footer-columns">
        <p>{title}</p>
        <p>{strapline}</p>
        <nav aria-label="Footer" className="footer-nav">
          <Link href="/work">Work</Link>
          <Link href="/studio">Studio</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <p className="footer-end">© {year}</p>
      </div>
      <Playground />
    </footer>
  );
}
