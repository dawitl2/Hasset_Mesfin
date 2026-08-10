"use client";

import Image from "next/image";
import { useState } from "react";
import type { PortfolioItem } from "../data/site";
import { Lightbox } from "./Lightbox";

export function ShootGallery({ items }: { items: PortfolioItem[] }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  return (
    <>
      <div className="shoot-gallery" aria-label="Photo shoot gallery">
        {items.map((item, index) => (
          <button className="shoot-gallery__item" type="button" key={item.id} onClick={() => setLightboxIndex(index)} aria-label={`Open image ${index + 1}: ${item.title}`}>
            <span className="shoot-gallery__image"><Image src={item.src} alt={item.alt} fill sizes="(max-width: 700px) 82vw, 34vw" style={{ objectPosition: item.position }} /></span>
            <span className="shoot-gallery__caption"><span>{String(index + 1).padStart(2, "0")}</span><strong>{item.title}</strong><em>View ↗</em></span>
          </button>
        ))}
      </div>
      {lightboxIndex !== null && <Lightbox items={items} initialIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} />}
    </>
  );
}
