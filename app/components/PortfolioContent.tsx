"use client";

import { useContent } from "./ContentProvider";
import { CollectionGrid } from "./CollectionGrid";
import { Footer } from "./Footer";
import { Header } from "./Header";

export function PortfolioContent() {
  const { content } = useContent();
  const portfolio = content.portfolio;
  return <main className="inner-page portfolio-page">
    <section className="portfolio-hero"><Header /><div className="shell"><p className="eyebrow">{portfolio.eyebrow}</p><h1>{portfolio.heading}</h1><div className="portfolio-hero__foot"><p>{portfolio.intro}</p><span>Choose a story ↓</span></div></div></section>
    <section className="portfolio-page__gallery section"><div className="shell"><p className="lead">{portfolio.modelingIntroduction}</p><CollectionGrid /></div></section>
    <section className="portfolio-outro section"><div className="shell"><p className="eyebrow">{portfolio.outroEyebrow}</p><h2>{portfolio.outroHeading}</h2><a className="button button--gold" href="/contact/">{portfolio.outroButtonLabel} <span>↗</span></a></div></section>
    <Footer />
  </main>;
}
