"use client";

import Image from "next/image";
import { useState } from "react";
import { categories, portfolioItems, type PortfolioCategory } from "../data/site";
import { Lightbox } from "./Lightbox";

export function PortfolioGallery({ compact = false }: { compact?: boolean }) {
  const [filter, setFilter] = useState<"All" | PortfolioCategory>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const filtered = compact ? portfolioItems.slice(0, 6) : filter === "All" ? portfolioItems : portfolioItems.filter((item) => item.category === filter);

  return (
    <>
      {!compact && <div className="filters" role="group" aria-label="Filter portfolio">
        {categories.map((category) => <button key={category} type="button" className={filter === category ? "is-active" : ""} aria-pressed={filter === category} onClick={() => setFilter(category)}>{category}<sup>{category === "All" ? portfolioItems.length : portfolioItems.filter((item) => item.category === category).length}</sup></button>)}
      </div>}
      <div className={`portfolio-grid ${compact ? "portfolio-grid--compact" : ""}`}>
        {filtered.map((item, index) => (
          <button className="portfolio-card" type="button" key={item.id} onClick={() => setLightboxIndex(index)} aria-label={`Open ${item.title} by ${item.client}`}>
            <span className="portfolio-card__image"><Image src={item.src} alt="" fill sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" style={{ objectPosition: item.position }} /></span>
            <span className="portfolio-card__info"><span><b>{item.title}</b><small>{item.client}</small></span><em>View <i>↗</i></em></span>
          </button>
        ))}
      </div>
      {lightboxIndex !== null && <Lightbox items={filtered} initialIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} />}
    </>
  );
}
