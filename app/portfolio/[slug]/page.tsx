import type { Metadata } from "next";
import { ShootPageContent } from "../../components/ShootPageContent";
import { getShootCollection, shootCollections } from "../../data/site";

export const dynamicParams = false;
export function generateStaticParams() { return shootCollections.map((collection) => ({ slug: collection.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const collection = getShootCollection(slug);
  return collection ? { title: `${collection.title} — ${collection.partner}`, description: `${collection.description} A photo shoot collection featuring Ethiopian model Hasset Mesfin.`, openGraph: { images: [{ url: collection.cover, alt: collection.coverAlt }] } } : {};
}
export default async function ShootCollectionPage({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return <ShootPageContent slug={slug} />; }
