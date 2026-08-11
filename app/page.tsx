import type { Metadata } from "next";
import { HomeContent } from "./components/HomeContent";

export const metadata: Metadata = { title: "Hasset Mesfin — Ethiopian Actress & Model" };

export default function Home() {
  return <HomeContent />;
}
