"use client";

import Image from "next/image";
import { Instagram, Mail, MessageCircle, Music2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useContent } from "./ContentProvider";
import { ContactForm } from "./ContactForm";
import { Footer } from "./Footer";
import { Header } from "./Header";

const socialIcons: Record<string, LucideIcon> = { Instagram, TikTok: Music2, WhatsApp: MessageCircle, Email: Mail };

export function ContactContent() {
  const { content } = useContent(); const contact = content.contact;
  const links = content.socialLinks.filter((link) => link.visible && link.url);
  return <main className="inner-page contact-page"><section className="contact-hero"><Header /><div className="contact-hero__image"><Image src={contact.heroImage} alt={contact.heroImageAlt} fill priority sizes="(max-width: 850px) 100vw, 45vw" /></div><div className="contact-hero__copy"><p className="eyebrow">{contact.heroEyebrow}</p><h1>{contact.heroHeading}</h1><p>{contact.heroCopy}</p><div className="contact-socials" aria-label="Contact and social links">{links.map((social) => { const Icon = socialIcons[social.label]; return Icon ? <a key={social.label} href={social.url} target="_blank" rel="noreferrer" aria-label={social.label}><Icon aria-hidden="true" /><span>{social.label}</span></a> : null; })}</div><span>{content.brand.location}</span></div></section><section className="contact-form-section section"><div className="shell contact-form-grid"><div><p className="eyebrow">{contact.formEyebrow}</p><h2 className="display-heading">{contact.formHeading}</h2><p>{contact.formCopy}</p><div className="response-note"><span>Response</span><p>{contact.responseNote}</p></div></div><ContactForm /></div></section><Footer /></main>;
}
