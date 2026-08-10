import type { Metadata } from "next";
import { CollectionGrid } from "../components/CollectionGrid";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";

export const metadata: Metadata = {
  title: "Portfolio Collections",
  description: "Explore modeling, runway, editorial, campaign, and bridal photo shoot collections by Ethiopian actress and model Hasset Mesfin.",
};

export default function PortfolioPage() {
  return <main className="inner-page portfolio-page">
    <section className="portfolio-hero"><Header /><div className="shell"><p className="eyebrow">Selected work · Addis Ababa, Ethiopia</p><h1>Portfolio<span>.</span></h1><div className="portfolio-hero__foot"><p>Four distinct shoots. Open a collection to read the story and move through its complete image sequence.</p><span>Choose a story ↓</span></div></div></section>
    <section className="portfolio-page__gallery section"><div className="shell"><CollectionGrid /></div></section>
    <section className="portfolio-outro section"><div className="shell"><p className="eyebrow">Your story could be next</p><h2>Ready to create<br /><em>something memorable?</em></h2><a className="button button--gold" href="/contact/">Book Hasset <span>↗</span></a></div></section>
    <Footer />
  </main>;
}
