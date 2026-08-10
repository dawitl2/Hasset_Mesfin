"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PortfolioItem } from "../data/site";

export function Lightbox({ items, initialIndex, onClose }: { items: PortfolioItem[]; initialIndex: number; onClose: () => void }) {
  const [index, setIndex] = useState(initialIndex);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchStart = useRef<number | null>(null);
  const next = useCallback(() => setIndex((value) => (value + 1) % items.length), [items.length]);
  const previous = useCallback(() => setIndex((value) => (value - 1 + items.length) % items.length), [items.length]);

  useEffect(() => {
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") previous();
      if (event.key === "Tab") {
        const controls = Array.from(document.querySelectorAll<HTMLElement>(".lightbox button"));
        const first = controls[0]; const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", keydown);
    return () => { document.body.style.overflow = oldOverflow; window.removeEventListener("keydown", keydown); };
  }, [next, onClose, previous]);

  const item = items[index];
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${item.title} image viewer`} onPointerDown={(e) => { touchStart.current = e.clientX; }} onPointerUp={(e) => { if (touchStart.current === null) return; const delta = e.clientX - touchStart.current; if (Math.abs(delta) > 60) { if (delta < 0) next(); else previous(); } touchStart.current = null; }}>
      <div className="lightbox__top"><span>{String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span><button ref={closeRef} onClick={onClose} type="button"><span>Close</span><X aria-hidden="true" /></button></div>
      <button className="lightbox__arrow lightbox__arrow--left" type="button" onClick={previous} aria-label="Previous image"><ChevronLeft aria-hidden="true" /></button>
      <div className="lightbox__stage"><Image key={item.src} src={item.src} alt={item.alt} fill sizes="90vw" priority /></div>
      <button className="lightbox__arrow lightbox__arrow--right" type="button" onClick={next} aria-label="Next image"><ChevronRight aria-hidden="true" /></button>
      <div className="lightbox__caption"><div><span>{item.category}</span><h2>{item.title}</h2></div><p>{item.client}</p></div>
    </div>
  );
}
