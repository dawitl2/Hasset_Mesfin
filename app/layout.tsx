import type { Metadata } from "next";
import { ContentProvider } from "./components/ContentProvider";
import { siteContent, portfolioItems } from "./data/site";
import { siteUrl } from "./data/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Hasset Mesfin — Ethiopian Actress & Model",
    template: "%s — Hasset Mesfin",
  },
  description: "Official portfolio of Hasset Mesfin, an Ethiopian actress, fashion model, and creative based in Addis Ababa, Ethiopia.",
  keywords: [
    "Hasset Mesfin", "Hasset Mesfin model", "Hasset Mesfin actress", "Ethiopian actress", "Ethiopian model", "Ethiopia fashion model", "Addis Ababa actress", "Addis Ababa model", "Ethiopian fashion", "Ethiopian bridal model", "modeling portfolio Ethiopia",
  ],
  authors: [{ name: "Hasset Mesfin" }],
  creator: "Hasset Mesfin",
  alternates: { canonical: "/" },
  category: "fashion and entertainment",
  openGraph: {
    title: "Hasset Mesfin — Ethiopian Actress & Model",
    description: "A storyteller in motion. Ethiopian actress, model, and creative based in Addis Ababa.",
    type: "profile",
    locale: "en_ET",
    siteName: "Hasset Mesfin",
    images: [{ url: "/og.webp", width: 1200, height: 630, alt: "Hasset Mesfin — Ethiopian actress, model, and creative" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hasset Mesfin — Ethiopian Actress & Model",
    description: "A storyteller in motion. Actress, model, and creative based in Addis Ababa, Ethiopia.",
    images: ["/og.webp"],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  icons: { icon: "/favicon.png", apple: "/favicon.png" },
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${siteUrl}/#hasset-mesfin`,
  name: siteContent.name,
  url: siteUrl,
  image: portfolioItems.map((item) => `${siteUrl}${item.src}`),
  jobTitle: ["Actress", "Fashion Model"],
  description: "Ethiopian actress, model, and creative based in Addis Ababa, Ethiopia.",
  homeLocation: { "@type": "Place", name: siteContent.location },
  sameAs: [siteContent.instagram],
  knowsAbout: ["Acting", "Fashion modeling", "Editorial modeling", "Dance", "Music", "Communication", "Leadership"],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <ContentProvider>{children}</ContentProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
