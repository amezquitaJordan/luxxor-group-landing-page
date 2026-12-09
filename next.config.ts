import type { NextConfig } from "next";
import { PDF_DISPONIBLE, RUTA_CORTA_PDF, RUTA_PDF } from "./lib/brochure";

// La galería de componentes (app/desarrollo/componentes/page.dev.tsx) solo se compila en desarrollo
// o con GALERIA_COMPONENTES=1 (pruebas visuales). En un build normal la ruta no existe.
const incluirGaleria =
  process.env.NODE_ENV === "development" || process.env.GALERIA_COMPONENTES === "1";

const configuracion: NextConfig = {
  poweredByHeader: false,
  pageExtensions: incluirGaleria ? ["dev.tsx", "tsx", "ts"] : ["tsx", "ts"],
  images: {
    // AVIF primero (más liviano); WebP para navegadores sin AVIF. Los originales JPEG viven en activos/fotos.
    formats: ["image/avif", "image/webp"],
    qualities: [75],
  },
  async redirects() {
    // Temporal (307) a propósito: un 308 queda cacheado en el navegador y esta URL, impresa en los QR,
    // debe poder apuntar a otro PDF más adelante.
    return PDF_DISPONIBLE ? [{ source: RUTA_CORTA_PDF, destination: RUTA_PDF, permanent: false }] : [];
  },
  // La redirección luxxor.com.co → www.luxxor.com.co la hace Vercel (Domains).
};

export default configuracion;
