"use client";

import Link from "next/link";
import { Instagram, Mail, Menu, MessageCircle, Music2, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navItems, siteContent, socialLinks } from "../data/site";

const socialIcons = { Instagram, TikTok: Music2, WhatsApp: MessageCircle, Email: Mail };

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
        <div className="header-socials" aria-label="Social media">
          {socialLinks.map((social) => {
            const Icon = socialIcons[social.label];
            return social.url ? <a key={social.label} href={social.url} target="_blank" rel="noreferrer" aria-label={`Hasset Mesfin on ${social.label}`}><Icon aria-hidden="true" /></a> : <span key={social.label} className="social-pending" title={`${social.label} link coming soon`} aria-label={`${social.label} link coming soon`}><Icon aria-hidden="true" /></span>;
          })}
        </div>
        <button className="menu-toggle" type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}><Menu aria-hidden="true" /></button>
      </div>
      <div className={`mobile-menu ${open ? "is-open" : ""}`} aria-hidden={!open}>
        <div className="mobile-menu__top">
          <span className="wordmark">{siteContent.monogram}</span>
          <button ref={closeButton} type="button" onClick={() => setOpen(false)} aria-label="Close menu"><X aria-hidden="true" /></button>
        </div>
        <nav aria-label="Menu navigation">
          {navItems.map((item, index) => <Link key={item.href} href={item.href} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}><span>0{index + 1}</span>{item.label}</Link>)}
        </nav>
        <div className="mobile-menu__foot">
          <div className="mobile-menu__socials">
            {socialLinks.map((social) => social.url ? <a key={social.label} href={social.url} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>{social.label} <span>↗</span></a> : <span key={social.label}>{social.label} · soon</span>)}
          </div>
          <p>{siteContent.location}</p>
        </div>
      </div>
    </header>
  );
}
