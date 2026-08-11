import type { Metadata } from "next";
import { ContactContent } from "../components/ContactContent";

export const metadata: Metadata = { title: "Bookings", description: "Contact Hasset Mesfin for acting, modeling, casting, and creative collaborations." };

export default function ContactPage() { return <ContactContent />; }
