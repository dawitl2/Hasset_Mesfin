"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { getShootCollection } from "../data/site";
import { useContent } from "./ContentProvider";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { ShootGallery } from "./ShootGallery";

export function ShootPageContent({ slug }: { slug: string }) {
  const { content } = useContent();
  const collections = content.collections.filter((item) => item.published !== false);
  const collection = getShootCollection(slug, collections);
  useEffect(() => {
    if (collection) document.title = `${collection.title} — ${collection.partner} — ${content.brand.name}`;
  }, [collection, content.brand.name]);
  if (!collection) return <main className="not-found"><div><span>Collection unavailable</span><h1>This story is not published.</h1><Link className="button button--gold" href="/portfolio/">Back to portfolio</Link></div></main>;
  const currentIndex = collections.findIndex((item) => item.slug === collection.slug);
  const nextCollection = collections[(currentIndex + 1) % collections.length] ?? collection;
  return <main className="inner-page shoot-page">
    <section className="shoot-hero"><Header /><div className="shoot-hero__image"><Image src={collection.cover} alt={collection.coverAlt} fill priority sizes="(max-width: 850px) 100vw, 58vw" style={{ objectPosition: collection.position }} /></div><div className="shoot-hero__shade" /><div className="shoot-hero__copy shell"><p className="eyebrow">Collection {collection.number} · {collection.category}</p><h1>{collection.title}<span>.</span></h1><p>{collection.subtitle}</p></div><span className="shoot-hero__index" aria-hidden="true">{collection.number}</span></section>
    <section className="shoot-story section"><div className="shell shoot-story__grid"><div><p className="eyebrow">The story</p><h2 className="display-heading">One shoot.<br /><em>A complete mood.</em></h2></div><div><p>{collection.description}</p><dl><div><dt>Featuring</dt><dd>{content.brand.name}</dd></div><div><dt>Collaborator</dt><dd>{collection.partnerUrl ? <a href={collection.partnerUrl} target="_blank" rel="noreferrer">{collection.partner} ↗</a> : collection.partner}</dd></div><div><dt>Collection</dt><dd>{collection.items.length} photographs</dd></div>{collection.showreelUrl && <div><dt>Video</dt><dd><a href={collection.showreelUrl} target="_blank" rel="noreferrer">Watch ↗</a></dd></div>}</dl></div></div></section>
    <section className="shoot-gallery-section section section--dark"><div className="shell"><div className="shoot-gallery-heading"><div><p className="eyebrow">Full collection</p><h2>Move through<br /><em>the frames.</em></h2></div><p>Every photograph is shown here. Tap any frame to open the full-screen viewer and move through the complete shoot.</p></div><ShootGallery items={collection.items} /></div></section>
    <section className="next-story"><Link href={`/portfolio/${nextCollection.slug}/`}><span>Next collection · {nextCollection.number}</span><strong>{nextCollection.title}</strong><em>→</em></Link></section><Footer />
  </main>;
}
