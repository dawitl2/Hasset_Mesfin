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

export const siteContent = {
  name: "Hasset Mesfin",
  monogram: "HM.",
  eyebrow: "Ethiopian · Global · Unapologetic",
  role: "Actress & Model",
  location: "Addis Ababa, Ethiopia",
  instagram: "https://www.instagram.com/hassetmesfin/",
  bookingEndpoint: "/api/inquiry.php",
  intro:
    "A passionate actress and model drawn to movement, music, and stories that stay with you.",
  biography: [
    "Hasset Mesfin is an Addis Ababa–based actress, model, and creative with an instinct for expressive, image-led storytelling. Her work moves between fashion, beauty, performance, and the quiet details that make a frame feel honest.",
    "Beyond the camera, she finds energy in dance and music. Communication, organization, and leadership shape the way she collaborates: with curiosity, discipline, and an openness to learning quickly.",
  ],
  focus: ["Acting & performance", "Editorial fashion", "Commercial modeling", "Brand campaigns"],
} as const;

export const portfolioItems: PortfolioItem[] = [
  { id: "surafi-leather-01", src: "/images/photo_shoot1-1.webp", alt: "Hasset modeling two leather bags in a black leather jacket", title: "Leather in Motion", client: "Surafi Pictures", category: "Campaign", year: "Selected work", position: "50% 35%" },
  { id: "surafi-leather-02", src: "/images/photo_shoot1-2.webp", alt: "Hasset seated beside a patterned leather tote", title: "Structured Lines", client: "Surafi Pictures", category: "Campaign", year: "Selected work" },
  { id: "surafi-leather-03", src: "/images/photo_shoot1-3.webp", alt: "Close detail of Hasset carrying two leather bags", title: "The Carry", client: "Surafi Pictures", category: "Campaign", year: "Selected work" },
  { id: "miss-wubit-01", src: "/images/photo_shoot2-1.webp", alt: "Hasset in a crystal embellished black runway dress", title: "Poise", client: "Miss Wubit Ethiopia", category: "Runway", year: "Selected work" },
  { id: "miss-wubit-02", src: "/images/photo_shoot2-2.webp", alt: "Hasset posing on a fashion runway", title: "Runway Presence", client: "Miss Wubit Ethiopia", category: "Runway", year: "Selected work" },
  { id: "miss-wubit-03", src: "/images/photo_shoot2-3.webp", alt: "Hasset walking confidently on a fashion runway", title: "In Her Element", client: "Miss Wubit Ethiopia", category: "Runway", year: "Selected work", position: "50% 25%" },
  { id: "surafi-editorial-01", src: "/images/photo_shoot3-1.webp", alt: "Close editorial portrait of Hasset patterned with window light", title: "Between Light", client: "Surafi Pictures", category: "Editorial", year: "Selected work" },
  { id: "surafi-editorial-02", src: "/images/photo_shoot3-2.webp", alt: "Hasset in a black dress with cinematic window light", title: "Quiet Power", client: "Surafi Pictures", category: "Editorial", year: "Selected work" },
  { id: "surafi-editorial-03", src: "/images/photo_shoot3-3.webp", alt: "Hasset seated in a black dress in warm light", title: "Stillness", client: "Surafi Pictures", category: "Editorial", year: "Selected work", position: "50% 25%" },
  { id: "novas-bridal-01", src: "/images/photo_shoot4-1.webp", alt: "Hasset wearing an ornate white bridal gown in golden light", title: "Golden Vow", client: "Novas Bridal", category: "Bridal", year: "Selected work", position: "50% 35%" },
  { id: "novas-bridal-02", src: "/images/photo_shoot4-2.webp", alt: "Bridal portrait of Hasset in an embellished white gown and tiara", title: "Soft Radiance", client: "Novas Bridal", category: "Bridal", year: "Selected work" },
];

export const categories: Array<"All" | PortfolioCategory> = ["All", "Campaign", "Runway", "Editorial", "Bridal"];

export const navItems = [
  { href: "/", label: "Home" },
  { href: "/about/", label: "About" },
  { href: "/portfolio/", label: "Portfolio" },
  { href: "/contact/", label: "Bookings" },
] as const;
