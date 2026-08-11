"use client";

import Image from "next/image";
import Link from "next/link";
import { useContent } from "./ContentProvider";
import { Footer } from "./Footer";
import { Header } from "./Header";

function Heading({ text }: { text: string }) {
  const words = text.trim().split(/\s+/); const last = words.pop() ?? "";
  return <h2 className="display-heading">{words.join(" ")} <em>{last}</em></h2>;
}

export function AboutContent() {
  const { content } = useContent();
  const about = content.about;
  const instagram = content.socialLinks.find((item) => item.label === "Instagram" && item.visible && item.url);
  return <main className="inner-page">
    <section className="page-hero page-hero--about"><Header /><div className="page-hero__copy shell"><p className="eyebrow">{about.heroEyebrow}</p><h1>{about.heroHeading}</h1><p>{about.heroCopy}</p></div><div className="page-hero__image"><Image src={about.heroImage} alt={about.heroImageAlt} fill priority sizes="(max-width: 800px) 100vw, 50vw" /></div><span className="page-hero__number">01</span></section>
    <section className="about-story section"><div className="shell about-story__intro"><p className="eyebrow">{about.storyEyebrow}</p><Heading text={about.storyHeading} /></div><div className="shell about-story__body"><div className="about-story__image"><Image src={about.storyImage} alt={about.storyImageAlt} fill sizes="(max-width: 800px) 100vw, 42vw" /></div><div className="about-story__text">{about.biography.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}<blockquote>“{about.quote}”</blockquote></div></div></section>
    {about.modelProfileItems.length > 0 && <section className="model-profile section section--sand"><div className="shell">
      <div className="model-profile__heading"><div><p className="eyebrow">{about.modelProfileEyebrow}</p><Heading text={about.modelProfileHeading} /></div><p>{about.modelProfileCopy}</p></div>
      <div className="model-profile__grid">{about.modelProfileItems.map((item, index) => <article key={`${item.label}-${index}`}><span>{String(index + 1).padStart(2, "0")}</span><div><small>{item.label}</small><strong>{item.value}</strong></div></article>)}</div>
    </div></section>}
    <section className="direction direction--journey section section--dark"><div className="shell journey-grid"><div className="journey-grid__image"><Image src={about.journeyImage} alt={about.journeyImageAlt} fill sizes="(max-width: 800px) 100vw, 40vw" /></div><div><p className="eyebrow">Early journey</p><Heading text={about.journeyHeading} /><p>{about.journeyCopy}</p></div></div></section>
    <section className="creative-pillars section section--sand"><div className="shell"><p className="eyebrow">What moves her</p><div className="pillars">{about.pillars.map((pillar, index) => <article key={pillar.title}><span>{String(index + 1).padStart(2, "0")}</span><h3>{pillar.title}</h3><p>{pillar.copy}</p></article>)}</div></div></section>
    <section className="direction section"><div className="shell direction__grid"><div><p className="eyebrow">Looking forward</p><Heading text={about.directionHeading} /></div><div><p>{about.directionCopy}</p><p>{about.directionCopySecondary}</p><Link href="/contact/" className="text-link">Work with {content.brand.name.split(" ")[0]} <span>↗</span></Link></div></div></section>
    {instagram && <section className="social-callout"><div className="shell"><p>Follow the journey</p><a href={instagram.url} target="_blank" rel="noreferrer">@hassetmesfin <span>↗</span></a></div></section>}
    <Footer />
  </main>;
}
