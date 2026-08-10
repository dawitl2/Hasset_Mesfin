import type { MetadataRoute } from "next";
export const dynamic = "force-static";
export default function manifest(): MetadataRoute.Manifest { return { name: "Hasset Mesfin — Actress & Model", short_name: "Hasset Mesfin", description: "Official portfolio of Ethiopian actress and model Hasset Mesfin.", start_url: "/", display: "standalone", background_color: "#0a0908", theme_color: "#0a0908", icons: [{ src: "/favicon.png", sizes: "128x128", type: "image/png" }] }; }
