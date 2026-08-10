import type { Metadata } from "next";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { PortfolioGallery } from "../components/PortfolioGallery";

export const metadata: Metadata = { title: "Portfolio", description: "Selected modeling and editorial work by Hasset Mesfin." };

export default function PortfolioPage() {
  return <main className="inner-page portfolio-page"><section className="portfolio-hero"><Header /><div className="shell"><p className="eyebrow">Selected work · 2024—Now</p><h1>Portfolio<span>.</span></h1><div className="portfolio-hero__foot"><p>A collection of campaign, runway, editorial, and bridal stories.</p><span>Scroll to explore ↓</span></div></div></section><section className="portfolio-page__gallery section"><div className="shell"><PortfolioGallery /></div></section><section className="portfolio-outro section"><div className="shell"><p className="eyebrow">Your story could be next</p><h2>Ready to create<br /><em>something memorable?</em></h2><a className="button button--gold" href="/contact/">Book Hasset <span>↗</span></a></div></section><Footer /></main>;
}
