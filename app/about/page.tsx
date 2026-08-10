import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { siteContent } from "../data/site";

export const metadata: Metadata = { title: "About", description: "Meet Ethiopian actress, model, and creative Hasset Mesfin." };

export default function AboutPage() {
  return <main className="inner-page">
    <section className="page-hero page-hero--about"><Header /><div className="page-hero__copy shell"><p className="eyebrow">Behind the image</p><h1>About<br /><em>Hasset.</em></h1><p>Actress. Model. Creative.<br />Always becoming.</p></div><div className="page-hero__image"><Image src="/images/photo_shoot3-2.webp" alt="Hasset in a black dress with dramatic light" fill priority sizes="(max-width: 800px) 100vw, 50vw" /></div><span className="page-hero__number">01</span></section>
    <section className="about-story section"><div className="shell about-story__intro"><p className="eyebrow">Her story</p><h2 className="display-heading">Curiosity in her spirit.<br /><em>Purpose in her presence.</em></h2></div><div className="shell about-story__body"><div className="about-story__image"><Image src="/images/about_me_imeg.webp" alt="Hasset wearing a white and gold Ethiopian dress outdoors" fill sizes="(max-width: 800px) 100vw, 42vw" /></div><div className="about-story__text">{siteContent.biography.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}<blockquote>“I&apos;m passionate about becoming better, learning fast, and showing up fully for the work and the people around me.”</blockquote></div></div></section>
    <section className="creative-pillars section section--sand"><div className="shell"><p className="eyebrow">What moves her</p><div className="pillars"><article><span>01</span><h3>Performance</h3><p>Characters, emotion, and the small human details that turn a moment into a story.</p></article><article><span>02</span><h3>Movement</h3><p>Dance, rhythm, and music as a way of thinking, feeling, and communicating.</p></article><article><span>03</span><h3>Collaboration</h3><p>Clear communication, thoughtful organization, and leadership grounded in respect.</p></article><article><span>04</span><h3>Growth</h3><p>A fast learner with the curiosity to explore new disciplines, forms, and creative worlds.</p></article></div></div></section>
    <section className="direction section"><div className="shell direction__grid"><div><p className="eyebrow">Looking forward</p><h2 className="display-heading">Building a body of work<br />with <em>range and truth.</em></h2></div><div><p>Hasset is interested in acting roles, editorial fashion, commercial modeling, and thoughtful brand work—especially projects with a clear point of view and room for genuine creative exchange.</p><p>She brings presence in front of the camera and intention behind the scenes, approaching every opportunity as both a responsibility and a chance to learn.</p><Link href="/contact/" className="text-link">Work with Hasset <span>↗</span></Link></div></div></section>
    <section className="social-callout"><div className="shell"><p>Follow the journey</p><a href={siteContent.instagram} target="_blank" rel="noreferrer">@hassetmesfin <span>↗</span></a></div></section><Footer />
  </main>;
}
