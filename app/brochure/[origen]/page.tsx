/*
 * /brochure/[origen]: la misma página, con una URL distinta por soporte impreso para poder contar visitas.
 */
import type { Metadata } from "next";
import ContenidoBrochure from "@/components/ContenidoBrochure";
import { METADATOS_BROCHURE, ORIGENES_BROCHURE } from "@/lib/brochure";

export const metadata: Metadata = METADATOS_BROCHURE;

export const dynamicParams = false;

export function generateStaticParams() {
  return ORIGENES_BROCHURE.map((origen) => ({ origen }));
}

export default function PaginaBrochureOrigen() {
  return <ContenidoBrochure />;
}
