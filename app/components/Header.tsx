"use client";

import Link from "next/link";
import { Instagram, Mail, Menu, MessageCircle, Music2, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useContent } from "./ContentProvider";

const socialIcons: Record<string, LucideIcon> = { Instagram, TikTok: Music2, WhatsApp: MessageCircle, Email: Mail };

export function Header({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const { content } = useContent();
  const navItems = content.navigation.filter((item) => item.visible);
  const socialLinks = content.socialLinks.filter((item) => item.visible && item.url);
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
      <Link href="/" className="wordmark" aria-label={`${content.brand.name} home`}>{content.brand.monogram}</Link>
      <nav className="desktop-nav" aria-label="Primary navigation">
        {navItems.map((item) => <Link key={item.href} href={item.href} aria-current={active(item.href) ? "page" : undefined}>{item.label}</Link>)}
      </nav>
      <div className="header-actions">
        <div className="header-socials" aria-label="Social media">
          {socialLinks.map((social) => {
            const Icon = socialIcons[social.label];
            return Icon ? <a key={social.label} href={social.url} target="_blank" rel="noreferrer" aria-label={`${content.brand.name} on ${social.label}`}><Icon aria-hidden="true" /></a> : null;
          })}
        </div>
        <button className="menu-toggle" type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}><Menu aria-hidden="true" /></button>
      </div>
      <div className={`mobile-menu ${open ? "is-open" : ""}`} aria-hidden={!open}>
        <div className="mobile-menu__top">
          <span className="wordmark">{content.brand.monogram}</span>
          <button ref={closeButton} type="button" onClick={() => setOpen(false)} aria-label="Close menu"><X aria-hidden="true" /></button>
        </div>
        <nav aria-label="Menu navigation">
          {navItems.map((item, index) => <Link key={item.href} href={item.href} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}><span>0{index + 1}</span>{item.label}</Link>)}
        </nav>
        <div className="mobile-menu__foot">
          <div className="mobile-menu__socials">
            {socialLinks.map((social) => <a key={social.label} href={social.url} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>{social.label} <span>↗</span></a>)}
          </div>
          <p>{content.brand.location}</p>
        </div>
      </div>
    </header>
  );
}
