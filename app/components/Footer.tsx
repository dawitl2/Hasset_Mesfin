import Link from "next/link";
import { Instagram, Mail, MessageCircle, Music2 } from "lucide-react";
import { navItems, siteContent, socialLinks } from "../data/site";

const socialIcons = { Instagram, TikTok: Music2, WhatsApp: MessageCircle, Email: Mail };

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__main shell">
        <div><Link href="/" className="footer__mark">{siteContent.monogram}</Link><p>Presence with purpose.<br />Stories with soul.</p></div>
        <div className="footer__nav"><span>Explore</span>{navItems.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}</div>
        <div className="footer__contact"><span>Connect</span><div className="footer__socials">{socialLinks.map((social) => { const Icon = socialIcons[social.label]; return social.url ? <a key={social.label} href={social.url} target="_blank" rel="noreferrer" aria-label={social.label}><Icon aria-hidden="true" /></a> : <span key={social.label} title={`${social.label} link coming soon`} aria-label={`${social.label} link coming soon`}><Icon aria-hidden="true" /></span>; })}</div><p>{siteContent.location}<br />TikTok, WhatsApp, and email links ready for confirmation.</p></div>
        <div className="footer__cta"><span>Let&apos;s create something</span><Link href="/contact/">Start a conversation <b>↗</b></Link></div>
      </div>
      <div className="footer__base shell"><p>© {new Date().getFullYear()} Hasset Mesfin. All rights reserved.</p><p>Designed &amp; developed by <a href="https://dawit.et/" target="_blank" rel="noreferrer">Dawit Enku ↗</a></p></div>
    </footer>
  );
}
