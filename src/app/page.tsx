import type { Metadata } from "next";
import { HomePage } from "@/components/site";

export const metadata: Metadata = { title: "Kivart — Curated, Branded, Delivered" };

export default function Page() {
  return <HomePage />;
}
