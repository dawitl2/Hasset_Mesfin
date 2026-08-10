import type { Metadata } from "next";
import Image from "next/image";
import { Instagram } from "lucide-react";
import { ContactForm } from "../components/ContactForm";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { siteContent } from "../data/site";

export const metadata: Metadata = { title: "Bookings", description: "Contact Hasset Mesfin for acting, modeling, casting, and creative collaborations." };

export default function ContactPage() {
  return <main className="inner-page contact-page"><section className="contact-hero"><Header /><div className="contact-hero__image"><Image src="/images/photo_shoot2-1.webp" alt="Portrait of Hasset in an embellished black fashion look" fill priority sizes="(max-width: 850px) 100vw, 45vw" /></div><div className="contact-hero__copy"><p className="eyebrow">Bookings & inquiries</p><h1>Let&apos;s make<br /><em>something.</em></h1><p>For acting roles, modeling bookings, campaigns, editorials, casting, and considered creative collaborations.</p><a href={siteContent.instagram} target="_blank" rel="noreferrer"><Instagram aria-hidden="true" /> @hassetmesfin</a><span>{siteContent.location}</span></div></section><section className="contact-form-section section"><div className="shell contact-form-grid"><div><p className="eyebrow">Tell me about the project</p><h2 className="display-heading">Start a<br /><em>conversation.</em></h2><p>Share as much context as you can. Dates, location, creative direction, usage, and budget help make the first response useful.</p><div className="response-note"><span>Response</span><p>Inquiries are reviewed personally. Please allow a little time for a thoughtful reply.</p></div></div><ContactForm /></div></section><Footer /></main>;
}
