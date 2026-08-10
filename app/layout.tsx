import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://hassetmesfin.com"),
  title: {
    default: "Hasset Mesfin — Actress & Model",
    template: "%s — Hasset Mesfin",
  },
  description:
    "The official portfolio of Addis Ababa–based actress, model, and creative Hasset Mesfin.",
  keywords: ["Hasset Mesfin", "Ethiopian actress", "Ethiopian model", "Addis Ababa model"],
  openGraph: {
    title: "Hasset Mesfin — Actress & Model",
    description: "A storyteller in motion. Actress, model, and creative based in Addis Ababa.",
    type: "website",
    locale: "en_US",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Hasset Mesfin — Actress, model, creative" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hasset Mesfin — Actress & Model",
    description: "A storyteller in motion. Actress, model, and creative based in Addis Ababa.",
    images: ["/og.png"],
  },
  icons: { icon: "/favicon.png", apple: "/favicon.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
