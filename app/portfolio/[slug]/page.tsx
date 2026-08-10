import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "../../components/Footer";
import { Header } from "../../components/Header";
import { ShootGallery } from "../../components/ShootGallery";
import { getShootCollection, shootCollections } from "../../data/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return shootCollections.map((collection) => ({ slug: collection.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const collection = getShootCollection(slug);
  if (!collection) return {};
  return {
    title: `${collection.title} — ${collection.partner}`,
    description: `${collection.description} A photo shoot collection featuring Ethiopian model Hasset Mesfin.`,
    openGraph: { images: [{ url: collection.cover, alt: collection.coverAlt }] },
  };
}

export default async function ShootCollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = getShootCollection(slug);
  if (!collection) notFound();
  const currentIndex = shootCollections.findIndex((item) => item.slug === collection.slug);
  const nextCollection = shootCollections[(currentIndex + 1) % shootCollections.length];

  return <main className="inner-page shoot-page">
    <section className="shoot-hero">
      <Header />
      <div className="shoot-hero__image"><Image src={collection.cover} alt={collection.coverAlt} fill priority sizes="(max-width: 850px) 100vw, 58vw" style={{ objectPosition: collection.position }} /></div>
      <div className="shoot-hero__shade" />
      <div className="shoot-hero__copy shell"><p className="eyebrow">Collection {collection.number} · {collection.category}</p><h1>{collection.title}<span>.</span></h1><p>{collection.subtitle}</p></div>
      <span className="shoot-hero__index" aria-hidden="true">{collection.number}</span>
    </section>
    <section className="shoot-story section">
      <div className="shell shoot-story__grid"><div><p className="eyebrow">The story</p><h2 className="display-heading">One shoot.<br /><em>A complete mood.</em></h2></div><div><p>{collection.description}</p><dl><div><dt>Featuring</dt><dd>Hasset Mesfin</dd></div><div><dt>Collaborator</dt><dd><a href={collection.partnerUrl} target="_blank" rel="noreferrer">{collection.partner} ↗</a></dd></div><div><dt>Collection</dt><dd>{collection.items.length} photographs</dd></div></dl></div></div>
    </section>
    <section className="shoot-gallery-section section section--dark"><div className="shell"><div className="shoot-gallery-heading"><div><p className="eyebrow">Full collection</p><h2>Move through<br /><em>the frames.</em></h2></div><p>Scroll horizontally on mobile. Tap any photograph to open the full-screen viewer.</p></div><ShootGallery items={collection.items} /></div></section>
    <section className="next-story"><Link href={`/portfolio/${nextCollection.slug}/`}><span>Next collection · {nextCollection.number}</span><strong>{nextCollection.title}</strong><em>→</em></Link></section>
    <Footer />
  </main>;
}
