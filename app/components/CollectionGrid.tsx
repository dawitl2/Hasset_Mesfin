"use client";

import Image from "next/image";
import Link from "next/link";
import { defaultCmsContent } from "../data/site";
import { useContent } from "./ContentProvider";

export function CollectionGrid({ featured = false }: { featured?: boolean }) {
  const { content } = useContent();
  const published = content.collections.filter((collection) => collection.published !== false);
  const featuredCollections = published.filter((collection) => collection.featured);
  const collections = featured ? (featuredCollections.length ? featuredCollections : published).slice(0, 3) : published;

  return (
    <div className={`collection-grid ${featured ? "collection-grid--featured" : ""}`}>
      {collections.map((collection) => (
        <Link className="collection-card" href={defaultCmsContent.collections.some((item) => item.slug === collection.slug) ? `/portfolio/${collection.slug}/` : `/portfolio/project/?slug=${encodeURIComponent(collection.slug)}`} key={collection.slug}>
          <span className="collection-card__image">
            <Image src={collection.cover} alt={collection.coverAlt} fill sizes="(max-width: 700px) 82vw, (max-width: 1100px) 50vw, 33vw" style={{ objectPosition: collection.position }} />
            <span className="collection-card__count">{String(collection.items.length).padStart(2, "0")} images</span>
          </span>
          <span className="collection-card__meta">
            <span className="collection-card__number">{collection.number}</span>
            <span><strong>{collection.title}</strong><small>{collection.subtitle} · {collection.partner}</small></span>
            <em>Open story <i>↗</i></em>
          </span>
        </Link>
      ))}
    </div>
  );
}
