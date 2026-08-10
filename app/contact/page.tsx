import type { Metadata } from "next";
import Image from "next/image";
import { Instagram, Mail, MessageCircle, Music2 } from "lucide-react";
import { ContactForm } from "../components/ContactForm";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { siteContent, socialLinks } from "../data/site";

const socialIcons = { Instagram, TikTok: Music2, WhatsApp: MessageCircle, Email: Mail };

export const metadata: Metadata = { title: "Bookings", description: "Contact Hasset Mesfin for acting, modeling, casting, and creative collaborations." };

export default function ContactPage() {
  return <main className="inner-page contact-page"><section className="contact-hero"><Header /><div className="contact-hero__image"><Image src="/images/photo_shoot2-1.webp" alt="Portrait of Ethiopian model Hasset Mesfin in an embellished black fashion look" fill priority sizes="(max-width: 850px) 100vw, 45vw" /></div><div className="contact-hero__copy"><p className="eyebrow">Bookings & inquiries</p><h1>Let&apos;s make<br /><em>something.</em></h1><p>For acting roles, modeling bookings, campaigns, editorials, casting, and considered creative collaborations.</p><div className="contact-socials" aria-label="Contact and social links">{socialLinks.map((social) => { const Icon = socialIcons[social.label]; return social.url ? <a key={social.label} href={social.url} target="_blank" rel="noreferrer" aria-label={social.label}><Icon aria-hidden="true" /><span>{social.label}</span></a> : <span key={social.label} title={`${social.label} link coming soon`}><Icon aria-hidden="true" /><span>{social.label}<small>Coming soon</small></span></span>; })}</div><span>{siteContent.location}</span></div></section><section className="contact-form-section section"><div className="shell contact-form-grid"><div><p className="eyebrow">Tell me about the project</p><h2 className="display-heading">Start a<br /><em>conversation.</em></h2><p>Share as much context as you can. Dates, location, creative direction, usage, and budget help make the first response useful.</p><div className="response-note"><span>Response</span><p>Inquiries are reviewed personally. Please allow a little time for a thoughtful reply.</p></div></div><ContactForm /></div></section><Footer /></main>;
}
