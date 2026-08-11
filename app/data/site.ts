import defaultContentJson from "../../content/default-content.json";

export type PortfolioCategory = string;

export type PortfolioItem = {
  id: string | number;
  src: string;
  alt: string;
  title: string;
  caption?: string;
  client: string;
  category: PortfolioCategory;
  year: string;
  position?: string;
  featured?: boolean;
};

export type ShootCollection = {
  id?: string | number;
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  partner: string;
  partnerUrl: string;
  category: PortfolioCategory;
  kind?: "modeling" | "acting" | string;
  date?: string;
  description: string;
  cover: string;
  coverAlt: string;
  position?: string;
  published?: boolean;
  featured?: boolean;
  showreelUrl?: string;
  items: PortfolioItem[];
};

export type SocialLink = {
  label: "Instagram" | "TikTok" | "WhatsApp" | "Email";
  url: string;
  visible: boolean;
};

export type CmsContent = typeof defaultContentJson & { collections: ShootCollection[]; socialLinks: SocialLink[] };

export const defaultCmsContent = defaultContentJson as CmsContent;

export const siteContent = {
  name: defaultCmsContent.brand.name,
  monogram: defaultCmsContent.brand.monogram,
  role: defaultCmsContent.brand.role,
  location: defaultCmsContent.brand.location,
  instagram: defaultCmsContent.socialLinks.find((link) => link.label === "Instagram")?.url ?? "",
  bookingEndpoint: "/api/inquiry.php",
  intro: defaultCmsContent.home.aboutLead,
  biography: defaultCmsContent.about.biography,
  focus: defaultCmsContent.about.pillars.map((pillar) => pillar.title),
} as const;

export const socialLinks = defaultCmsContent.socialLinks;
export const shootCollections = defaultCmsContent.collections;
export const portfolioItems = shootCollections.flatMap((collection) => collection.items);
export const navItems = defaultCmsContent.navigation.filter((item) => item.visible);

export function getShootCollection(slug: string, collections: ShootCollection[] = shootCollections) {
  return collections.find((collection) => collection.slug === slug);
}
