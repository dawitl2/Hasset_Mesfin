import type { Metadata } from "next";
import { AboutContent } from "../components/AboutContent";

export const metadata: Metadata = { title: "About", description: "Meet Ethiopian actress, model, and creative Hasset Mesfin." };

export default function AboutPage() {
  return <AboutContent />;
}
