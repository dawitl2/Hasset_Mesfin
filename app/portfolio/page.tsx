import type { Metadata } from "next";
import { PortfolioContent } from "../components/PortfolioContent";

export const metadata: Metadata = { title: "Portfolio Collections", description: "Explore modeling, runway, editorial, campaign, and bridal photo shoot collections by Ethiopian actress and model Hasset Mesfin." };

export default function PortfolioPage() {
  return <PortfolioContent />;
}
