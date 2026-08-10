"use client";

import Link from "next/link";
import { Instagram, Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navItems, siteContent } from "../data/site";

export function Header({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    if (open) closeButton.current?.focus();
    return () => document.body.classList.remove("menu-open");
  }, [open]);

  const active = (href: string) => href === "/" ? pathname === "/" : pathname.startsWith(href.replace(/\/$/, ""));

  return (
    <header className={`site-header site-header--${tone}`}>
      <Link href="/" className="wordmark" aria-label="Hasset Mesfin home">{siteContent.monogram}</Link>
      <nav className="desktop-nav" aria-label="Primary navigation">
        {navItems.map((item) => <Link key={item.href} href={item.href} aria-current={active(item.href) ? "page" : undefined}>{item.label}</Link>)}
      </nav>
      <div className="header-actions">
        <a className="header-social" href={siteContent.instagram} target="_blank" rel="noreferrer" aria-label="Hasset Mesfin on Instagram"><Instagram aria-hidden="true" /></a>
        <Link className="header-book" href="/contact/">Book Hasset</Link>
        <button className="menu-toggle" type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}><Menu aria-hidden="true" /></button>
      </div>
      <div className={`mobile-menu ${open ? "is-open" : ""}`} aria-hidden={!open}>
        <div className="mobile-menu__top">
          <span className="wordmark">{siteContent.monogram}</span>
          <button ref={closeButton} type="button" onClick={() => setOpen(false)} aria-label="Close menu"><X aria-hidden="true" /></button>
        </div>
        <nav aria-label="Mobile navigation">
          {navItems.map((item, index) => <Link key={item.href} href={item.href} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}><span>0{index + 1}</span>{item.label}</Link>)}
        </nav>
        <div className="mobile-menu__foot">
          <a href={siteContent.instagram} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>Instagram <span>↗</span></a>
          <p>{siteContent.location}</p>
        </div>
      </div>
    </header>
  );
}
