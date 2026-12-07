import type { Metadata } from "next";
import ContenidoBrochure from "@/components/ContenidoBrochure";
import { METADATOS_BROCHURE } from "@/lib/brochure";

export const metadata: Metadata = METADATOS_BROCHURE;

export default function PaginaBrochure() {
  return <ContenidoBrochure />;
}
