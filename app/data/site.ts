export type PortfolioCategory = "Campaign" | "Runway" | "Editorial" | "Bridal";

export type PortfolioItem = {
  id: string;
  src: string;
  alt: string;
  title: string;
  client: string;
  category: PortfolioCategory;
  year: string;
  position?: string;
};

export type ShootCollection = {
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  partner: string;
  partnerUrl: string;
  category: PortfolioCategory;
  description: string;
  cover: string;
  coverAlt: string;
  position?: string;
  items: PortfolioItem[];
};

export type SocialLink = {
  label: "Instagram" | "TikTok" | "WhatsApp" | "Email";
  url: string | null;
};

export const siteContent = {
  name: "Hasset Mesfin",
  monogram: "HM.",
  role: "Model & Actor",
  location: "Addis Ababa, Ethiopia",
  instagram: "https://www.instagram.com/hassetmesfin/",
  bookingEndpoint: "/api/inquiry.php",
  intro: "A passionate Ethiopian actress and model drawn to movement, music, and stories that stay with you.",
  biography: [
    "Hasset Mesfin is an Addis Ababa–based actress, model, and creative with an instinct for expressive, image-led storytelling. Her work moves between fashion, beauty, performance, and the quiet details that make a frame feel honest.",
    "Beyond the camera, she finds energy in dance and music. Communication, organization, and leadership shape the way she collaborates: with curiosity, discipline, and an openness to learning quickly.",
  ],
  focus: ["Acting & performance", "Editorial fashion", "Commercial modeling", "Brand campaigns"],
} as const;

export const socialLinks: SocialLink[] = [
  { label: "Instagram", url: siteContent.instagram },
  { label: "TikTok", url: null },
  { label: "WhatsApp", url: null },
  { label: "Email", url: null },
];

const leatherCampaign: PortfolioItem[] = [
  { id: "surafi-leather-01", src: "/images/photo_shoot1-1.webp", alt: "Ethiopian model Hasset Mesfin presenting two leather bags in a black leather jacket", title: "Leather in Motion", client: "Surafi Pictures", category: "Campaign", year: "Selected work", position: "50% 35%" },
  { id: "surafi-leather-02", src: "/images/photo_shoot1-2.webp", alt: "Hasset Mesfin seated beside a patterned leather tote for a commercial model shoot", title: "Structured Lines", client: "Surafi Pictures", category: "Campaign", year: "Selected work" },
  { id: "surafi-leather-03", src: "/images/photo_shoot1-3.webp", alt: "Detail from Hasset Mesfin's leather bag advertising shoot", title: "The Carry", client: "Surafi Pictures", category: "Campaign", year: "Selected work" },
];

const missWubitRunway: PortfolioItem[] = [
  { id: "miss-wubit-01", src: "/images/photo_shoot2-1.webp", alt: "Ethiopian model Hasset Mesfin in a crystal-embellished black runway dress", title: "Poise", client: "Miss Wubit Ethiopia", category: "Runway", year: "Selected work" },
  { id: "miss-wubit-02", src: "/images/photo_shoot2-2.webp", alt: "Hasset Mesfin posing on the Miss Wubit Ethiopia runway", title: "Runway Presence", client: "Miss Wubit Ethiopia", category: "Runway", year: "Selected work" },
  { id: "miss-wubit-03", src: "/images/photo_shoot2-3.webp", alt: "Hasset Mesfin walking confidently at Miss Wubit Ethiopia", title: "In Her Element", client: "Miss Wubit Ethiopia", category: "Runway", year: "Selected work", position: "50% 25%" },
];

const surafiEditorial: PortfolioItem[] = [
  { id: "surafi-editorial-01", src: "/images/photo_shoot3-1.webp", alt: "Close editorial portrait of Ethiopian model Hasset Mesfin patterned with window light", title: "Between Light", client: "Surafi Pictures", category: "Editorial", year: "Selected work" },
  { id: "surafi-editorial-02", src: "/images/photo_shoot3-2.webp", alt: "Hasset Mesfin in a black dress with cinematic window light", title: "Quiet Power", client: "Surafi Pictures", category: "Editorial", year: "Selected work" },
  { id: "surafi-editorial-03", src: "/images/photo_shoot3-3.webp", alt: "Hasset Mesfin seated in a black dress in warm editorial light", title: "Stillness", client: "Surafi Pictures", category: "Editorial", year: "Selected work", position: "50% 25%" },
];

const novasBridal: PortfolioItem[] = [
  { id: "novas-bridal-01", src: "/images/photo_shoot4-1.webp", alt: "Ethiopian bridal model Hasset Mesfin wearing an ornate white gown in golden light", title: "Golden Vow", client: "Novas Bridal", category: "Bridal", year: "Selected work", position: "50% 35%" },
  { id: "novas-bridal-02", src: "/images/photo_shoot4-2.webp", alt: "Bridal portrait of Hasset Mesfin in an embellished white gown and tiara", title: "Soft Radiance", client: "Novas Bridal", category: "Bridal", year: "Selected work" },
];

export const shootCollections: ShootCollection[] = [
  {
    slug: "surafi-leather-campaign",
    number: "01",
    title: "Leather in Motion",
    subtitle: "Leather bag model advertisement",
    partner: "Surafi Pictures",
    partnerUrl: "https://www.instagram.com/surafi_pictures/",
    category: "Campaign",
    description: "A commercial story built around contemporary leather pieces, clean silhouettes, and confident styling. The frames move from full looks to close product detail while keeping Hasset’s presence at the center.",
    cover: leatherCampaign[0].src,
    coverAlt: leatherCampaign[0].alt,
    position: "50% 30%",
    items: leatherCampaign,
  },
  {
    slug: "miss-wubit-ethiopia",
    number: "02",
    title: "Runway Presence",
    subtitle: "Miss Wubit Ethiopia",
    partner: "Miss Wubit Ethiopia",
    partnerUrl: "https://www.instagram.com/misswubitethiopia/",
    category: "Runway",
    description: "A live runway moment shaped by poise, movement, and the energy of a fashion stage. The sequence follows Hasset from composed portraiture into a confident walk under the lights.",
    cover: missWubitRunway[2].src,
    coverAlt: missWubitRunway[2].alt,
    position: "50% 24%",
    items: missWubitRunway,
  },
  {
    slug: "surafi-editorial",
    number: "03",
    title: "Between Light",
    subtitle: "Editorial model study",
    partner: "Surafi Pictures",
    partnerUrl: "https://www.instagram.com/surafi_pictures/",
    category: "Editorial",
    description: "A quiet editorial study in directional window light, deep contrast, and restrained expression. Each frame explores how posture, gaze, and shadow can shift the emotional temperature of a portrait.",
    cover: surafiEditorial[0].src,
    coverAlt: surafiEditorial[0].alt,
    items: surafiEditorial,
  },
  {
    slug: "novas-bridal",
    number: "04",
    title: "Soft Radiance",
    subtitle: "Bridal model story",
    partner: "Novas Bridal",
    partnerUrl: "https://www.instagram.com/novas_bridal/",
    category: "Bridal",
    description: "An elegant bridal story pairing ornate embellishment with warm, sculptural light. The mood is poised and modern, allowing the gown’s detail and Hasset’s calm expression to lead the frame.",
    cover: novasBridal[0].src,
    coverAlt: novasBridal[0].alt,
    position: "50% 32%",
    items: novasBridal,
  },
];

export const portfolioItems = shootCollections.flatMap((collection) => collection.items);

export const navItems = [
  { href: "/", label: "Home" },
  { href: "/about/", label: "About" },
  { href: "/portfolio/", label: "Portfolio" },
  { href: "/contact/", label: "Contact" },
] as const;

export function getShootCollection(slug: string) {
  return shootCollections.find((collection) => collection.slug === slug);
}
