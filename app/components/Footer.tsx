"use client";

import Link from "next/link";
import { Instagram, Mail, MessageCircle, Music2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useContent } from "./ContentProvider";

const socialIcons: Record<string, LucideIcon> = { Instagram, TikTok: Music2, WhatsApp: MessageCircle, Email: Mail };

export function Footer() {
  const { content } = useContent();
  const navItems = content.navigation.filter((item) => item.visible);
  const socialLinks = content.socialLinks.filter((item) => item.visible && item.url);
  return (
    <footer className="footer">
      <div className="footer__main shell">
        <div><Link href="/" className="footer__mark">{content.brand.monogram}</Link><p>{content.footer.tagline}</p></div>
        <div className="footer__nav"><span>Explore</span>{navItems.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}</div>
        <div className="footer__contact"><span>Connect</span><div className="footer__socials">{socialLinks.map((social) => { const Icon = socialIcons[social.label]; return Icon ? <a key={social.label} href={social.url} target="_blank" rel="noreferrer" aria-label={social.label}><Icon aria-hidden="true" /></a> : null; })}</div><p>{content.brand.location}</p></div>
        <div className="footer__cta"><span>{content.footer.ctaLabel}</span><Link href="/contact/">{content.footer.ctaText} <b>↗</b></Link></div>
      </div>
      <div className="footer__base shell"><p>© {new Date().getFullYear()} {content.footer.copyright}</p><p>Designed &amp; developed by <a href={content.footer.developerUrl} target="_blank" rel="noreferrer">{content.footer.developerName} ↗</a></p></div>
    </footer>
  );
}
