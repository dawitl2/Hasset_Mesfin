import Link from "next/link";
import { Instagram } from "lucide-react";
import { navItems, siteContent } from "../data/site";

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__main shell">
        <div><Link href="/" className="footer__mark">{siteContent.monogram}</Link><p>Presence with purpose.<br />Stories with soul.</p></div>
        <div className="footer__nav"><span>Explore</span>{navItems.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}</div>
        <div className="footer__contact"><span>Find me</span><a href={siteContent.instagram} target="_blank" rel="noreferrer"><Instagram aria-hidden="true" /> Instagram</a><p>{siteContent.location}</p></div>
        <div className="footer__cta"><span>Let&apos;s create something</span><Link href="/contact/">Start a conversation <b>↗</b></Link></div>
      </div>
      <div className="footer__base shell"><p>© {new Date().getFullYear()} Hasset Mesfin. All rights reserved.</p><p>Designed &amp; developed by <a href="https://dawitenku.dev/" target="_blank" rel="noreferrer">Dawit Enku</a></p></div>
    </footer>
  );
}
