"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CopyEmail } from "./CopyEmail";
import { Playground } from "./Playground";

type Props = { title: string; email: string; strapline: string | null; contactPrompt: string | null; year: number };

export function Footer({ title, email, strapline, contactPrompt, year }: Props) {
  const pathname = usePathname();

  return (
    <footer className="footer lined">
      {pathname !== "/contact" && (
        <div className="footer-contact">
          {contactPrompt && <p className="footer-label">{contactPrompt}</p>}
          <a href={`mailto:${email}`} className="footer-email">
            {email}
          </a>
          <CopyEmail email={email} />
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
