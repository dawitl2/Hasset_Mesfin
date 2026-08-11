"use client";

import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import { useContent } from "./ContentProvider";
import { CollectionGrid } from "./CollectionGrid";
import { Footer } from "./Footer";
import { Header } from "./Header";

function Heading({ text, className = "display-heading" }: { text: string; className?: string }) {
  const words = text.trim().split(/\s+/);
  const last = words.pop() ?? "";
  return <h2 className={className}>{words.join(" ")} <em>{last}</em></h2>;
}

export function HomeContent() {
  const { content } = useContent();
  const home = content.home;
  return <main>
    <section className="hero" id="home">
      <Header />
      <Image className="hero__background" src={home.heroBackground} alt={home.heroBackgroundAlt} fill priority sizes="100vw" />
      <div className="hero__grain" aria-hidden="true" />
      <div className="hero__copy">
        <p className="eyebrow hero__eyebrow">{home.heroEyebrow.map((word) => <span key={word}>{word}</span>)}</p>
        <h1>{home.heroHeadline.split("\n").map((line, index) => <span key={line}>{index > 0 && <br />}{line}</span>)}</h1>
        <div className="hero__rule" />
        <h2>{home.heroRole}</h2>
        <p className="hero__intro">{home.heroCopy}</p>
        <div className="hero__buttons"><Link className="button button--gold" href={home.primaryButtonUrl}>{home.primaryButtonLabel} <span>→</span></Link><Link className="button button--outline" href={home.secondaryButtonUrl}>{home.secondaryButtonLabel}</Link></div>
      </div>
      <Image className="hero__person" src={home.heroPerson} alt={home.heroPersonAlt} width={1024} height={1536} priority />
    </section>

    <section className="about-preview section" id="about-preview"><div className="shell about-preview__grid">
      <div className="about-preview__portrait reveal"><div className="image-frame"><Image src={home.aboutImage} alt={home.aboutImageAlt} fill sizes="(max-width: 800px) 90vw, 42vw" /></div><span className="image-index">01 / Portrait</span></div>
      <div className="about-preview__copy"><p className="eyebrow">{home.aboutEyebrow}</p><Heading text={home.aboutHeading} /><p className="lead">{home.aboutLead}</p><p>{home.aboutCopy}</p><Link href="/about/" className="text-link">Discover my story <span>↗</span></Link><div className="signature" aria-hidden="true">{content.brand.name.split(" ")[0]}</div></div>
    </div></section>

    <section className="model-profile section section--sand"><div className="shell">
      <div className="model-profile__heading"><div><p className="eyebrow">{home.modelProfileEyebrow}</p><Heading text={home.modelProfileHeading} /></div><p>{home.modelProfileCopy}</p></div>
      <div className="model-profile__grid">{home.modelProfileItems.map((item, index) => <article key={`${item.label}-${index}`}><span>{String(index + 1).padStart(2, "0")}</span><div><small>{item.label}</small><strong>{item.value}</strong></div></article>)}</div>
    </div></section>

    <section className="selected-work section section--dark"><div className="shell section-heading"><div><p className="eyebrow">{home.portfolioEyebrow}</p><Heading text={home.portfolioHeading} /></div><p>{home.portfolioIntro}</p></div><div className="shell"><CollectionGrid featured /><div className="section-action"><Link className="button button--outline" href="/portfolio/">Explore all collections <span>→</span></Link></div></div></section>

    <section className="acting section"><div className="shell acting__grid">
      <div className="acting__copy"><p className="eyebrow">{home.actingEyebrow}</p><Heading text={home.actingHeading} /><p className="lead">{home.actingLead}</p><p>{home.actingCopy}</p>{content.acting.credits.length > 0 && <div className="acting__credits"><strong>{content.acting.creditsHeading}</strong><ul>{content.acting.credits.map((credit) => <li key={credit}>{credit}</li>)}</ul></div>}<Link className="text-link" href="/contact/?type=acting">Discuss an acting opportunity <span>↗</span></Link></div>
      <div className="acting__visual"><Image src={content.acting.stillImage || home.actingImage} alt={content.acting.stillImageAlt || home.actingImageAlt} fill sizes="(max-width: 800px) 100vw, 46vw" /><div className="reel-card"><span className="reel-card__icon"><Play fill="currentColor" aria-hidden="true" /></span><div><small>Showreel</small><strong>{content.acting.showreelLabel}</strong></div></div></div>
    </div></section>

    <section className="editorial-break"><Image src={home.editorialImage} alt={home.editorialImageAlt} fill sizes="100vw" /><div className="editorial-break__shade" /><div className="editorial-break__copy shell"><p className="eyebrow">Expression in every form</p><blockquote>“{home.editorialQuote}”</blockquote><span>{content.brand.name}</span></div></section>
    <section className="booking-callout section"><div className="shell booking-callout__inner"><p className="eyebrow">{home.bookingEyebrow}</p><Heading text={home.bookingHeading} /><p>{home.bookingCopy}</p><Link className="button button--gold" href={home.bookingButtonUrl}>{home.bookingButtonLabel} <span>↗</span></Link></div></section>
    <Footer />
  </main>;
}
